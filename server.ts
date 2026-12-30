import dns from 'node:dns/promises';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request as ExpressRequest, type Response as ExpressResponse } from 'express';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT =
  process.env.NODE_ENV === 'production'
    ? Number(process.env.PORT || 3000)
    : 3000;
const HOST = '0.0.0.0';
const MAX_URL_LENGTH = 2048;
const MAX_REDIRECTS = 3;
const HEALTH_TIMEOUT_MS = 12000;
const PREDICT_TIMEOUT_MS = 25000;

const REQUIRED_SKILL_KEYS = [
  'python',
  'java',
  'javascript',
  'cpp',
  'sql',
  'html',
  'css',
  'react',
  'nodejs',
  'machine_learning',
  'deep_learning',
  'data_analysis',
  'statistics',
  'mathematics',
  'data_visualization',
  'cybersecurity',
  'networking',
  'linux',
  'cloud_computing',
  'git',
] as const;

type McpSkillKey = (typeof REQUIRED_SKILL_KEYS)[number];
type SkillArgs = Record<McpSkillKey, 0 | 1>;

class PublicUrlError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PublicUrlError';
  }
}

function ipv4ToInt(ip: string): number {
  const parts = ip.split('.').map(Number);
  return (
    (((parts[0] << 24) >>> 0) +
      (parts[1] << 16) +
      (parts[2] << 8) +
      parts[3]) >>>
    0
  );
}

function isPrivateIpv4(ip: string): boolean {
  const n = ipv4ToInt(ip);
  const ranges: Array<[string, number]> = [
    ['0.0.0.0', 8],
    ['10.0.0.0', 8],
    ['100.64.0.0', 10],
    ['127.0.0.0', 8],
    ['169.254.0.0', 16],
    ['172.16.0.0', 12],
    ['192.0.0.0', 24],
    ['192.0.2.0', 24],
    ['192.168.0.0', 16],
    ['198.18.0.0', 15],
    ['198.51.100.0', 24],
    ['203.0.113.0', 24],
    ['224.0.0.0', 4],
    ['240.0.0.0', 4],
  ];
  for (const [base, prefix] of ranges) {
    const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
    if ((n & mask) === (ipv4ToInt(base) & mask)) {
      return true;
    }
  }
  return false;
}

function isPrivateIpv6(ip: string): boolean {
  const normalized = ip.toLowerCase();
  if (normalized === '::' || normalized === '::1') return true;

  // Handle IPv4-mapped IPv6 addresses like ::ffff:127.0.0.1
  if (normalized.startsWith('::ffff:')) {
    const tail = normalized.slice(7);
    if (net.isIPv4(tail)) {
      return isPrivateIpv4(tail);
    }
  }

  // Unique local fc00::/7
  if (/^f[cd][0-9a-f]{2}:/.test(normalized)) return true;
  // Link-local fe80::/10
  if (/^fe[89ab][0-9a-f]:/.test(normalized)) return true;
  // Multicast ff00::/8
  if (normalized.startsWith('ff')) return true;

  return false;
}

function isBlockedIp(ip: string): boolean {
  const family = net.isIP(ip);
  if (family === 4) return isPrivateIpv4(ip);
  if (family === 6) return isPrivateIpv6(ip);
  return true;
}

function isBlockedHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase().replace(/\.+$/, '');
  return (
    lower === 'localhost' ||
    lower.endsWith('.localhost') ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal') ||
    lower === 'metadata.google.internal'
  );
}

async function validatePublicMcpUrl(rawUrl: unknown): Promise<URL> {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) {
    throw new PublicUrlError('Please enter your MCP Server URL in Settings.');
  }

  const trimmed = rawUrl.trim();
  if (trimmed.length > MAX_URL_LENGTH) {
    throw new PublicUrlError('MCP Server URL is too long.');
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new PublicUrlError(
      'Invalid MCP Server URL. Enter a full https:// or http:// URL.'
    );
  }

  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    throw new PublicUrlError('MCP Server URL must use https:// or http://.');
  }

  if (parsed.username || parsed.password) {
    throw new PublicUrlError(
      'MCP Server URL must not contain embedded credentials.'
    );
  }

  const rawHost = parsed.hostname.replace(/^\[|\]$/g, '');
  if (!rawHost || isBlockedHostname(rawHost)) {
    throw new PublicUrlError(
      'Local or private network addresses are not allowed for MCP Server URL.'
    );
  }

  if (net.isIP(rawHost)) {
    if (isBlockedIp(rawHost)) {
      throw new PublicUrlError(
        'Local or private IP addresses are not allowed for MCP Server URL.'
      );
    }
    return parsed;
  }

  let records: Array<{ address: string; family: number }>;
  try {
    records = await dns.lookup(rawHost, { all: true, verbatim: true });
  } catch {
    throw new PublicUrlError(
      `Could not resolve host "${rawHost}". Check the MCP Server URL.`
    );
  }

  if (records.length === 0) {
    throw new PublicUrlError(`Could not resolve host "${rawHost}".`);
  }

  for (const record of records) {
    if (isBlockedIp(record.address)) {
      throw new PublicUrlError(
        'MCP Server URL resolves to a private or restricted network address.'
      );
    }
  }

  return parsed;
}

function createSafeFetch(timeoutSignal: AbortSignal) {
  return async (
    input: string | URL | Request,
    init?: RequestInit
  ): Promise<globalThis.Response> => {
    let currentUrl =
      typeof input === 'string'
        ? input
        : input instanceof URL
        ? input.toString()
        : input.url;

    const mergedSignal = init?.signal
      ? AbortSignal.any([init.signal, timeoutSignal])
      : timeoutSignal;

    for (let attempt = 0; attempt <= MAX_REDIRECTS; attempt++) {
      const validated = await validatePublicMcpUrl(currentUrl);
      const response = await globalThis.fetch(validated.toString(), {
        ...init,
        redirect: 'manual',
        signal: mergedSignal,
      });

      if (
        response.status >= 300 &&
        response.status < 400 &&
        response.headers.has('location')
      ) {
        if (attempt === MAX_REDIRECTS) {
          throw new Error('MCP server redirected too many times.');
        }
        const location = response.headers.get('location')!;
        currentUrl = new URL(location, validated).toString();
        continue;
      }

      return response;
    }

    throw new Error('MCP server request failed.');
  };
}

async function withMcpClient<T>(
  serverUrl: URL,
  timeoutMs: number,
  action: (client: Client) => Promise<T>
): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;

  const client = new Client({
    name: 'skillmatch-ai-web',
    version: '1.0.0',
  });

  const transport = new StreamableHTTPClientTransport(serverUrl, {
    fetch: createSafeFetch(controller.signal),
  });

  const timeoutPromise = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      controller.abort();
      reject(
        new Error(
          'Timed out waiting for the MCP server to respond. Please check the URL and try again.'
        )
      );
    }, timeoutMs);
  });

  try {
    return await Promise.race([
      (async () => {
        await client.connect(transport);
        return await action(client);
      })(),
      timeoutPromise,
    ]);
  } finally {
    if (timer) clearTimeout(timer);
    await Promise.allSettled([client.close(), transport.close()]);
  }
}

function validateSkillArgs(raw: unknown): SkillArgs {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Invalid skill arguments payload.');
  }

  const input = raw as Record<string, unknown>;
  const result = {} as SkillArgs;
  let selectedCount = 0;

  for (const key of REQUIRED_SKILL_KEYS) {
    const val = input[key];
    if (val !== 0 && val !== 1) {
      throw new Error(
        `Missing or invalid value for skill "${key}". Expected 0 or 1.`
      );
    }
    result[key] = val;
    if (val === 1) selectedCount++;
  }

  if (selectedCount === 0) {
    throw new Error('Please select at least one skill before predicting.');
  }

  return result;
}

function extractMessageFromText(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return 'The MCP tool returned an empty error.';
  try {
    const parsed = JSON.parse(trimmed) as unknown;
    const target = Array.isArray(parsed) ? parsed[0] : parsed;
    if (target && typeof target === 'object') {
      const obj = target as Record<string, unknown>;
      for (const field of ['message', 'error', 'detail']) {
        if (typeof obj[field] === 'string' && obj[field].trim()) {
          return obj[field].trim();
        }
      }
    }
  } catch {
    // Plain text error message
  }
  return trimmed.slice(0, 300);
}

function extractTextContent(toolResult: unknown): string {
  if (!toolResult || typeof toolResult !== 'object') {
    throw new Error('MCP tool returned an empty response.');
  }
  const content = (toolResult as { content?: unknown }).content;
  if (!Array.isArray(content) || content.length === 0) {
    throw new Error('MCP tool response did not contain any content.');
  }
  const first = content[0] as { type?: unknown; text?: unknown };
  if (!first || first.type !== 'text' || typeof first.text !== 'string') {
    throw new Error('MCP tool response content[0] is not text JSON.');
  }
  return first.text;
}

function formatMcpError(err: unknown): string {
  if (err instanceof PublicUrlError) {
    return err.message;
  }
  if (err instanceof Error) {
    if (err.name === 'AbortError') {
      return 'MCP server connection timed out.';
    }
    const msg = err.message.trim();
    if (msg) return msg.slice(0, 300);
  }
  return 'Could not connect to the MCP server.';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/ping', (_req: ExpressRequest, res: ExpressResponse) => {
    res.json({ ok: true });
  });

  app.post('/api/health', async (req: ExpressRequest, res: ExpressResponse) => {
    let serverUrl: URL;
    try {
      serverUrl = await validatePublicMcpUrl(req.body?.mcpServerUrl);
    } catch (err) {
      res.status(400).json({
        online: false,
        error: formatMcpError(err),
      });
      return;
    }

    try {
      const listResult = await withMcpClient(
        serverUrl,
        HEALTH_TIMEOUT_MS,
        async (client) => {
          return await client.listTools();
        }
      );

      const tools = Array.isArray(listResult?.tools) ? listResult.tools : [];
      const toolNames = tools
        .map((t) => (t && typeof t.name === 'string' ? t.name : ''))
        .filter(Boolean);
      const hasPredictTool = toolNames.includes('predict_career');

      res.json({
        online: true,
        toolsCount: toolNames.length,
        hasPredictTool,
        tools: toolNames,
      });
    } catch (err) {
      res.status(502).json({
        online: false,
        error: formatMcpError(err),
      });
    }
  });

  app.post('/api/predict', async (req: ExpressRequest, res: ExpressResponse) => {
    let serverUrl: URL;
    try {
      serverUrl = await validatePublicMcpUrl(req.body?.mcpServerUrl);
    } catch (err) {
      res.status(400).json({
        success: false,
        error: formatMcpError(err),
      });
      return;
    }

    let skillArgs: SkillArgs;
    try {
      skillArgs = validateSkillArgs(req.body?.arguments);
    } catch (err) {
      res.status(400).json({
        success: false,
        error: err instanceof Error ? err.message : 'Invalid skill arguments.',
      });
      return;
    }

    try {
      const toolResult = await withMcpClient(
        serverUrl,
        PREDICT_TIMEOUT_MS,
        async (client) => {
          return await client.callTool({
            name: 'predict_career',
            arguments: skillArgs,
          });
        }
      );

      const resultRecord = toolResult as {
        isError?: boolean;
        content?: Array<{ type?: string; text?: string }>;
      };

      if (resultRecord.isError === true) {
        const rawErr =
          Array.isArray(resultRecord.content) &&
          typeof resultRecord.content[0]?.text === 'string'
            ? resultRecord.content[0].text
            : '';
        res.status(502).json({
          success: false,
          error: extractMessageFromText(rawErr),
        });
        return;
      }

      const textPayload = extractTextContent(toolResult);
      let parsed: unknown;
      try {
        parsed = JSON.parse(textPayload);
      } catch {
        res.status(502).json({
          success: false,
          error: 'The predict_career tool returned invalid JSON.',
        });
        return;
      }

      const item = Array.isArray(parsed) ? parsed[0] : parsed;
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        res.status(502).json({
          success: false,
          error:
            'Expected content[0].text to contain a JSON array with a prediction object.',
        });
        return;
      }

      const obj = item as Record<string, unknown>;
      if (obj.success === false) {
        const failureMsg =
          (typeof obj.message === 'string' && obj.message.trim()) ||
          (typeof obj.error === 'string' && obj.error.trim()) ||
          (typeof obj.detail === 'string' && obj.detail.trim()) ||
          'The predict_career tool reported an error.';
        res.status(502).json({
          success: false,
          error: failureMsg,
        });
        return;
      }

      if (
        typeof obj.predicted_career !== 'string' ||
        typeof obj.confidence !== 'number' ||
        !Number.isFinite(obj.confidence) ||
        typeof obj.probabilities !== 'object' ||
        obj.probabilities === null ||
        Array.isArray(obj.probabilities)
      ) {
        res.status(502).json({
          success: false,
          error:
            'The prediction object is missing predicted_career, confidence, or probabilities.',
        });
        return;
      }

      const cleanProbabilities: Record<string, number> = {};
      for (const [k, v] of Object.entries(
        obj.probabilities as Record<string, unknown>
      )) {
        if (typeof v === 'number' && Number.isFinite(v)) {
          cleanProbabilities[k] = Math.min(1, Math.max(0, v));
        }
      }

      res.json({
        predicted_career: obj.predicted_career,
        confidence: Math.min(1, Math.max(0, obj.confidence)),
        probabilities: cleanProbabilities,
      });
    } catch (err) {
      res.status(502).json({
        success: false,
        error: formatMcpError(err),
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req: ExpressRequest, res: ExpressResponse) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, HOST, () => {
    console.log(`SkillMatch AI server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

import {
  SKILL_DEFINITIONS,
  type McpSkillKey,
  type SkillName,
} from '../data/skills';

export const MCP_SERVER_URL_STORAGE_KEY = 'skillmatch_mcp_server_url';
export const MCP_URL_EXAMPLE =
  'https://my-instance.app.n8n.cloud/mcp/skillmatch-ai';

export interface PredictionResponse {
  predicted_career: string;
  confidence: number;
  probabilities: Record<string, number>;
}

export type McpSkillArguments = Record<McpSkillKey, 0 | 1>;

export interface HealthCheckResult {
  online: boolean;
  toolsCount?: number;
  hasPredictTool?: boolean;
  tools?: string[];
  error?: string;
}

export function normalizeMcpUrl(raw: string): string {
  return raw.trim();
}

export function isValidHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function buildMcpSkillArguments(
  selectedSkills: ReadonlySet<SkillName>
): McpSkillArguments {
  const args = {} as McpSkillArguments;
  for (const skill of SKILL_DEFINITIONS) {
    args[skill.mcpKey] = selectedSkills.has(skill.name) ? 1 : 0;
  }
  return args;
}

export async function checkMcpHealth(
  mcpServerUrl: string,
  timeoutMs = 15000
): Promise<HealthCheckResult> {
  const cleaned = normalizeMcpUrl(mcpServerUrl);
  if (!cleaned) {
    return {
      online: false,
      error: 'No MCP Server URL configured.',
    };
  }

  if (!isValidHttpUrl(cleaned)) {
    return {
      online: false,
      error: 'Enter a valid http:// or https:// MCP Server URL.',
    };
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch('/api/health', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mcpServerUrl: cleaned }),
      cache: 'no-store',
      signal: controller.signal,
    });

    const data = (await response.json().catch(() => null)) as
      | HealthCheckResult
      | null;

    if (!response.ok || !data?.online) {
      return {
        online: false,
        error:
          data?.error ||
          `Health check failed (HTTP ${response.status}).`,
      };
    }

    return {
      online: true,
      toolsCount: data.toolsCount,
      hasPredictTool: data.hasPredictTool,
      tools: data.tools,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return { online: false, error: 'Health check timed out.' };
    }
    return {
      online: false,
      error: 'Could not reach the backend health check route.',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function predictCareer(
  mcpServerUrl: string,
  selectedSkills: ReadonlySet<SkillName>,
  timeoutMs = 30000
): Promise<PredictionResponse> {
  const cleaned = normalizeMcpUrl(mcpServerUrl);
  if (!cleaned) {
    throw new Error(
      'Please enter your n8n MCP Server URL in Settings before predicting.'
    );
  }

  if (!isValidHttpUrl(cleaned)) {
    throw new Error(
      'The configured MCP Server URL is invalid. Open Settings and enter a valid http:// or https:// address.'
    );
  }

  const args = buildMcpSkillArguments(selectedSkills);
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  let response: Response;
  try {
    response = await fetch('/api/predict', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        mcpServerUrl: cleaned,
        arguments: args,
      }),
      signal: controller.signal,
    });
  } catch (err) {
    window.clearTimeout(timer);
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error(
        'The MCP prediction request took too long to respond. Please try again.'
      );
    }
    throw new Error(
      'Could not reach the backend prediction route. Please try again.'
    );
  } finally {
    window.clearTimeout(timer);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error('The prediction endpoint returned an invalid response.');
  }

  if (!response.ok) {
    const errObj = data as { error?: unknown; message?: unknown } | null;
    const message =
      (typeof errObj?.error === 'string' && errObj.error.trim()) ||
      (typeof errObj?.message === 'string' && errObj.message.trim()) ||
      `Prediction request failed (HTTP ${response.status}).`;
    throw new Error(message);
  }

  if (
    !data ||
    typeof data !== 'object' ||
    typeof (data as PredictionResponse).predicted_career !== 'string' ||
    typeof (data as PredictionResponse).confidence !== 'number' ||
    !Number.isFinite((data as PredictionResponse).confidence) ||
    typeof (data as PredictionResponse).probabilities !== 'object' ||
    (data as PredictionResponse).probabilities === null
  ) {
    throw new Error(
      'The prediction response did not match the expected format.'
    );
  }

  const parsed = data as PredictionResponse;
  return {
    predicted_career: parsed.predicted_career,
    confidence: Math.min(1, Math.max(0, parsed.confidence)),
    probabilities: parsed.probabilities,
  };
}

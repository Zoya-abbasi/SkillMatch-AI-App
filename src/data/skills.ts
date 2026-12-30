export type SkillCategory =
  | 'Programming'
  | 'Web'
  | 'Data & AI'
  | 'Systems & Tools';

export const SKILL_CATEGORIES: readonly SkillCategory[] = [
  'Programming',
  'Web',
  'Data & AI',
  'Systems & Tools',
] as const;

export const ALL_SKILLS = [
  'Python',
  'Java',
  'JavaScript',
  'C++',
  'SQL',
  'HTML',
  'CSS',
  'React',
  'Node.js',
  'Machine Learning',
  'Deep Learning',
  'Data Analysis',
  'Statistics',
  'Mathematics',
  'Data Visualization',
  'Cybersecurity',
  'Networking',
  'Linux',
  'Cloud Computing',
  'Git',
] as const;

export type SkillName = (typeof ALL_SKILLS)[number];

export interface SkillDefinition {
  name: SkillName;
  mcpKey: McpSkillKey;
  category: SkillCategory;
  description: string;
}

export const MCP_SKILL_KEYS = [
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

export type McpSkillKey = (typeof MCP_SKILL_KEYS)[number];

export const SKILL_DEFINITIONS: readonly SkillDefinition[] = [
  // Programming
  { name: 'Python', mcpKey: 'python', category: 'Programming', description: 'Scripting, APIs & AI workflows' },
  { name: 'Java', mcpKey: 'java', category: 'Programming', description: 'Enterprise & backend systems' },
  { name: 'JavaScript', mcpKey: 'javascript', category: 'Programming', description: 'Interactive web & server logic' },
  { name: 'C++', mcpKey: 'cpp', category: 'Programming', description: 'High-performance & systems code' },
  { name: 'SQL', mcpKey: 'sql', category: 'Programming', description: 'Relational queries & data modeling' },

  // Web
  { name: 'HTML', mcpKey: 'html', category: 'Web', description: 'Semantic document structure' },
  { name: 'CSS', mcpKey: 'css', category: 'Web', description: 'Responsive layouts & styling' },
  { name: 'React', mcpKey: 'react', category: 'Web', description: 'Component-driven interfaces' },
  { name: 'Node.js', mcpKey: 'nodejs', category: 'Web', description: 'Event-driven server runtime' },

  // Data & AI
  { name: 'Machine Learning', mcpKey: 'machine_learning', category: 'Data & AI', description: 'Predictive models & training' },
  { name: 'Deep Learning', mcpKey: 'deep_learning', category: 'Data & AI', description: 'Neural networks & representation' },
  { name: 'Data Analysis', mcpKey: 'data_analysis', category: 'Data & AI', description: 'Cleaning, exploration & insights' },
  { name: 'Statistics', mcpKey: 'statistics', category: 'Data & AI', description: 'Probability, tests & inference' },
  { name: 'Mathematics', mcpKey: 'mathematics', category: 'Data & AI', description: 'Linear algebra & calculus' },
  { name: 'Data Visualization', mcpKey: 'data_visualization', category: 'Data & AI', description: 'Charts, dashboards & storytelling' },

  // Systems & Tools
  { name: 'Cybersecurity', mcpKey: 'cybersecurity', category: 'Systems & Tools', description: 'Threat defense & risk audits' },
  { name: 'Networking', mcpKey: 'networking', category: 'Systems & Tools', description: 'Protocols, routing & DNS' },
  { name: 'Linux', mcpKey: 'linux', category: 'Systems & Tools', description: 'Shell, processes & servers' },
  { name: 'Cloud Computing', mcpKey: 'cloud_computing', category: 'Systems & Tools', description: 'Scalable infrastructure & deploy' },
  { name: 'Git', mcpKey: 'git', category: 'Systems & Tools', description: 'Version control & collaboration' },
] as const;

export const CAREERS = [
  'AI Engineer',
  'Machine Learning Engineer',
  'Data Scientist',
  'Data Analyst',
  'Web Developer',
  'Backend Developer',
  'Cybersecurity Analyst',
  'Software Engineer',
] as const;

export type CareerName = (typeof CAREERS)[number];

/**
 * Commonly expected skills per career used strictly for the
 * "Skill Gap" general guidance panel (not model output).
 */
export const CAREER_EXPECTED_SKILLS: Record<string, readonly SkillName[]> = {
  'AI Engineer': [
    'Python',
    'Machine Learning',
    'Deep Learning',
    'Mathematics',
    'Statistics',
    'Cloud Computing',
    'Git',
    'Linux',
  ],
  'Machine Learning Engineer': [
    'Python',
    'Machine Learning',
    'Deep Learning',
    'Statistics',
    'Mathematics',
    'SQL',
    'Cloud Computing',
    'Git',
    'Linux',
  ],
  'Data Scientist': [
    'Python',
    'SQL',
    'Data Analysis',
    'Statistics',
    'Mathematics',
    'Machine Learning',
    'Data Visualization',
    'Git',
  ],
  'Data Analyst': [
    'SQL',
    'Data Analysis',
    'Data Visualization',
    'Statistics',
    'Python',
    'Mathematics',
  ],
  'Web Developer': [
    'HTML',
    'CSS',
    'JavaScript',
    'React',
    'Node.js',
    'Git',
    'SQL',
  ],
  'Backend Developer': [
    'Node.js',
    'Python',
    'Java',
    'SQL',
    'Linux',
    'Cloud Computing',
    'Git',
    'Networking',
  ],
  'Cybersecurity Analyst': [
    'Cybersecurity',
    'Networking',
    'Linux',
    'Python',
    'Cloud Computing',
    'SQL',
  ],
  'Software Engineer': [
    'Python',
    'Java',
    'JavaScript',
    'C++',
    'SQL',
    'Git',
    'Linux',
    'Cloud Computing',
  ],
};

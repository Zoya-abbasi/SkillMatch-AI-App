import {
  Activity,
  BarChart3,
  Brain,
  Briefcase,
  Cloud,
  Code2,
  Coffee,
  Cpu,
  Database,
  FileCode2,
  GitBranch,
  Globe,
  Layers,
  Layout,
  LineChart,
  Network,
  Palette,
  Server,
  Shield,
  Sigma,
  Terminal,
  TrendingUp,
} from 'lucide-react';
import type { SkillName } from '../data/skills';

interface SkillIconProps {
  skill: SkillName;
  className?: string;
}

export function SkillIcon({ skill, className = 'w-5 h-5' }: SkillIconProps) {
  switch (skill) {
    case 'Python':
      return <Code2 className={className} aria-hidden="true" />;
    case 'Java':
      return <Coffee className={className} aria-hidden="true" />;
    case 'JavaScript':
      return <FileCode2 className={className} aria-hidden="true" />;
    case 'C++':
      return <Cpu className={className} aria-hidden="true" />;
    case 'SQL':
      return <Database className={className} aria-hidden="true" />;
    case 'HTML':
      return <Layout className={className} aria-hidden="true" />;
    case 'CSS':
      return <Palette className={className} aria-hidden="true" />;
    case 'React':
      return <Layers className={className} aria-hidden="true" />;
    case 'Node.js':
      return <Server className={className} aria-hidden="true" />;
    case 'Machine Learning':
      return <Brain className={className} aria-hidden="true" />;
    case 'Deep Learning':
      return <Activity className={className} aria-hidden="true" />;
    case 'Data Analysis':
      return <LineChart className={className} aria-hidden="true" />;
    case 'Statistics':
      return <TrendingUp className={className} aria-hidden="true" />;
    case 'Mathematics':
      return <Sigma className={className} aria-hidden="true" />;
    case 'Data Visualization':
      return <BarChart3 className={className} aria-hidden="true" />;
    case 'Cybersecurity':
      return <Shield className={className} aria-hidden="true" />;
    case 'Networking':
      return <Network className={className} aria-hidden="true" />;
    case 'Linux':
      return <Terminal className={className} aria-hidden="true" />;
    case 'Cloud Computing':
      return <Cloud className={className} aria-hidden="true" />;
    case 'Git':
      return <GitBranch className={className} aria-hidden="true" />;
  }
}

interface CareerIconProps {
  career: string;
  className?: string;
}

export function CareerIcon({ career, className = 'w-6 h-6' }: CareerIconProps) {
  switch (career) {
    case 'AI Engineer':
      return <Brain className={className} aria-hidden="true" />;
    case 'Machine Learning Engineer':
      return <Cpu className={className} aria-hidden="true" />;
    case 'Data Scientist':
      return <LineChart className={className} aria-hidden="true" />;
    case 'Data Analyst':
      return <BarChart3 className={className} aria-hidden="true" />;
    case 'Web Developer':
      return <Globe className={className} aria-hidden="true" />;
    case 'Backend Developer':
      return <Server className={className} aria-hidden="true" />;
    case 'Cybersecurity Analyst':
      return <Shield className={className} aria-hidden="true" />;
    case 'Software Engineer':
      return <Code2 className={className} aria-hidden="true" />;
    default:
      return <Briefcase className={className} aria-hidden="true" />;
  }
}

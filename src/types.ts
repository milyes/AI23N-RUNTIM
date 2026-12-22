export type TerminalTheme = 'cyberpunk' | 'matrix' | 'synthwave' | 'amber' | 'dracula' | 'cobalt' | 'monochrome';

export type AIAgentId =
  | 'GEMINI-CORE-20.6'
  | 'MILYES-CORE'
  | 'CYBER-CYPHER'
  | 'CODE-SMITH'
  | 'MATRIX-ORACLE'
  | 'KALI-GHOST'
  | 'Z-CORE-MYTHOS'
  | 'IA22-LOGIC'
  | 'Z-CORE-H202'
  | 'Z-CORE-CLAUDE-F5'
  | 'Z-GHOST-TREKER-LTE'
  | 'NEURAL-FORENSIC'
  | 'QUANTUM-SENTINEL'
  | 'NANS-AUTO-AGENT'
  | 'PROMPT-SYNAPSE-V4'
  | 'POLYGLOT-TRANSLATOR'
  | 'DATA-VISUALIZER-AI';

export interface AIAgent {
  id: AIAgentId;
  name: string;
  role: string;
  avatar: string;
  description: string;
  color: string;
  badge: string;
  category?: 'core' | 'security' | 'dev' | 'quantum' | 'specialized';
}

export type LineType = 'input' | 'output' | 'error' | 'system' | 'ai' | 'warning' | 'success' | 'banner' | 'code' | 'table';

export interface TerminalLine {
  id: string;
  type: LineType;
  content: string;
  timestamp: string;
  agent?: AIAgentId;
  command?: string;
  isStreaming?: boolean;
  executionTimeMs?: number;
  smartAnalysis?: {
    analysis: string;
    suggestions: string[];
    explanation?: string;
    source?: 'ai' | 'heuristic';
  };
}

export interface TerminalTab {
  id: string;
  title: string;
  history: TerminalLine[];
  currentDir: string;
  commandHistory: string[];
  historyIndex: number;
  activeAgent: AIAgentId;
  autoAI: boolean;
}

export interface VFSNode {
  name: string;
  type: 'file' | 'dir';
  content?: string;
  size?: number;
  updatedAt: string;
  children?: Record<string, VFSNode>;
  permissions?: string;
}

export interface SystemMetrics {
  cpuUsage: number;
  ramUsage: number;
  ramTotal: number;
  gpuUsage: number;
  networkRx: number;
  networkTx: number;
  activeProcesses: ProcessInfo[];
  uptime: number;
}

export interface ProcessInfo {
  pid: number;
  name: string;
  cpu: number;
  mem: number;
  status: 'RUNNING' | 'SLEEP' | 'IDLE';
}

export interface QuickPreset {
  id: string;
  category: 'Security' | 'AI Chat' | 'Coding' | 'System' | 'Matrix';
  label: string;
  command: string;
  description: string;
  iconName: string;
}

export interface ConversationEntry {
  id: string;
  timestamp: string;
  agent: AIAgentId;
  prompt: string;
  response: string;
}

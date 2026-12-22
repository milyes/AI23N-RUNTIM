import { AIAgentId } from '../types';
import { vfsEngine } from './vfs';

export interface AIPromptTraceEntry {
  id: string;
  timestamp: string;
  agent: AIAgentId;
  prompt: string;
  response: string;
  executionTimeMs: number;
  modelUsed?: string;
  promptTokens?: number;
  outputTokens?: number;
  totalTokens?: number;
  systemInstructionSnippet?: string;
  status: 'SUCCESS' | 'ERROR' | 'FALLBACK';
  errorMessage?: string;
}

const TRACER_STORAGE_KEY = 'milyes_ai_prompt_traces_v1';

class PromptTracerStore {
  private traces: AIPromptTraceEntry[] = [];
  private listeners: Set<(traces: AIPromptTraceEntry[]) => void> = new Set();

  constructor() {
    this.load();
  }

  private load(): void {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem(TRACER_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          this.traces = parsed;
        }
      }
    } catch (e) {
      console.warn('[PromptTracerStore] Failed to load trace history:', e);
    }
  }

  private save(): void {
    if (typeof window === 'undefined') return;
    try {
      // Keep up to 100 recent traces to avoid storage limits
      const toSave = this.traces.slice(-100);
      localStorage.setItem(TRACER_STORAGE_KEY, JSON.stringify(toSave));
    } catch (e) {
      console.warn('[PromptTracerStore] Failed to save trace history:', e);
    }
  }

  private notify(): void {
    this.save();
    this.listeners.forEach((listener) => listener([...this.traces]));
  }

  public subscribe(listener: (traces: AIPromptTraceEntry[]) => void): () => void {
    this.listeners.add(listener);
    listener([...this.traces]);
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getTraces(): AIPromptTraceEntry[] {
    return [...this.traces];
  }

  public recordTrace(entry: Omit<AIPromptTraceEntry, 'id' | 'timestamp'> & { id?: string; timestamp?: string }): AIPromptTraceEntry {
    const fullEntry: AIPromptTraceEntry = {
      id: entry.id || `trace_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: entry.timestamp || new Date().toISOString(),
      agent: entry.agent,
      prompt: entry.prompt,
      response: entry.response,
      executionTimeMs: entry.executionTimeMs,
      modelUsed: entry.modelUsed || 'gemini-3.6-flash',
      promptTokens: entry.promptTokens ?? Math.ceil((entry.prompt || '').length / 3.8),
      outputTokens: entry.outputTokens ?? Math.ceil((entry.response || '').length / 3.8),
      totalTokens: entry.totalTokens ?? (
        (entry.promptTokens ?? Math.ceil((entry.prompt || '').length / 3.8)) +
        (entry.outputTokens ?? Math.ceil((entry.response || '').length / 3.8))
      ),
      systemInstructionSnippet: entry.systemInstructionSnippet,
      status: entry.status || 'SUCCESS',
      errorMessage: entry.errorMessage,
    };

    this.traces.unshift(fullEntry); // Add newest at top
    this.notify();
    return fullEntry;
  }

  public clearTraces(): void {
    this.traces = [];
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(TRACER_STORAGE_KEY);
      } catch (e) {
        // ignore
      }
    }
    this.notify();
  }

  public exportTracesToJson(
    currentDir?: string,
    filename?: string
  ): { success: boolean; filename: string; jsonContent: string; count: number } {
    const dateStr = new Date().toISOString().slice(0, 10);
    const finalFilename = filename || `milyes_ai_prompt_trace_${dateStr}.json`;

    const exportData = {
      app: 'MILYES-IA AI Prompt Tracer & Inspector',
      version: '4.0.9',
      exportDate: new Date().toISOString(),
      traceCount: this.traces.length,
      traces: this.traces,
    };

    const jsonContent = JSON.stringify(exportData, null, 2);

    // Save to VFS if currentDir is provided
    if (currentDir) {
      vfsEngine.write(currentDir, finalFilename, jsonContent);
    }

    try {
      const blob = new Blob([jsonContent], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = finalFilename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      return {
        success: true,
        filename: finalFilename,
        jsonContent,
        count: this.traces.length,
      };
    } catch (e) {
      return {
        success: false,
        filename: finalFilename,
        jsonContent,
        count: this.traces.length,
      };
    }
  }
}

export const promptTracerStore = new PromptTracerStore();

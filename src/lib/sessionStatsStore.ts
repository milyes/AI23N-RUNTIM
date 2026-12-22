/**
 * MILYES-IA Terminal Session Stats Tracker
 * Tracks real-time session metrics:
 * - Tokens used (estimated based on input/output character counts ~1 token / 4 chars)
 * - Total commands executed
 * - Total AI queries executed
 * - Cumulative & Average response time for AI queries (ms)
 */

export interface SessionStats {
  tokensUsed: number;
  totalCommandsExecuted: number;
  aiQueriesCount: number;
  totalAiResponseTimeMs: number;
  averageAiResponseTimeMs: number;
  sessionStartTime: number;
}

const STORAGE_KEY = 'milyes_session_stats_v1';

class SessionStatsStore {
  private stats: SessionStats = {
    tokensUsed: 0,
    totalCommandsExecuted: 0,
    aiQueriesCount: 0,
    totalAiResponseTimeMs: 0,
    averageAiResponseTimeMs: 0,
    sessionStartTime: Date.now(),
  };

  private listeners: Set<(stats: SessionStats) => void> = new Set();

  constructor() {
    this.load();
  }

  private load(): void {
    if (typeof window === 'undefined') return;
    try {
      const stored = sessionStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object') {
          this.stats = { ...this.stats, ...parsed };
        }
      }
    } catch (e) {
      console.warn('[SessionStatsStore] Failed to load session stats:', e);
    }
  }

  private save(): void {
    if (typeof window === 'undefined') return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this.stats));
    } catch (e) {
      console.warn('[SessionStatsStore] Failed to save session stats:', e);
    }
  }

  private notify(): void {
    this.save();
    this.listeners.forEach((listener) => listener({ ...this.stats }));
  }

  public subscribe(listener: (stats: SessionStats) => void): () => void {
    this.listeners.add(listener);
    // Call immediately with current value
    listener({ ...this.stats });
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getStats(): SessionStats {
    return { ...this.stats };
  }

  /**
   * Record a command execution
   */
  public recordCommandExecution(commandStr?: string): void {
    this.stats.totalCommandsExecuted += 1;
    this.notify();
  }

  /**
   * Record an AI query completion and calculate token count & duration
   */
  public recordAIQuery(prompt: string, responseOutput: string, durationMs: number): void {
    const promptTokens = Math.ceil((prompt || '').length / 3.8);
    const outputTokens = Math.ceil((responseOutput || '').length / 3.8);
    const totalQueryTokens = promptTokens + outputTokens;

    this.stats.tokensUsed += totalQueryTokens;
    this.stats.aiQueriesCount += 1;
    this.stats.totalAiResponseTimeMs += durationMs;
    this.stats.averageAiResponseTimeMs = Math.round(
      this.stats.totalAiResponseTimeMs / this.stats.aiQueriesCount
    );

    this.notify();
  }

  /**
   * Directly add tokens if known
   */
  public addTokens(count: number): void {
    if (count > 0) {
      this.stats.tokensUsed += count;
      this.notify();
    }
  }

  /**
   * Reset stats for a new session
   */
  public resetSession(): void {
    this.stats = {
      tokensUsed: 0,
      totalCommandsExecuted: 0,
      aiQueriesCount: 0,
      totalAiResponseTimeMs: 0,
      averageAiResponseTimeMs: 0,
      sessionStartTime: Date.now(),
    };
    if (typeof window !== 'undefined') {
      try {
        sessionStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        // ignore
      }
    }
    this.notify();
  }
}

export const sessionStatsStore = new SessionStatsStore();

/**
 * MILYES-IA Terminal Command Frequency Cache
 * LocalStorage-backed cache tracking command execution frequencies and timestamps
 * for smart tab-completion ranking and predictive autocompletion.
 */

const STORAGE_KEY = 'nsp_terminal_command_frequency_v1';

export interface CommandFrequencyEntry {
  count: number;
  lastUsed: number;
}

export type FrequencyMap = Record<string, CommandFrequencyEntry>;

class CommandFrequencyCache {
  private cache: FrequencyMap = {};
  private isLoaded: boolean = false;

  constructor() {
    this.load();
  }

  private load(): void {
    if (typeof window === 'undefined') return;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && typeof parsed === 'object') {
          this.cache = parsed;
        }
      }
    } catch (e) {
      console.warn('[FrequencyCache] Error loading command frequency cache:', e);
      this.cache = {};
    }
    this.isLoaded = true;
  }

  private save(): void {
    if (typeof window === 'undefined') return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.cache));
    } catch (e) {
      console.warn('[FrequencyCache] Error saving command frequency cache:', e);
    }
  }

  /**
   * Record a command execution. Normalize spaces and track frequency.
   */
  public recordExecution(rawCmd: string): void {
    if (!rawCmd) return;
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    if (!this.isLoaded) this.load();

    const lower = trimmed.toLowerCase();
    const now = Date.now();

    // 1. Record full command
    if (!this.cache[lower]) {
      this.cache[lower] = { count: 1, lastUsed: now };
    } else {
      this.cache[lower] = {
        count: this.cache[lower].count + 1,
        lastUsed: now
      };
    }

    // 2. Also record base command name if full command contains arguments
    const baseCmd = lower.split(' ')[0];
    if (baseCmd && baseCmd !== lower) {
      if (!this.cache[baseCmd]) {
        this.cache[baseCmd] = { count: 1, lastUsed: now };
      } else {
        this.cache[baseCmd] = {
          count: this.cache[baseCmd].count + 1,
          lastUsed: now
        };
      }
    }

    this.save();
  }

  /**
   * Get execution count for a command string
   */
  public getCount(cmd: string): number {
    if (!cmd) return 0;
    if (!this.isLoaded) this.load();
    const lower = cmd.trim().toLowerCase();
    return this.cache[lower]?.count || 0;
  }

  /**
   * Get full frequency stats for a command string
   */
  public getStats(cmd: string): CommandFrequencyEntry | undefined {
    if (!cmd) return undefined;
    if (!this.isLoaded) this.load();
    const lower = cmd.trim().toLowerCase();
    return this.cache[lower];
  }

  /**
   * Get all cached frequency entries
   */
  public getAll(): FrequencyMap {
    if (!this.isLoaded) this.load();
    return { ...this.cache };
  }

  /**
   * Get top N most executed commands
   */
  public getTopCommands(limit: number = 10): Array<{ command: string; count: number; lastUsed: number }> {
    if (!this.isLoaded) this.load();
    return Object.entries(this.cache)
      .map(([command, data]) => ({ command, count: data.count, lastUsed: data.lastUsed }))
      .sort((a, b) => b.count - a.count || b.lastUsed - a.lastUsed)
      .slice(0, limit);
  }

  /**
   * Clear frequency cache
   */
  public clear(): void {
    this.cache = {};
    if (typeof window !== 'undefined') {
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch (e) {
        // ignore
      }
    }
  }
}

export const commandFrequencyCache = new CommandFrequencyCache();

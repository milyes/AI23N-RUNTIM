import { AIAgentId } from '../types';

export interface AISettings {
  // Model & Engine
  model: 'gemini-3.7-flash' | 'gemini-flash-latest' | 'gemini-3.1-flash-lite' | 'gemini-3.1-pro-preview';
  thinkingLevel: 'AUTO' | 'HIGH' | 'LOW' | 'MINIMAL';
  temperature: number; // 0.0 to 2.0
  topP: number; // 0.1 to 1.0
  topK: number; // 1 to 100
  maxOutputTokens: number; // 512 to 8192
  customSystemInstruction: string;

  // AI Behaviors
  autoAI: boolean;
  smartErrorDiagnostic: boolean;
  multiAgentConsensus: boolean;
  streamOutput: boolean;

  // Audio & Voice TTS
  audioEnabled: boolean;
  soundVolume: number; // 0.0 to 1.0
  ttsVoice: 'Kore' | 'Puck' | 'Zephyr' | 'Fenrir' | 'Charon';
  ttsAutoSpeak: boolean;

  // Display & UX
  fontSize: 'sm' | 'base' | 'lg' | 'xl';
  terminalFont: 'fira-code' | 'jetbrains-mono' | 'courier-new' | 'source-code-pro' | 'share-tech-mono' | 'monospace';
  crtScanlines: boolean;
  crtGlow: boolean;
  matrixRainSpeed: 'slow' | 'medium' | 'fast';
  showExecutionTime: boolean;
  showTimestamps: boolean;

  // Privacy & Compliance
  privacyFipsMode: boolean;
  rgpdEuAiActCompliance: boolean;
}

export interface TerminalFontOption {
  id: AISettings['terminalFont'];
  name: string;
  cssFamily: string;
  description: string;
  badge?: string;
}

export const TERMINAL_FONT_OPTIONS: TerminalFontOption[] = [
  {
    id: 'fira-code',
    name: 'Fira Code',
    cssFamily: "'Fira Code', monospace",
    description: 'Ligatures de programmation modernes, rendu net et haute lisibilité',
    badge: 'Populaire'
  },
  {
    id: 'jetbrains-mono',
    name: 'JetBrains Mono',
    cssFamily: "'JetBrains Mono', monospace",
    description: 'Typographie conçue spécialement pour les développeurs, œil étendu',
    badge: 'Recommandé'
  },
  {
    id: 'courier-new',
    name: 'Courier New',
    cssFamily: "'Courier New', Courier, monospace",
    description: 'Style machine à écrire rétro, espacement mécanique traditionnel',
    badge: 'Classique'
  },
  {
    id: 'source-code-pro',
    name: 'Source Code Pro',
    cssFamily: "'Source Code Pro', monospace",
    description: 'Équilibre parfait conçu par Adobe pour les environnements de code',
    badge: 'Adobe'
  },
  {
    id: 'share-tech-mono',
    name: 'Share Tech Mono',
    cssFamily: "'Share Tech Mono', monospace",
    description: 'Esthétique sci-fi cybernétique et affichage console militaire',
    badge: 'Cyber'
  },
  {
    id: 'monospace',
    name: 'Système par défaut',
    cssFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
    description: 'Police à chasse fixe native du système d\'exploitation',
    badge: 'Défaut'
  }
];

export function getTerminalFontFamily(fontId: AISettings['terminalFont']): string {
  const found = TERMINAL_FONT_OPTIONS.find((f) => f.id === fontId);
  return found ? found.cssFamily : "'Fira Code', monospace";
}

export const DEFAULT_AI_SETTINGS: AISettings = {
  model: 'gemini-3.7-flash',
  thinkingLevel: 'AUTO',
  temperature: 0.7,
  topP: 0.95,
  topK: 64,
  maxOutputTokens: 4096,
  customSystemInstruction: '',

  autoAI: false,
  smartErrorDiagnostic: true,
  multiAgentConsensus: false,
  streamOutput: true,

  audioEnabled: true,
  soundVolume: 0.8,
  ttsVoice: 'Kore',
  ttsAutoSpeak: false,

  fontSize: 'sm',
  terminalFont: 'fira-code',
  crtScanlines: false,
  crtGlow: true,
  matrixRainSpeed: 'medium',
  showExecutionTime: true,
  showTimestamps: true,

  privacyFipsMode: true,
  rgpdEuAiActCompliance: true,
};

const STORAGE_KEY = 'milyes_ia_settings_v4';

class SettingsManager {
  private settings: AISettings;
  private listeners: Array<(settings: AISettings) => void> = [];

  constructor() {
    this.settings = this.loadFromStorage();
  }

  private loadFromStorage(): AISettings {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { ...DEFAULT_AI_SETTINGS, ...parsed };
      }
    } catch (e) {
      console.warn('Failed to load AI settings from localStorage:', e);
    }
    return { ...DEFAULT_AI_SETTINGS };
  }

  public getSettings(): AISettings {
    return { ...this.settings };
  }

  public updateSettings(partial: Partial<AISettings>): AISettings {
    this.settings = { ...this.settings, ...partial };
    this.saveToStorage();
    this.notifyListeners();
    return { ...this.settings };
  }

  public updateSetting<K extends keyof AISettings>(key: K, value: AISettings[K]): AISettings {
    this.settings[key] = value;
    this.saveToStorage();
    this.notifyListeners();
    return { ...this.settings };
  }

  public set<K extends keyof AISettings>(key: K, value: AISettings[K]): AISettings {
    this.settings[key] = value;
    this.saveToStorage();
    this.notifyListeners();
    return { ...this.settings };
  }

  public get<K extends keyof AISettings>(key: K): AISettings[K] {
    return this.settings[key];
  }

  public resetToDefaults(): AISettings {
    this.settings = { ...DEFAULT_AI_SETTINGS };
    this.saveToStorage();
    this.notifyListeners();
    return { ...this.settings };
  }

  private saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.settings));
    } catch (e) {
      console.warn('Failed to save AI settings to localStorage:', e);
    }
  }

  public subscribe(callback: (settings: AISettings) => void): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  private notifyListeners() {
    for (const listener of this.listeners) {
      try {
        listener({ ...this.settings });
      } catch (e) {
        console.error('Settings listener error:', e);
      }
    }
  }
}

export const settingsManager = new SettingsManager();

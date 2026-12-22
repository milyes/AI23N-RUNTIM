export interface Macro {
  id: string;
  name: string;
  description?: string;
  triggerKey?: string; // e.g. "Alt+1", "Alt+M", "Ctrl+Alt+R"
  commands: string[];
  createdAt: string;
  updatedAt: string;
  runCount: number;
}

export interface RecordingState {
  isRecording: boolean;
  name: string;
  description: string;
  triggerKey: string;
  commands: string[];
  startTime?: number;
}

const STORAGE_KEY = 'milyes_terminal_macros_v1';

export const DEFAULT_MACROS: Macro[] = [
  {
    id: 'macro-sys-audit',
    name: 'audit_system',
    description: 'Bilan complet du système: métriques, VFS et diagnostic',
    triggerKey: 'Alt+1',
    commands: [
      'sysinfo',
      'ls -la',
      'top',
      'ai Effectue un bilan rapide des ressources et de la mémoire'
    ],
    createdAt: new Date().toLocaleDateString('fr-FR'),
    updatedAt: new Date().toLocaleDateString('fr-FR'),
    runCount: 3,
  },
  {
    id: 'macro-quick-build',
    name: 'clean_build',
    description: 'Nettoyage et compilation du projet',
    triggerKey: 'Alt+2',
    commands: [
      'clear',
      'ls /src',
      'compile'
    ],
    createdAt: new Date().toLocaleDateString('fr-FR'),
    updatedAt: new Date().toLocaleDateString('fr-FR'),
    runCount: 5,
  },
  {
    id: 'macro-ai-security',
    name: 'sec_scan',
    description: 'Scan de sécurité et vérification de la licence NSP-LAW',
    triggerKey: 'Alt+3',
    commands: [
      'nsp',
      'ai Analyse les autorisations de sécurité du projet',
      'script'
    ],
    createdAt: new Date().toLocaleDateString('fr-FR'),
    updatedAt: new Date().toLocaleDateString('fr-FR'),
    runCount: 2,
  }
];

let globalRecordingState: RecordingState = {
  isRecording: false,
  name: '',
  description: '',
  triggerKey: '',
  commands: [],
};

export function getMacros(): Macro[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_MACROS));
      return DEFAULT_MACROS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_MACROS;
  } catch (err) {
    console.error('Erreur lors du chargement des macros depuis localStorage:', err);
    return DEFAULT_MACROS;
  }
}

export function saveMacros(macros: Macro[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(macros));
  } catch (err) {
    console.error('Erreur lors de la sauvegarde des macros dans localStorage:', err);
  }
}

export function addOrUpdateMacro(macroData: Omit<Macro, 'id' | 'createdAt' | 'updatedAt' | 'runCount'> & { id?: string }): Macro {
  const current = getMacros();
  const now = new Date().toLocaleDateString('fr-FR');
  
  if (macroData.id) {
    const existingIndex = current.findIndex(m => m.id === macroData.id);
    if (existingIndex !== -1) {
      const updatedMacro: Macro = {
        ...current[existingIndex],
        ...macroData,
        updatedAt: now,
      };
      current[existingIndex] = updatedMacro;
      saveMacros(current);
      return updatedMacro;
    }
  }

  const newMacro: Macro = {
    id: `macro-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    name: macroData.name.trim().toLowerCase().replace(/[^a-z0-9_\-]/g, '_'),
    description: macroData.description || 'Macro personnalisée',
    triggerKey: macroData.triggerKey || '',
    commands: macroData.commands || [],
    createdAt: now,
    updatedAt: now,
    runCount: 0,
  };

  const updated = [newMacro, ...current];
  saveMacros(updated);
  return newMacro;
}

export function deleteMacro(id: string): Macro[] {
  const current = getMacros();
  const updated = current.filter(m => m.id !== id);
  saveMacros(updated);
  return updated;
}

export function incrementMacroRunCount(id: string): void {
  const current = getMacros();
  const index = current.findIndex(m => m.id === id);
  if (index !== -1) {
    current[index].runCount += 1;
    saveMacros(current);
  }
}

export function getMacroByNameOrTrigger(searchTerm: string): Macro | undefined {
  const current = getMacros();
  const term = searchTerm.trim().toLowerCase();
  return current.find(m => 
    m.name.toLowerCase() === term || 
    (m.triggerKey && m.triggerKey.toLowerCase() === term)
  );
}

// RECORDING ENGINE HELPERS
export function isMacroRecording(): boolean {
  return globalRecordingState.isRecording;
}

export function getRecordingState(): RecordingState {
  return { ...globalRecordingState };
}

export function startMacroRecording(name: string, description: string = '', triggerKey: string = ''): RecordingState {
  const cleanName = name.trim().toLowerCase().replace(/[^a-z0-9_\-]/g, '_') || `macro_${Date.now().toString().slice(-4)}`;
  globalRecordingState = {
    isRecording: true,
    name: cleanName,
    description: description || 'Macro enregistrée en direct',
    triggerKey,
    commands: [],
    startTime: Date.now(),
  };
  return { ...globalRecordingState };
}

export function recordCommandStep(command: string): void {
  if (!globalRecordingState.isRecording) return;
  const trimmed = command.trim();
  // Filter out macro control commands to prevent recursive loops
  if (trimmed.startsWith('macro') || trimmed.startsWith('rec')) return;
  globalRecordingState.commands.push(trimmed);
}

export function stopMacroRecording(): Macro | null {
  if (!globalRecordingState.isRecording) return null;
  
  const state = { ...globalRecordingState };
  globalRecordingState = {
    isRecording: false,
    name: '',
    description: '',
    triggerKey: '',
    commands: [],
  };

  if (state.commands.length === 0) {
    return null;
  }

  return addOrUpdateMacro({
    name: state.name,
    description: state.description,
    triggerKey: state.triggerKey,
    commands: state.commands,
  });
}

export function cancelMacroRecording(): void {
  globalRecordingState = {
    isRecording: false,
    name: '',
    description: '',
    triggerKey: '',
    commands: [],
  };
}

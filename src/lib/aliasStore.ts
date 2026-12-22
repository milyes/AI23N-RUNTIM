export const DEFAULT_ALIASES: Record<string, string> = {
  ll: 'ls -la',
  la: 'ls -a',
  cls: 'clear',
  sys: 'sysinfo',
  top: 'sysinfo',
  req: 'requetes',
  cmd: 'commandes',
  drive: 'gdrive',
  bm: 'bookmark',
  rec: 'record',
};

export const ALIAS_STORAGE_KEY = 'milyes_terminal_aliases';

export interface AliasExportPayload {
  app: string;
  version: string;
  exportDate: string;
  count: number;
  aliases: Record<string, string>;
}

export function loadAliasesFromStorage(): Record<string, string> {
  try {
    const saved = localStorage.getItem(ALIAS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && typeof parsed === 'object') {
        return parsed;
      }
    }
  } catch (e) {
    console.error('Failed to load aliases from localStorage:', e);
  }
  return { ...DEFAULT_ALIASES };
}

export function saveAliasesToStorage(aliases: Record<string, string>): void {
  try {
    localStorage.setItem(ALIAS_STORAGE_KEY, JSON.stringify(aliases));
  } catch (e) {
    console.error('Failed to save aliases to localStorage:', e);
  }
}

export function exportAliasesToJson(
  aliases: Record<string, string>,
  filename?: string
): { success: boolean; filename: string; jsonContent: string; count: number } {
  const exportData: AliasExportPayload = {
    app: 'MILYES-IA Terminal Super Emulator',
    version: '4.0.9',
    exportDate: new Date().toISOString(),
    count: Object.keys(aliases).length,
    aliases,
  };

  const jsonContent = JSON.stringify(exportData, null, 2);
  const dateStr = new Date().toISOString().slice(0, 10);
  const finalFilename = filename || `milyes_aliases_${dateStr}.json`;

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
      count: Object.keys(aliases).length,
    };
  } catch (e: any) {
    return {
      success: false,
      filename: finalFilename,
      jsonContent,
      count: Object.keys(aliases).length,
    };
  }
}

export function importAliasesFromJson(
  jsonInput: string,
  currentAliases: Record<string, string>,
  mode: 'merge' | 'replace' = 'merge'
): { success: boolean; count: number; updatedAliases: Record<string, string>; message: string } {
  try {
    const parsed = JSON.parse(jsonInput);
    let extractedAliases: Record<string, string> = {};

    if (parsed && typeof parsed === 'object') {
      if (parsed.aliases && typeof parsed.aliases === 'object') {
        extractedAliases = parsed.aliases;
      } else {
        // Direct key-value object map
        Object.entries(parsed).forEach(([k, v]) => {
          if (typeof v === 'string') {
            extractedAliases[k] = v;
          }
        });
      }
    }

    const keys = Object.keys(extractedAliases);
    if (keys.length === 0) {
      return {
        success: false,
        count: 0,
        updatedAliases: currentAliases,
        message: 'Aucun alias valide trouvé dans le fichier JSON.',
      };
    }

    const updatedAliases =
      mode === 'replace'
        ? { ...extractedAliases }
        : { ...currentAliases, ...extractedAliases };

    saveAliasesToStorage(updatedAliases);

    return {
      success: true,
      count: keys.length,
      updatedAliases,
      message: `${keys.length} alias ${mode === 'replace' ? 'remplacés' : 'fusionnés'} avec succès. Total: ${Object.keys(updatedAliases).length} alias.`,
    };
  } catch (err: any) {
    return {
      success: false,
      count: 0,
      updatedAliases: currentAliases,
      message: `Erreur d'analyse JSON: ${err.message || 'Format invalide'}`,
    };
  }
}

export function resetAliasesToDefault(): Record<string, string> {
  saveAliasesToStorage(DEFAULT_ALIASES);
  return { ...DEFAULT_ALIASES };
}

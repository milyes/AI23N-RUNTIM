export interface SmartCommandAnalysis {
  analysis: string;
  suggestions: string[];
  explanation: string;
  source: 'ai' | 'heuristic';
}

// Local instant heuristic rules for ultra-fast offline fallback
const COMMON_TYPOS: Record<string, string> = {
  'sl': 'ls',
  'cta': 'cat',
  'act': 'cat',
  'dc': 'cd',
  'mkrdir': 'mkdir',
  'rmdir': 'rm',
  'helpp': 'help',
  'hel': 'help',
  'clea': 'clear',
  'cleer': 'clear',
  'cls': 'clear',
  'versio': 'version',
  'whoam': 'whoami',
  'hisotry': 'history',
  'scriptt': 'script',
  'pdw': 'pwd',
  'up': 'upload',
  'down': 'download',
  'compil': 'compile',
  'buildd': 'build',
  'req': 'requetes',
};

export function getLocalHeuristicAnalysis(
  failedCommand: string,
  errorMessage: string,
  currentDir: string,
  vfsItems: Array<{ name: string; type: 'file' | 'dir' }> = []
): SmartCommandAnalysis | null {
  const trimmed = failedCommand.trim();
  if (!trimmed) return null;

  const parts = trimmed.split(' ');
  const firstWord = parts[0].toLowerCase();

  // Check common typos
  if (COMMON_TYPOS[firstWord]) {
    const correctedCmd = [COMMON_TYPOS[firstWord], ...parts.slice(1)].join(' ');
    return {
      analysis: `Faute de frappe détectée dans '${firstWord}'.`,
      suggestions: [correctedCmd],
      explanation: `Did you mean '${COMMON_TYPOS[firstWord]}'?`,
      source: 'heuristic',
    };
  }

  // Check cat missing argument
  if (firstWord === 'cat' && parts.length === 1) {
    const files = vfsItems.filter((i) => i.type === 'file').map((f) => f.name);
    const topFiles = files.slice(0, 3).map((f) => `cat ${f}`);
    return {
      analysis: `La commande 'cat' nécessite au moins un nom de fichier.`,
      suggestions: topFiles.length > 0 ? topFiles : ['cat welcome.txt'],
      explanation: `Specifiez un fichier à afficher (ex: cat welcome.txt).`,
      source: 'heuristic',
    };
  }

  // Check cd non-existent folder
  if (firstWord === 'cd' && parts.length > 1) {
    const target = parts[1];
    const dirs = vfsItems.filter((i) => i.type === 'dir').map((d) => d.name);
    const suggestions = dirs.map((d) => `cd ${d}`);
    suggestions.unshift(`mkdir ${target}`, `ls`);
    return {
      analysis: `Le dossier '${target}' n'existe pas dans ${currentDir}.`,
      suggestions: suggestions.slice(0, 3),
      explanation: `Créez le dossier avec 'mkdir ${target}' ou naviguez vers un dossier existant.`,
      source: 'heuristic',
    };
  }

  // Check write syntax
  if (firstWord === 'write' && parts.length < 3) {
    return {
      analysis: `Syntaxe 'write' incomplète.`,
      suggestions: [`write test.txt Bonjour le monde!`],
      explanation: `Usage requis: write <fichier> <contenu_texte>`,
      source: 'heuristic',
    };
  }

  return null;
}

export async function analyzeCommandFailureViaAI(
  failedCommand: string,
  errorMessage: string,
  currentDir: string,
  vfsItems: Array<{ name: string; type: 'file' | 'dir' }> = []
): Promise<SmartCommandAnalysis> {
  // First, check local heuristic
  const localAnalysis = getLocalHeuristicAnalysis(failedCommand, errorMessage, currentDir, vfsItems);

  try {
    const response = await fetch('/api/terminal/analyze-error', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        failedCommand,
        errorMessage,
        currentDir,
        vfsItems,
      }),
    });

    if (response.ok) {
      const data = await response.json();
      if (data && data.analysis && Array.isArray(data.suggestions)) {
        return {
          analysis: data.analysis,
          suggestions: data.suggestions,
          explanation: data.explanation || '',
          source: 'ai',
        };
      }
    }
  } catch (err) {
    console.warn('[SmartCommandAnalyzer] AI analysis fetch failed, falling back to local heuristic:', err);
  }

  // Fallback to local heuristic or generic response
  if (localAnalysis) return localAnalysis;

  return {
    analysis: `Commande non reconnue ou échec d'exécution pour '${failedCommand}'.`,
    suggestions: ['help', 'ls', `ai Comment utiliser la commande ${failedCommand}?`],
    explanation: `Saisissez 'help' pour voir la liste des commandes système supportées.`,
    source: 'heuristic',
  };
}

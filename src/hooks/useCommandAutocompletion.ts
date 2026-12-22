import React, { useState, useMemo, useCallback, useRef } from 'react';
import { vfsEngine } from '../lib/vfs';
import { pluginManager } from '../lib/pluginManager';
import { commandFrequencyCache } from '../lib/commandFrequencyCache';
import { soundEngine } from '../lib/audio';
import { VFSNode } from '../types';

export { useTerminalTabCompletion } from './useTerminalTabCompletion';
export type { TabSuggestionItem, UseTerminalTabCompletionProps } from './useTerminalTabCompletion';

export interface CommandDefinition {
  cmd: string;
  category: 'IA Core' | 'Système' | 'VFS & Fichiers' | 'Hexa & Stream' | 'Plugins & Outils' | 'Automatisation' | 'Matériel & Cloud' | 'Shell Core';
  detail: string;
  popularityScore: number;
}

export const BUILTIN_COMMAND_DEFINITIONS: CommandDefinition[] = [
  // Hexa Scellée V1.1 & Sovereign Live Streaming
  { cmd: 'sahbi', category: 'Hexa & Stream', detail: 'Hexa Scellée V1.1 : Doctrine souveraine Milyes-IA & protocole streaming direct BEIN 1 HF', popularityScore: 560 },
  { cmd: 'bein', category: 'Hexa & Stream', detail: 'Ouvrir le flux live stream BEIN 1 HF (HLS 1080p60 ultra basse latence / PiP)', popularityScore: 550 },
  { cmd: 'tv', category: 'Hexa & Stream', detail: 'Portail TV souverain et flux multimédia haute définition', popularityScore: 420 },
  { cmd: 'stream', category: 'Hexa & Stream', detail: 'Lancer le lecteur de streaming vidéo avec support PiP', popularityScore: 410 },
  { cmd: 'vfs_bin.html', category: 'Hexa & Stream', detail: 'Exécuter et inspecter le lecteur souverain HTML5 / HLS', popularityScore: 400 },
  { cmd: 'bin_html', category: 'Hexa & Stream', detail: 'Fichier VFS exécutable du lecteur multimédia souverain', popularityScore: 390 },

  // Shell Core & Navigation
  { cmd: 'help', category: 'Shell Core', detail: 'Afficher l\'aide générale et le catalogue de toutes les commandes disponibles', popularityScore: 540 },
  { cmd: 'clear', category: 'Shell Core', detail: 'Effacer l\'écran du terminal actif et réinitialiser la vue', popularityScore: 530 },
  { cmd: 'man', category: 'Shell Core', detail: 'Consulter le manuel officiel détaillé d\'une commande (ex: man ai, man alias)', popularityScore: 500 },
  { cmd: 'history', category: 'Shell Core', detail: 'Consulter l\'historique chronologique des commandes exécutées', popularityScore: 460 },
  { cmd: 'pwd', category: 'Shell Core', detail: 'Afficher le chemin absolu du répertoire VFS de travail courant', popularityScore: 450 },
  { cmd: 'theme', category: 'Shell Core', detail: 'Changer le thème visuel (cyberpunk, matrix, cobalt, synthwave, dracula, amber)', popularityScore: 470 },
  { cmd: 'version', category: 'Shell Core', detail: 'Afficher la version du noyau et de l\'environnement souverain MILYES-IA', popularityScore: 420 },
  { cmd: 'whoami', category: 'Shell Core', detail: 'Afficher l\'identité de l\'agent actif et du profil utilisateur connecté', popularityScore: 420 },
  { cmd: 'banner', category: 'Shell Core', detail: 'Réafficher la bannière de bienvenue et logos souverains MILYES-IA', popularityScore: 400 },
  { cmd: 'stats', category: 'Shell Core', detail: 'Afficher les statistiques de session en direct (tokens, commandes, latence)', popularityScore: 440 },

  // AI Core & Cognitive Suite
  { cmd: 'ai', category: 'IA Core', detail: 'Interroger le moteur d\'intelligence artificielle Gemini (ou "ai <votre question>")', popularityScore: 550 },
  { cmd: 'agents', category: 'IA Core', detail: 'Lister ou sélectionner l\'un des 17 agents spécialisés de la plateforme', popularityScore: 490 },
  { cmd: 'ai-reason', category: 'IA Core', detail: 'Raisonnement délibératif approfondi multi-étapes (Thinking Level: HIGH)', popularityScore: 460 },
  { cmd: 'ai-audit', category: 'IA Core', detail: 'Audit de sécurité forensique, détection de CVE et conformité RGPD', popularityScore: 450 },
  { cmd: 'ai-codegen', category: 'IA Core', detail: 'Synthèse de code haute précision (TypeScript, Python, Shell, React)', popularityScore: 450 },
  { cmd: 'ai-optimize', category: 'IA Core', detail: 'Méta-ingénierie et optimisation de prompts avec retour critique', popularityScore: 440 },
  { cmd: 'ai-plan', category: 'IA Core', detail: 'Génération de roadmap technique et de plans d\'exécution modulaires', popularityScore: 440 },
  { cmd: 'ai-benchmark', category: 'IA Core', detail: 'Benchmark de latence et vitesse d\'inférence des modèles Gemini', popularityScore: 430 },
  { cmd: 'ai-model', category: 'IA Core', detail: 'Consulter ou modifier le modèle de fondation Gemini actif', popularityScore: 430 },
  { cmd: 'ia22', category: 'IA Core', detail: 'Protocole d\'induction logique formelle et quantique IA-22', popularityScore: 410 },
  { cmd: 'ia22_logic', category: 'IA Core', detail: 'Console d\'évaluation de propositions logiques formelles IA-22', popularityScore: 400 },
  { cmd: 'claude-f5', category: 'IA Core', detail: 'Agent souverain de résonance cognitive Claude F5', popularityScore: 390 },
  { cmd: 'inter', category: 'IA Core', detail: 'Mode interactif délibératif d\'agents synthétiques', popularityScore: 380 },
  { cmd: 'zcore', category: 'IA Core', detail: 'Noyau de calcul tensoriel décentralisé Z-Core', popularityScore: 380 },
  { cmd: 'z-ghost', category: 'IA Core', detail: 'Noyau furtif Z-Ghost LTE & traceur de télémétrie réseau', popularityScore: 380 },

  // Système & Configuration
  { cmd: 'sysinfo', category: 'Système', detail: 'Métriques matérielles en temps réel (RAM, CPU, stockage VFS, audio)', popularityScore: 510 },
  { cmd: 'settings', category: 'Système', detail: 'Ouvrir la modale de configuration des paramètres IA (température, topP)', popularityScore: 480 },
  { cmd: 'config', category: 'Système', detail: 'Gérer les hyperparamètres de l\'IA (config get, config set, config reset)', popularityScore: 470 },
  { cmd: 'top', category: 'Système', detail: 'Moniteur temps réel des processus et threads de l\'environnement', popularityScore: 460 },
  { cmd: 'benchmark', category: 'Système', detail: 'Lancer la suite complète de benchmarks (VFS, CLI, mémoire, IA)', popularityScore: 440 },
  { cmd: 'matrix', category: 'Système', detail: 'Activer ou désactiver l\'animation de pluie numérique Matrix', popularityScore: 450 },
  { cmd: 'split', category: 'Système', detail: 'Diviser le terminal en vue double panneau côte à côte (splitview)', popularityScore: 460 },
  { cmd: 'vsplit', category: 'Système', detail: 'Basculer l\'affichage en 2 fenêtres terminales verticales indépendantes', popularityScore: 430 },
  { cmd: 'syncscroll', category: 'Système', detail: 'Activer / désactiver la synchronisation du défilement des 2 panneaux', popularityScore: 430 },
  { cmd: 'time', category: 'Système', detail: 'Mesurer le temps d\'exécution précis d\'une commande (ex: time ls)', popularityScore: 410 },

  // VFS & Fichiers
  { cmd: 'ls', category: 'VFS & Fichiers', detail: 'Lister les fichiers et répertoires présents dans le VFS courant', popularityScore: 520 },
  { cmd: 'cat', category: 'VFS & Fichiers', detail: 'Afficher le contenu textuel d\'un fichier du VFS (ex: cat welcome.txt)', popularityScore: 510 },
  { cmd: 'cd', category: 'VFS & Fichiers', detail: 'Changer le répertoire de travail courant dans le VFS (ex: cd /home)', popularityScore: 510 },
  { cmd: 'tree', category: 'VFS & Fichiers', detail: 'Afficher l\'arborescence récursive complète de l\'ensemble des fichiers VFS', popularityScore: 480 },
  { cmd: 'mkdir', category: 'VFS & Fichiers', detail: 'Créer un nouveau répertoire dans le VFS (ex: mkdir mon_dossier)', popularityScore: 460 },
  { cmd: 'rm', category: 'VFS & Fichiers', detail: 'Supprimer un fichier ou un dossier du VFS (ex: rm note.txt)', popularityScore: 450 },
  { cmd: 'touch', category: 'VFS & Fichiers', detail: 'Créer un fichier vide ou actualiser son horodatage (ex: touch app.js)', popularityScore: 440 },
  { cmd: 'cp', category: 'VFS & Fichiers', detail: 'Copier un fichier ou dossier vers un nouvel emplacement VFS', popularityScore: 430 },
  { cmd: 'mv', category: 'VFS & Fichiers', detail: 'Déplacer ou renommer un fichier ou dossier dans le VFS', popularityScore: 430 },
  { cmd: 'write', category: 'VFS & Fichiers', detail: 'Écrire ou écraser du texte dans un fichier VFS (ex: write test.txt salut)', popularityScore: 420 },
  { cmd: 'vfs', category: 'VFS & Fichiers', detail: 'Gérer la persistance et la sauvegarde locale VFS (vfs status, vfs save, vfs reset)', popularityScore: 460 },
  { cmd: 'upload', category: 'VFS & Fichiers', detail: 'Importer des fichiers depuis votre machine locale vers le VFS', popularityScore: 450 },
  { cmd: 'download', category: 'VFS & Fichiers', detail: 'Télécharger un fichier du VFS sur votre disque dur local', popularityScore: 440 },
  { cmd: 'export', category: 'VFS & Fichiers', detail: 'Exporter le VFS ou le journal de session terminal en fichier externe', popularityScore: 430 },
  { cmd: 'compile', category: 'VFS & Fichiers', detail: 'Compiler et packager un bundle de scripts VFS exécutable', popularityScore: 420 },

  // Automatisation & Scripts
  { cmd: 'record', category: 'Automatisation', detail: 'Enregistrer une séquence de commandes en macro shell (record macro <nom>)', popularityScore: 470 },
  { cmd: 'macro', category: 'Automatisation', detail: 'Gérer et exécuter les macros enregistrées dans le système', popularityScore: 460 },
  { cmd: 'run', category: 'Automatisation', detail: 'Exécuter un script shell (.sh) ou Python (.py) stocké dans le VFS', popularityScore: 480 },
  { cmd: 'bookmark', category: 'Automatisation', detail: 'Gérer les marque-pages de répertoires rapides (bookmark add, bookmark list)', popularityScore: 450 },
  { cmd: 'bm', category: 'Automatisation', detail: 'Raccourci rapide pour la commande bookmark', popularityScore: 440 },

  // Gestion des Alias
  { cmd: 'alias', category: 'Shell Core', detail: 'Créer ou lister les alias (alias nom="cmd", alias manager, alias export)', popularityScore: 510 },
  { cmd: 'unalias', category: 'Shell Core', detail: 'Supprimer un alias défini par l\'utilisateur (unalias <nom>)', popularityScore: 460 },

  // Plugins & Utilitaires
  { cmd: 'plugin', category: 'Plugins & Outils', detail: 'Gestionnaire des plugins JavaScript VFS (list, health, doctor, load, install)', popularityScore: 490 },
  { cmd: 'plugins', category: 'Plugins & Outils', detail: 'Afficher la liste et l\'état de santé de tous les plugins actifs', popularityScore: 480 },
  { cmd: 'marketplace', category: 'Plugins & Outils', detail: 'Ouvrir le catalogue et store de plugins communautaires vérifiés', popularityScore: 470 },
  { cmd: 'calc', category: 'Plugins & Outils', detail: 'Calculatrice scientifique intégrée (ex: calc 2^8 + sqrt(144))', popularityScore: 460 },
  { cmd: 'convert', category: 'Plugins & Outils', detail: 'Convertisseur d\'unités (longueur, vitesse, masse, température)', popularityScore: 440 },
  { cmd: 'base64', category: 'Plugins & Outils', detail: 'Encoder ou décoder des chaînes en Base64 (base64 encode / decode)', popularityScore: 430 },
  { cmd: 'sha256', category: 'Plugins & Outils', detail: 'Calculer l\'empreinte cryptographique SHA-256 d\'un texte', popularityScore: 430 },
  { cmd: 'rot13', category: 'Plugins & Outils', detail: 'Chiffrer ou déchiffrer avec l\'algorithme de substitution ROT-13', popularityScore: 400 },
  { cmd: 'cowsay', category: 'Plugins & Outils', detail: 'Générateur d\'annonces ASCII Cowsay stylisées pour terminal', popularityScore: 410 },
  { cmd: 'box', category: 'Plugins & Outils', detail: 'Encadrer un message dans une boîte ASCII art décorative', popularityScore: 400 },
  { cmd: 'weather', category: 'Plugins & Outils', detail: 'Consulter la météo en direct pour une ville (ex: weather Paris)', popularityScore: 430 },

  // Matériel & Cloud
  { cmd: 'z-puce', category: 'Matériel & Cloud', detail: 'Superviser le coprocesseur matériel Z-PUCE API et exécuter des batchs', popularityScore: 460 },
  { cmd: 'gdrive', category: 'Matériel & Cloud', detail: 'Intégration Google Drive (sauvegarde, synchronisation VFS, OAuth)', popularityScore: 450 },
  { cmd: 'drive', category: 'Matériel & Cloud', detail: 'Raccourci pour l\'intégration Google Drive', popularityScore: 440 }
];

export const BUILTIN_COMMANDS = BUILTIN_COMMAND_DEFINITIONS.map((def) => def.cmd);

export const COMMON_SUBCOMMANDS = [
  // Hexa Scellée V1.1 & Sovereign Commands
  { cmd: 'sahbi sa vfs_bin.html', detail: 'Hexa Scellée V1.1 : Doctrine Milyes-IA & Lancement Direct BEIN 1 HF', category: 'Hexa & Stream' },
  { cmd: 'sahbi doctrine', detail: 'Afficher la Doctrine souveraine Hexa Scellée V1.1', category: 'Hexa & Stream' },
  { cmd: 'bein', detail: 'Ouvrir le flux live stream BEIN 1 HF (HLS 1080p60 / PiP)', category: 'Hexa & Stream' },
  { cmd: 'cat vfs_bin.html', detail: 'Inspecter le code source HTML du lecteur souverain', category: 'Hexa & Stream' },
  { cmd: 'cat bin_html', detail: 'Inspecter le fichier VFS /home/milyes/bin_html', category: 'Hexa & Stream' },

  // AI Commands
  { cmd: 'ai-reason', detail: 'Raisonnement délibératif approfondi (Thinking Level: HIGH)', category: 'IA Core' },
  { cmd: 'ai-audit', detail: 'Audit de sécurité forensique, CVE et conformité RGPD', category: 'IA Core' },
  { cmd: 'ai-codegen', detail: 'Synthèse de code TypeScript/Python/Shell haute précision', category: 'IA Core' },
  { cmd: 'ai-optimize', detail: 'Perfectionnement et méta-ingénierie de prompt', category: 'IA Core' },
  { cmd: 'ai-plan', detail: 'Génération de roadmap et plan d\'exécution multi-étapes', category: 'IA Core' },
  { cmd: 'ai-benchmark', detail: 'Benchmark de latence et vitesse des modèles Gemini', category: 'IA Core' },
  { cmd: 'ai-model', detail: 'Consulter ou changer le modèle de fondation Gemini actif', category: 'IA Core' },
  { cmd: 'ai explain', detail: 'Demander une explication détaillée à l\'IA', category: 'IA Core' },
  { cmd: 'ai fix', detail: 'Résoudre un bogue ou corriger une erreur avec l\'IA', category: 'IA Core' },
  { cmd: 'ai code', detail: 'Générer du code source avec l\'IA', category: 'IA Core' },
  { cmd: 'agents list', detail: 'Lister les 17 agents spécialisés disponibles', category: 'IA Core' },
  { cmd: 'agents select', detail: 'Changer l\'agent actif (ex: agents select code_architect)', category: 'IA Core' },

  // System Settings & Config
  { cmd: 'settings', detail: 'Ouvrir la modale de configuration complète des paramètres IA', category: 'Système' },
  { cmd: 'config get', detail: 'Afficher la configuration IA active (temp, topP, tokens, police)', category: 'Système' },
  { cmd: 'config set terminalFont fira-code', detail: 'Changer la police terminal: Fira Code (Ligatures)', category: 'Système' },
  { cmd: 'config set terminalFont jetbrains-mono', detail: 'Changer la police terminal: JetBrains Mono (Dev)', category: 'Système' },
  { cmd: 'config set terminalFont courier-new', detail: 'Changer la police terminal: Courier New (Rétro)', category: 'Système' },
  { cmd: 'config set temperature 0.7', detail: 'Définir la température de créativité IA', category: 'Système' },
  { cmd: 'config set thinkingLevel HIGH', detail: 'Activer le mode de réflexion délibératif poussé', category: 'Système' },
  { cmd: 'config reset', detail: 'Réinitialiser tous les paramètres aux valeurs d\'usine', category: 'Système' },
  { cmd: 'config list', detail: 'Lister l\'ensemble des hyperparamètres configurables', category: 'Système' },

  // Plugin Subcommands
  { cmd: 'plugin marketplace', detail: 'Ouvrir le catalogue de plugins communautaires', category: 'Plugins & Outils' },
  { cmd: 'plugin list', detail: 'Lister tous les plugins JavaScript montés dans le VFS', category: 'Plugins & Outils' },
  { cmd: 'plugin health', detail: 'Bilan de santé diagnostic global (sondes, latence, intégrité)', category: 'Plugins & Outils' },
  { cmd: 'plugin health calc', detail: 'Bilan de santé diagnostic du plugin calc', category: 'Plugins & Outils' },
  { cmd: 'plugin doctor', detail: 'Vérifier la conformité sandbox et mémoire des plugins', category: 'Plugins & Outils' },
  { cmd: 'plugin install jwt-inspector', detail: 'Installer le plugin d\'inspection de tokens JWT', category: 'Plugins & Outils' },
  { cmd: 'plugin install pomodoro', detail: 'Installer le plugin de minuterie Pomodoro', category: 'Plugins & Outils' },
  { cmd: 'plugin install uuid-v4', detail: 'Installer le plugin de génération UUID', category: 'Plugins & Outils' },
  { cmd: 'plugin load /plugins/calc.js', detail: 'Monter le plugin Calculatrice & Convertisseur', category: 'Plugins & Outils' },
  { cmd: 'plugin load /plugins/crypto_tools.js', detail: 'Monter le plugin Outils Cryptographiques', category: 'Plugins & Outils' },
  { cmd: 'plugin load /plugins/ascii_art.js', detail: 'Monter le plugin ASCII Art & Cowsay', category: 'Plugins & Outils' },
  { cmd: 'plugin load /plugins/weather.js', detail: 'Monter le plugin Météo', category: 'Plugins & Outils' },
  { cmd: 'plugin info calc', detail: 'Afficher les métadonnées et commandes du plugin calc', category: 'Plugins & Outils' },
  { cmd: 'plugin create mon_plugin', detail: 'Créer un template de plugin JS dans /plugins', category: 'Plugins & Outils' },

  // Aliases Subcommands
  { cmd: 'alias list', detail: 'Afficher la liste de tous les alias actifs', category: 'Shell Core' },
  { cmd: 'alias export', detail: 'Exporter le dictionnaire d\'alias en fichier JSON', category: 'Shell Core' },
  { cmd: 'alias import', detail: 'Importer un dictionnaire d\'alias depuis un fichier JSON', category: 'Shell Core' },
  { cmd: 'alias manager', detail: 'Ouvrir le gestionnaire graphique interactif d\'alias', category: 'Shell Core' },

  // VFS Subcommands
  { cmd: 'vfs status', detail: 'Afficher le statut et statistiques de persistance VFS', category: 'VFS & Fichiers' },
  { cmd: 'vfs save', detail: 'Sauvegarder immédiatement l\'arborescence dans localStorage', category: 'VFS & Fichiers' },
  { cmd: 'vfs restore', detail: 'Restaurer l\'arborescence des fichiers depuis localStorage', category: 'VFS & Fichiers' },
  { cmd: 'vfs reset', detail: 'Réinitialiser le VFS aux fichiers par défaut d\'usine', category: 'VFS & Fichiers' },
  { cmd: 'vfs export', detail: 'Télécharger une archive JSON de sauvegarde complète du VFS', category: 'VFS & Fichiers' },

  // Macros
  { cmd: 'record macro deploy_routine', detail: 'Démarrer l\'enregistrement d\'une macro .sh', category: 'Automatisation' },
  { cmd: 'record stop', detail: 'Arrêter et sauvegarder la macro active dans le VFS', category: 'Automatisation' },
  { cmd: 'record cancel', detail: 'Annuler l\'enregistrement de macro en cours', category: 'Automatisation' },
  { cmd: 'record status', detail: 'Afficher le statut de l\'enregistrement de macro', category: 'Automatisation' },
  { cmd: 'run matrix_protocol.sh', detail: 'Exécuter un script shell depuis le VFS', category: 'Automatisation' },

  // Bookmarks
  { cmd: 'bookmark add', detail: 'Ajouter le dossier courant aux marque-pages rapides', category: 'Automatisation' },
  { cmd: 'bookmark list', detail: 'Afficher la liste des répertoires favoris', category: 'Automatisation' },

  // Man
  { cmd: 'man ls', detail: 'Manuel de la commande ls', category: 'Shell Core' },
  { cmd: 'man alias', detail: 'Manuel de la commande alias & gestionnaire GUI', category: 'Shell Core' },
  { cmd: 'man plugin', detail: 'Manuel de l\'architecture des plugins JS VFS', category: 'Shell Core' },
  { cmd: 'man ai', detail: 'Manuel des fonctions IA Gemini', category: 'Shell Core' },
  { cmd: 'man sysinfo', detail: 'Manuel des métriques système sysinfo', category: 'Shell Core' },
  { cmd: 'man sahbi', detail: 'Manuel de la Doctrine souveraine Hexa Scellée V1.1', category: 'Shell Core' }
];

export interface AutocompleteItem {
  id: string;
  text: string;
  displayLabel: string;
  type: 'command' | 'file' | 'directory' | 'history' | 'alias' | 'request' | 'subcommand';
  detail?: string;
  category?: string;
  aliasTarget?: string;
  frequencyCount?: number;
  score?: number;
}

/**
 * Standalone utility to suggest matching files and directories from VFS for a given path/prefix
 */
export function suggestVFSFiles(
  token: string,
  currentWorkingDir: string
): AutocompleteItem[] {
  let targetDir = currentWorkingDir;
  let filePrefix = token;
  let pathPrefix = '';

  if (token.includes('/')) {
    const lastSlashIdx = token.lastIndexOf('/');
    const dirPart = token.substring(0, lastSlashIdx + 1);
    filePrefix = token.substring(lastSlashIdx + 1);

    if (dirPart.startsWith('/')) {
      targetDir = dirPart;
      pathPrefix = dirPart;
    } else {
      targetDir = vfsEngine.resolvePath(currentWorkingDir, dirPart);
      pathPrefix = dirPart;
    }
  }

  const lsRes = vfsEngine.ls(targetDir);
  const items: AutocompleteItem[] = [];

  if (lsRes.success && lsRes.items) {
    const lowerPrefix = filePrefix.toLowerCase();

    lsRes.items.forEach((item: VFSNode) => {
      const itemLower = item.name.toLowerCase();
      if (!lowerPrefix || itemLower.startsWith(lowerPrefix) || itemLower.includes(lowerPrefix)) {
        const isDir = item.type === 'dir';
        const relativeCompletion = `${pathPrefix}${item.name}${isDir ? '/' : ''}`;

        let detailText = isDir ? 'Dossier VFS' : `Fichier VFS (${item.size ?? 0} o)`;
        if (!isDir) {
          if (item.name.endsWith('.js')) detailText = 'Module JS VFS';
          else if (item.name.endsWith('.py')) detailText = 'Script Python VFS';
          else if (item.name.endsWith('.sh')) detailText = 'Script Shell VFS';
          else if (item.name.endsWith('.json')) detailText = 'Document JSON VFS';
          else if (item.name.endsWith('.log')) detailText = 'Journal Système VFS';
          else if (item.name.endsWith('.code') || item.name.endsWith('.ia')) detailText = 'Noyau Quantique VFS';
          else if (item.name.endsWith('.txt') || item.name.endsWith('.md')) detailText = 'Document Texte VFS';
          else if (item.name.endsWith('.html')) detailText = 'Document HTML5 VFS';
        }

        items.push({
          id: `vfs-${targetDir}-${item.name}`,
          text: relativeCompletion,
          displayLabel: relativeCompletion,
          type: isDir ? 'directory' : 'file',
          detail: detailText,
          category: 'VFS & Fichiers',
          score: itemLower.startsWith(lowerPrefix) ? 350 : 200
        });
      }
    });
  }

  // Sort: matching start first, directories first, then alphabetically
  items.sort((a, b) => {
    const aStarts = a.displayLabel.toLowerCase().startsWith(filePrefix.toLowerCase());
    const bStarts = b.displayLabel.toLowerCase().startsWith(filePrefix.toLowerCase());
    if (aStarts && !bStarts) return -1;
    if (!aStarts && bStarts) return 1;
    if (a.type === 'directory' && b.type !== 'directory') return -1;
    if (a.type !== 'directory' && b.type === 'directory') return 1;
    return a.displayLabel.localeCompare(b.displayLabel);
  });

  return items;
}

interface UseCommandAutocompletionProps {
  inputVal: string;
  setInputVal: (val: string | ((prev: string) => string)) => void;
  commandHistory: string[];
  aliases: Record<string, string>;
  currentDir: string;
}

export function useCommandAutocompletion({
  inputVal,
  setInputVal,
  commandHistory,
  aliases,
  currentDir,
}: UseCommandAutocompletionProps) {
  const [tabIndex, setTabIndex] = useState<number>(-1);
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);

  // Helper to resolve VFS path suggestions for any directory or argument
  const resolveVFSCompletions = useCallback((
    lastArg: string,
    baseCommand: string,
    currentWorkingDir: string
  ): AutocompleteItem[] => {
    const vfsItems = suggestVFSFiles(lastArg, currentWorkingDir);
    return vfsItems.map((item) => {
      const fullCommandText = baseCommand
        ? `${baseCommand} ${item.displayLabel}`
        : item.displayLabel;

      return {
        ...item,
        text: fullCommandText
      };
    });
  }, []);

  // Compute structured matching suggestions prioritizing User Aliases & Built-in Commands
  const structuredSuggestions = useMemo<AutocompleteItem[]>(() => {
    const trimmedInput = inputVal.trim();
    const parts = inputVal.split(' ');
    const isMultiWord = parts.length > 1;
    const firstWord = parts[0].toLowerCase();
    const lastArg = parts[parts.length - 1];
    const baseCommand = isMultiWord ? parts.slice(0, -1).join(' ') : '';

    // Empty input: Return catalog of user-defined aliases first, then built-in commands
    if (!trimmedInput) {
      const emptyResults: AutocompleteItem[] = [];

      // 1. User Aliases (prominently displayed at top)
      Object.entries(aliases).forEach(([aliasKey, aliasCmd]) => {
        emptyResults.push({
          id: `alias-${aliasKey}`,
          text: aliasKey,
          displayLabel: aliasKey,
          type: 'alias',
          category: 'Alias Utilisateur',
          detail: `Alias utilisateur: '${aliasCmd}'`,
          aliasTarget: aliasCmd,
          score: 600
        });
      });

      // 2. Built-in Commands sorted by popularity
      BUILTIN_COMMAND_DEFINITIONS.forEach((cmdDef) => {
        emptyResults.push({
          id: `cmd-${cmdDef.cmd}`,
          text: cmdDef.cmd,
          displayLabel: cmdDef.cmd,
          type: 'command',
          category: cmdDef.category,
          detail: cmdDef.detail,
          score: cmdDef.popularityScore
        });
      });

      return emptyResults;
    }

    const lowerInput = trimmedInput.toLowerCase();
    const seenTexts = new Set<string>();
    const results: AutocompleteItem[] = [];

    // If typing an argument (after space) for a file-oriented command, resolve VFS files
    const isPathOrientedCommand = [
      'cat', 'cd', 'ls', 'tree', 'rm', 'mkdir', 'touch', 'cp', 'mv', 'write',
      'download', 'run', 'python', 'node', 'sh', 'open', 'source', 'vfs'
    ].includes(firstWord);

    if (isMultiWord && isPathOrientedCommand) {
      const vfsMatches = resolveVFSCompletions(lastArg, baseCommand, currentDir);
      vfsMatches.forEach((vItem) => {
        if (!seenTexts.has(vItem.text)) {
          seenTexts.add(vItem.text);
          results.push(vItem);
        }
      });
      return results;
    }

    // Command position matching: Check Aliases and Built-in Commands
    const query = isMultiWord ? lowerInput : lowerInput;

    // 1. User Aliases Matching
    Object.entries(aliases).forEach(([aliasKey, aliasCmd]) => {
      const aLower = aliasKey.toLowerCase();
      if (aLower.startsWith(query) || aLower.includes(query)) {
        if (!seenTexts.has(aliasKey)) {
          seenTexts.add(aliasKey);
          const isPrefix = aLower.startsWith(query);
          results.push({
            id: `alias-${aliasKey}`,
            text: aliasKey,
            displayLabel: aliasKey,
            type: 'alias',
            category: 'Alias Utilisateur',
            detail: `Alias utilisateur: '${aliasCmd}'`,
            aliasTarget: aliasCmd,
            score: isPrefix ? 900 : 650
          });
        }
      }
    });

    // 2. Built-in Shell Commands Matching
    BUILTIN_COMMAND_DEFINITIONS.forEach((cmdDef) => {
      const cmdLower = cmdDef.cmd.toLowerCase();
      if (cmdLower.startsWith(query) || cmdLower.includes(query)) {
        if (!seenTexts.has(cmdDef.cmd)) {
          seenTexts.add(cmdDef.cmd);
          const isPrefix = cmdLower.startsWith(query);
          results.push({
            id: `cmd-${cmdDef.cmd}`,
            text: cmdDef.cmd,
            displayLabel: cmdDef.cmd,
            type: 'command',
            category: cmdDef.category,
            detail: cmdDef.detail,
            score: (isPrefix ? 800 : 500) + (cmdDef.popularityScore / 10)
          });
        }
      }
    });

    // 3. Common Subcommands & Actions
    COMMON_SUBCOMMANDS.forEach((subObj) => {
      const subLower = subObj.cmd.toLowerCase();
      if (subLower.startsWith(query) || subLower.includes(query)) {
        if (!seenTexts.has(subObj.cmd)) {
          seenTexts.add(subObj.cmd);
          const isPrefix = subLower.startsWith(query);
          results.push({
            id: `sub-${subObj.cmd}`,
            text: subObj.cmd,
            displayLabel: subObj.cmd,
            type: 'subcommand',
            category: subObj.category,
            detail: subObj.detail,
            score: isPrefix ? 600 : 400
          });
        }
      }
    });

    // 4. Dynamic Plugin Commands from VFS
    try {
      const pluginCmds = pluginManager.getAllCommands();
      pluginCmds.forEach((pCmd) => {
        const pLower = pCmd.name.toLowerCase();
        if (pLower.startsWith(query) || pLower.includes(query)) {
          if (!seenTexts.has(pCmd.name)) {
            seenTexts.add(pCmd.name);
            const isPrefix = pLower.startsWith(query);
            results.push({
              id: `plugin-${pCmd.name}`,
              text: pCmd.name,
              displayLabel: pCmd.name,
              type: 'command',
              category: 'Plugins & Outils',
              detail: `Plugin [${pCmd.pluginName}] : ${pCmd.description}`,
              score: isPrefix ? 620 : 420
            });
          }
        }
      });
    } catch (e) {
      // safe fallback
    }

    // 5. Relevant VFS files if matching prefix
    if (!isMultiWord) {
      const vfsMatches = resolveVFSCompletions(lastArg, '', currentDir);
      vfsMatches.forEach((vItem) => {
        if (!seenTexts.has(vItem.text)) {
          seenTexts.add(vItem.text);
          results.push({
            ...vItem,
            score: (vItem.score || 200) - 100
          });
        }
      });
    }

    // 6. Command History Matches
    commandHistory.slice().reverse().forEach((hCmd, idx) => {
      const trimmed = hCmd.trim();
      const hLower = trimmed.toLowerCase();
      if (trimmed && (hLower.startsWith(query) || hLower.includes(query))) {
        if (!seenTexts.has(trimmed)) {
          seenTexts.add(trimmed);
          results.push({
            id: `hist-${idx}-${trimmed}`,
            text: trimmed,
            displayLabel: trimmed,
            type: 'history',
            category: 'Historique',
            detail: 'Historique de session terminal',
            score: hLower.startsWith(query) ? 350 : 250
          });
        }
      }
    });

    // Apply frequency count bonus
    const scoredResults = results.map((item) => {
      const stats = commandFrequencyCache.getStats(item.text) || commandFrequencyCache.getStats(item.displayLabel);
      const freqCount = stats?.count || 0;
      let score = item.score || 100;

      // Exact match bonus
      if (item.text.toLowerCase() === lowerInput) {
        score += 800;
      }
      if (freqCount > 0) {
        score += freqCount * 30;
      }

      return {
        ...item,
        frequencyCount: freqCount,
        score
      };
    });

    // Sort descending by score
    scoredResults.sort((a, b) => (b.score || 0) - (a.score || 0));

    return scoredResults;
  }, [inputVal, aliases, commandHistory, currentDir, resolveVFSCompletions]);

  // Backward compatibility string list
  const suggestions = useMemo(() => {
    return structuredSuggestions.map((item) => item.text);
  }, [structuredSuggestions]);

  // Ghost suggestion (first match suffix for preview)
  const ghostSuggestion = useMemo(() => {
    if (!inputVal || suggestions.length === 0) return '';
    const topMatch = suggestions[0];
    if (topMatch.toLowerCase().startsWith(inputVal.toLowerCase())) {
      return topMatch.slice(inputVal.length);
    }
    return '';
  }, [inputVal, suggestions]);

  // Apply a selected suggestion
  const applySuggestion = useCallback((suggestion: string) => {
    const parts = inputVal.split(' ');
    let formattedText = '';

    if (parts.length > 1) {
      // Replace the token or command
      parts[0] = suggestion;
      formattedText = parts.join(' ');
    } else {
      formattedText = suggestion.endsWith('/') ? suggestion : `${suggestion} `;
    }

    setInputVal(formattedText);
    setShowSuggestions(false);
    setTabIndex(-1);
    soundEngine.playSuccess();
  }, [inputVal, setInputVal]);

  // Handle keyboard navigation (Tab, ArrowUp, ArrowDown, Enter, Escape, ArrowRight)
  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLInputElement>) => {
    // 1. Tab Key: Primary trigger for floating command & alias completion
    if (e.key === 'Tab') {
      e.preventDefault();

      if (structuredSuggestions.length === 0) {
        soundEngine.playBeep();
        return;
      }

      // If already open with suggestions: cycle through items
      if (showSuggestions && structuredSuggestions.length > 1) {
        if (e.shiftKey) {
          setTabIndex((prev) => (prev <= 0 ? structuredSuggestions.length - 1 : prev - 1));
        } else {
          setTabIndex((prev) => (prev + 1) % structuredSuggestions.length);
        }
        soundEngine.playKeyClick();
        return;
      }

      // If single unique match: complete directly
      if (structuredSuggestions.length === 1) {
        applySuggestion(structuredSuggestions[0].text);
        return;
      }

      // If not yet showing or showing first time: open floating list with first item highlighted
      setShowSuggestions(true);
      setTabIndex(0);
      soundEngine.playKeyClick();
      return;
    }

    // 2. Escape: Dismiss floating suggestion list
    if (e.key === 'Escape') {
      if (showSuggestions) {
        e.preventDefault();
        setShowSuggestions(false);
        setTabIndex(-1);
      }
      return;
    }

    // 3. Enter: Accept highlighted suggestion if floating list is open
    if (e.key === 'Enter') {
      if (showSuggestions && tabIndex >= 0 && tabIndex < structuredSuggestions.length) {
        e.preventDefault();
        applySuggestion(structuredSuggestions[tabIndex].text);
        return;
      }
      setShowSuggestions(false);
      setTabIndex(-1);
      return;
    }

    // 4. Arrow Down: Navigate downwards in suggestions
    if (e.key === 'ArrowDown') {
      if (showSuggestions && structuredSuggestions.length > 0) {
        e.preventDefault();
        setTabIndex((prev) => (prev + 1) % structuredSuggestions.length);
        return;
      }
    }

    // 5. Arrow Up: Navigate upwards in suggestions
    if (e.key === 'ArrowUp') {
      if (showSuggestions && structuredSuggestions.length > 0) {
        e.preventDefault();
        setTabIndex((prev) => (prev <= 0 ? structuredSuggestions.length - 1 : prev - 1));
        return;
      }
    }

    // 6. Arrow Right: Accept ghost completion preview
    if (e.key === 'ArrowRight') {
      const inputEl = e.currentTarget;
      if (inputEl.selectionStart === inputVal.length && ghostSuggestion) {
        e.preventDefault();
        applySuggestion(suggestions[0]);
        return;
      }
    }

    // Typing regular characters: update suggestions if open
    if (showSuggestions) {
      setTabIndex(-1);
    }
  }, [
    structuredSuggestions,
    showSuggestions,
    tabIndex,
    applySuggestion,
    inputVal,
    ghostSuggestion,
    suggestions
  ]);

  return {
    suggestions,
    structuredSuggestions,
    ghostSuggestion,
    showSuggestions,
    setShowSuggestions,
    tabIndex,
    setTabIndex,
    applySuggestion,
    handleKeyDown,
    resolveVFSCompletions
  };
}

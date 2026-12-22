export interface ManPage {
  name: string;
  section?: string;
  synopsis: string;
  description: string;
  options?: { flag: string; description: string }[];
  subcommands?: { name: string; description: string }[];
  examples?: string[];
  seeAlso?: string[];
}

export const MAN_PAGES: Record<string, ManPage> = {
  man: {
    name: 'man - Manuel d\'utilisation des commandes MILYES-IA',
    section: '1',
    synopsis: 'man [COMMANDE]',
    description: 'Affiche la page de manuel formatée et détaillée pour la commande spécifiée. Fournit la syntaxe, les options, les sous-commandes et des exemples d\'utilisation concrets.',
    examples: [
      'man ls',
      'man alias',
      'man z-puce',
      'man ai',
      'man gdrive',
    ],
    seeAlso: ['help', 'alias', 'sysinfo'],
  },

  ls: {
    name: 'ls - Lister le contenu des dossiers VFS',
    section: '1',
    synopsis: 'ls [RÉPERTOIRE]',
    description: 'Affiche la liste des fichiers et répertoires présents dans le système de fichiers virtuel (VFS). Affiche la taille, le type (fichier/dossier) et le nombre d\'éléments.',
    options: [
      { flag: '-l', description: 'Afficher la vue détaillée avec permissions et dates de modification.' },
      { flag: '-a', description: 'Inclure les fichiers masqués (commençant par .).' },
    ],
    examples: ['ls', 'ls /home', 'ls -l /logs'],
    seeAlso: ['tree', 'cd', 'pwd', 'cat'],
  },

  cd: {
    name: 'cd - Changer le répertoire de travail courant',
    section: '1',
    synopsis: 'cd [RÉPERTOIRE]',
    description: 'Déplace la navigation active dans le répertoire VFS spécifié. Utiliser ".." pour remonter d\'un niveau, ou "/" pour revenir à la racine.',
    examples: ['cd /home', 'cd ..', 'cd /'],
    seeAlso: ['pwd', 'ls', 'tree'],
  },

  pwd: {
    name: 'pwd - Afficher le chemin du répertoire courant',
    section: '1',
    synopsis: 'pwd',
    description: 'Imprime le chemin d\'accès absolu du répertoire de travail actuel dans le VFS.',
    examples: ['pwd'],
    seeAlso: ['cd', 'ls'],
  },

  cat: {
    name: 'cat - Lire et afficher le contenu d\'un fichier',
    section: '1',
    synopsis: 'cat <NOM_FICHIER>',
    description: 'Lit le contenu textuel d\'un fichier VFS et l\'affiche directement dans la console du terminal.',
    examples: ['cat script.js', 'cat /home/notes.txt'],
    seeAlso: ['write', 'ls', 'rm'],
  },

  write: {
    name: 'write - Écrire ou créer un fichier texte dans le VFS',
    section: '1',
    synopsis: 'write <NOM_FICHIER> <CONTENU>',
    description: 'Crée un nouveau fichier ou remplace le contenu d\'un fichier existant avec le texte spécifié.',
    examples: ['write config.json {"env":"prod"}', 'write notes.txt Rendez-vous à 14h'],
    seeAlso: ['cat', 'rm', 'ls'],
  },

  tree: {
    name: 'tree - Afficher l\'arborescence hiérarchique du VFS',
    section: '1',
    synopsis: 'tree [RÉPERTOIRE]',
    description: 'Génère une vue en arbre graphique de tous les sous-dossiers et fichiers à partir du répertoire indiqué.',
    examples: ['tree', 'tree /home'],
    seeAlso: ['ls', 'cd'],
  },

  rm: {
    name: 'rm - Supprimer un fichier ou un dossier VFS',
    section: '1',
    synopsis: 'rm <NOM_FICHIER_OU_DOSSIER>',
    description: 'Supprime définitivement un fichier ou un dossier du système de fichiers virtuel.',
    examples: ['rm old_log.txt', 'rm /temp/cache'],
    seeAlso: ['write', 'cat', 'ls'],
  },

  mkdir: {
    name: 'mkdir - Créer un nouveau répertoire VFS',
    section: '1',
    synopsis: 'mkdir <NOM_DOSSIER>',
    description: 'Crée un nouveau dossier vide dans le répertoire VFS courant.',
    examples: ['mkdir projects', 'mkdir /home/docs'],
    seeAlso: ['cd', 'ls', 'rm'],
  },

  touch: {
    name: 'touch - Créer un fichier vide ou rafraîchir son horodatage',
    section: '1',
    synopsis: 'touch <NOM_FICHIER>',
    description: 'Crée un nouveau fichier vide s\'il n\'existe pas, ou met à jour sa date de dernière modification dans le VFS avec persistance localStorage immédiate.',
    examples: ['touch script.py', 'touch /home/milyes/todo.txt'],
    seeAlso: ['write', 'cat', 'rm', 'vfs'],
  },

  cp: {
    name: 'cp - Copier des fichiers ou dossiers dans le VFS',
    section: '1',
    synopsis: 'cp <SOURCE> <DESTINATION>',
    description: 'Copie un fichier ou une arborescence de dossiers vers un nouvel emplacement dans le VFS.',
    examples: ['cp welcome.txt welcome_backup.txt', 'cp /plugins/calc.js /home/milyes/calc_copy.js'],
    seeAlso: ['mv', 'rm', 'ls'],
  },

  mv: {
    name: 'mv - Déplacer ou renommer un fichier ou dossier VFS',
    section: '1',
    synopsis: 'mv <SOURCE> <DESTINATION>',
    description: 'Déplace ou renomme un fichier ou un répertoire dans le système de fichiers virtuel.',
    examples: ['mv notes.txt draft.txt', 'mv script.sh /bin/script.sh'],
    seeAlso: ['cp', 'rm', 'ls'],
  },

  vfs: {
    name: 'vfs - Gestionnaire de persistance locale du système de fichiers',
    section: '1',
    synopsis: 'vfs <status|save|restore|reset|export|import|list-saved|autosave>',
    description: 'Contrôle la persistance locale (localStorage) du système de fichiers virtuel (VFS). Permet de sauvegarder vos fichiers de session, vérifier l\'espace utilisé, exporter des sauvegardes JSON ou réinitialiser le système.',
    subcommands: [
      { name: 'status / info', description: 'Afficher les métadonnées de stockage, la taille occupée et la date de dernière sauvegarde.' },
      { name: 'save / sync', description: 'Forcer une sauvegarde immédiate de l\'arborescence dans localStorage.' },
      { name: 'restore / load', description: 'Recharger l\'arborescence depuis le stockage local du navigateur.' },
      { name: 'reset [--force]', description: 'Réinitialiser le VFS à son état d\'usine et vider le stockage local.' },
      { name: 'export [fichier.json]', description: 'Générer et télécharger un fichier de sauvegarde JSON complet du VFS.' },
      { name: 'import <fichier.json>', description: 'Restaurer ou fusionner l\'arborescence depuis un fichier JSON.' },
      { name: 'list-saved', description: 'Lister tous les fichiers actuellement persistés avec leur taille.' },
      { name: 'autosave [on|off]', description: 'Activer ou désactiver la persistance automatique en temps réel.' },
    ],
    examples: [
      'vfs status',
      'vfs save',
      'vfs export backup_session.json',
      'vfs reset --force',
      'vfs list-saved'
    ],
    seeAlso: ['ls', 'tree', 'write', 'touch', 'download'],
  },

  alias: {
    name: 'alias - Gestionnaire d\'alias et raccourcis de commandes',
    section: '1',
    synopsis: 'alias [SOUS_COMMANDE] [CLÉ] [VALEUR]',
    description: 'Permet de créer, lister, supprimer, exporter et importer des alias de commandes personnalisés. Inclut un gestionnaire graphique (GUI).',
    subcommands: [
      { name: 'alias list', description: 'Afficher tous les alias actifs.' },
      { name: 'alias manager / alias gui', description: 'Ouvrir le gestionnaire graphique interactif d\'alias.' },
      { name: 'alias export [fichier.json]', description: 'Exporter le dictionnaire d\'alias au format JSON.' },
      { name: 'alias import [fichier.json]', description: 'Importer des alias depuis un fichier JSON.' },
      { name: 'alias reset', description: 'Réinitialiser les alias aux valeurs par défaut.' },
      { name: 'alias <nom>=<commande>', description: 'Définir un nouvel alias personnalisé.' },
    ],
    examples: [
      'alias manager',
      'alias ll="ls -l"',
      'alias export my_aliases.json',
      'alias import my_aliases.json',
    ],
    seeAlso: ['unalias', 'help'],
  },

  ai: {
    name: 'ai - Moteur d\'Intelligence Artificielle Google Gemini',
    section: '1',
    synopsis: 'ai <PROMPT> | ai explain <TEXTE> | ai fix <ERREUR> | ai code <BESOIN>',
    description: 'Interagit directement avec les modèles IA Gemini (ex: gemini-3.6-flash, MILYES-CORE) pour générer du code, expliquer des requêtes, ou corriger des bogues.',
    subcommands: [
      { name: 'ai explain <prompt>', description: 'Obtenir une explication pédagogique détaillée.' },
      { name: 'ai fix <erreur>', description: 'Analyser et proposer un correctif pour une erreur.' },
      { name: 'ai code <besoin>', description: 'Générer du code TypeScript/React/Bash.' },
    ],
    examples: [
      'ai Comment fonctionne le protocole SSH ?',
      'ai explain Les algorithmes de tri rapide',
      'ai code Écris une fonction de hachage SHA-256',
    ],
    seeAlso: ['agents', 'ia22', 'z-puce'],
  },

  'z-puce': {
    name: 'z-puce - Module d\'Accélération Matérielle Z-PUCE & Traitement par Batch',
    section: '1',
    synopsis: 'z-puce [status | batch | reconnect | config]',
    description: 'Gère le processeur d\'accélération matérielle Z-PUCE H2000. Permet le traitement en lots (batch processing) avec barre de progression en temps réel, contrôle de concurrence (1-10) et auto-reconnexion automatique.',
    subcommands: [
      { name: 'z-puce status', description: 'Afficher le statut du chip, fréquence horloge, et métriques de connexion.' },
      { name: 'z-puce batch security-scan', description: 'Lancer un batch de 8 audits de sécurité système.' },
      { name: 'z-puce batch data-crunch', description: 'Lancer un batch de 6 traitements de tenseurs de données.' },
      { name: 'z-puce batch code-audit', description: 'Lancer un batch de 5 audits automatiques de code.' },
      { name: 'z-puce batch <fichier.json>', description: 'Exécuter une file d\'attente personnalisée depuis un fichier VFS.' },
      { name: 'z-puce reconnect', description: 'Tester et rétablir manuellement le canal SPI/PCIe Z-PUCE.' },
      { name: 'z-puce config concurrency <1-10>', description: 'Ajuster le nombre de requêtes parallèles.' },
      { name: 'z-puce config reconnect <on|off>', description: 'Activer ou désactiver l\'auto-reconnexion.' },
    ],
    examples: [
      'z-puce status',
      'z-puce batch security-scan',
      'z-puce config concurrency 5',
      'z-puce reconnect',
    ],
    seeAlso: ['ai', 'sysinfo', 'benchmark'],
  },

  gdrive: {
    name: 'gdrive - Intégration Google Drive & Sauvegarde Cloud',
    section: '1',
    synopsis: 'gdrive [status | list | upload | export-session]',
    description: 'Interface de synchronisation avec Google Drive via OAuth 2.0. Permet le téléversement de fichiers VFS et l\'export des journaux de session sur le Cloud.',
    subcommands: [
      { name: 'gdrive status', description: 'Vérifier l\'état d\'authentification OAuth Google Drive.' },
      { name: 'gdrive list', description: 'Lister les fichiers disponibles sur le Google Drive connecté.' },
      { name: 'gdrive upload <fichier_vfs>', description: 'Téléverser un fichier local VFS vers Google Drive.' },
      { name: 'gdrive export-session', description: 'Exporter l\'historique complet de la session vers Google Drive.' },
    ],
    examples: ['gdrive status', 'gdrive list', 'gdrive upload notes.txt'],
    seeAlso: ['export', 'write', 'save'],
  },

  sysinfo: {
    name: 'sysinfo - Informations et Métriques Système',
    section: '1',
    synopsis: 'sysinfo',
    description: 'Affiche la fiche technique complète du système MILYES-IA, incluant le noyau, la mémoire VFS, la latence du réseau, et la licence de sécurité NETSECUREPRO.',
    examples: ['sysinfo'],
    seeAlso: ['top', 'benchmark', 'version'],
  },

  top: {
    name: 'top - Moniteur de Ressources Processeur & Mémoire',
    section: '1',
    synopsis: 'top',
    description: 'Affiche en direct l\'utilisation de la mémoire vive, de la charge processeur virtuelle et la liste des processus système en cours d\'exécution.',
    examples: ['top'],
    seeAlso: ['sysinfo', 'benchmark'],
  },

  matrix: {
    name: 'matrix - Animation Visuelle Terminal',
    section: '1',
    synopsis: 'matrix [stop]',
    description: 'Déclenche l\'effet de pluie numérique style "Matrix Digital Rain" dans l\'arrière-plan du terminal.',
    examples: ['matrix'],
    seeAlso: ['clear', 'top'],
  },

  agents: {
    name: 'agents - Sélecteur et Inspecteur d\'Agents IA',
    section: '1',
    synopsis: 'agents [list | select | info]',
    description: 'Permet de consulter la liste des agents IA configurés (ex: MILYES-CORE, Claude F5, Ghost Treker) et de basculer l\'agent actif.',
    subcommands: [
      { name: 'agents list', description: 'Lister les modèles et rôles d\'agents disponibles.' },
      { name: 'agents select <id>', description: 'Activer un agent spécifique pour les requêtes IA.' },
    ],
    examples: ['agents list', 'agents select MILYES-CORE'],
    seeAlso: ['ai', 'ia22'],
  },

  benchmark: {
    name: 'benchmark - Outil de Test de Performance Système',
    section: '1',
    synopsis: 'benchmark [run | summary | clear]',
    description: 'Exécute une batterie de tests d\'I/O VFS, de vitesse de parsing et de latence réseau pour mesurer le score de performance globale.',
    subcommands: [
      { name: 'benchmark run', description: 'Lancer un test de performance complet.' },
      { name: 'benchmark summary', description: 'Afficher le dernier rapport de benchmark.' },
    ],
    examples: ['benchmark run', 'benchmark summary'],
    seeAlso: ['sysinfo', 'top'],
  },

  bookmark: {
    name: 'bookmark - Gestionnaire de Marque-Pages VFS',
    section: '1',
    synopsis: 'bookmark [add | list | jump | remove]',
    description: 'Sauvegarde des répertoires ou fichiers fréquemment consultés sous forme de marque-pages pour un accès rapide.',
    subcommands: [
      { name: 'bookmark add [nom]', description: 'Ajouter le répertoire courant aux marque-pages.' },
      { name: 'bookmark list', description: 'Afficher la liste des marque-pages enregistrés.' },
      { name: 'bookmark jump <nom>', description: 'Se déplacer immédiatement vers un marque-page.' },
      { name: 'bookmark remove <nom>', description: 'Supprimer un marque-page.' },
    ],
    examples: ['bookmark add projets', 'bookmark list', 'bookmark jump projets'],
    seeAlso: ['cd', 'ls'],
  },

  macro: {
    name: 'macro - Enregistreur et Exécuteur de Séquences de Commandes',
    section: '1',
    synopsis: 'macro [record | stop | list | play | delete]',
    description: 'Permet d\'enregistrer une série de commandes saisies dans le terminal pour la réexécuter automatiquement à tout moment.',
    subcommands: [
      { name: 'macro record <nom>', description: 'Démarrer l\'enregistrement d\'une nouvelle macro.' },
      { name: 'macro stop', description: 'Arrêter l\'enregistrement en cours.' },
      { name: 'macro list', description: 'Afficher les macros sauvegardées.' },
      { name: 'macro play <nom>', description: 'Rejouer la séquence de la macro.' },
    ],
    examples: ['macro record setup', 'macro stop', 'macro play setup'],
    seeAlso: ['alias', 'history'],
  },

  export: {
    name: 'export - Exportation des Journaux de Session Terminal',
    section: '1',
    synopsis: 'export [txt | json | markdown | html]',
    description: 'Exporte l\'ensemble des lignes et commandes de la session active vers un fichier téléchargeable dans le format désiré.',
    options: [
      { flag: 'txt', description: 'Fichier texte brut (.txt)' },
      { flag: 'json', description: 'Structure JSON enrichie (.json)' },
      { flag: 'markdown', description: 'Document Markdown (.md)' },
      { flag: 'html', description: 'Rapport Web formaté (.html)' },
    ],
    examples: ['export txt', 'export json', 'export markdown'],
    seeAlso: ['gdrive', 'save', 'history'],
  },

  split: {
    name: 'split - Division de l\'Affichage du Terminal',
    section: '1',
    synopsis: 'split | vsplit | splitview',
    description: 'Divise la fenêtre de terminal active en deux panneaux indépendants pour le travail multi-tâches ou le suivi de logs.',
    examples: ['split', 'vsplit'],
    seeAlso: ['syncscroll', 'clear'],
  },

  history: {
    name: 'history - Historique des Commandes Exécutées',
    section: '1',
    synopsis: 'history [clear]',
    description: 'Affiche la liste chronologique de toutes les commandes saisies au cours de la session active avec leurs numéros d\'index.',
    examples: ['history', 'history clear'],
    seeAlso: ['macro', 'export'],
  },

  clear: {
    name: 'clear - Effacer le Contenu de la Console',
    section: '1',
    synopsis: 'clear',
    description: 'Vide le tampon d\'affichage du terminal pour libérer de l\'espace visuel.',
    examples: ['clear'],
    seeAlso: ['help'],
  },

  help: {
    name: 'help - Guide d\'Aide Rapide des Commandes CLI',
    section: '1',
    synopsis: 'help [COMMANDE]',
    description: 'Affiche un sommaire rapide des commandes disponibles. Pour une documentation complète, utiliser "man <commande>".',
    examples: ['help', 'help alias', 'man ls', 'man plugin'],
    seeAlso: ['man', 'sysinfo', 'plugin'],
  },

  plugin: {
    name: 'plugin - Architecture de Plugins & Modules JavaScript Dynamiques VFS',
    section: '1',
    synopsis: 'plugin [list | health [nom] | load <chemin|url> | unload <nom> | reload <nom> | info <nom> | create <nom> | url <url> | enable <nom> | disable <nom>]',
    description: 'Permet de lister, charger, évaluer, surveiller l\'état de santé et exécuter des modules JavaScript directement depuis le VFS (/plugins) ou une URL distante. Les plugins étendent dynamiquement les commandes du terminal avec isolation sandbox.',
    subcommands: [
      { name: 'plugin list / plugin ls', description: 'Lister tous les plugins installés/chargés avec leur statut, auteur, taille et commandes.' },
      { name: 'plugin health [nom] / doctor', description: 'Exécuter un bilan de santé technique complet (contrôle schéma, intégrité VFS, signatures commandes, latence sonde et sécurité sandbox).' },
      { name: 'plugin load <chemin|url>', description: 'Compiler et charger un fichier JavaScript (.js) présent dans le VFS ou le télécharger depuis une URL distante (ex: plugin load https://example.com/plugin.js).' },
      { name: 'plugin unload <nom>', description: 'Décharger un plugin et retirer ses commandes du terminal.' },
      { name: 'plugin reload <nom>', description: 'Recharger le plugin à chaud depuis son fichier source VFS.' },
      { name: 'plugin info <nom>', description: 'Afficher la description détaillée, les métadonnées, le bilan de santé et les commandes d\'un plugin.' },
      { name: 'plugin create <nom>', description: 'Générer un fichier modèle prêt à l\'emploi dans /plugins/<nom>.js.' },
      { name: 'plugin enable/disable <nom>', description: 'Activer ou désactiver temporairement un plugin.' },
      { name: 'plugin url <https://...>', description: 'Télécharger un module JS externe depuis une URL, l\'enregistrer dans /plugins/ et le monter.' }
    ],
    examples: [
      'plugin list',
      'plugin health',
      'plugin health calc',
      'plugin load /plugins/calc.js',
      'plugin load https://example.com/tools.js',
      'plugin load crypto_tools.js',
      'plugin create mon_outil',
      'plugin info calc',
      'calc 2^8 + sqrt(144)',
      'convert 100 km mi',
      'base64 encode Bonjour',
      'cowsay Super terminal !',
      'box TITRE Message important'
    ],
    seeAlso: ['man', 'script', 'alias', 'help', 'benchmark']
  },
};

/**
 * Helper to render a formatted ASCII Manual Page string for display in terminal output
 */
export function renderManPage(cmdName: string): string {
  const normalizedKey = cmdName.trim().toLowerCase();
  const page = MAN_PAGES[normalizedKey];

  if (!page) {
    // Check if there are close matches
    const available = Object.keys(MAN_PAGES).sort().join(', ');
    return `[!] Aucun manuel trouvé pour '${cmdName}'.\n💡 Manuels disponibles: ${available}\n👉 Essayez: man ls, man alias, man z-puce, man ai, man gdrive`;
  }

  let out = `================================================================\n`;
  out += `MANUEL DE COMMANDE: ${page.name.toUpperCase()} (Section ${page.section || '1'})\n`;
  out += `================================================================\n\n`;

  out += `SYNOPSIS:\n`;
  out += `  $ ${page.synopsis}\n\n`;

  out += `DESCRIPTION:\n`;
  out += `  ${page.description}\n\n`;

  if (page.subcommands && page.subcommands.length > 0) {
    out += `SOUS-COMMANDES ET OPTIONS DISPONIBLES:\n`;
    page.subcommands.forEach((sub) => {
      out += `  • ${sub.name.padEnd(32)} : ${sub.description}\n`;
    });
    out += `\n`;
  }

  if (page.options && page.options.length > 0) {
    out += `OPTIONS:\n`;
    page.options.forEach((opt) => {
      out += `  • ${opt.flag.padEnd(16)} : ${opt.description}\n`;
    });
    out += `\n`;
  }

  if (page.examples && page.examples.length > 0) {
    out += `EXEMPLES CONCRETS:\n`;
    page.examples.forEach((ex) => {
      out += `  $ ${ex}\n`;
    });
    out += `\n`;
  }

  if (page.seeAlso && page.seeAlso.length > 0) {
    out += `VOIR AUSSI:\n`;
    out += `  ${page.seeAlso.map((sa) => `man ${sa}`).join(' | ')}\n\n`;
  }

  out += `================================================================\n`;
  out += `NETSECUREPRO IA LEGAL DIVISION - MILYES-IA MANUAL PAGES (2026)`;

  return out;
}

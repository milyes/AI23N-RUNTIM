import { AIAgentId } from '../types';

export interface RequestOrCommandItem {
  id: string;
  type: 'command' | 'request';
  category: 'Systeme & Shell' | 'GEMINI Engine Core 20.6' | 'Securite & Audit' | 'Developpement' | 'Compilation & Packaging' | 'Matrice & Vision';
  title: string;
  commandOrQuery: string;
  description: string;
  tags: string[];
  recommendedAgent?: AIAgentId;
}

export const REQUEST_COMMAND_LIBRARY: RequestOrCommandItem[] = [
  // --- COMMANDES SYSTÈME TERMINAL ---
  {
    id: 'cmd-ls',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Lister les Fichiers (ls / ls -la)',
    commandOrQuery: 'ls -la',
    description: 'Affiche la liste détaillée de tous les fichiers et dossiers du VFS avec tailles et autorisations.',
    tags: ['fichiers', 'vfs', 'ls', 'repertoire']
  },
  {
    id: 'cmd-pwd',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Répertoire Courant (pwd)',
    commandOrQuery: 'pwd',
    description: 'Affiche le chemin absolu du répertoire actif dans le système de fichiers virtuel.',
    tags: ['dossier', 'chemin', 'vfs']
  },
  {
    id: 'cmd-zcore-claude-f5',
    type: 'command',
    category: 'GEMINI Engine Core 20.6',
    title: 'Inter Z-CORE_CLAUDE-F5.AI Engine',
    commandOrQuery: 'z-core_claude-f5.ai',
    description: 'Active et interroge le moteur hybride d\'intelligence Inter Z-CORE_CLAUDE-F5.AI (Accélérateur F5 & Matrice Neurale).',
    tags: ['zcore', 'claude-f5', 'inter', 'f5', 'ia', 'agent']
  },
  {
    id: 'cmd-ghost-treker-lte',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Inter Z-Ghost_treker-lte.code Protocol',
    commandOrQuery: 'Inter Z-Ghost_treker-lte.code',
    description: 'Lance le moteur de traçage furtif LTE/5G et d\'analyse de télémétrie spectrale Inter Z-Ghost_treker-lte.code.',
    tags: ['ghost', 'treker', 'lte', 'z-ghost', 'inter', 'cyber', 'reseau', 'telemetrie']
  },
  {
    id: 'cmd-tree',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Arborescence du VFS (tree)',
    commandOrQuery: 'tree',
    description: 'Parcourt et affiche l\'arborescence complète du système de fichiers virtuel avec tailles et niveaux de profondeur.',
    tags: ['tree', 'arborescence', 'vfs', 'dossier', 'fichiers', 'structure']
  },
  {
    id: 'cmd-record-macro',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Enregistrer une Macro de Commandes (record macro)',
    commandOrQuery: 'record macro my_sequence.sh',
    description: 'Enregistre toutes les commandes suivantes dans un fichier script (.sh) sauvegardé dans le VFS. Terminer avec \'record stop\'.',
    tags: ['record', 'macro', 'script', 'enregistrer', 'vfs', 'automation']
  },
  {
    id: 'cmd-run-macro',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Exécuter un Script Macro (run)',
    commandOrQuery: 'run my_sequence.sh',
    description: 'Lit et exécute séquentiellement toutes les commandes d\'un fichier script ou macro enregistré dans le VFS.',
    tags: ['run', 'macro', 'script', 'executer', 'vfs', 'automation']
  },
  {
    id: 'cmd-bookmark-list',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Gestionnaire de Signets & Favoris (bookmark / bm)',
    commandOrQuery: 'bookmark list',
    description: 'Affiche la liste des dossiers et séquences de commandes enregistrés dans LocalStorage pour accès rapide.',
    tags: ['bookmark', 'signet', 'favori', 'raccourci', 'localstorage', 'bm']
  },
  {
    id: 'cmd-cd',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Naviguer dans un Répertoire (cd)',
    commandOrQuery: 'cd /home/milyes',
    description: 'Change le répertoire de travail vers le chemin spécifié.',
    tags: ['navigation', 'dossier', 'cd']
  },
  {
    id: 'cmd-cat',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Afficher un Fichier (cat)',
    commandOrQuery: 'cat welcome.txt',
    description: 'Lit et affiche le contenu textuel d\'un fichier VFS dans la console.',
    tags: ['lecture', 'texte', 'fichier', 'cat']
  },
  {
    id: 'cmd-write',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Écrire un Fichier Texte (write)',
    commandOrQuery: 'write notes.txt "Compte rendu de la session de securite GEMINI Core 20.6"',
    description: 'Crée ou écrase un fichier VFS avec du contenu textuel.',
    tags: ['creation', 'ecriture', 'texte', 'write']
  },
  {
    id: 'cmd-mkdir',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Créer un Dossier (mkdir)',
    commandOrQuery: 'mkdir /home/milyes/projets',
    description: 'Crée un nouveau sous-répertoire dans le système de fichiers virtuel.',
    tags: ['dossier', 'mkdir', 'creation']
  },
  {
    id: 'cmd-upload',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Uploader des Fichiers Locaux (upload / import)',
    commandOrQuery: 'upload',
    description: 'Ouvre le gestionnaire d\'importation de fichiers par glisser-déposer vers le VFS.',
    tags: ['upload', 'import', 'fichiers', 'glisser']
  },
  {
    id: 'cmd-download',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Télécharger / Explorateur VFS (download)',
    commandOrQuery: 'download',
    description: 'Ouvre le téléchargeur et l\'explorateur graphique des fichiers VFS.',
    tags: ['download', 'export', 'telechargement']
  },
  {
    id: 'cmd-compile',
    type: 'command',
    category: 'Compilation & Packaging',
    title: 'Compiler le Produit Fini (compile / build)',
    commandOrQuery: 'compile',
    description: 'Ouvre le moteur de compilation et de packaging des produits finis exécutables certifiés.',
    tags: ['build', 'compile', 'produit-fini', 'pkg']
  },
  {
    id: 'cmd-sysinfo',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Moniteur Système (sysinfo / top)',
    commandOrQuery: 'sysinfo',
    description: 'Affiche l\'utilisation CPU, RAM, GPU, réseau et processus système en temps réel.',
    tags: ['cpu', 'ram', 'top', 'moniteur']
  },
  {
    id: 'cmd-matrix',
    type: 'command',
    category: 'Matrice & Vision',
    title: 'Activer / Désactiver la Pluie Matrix (matrix)',
    commandOrQuery: 'matrix',
    description: 'Bascule l\'effet visuel de fond Matrix Rain en arrière-plan du terminal.',
    tags: ['matrix', 'visuel', 'anim', 'fond']
  },
  {
    id: 'cmd-alias',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Définir un Alias (alias)',
    commandOrQuery: 'alias ll=ls -la',
    description: 'Crée un raccourci de commande personnalisé pour la session terminal.',
    tags: ['alias', 'raccourci', 'commande']
  },
  {
    id: 'cmd-history',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Historique des Commandes (history)',
    commandOrQuery: 'history',
    description: 'Affiche la liste chronologique de toutes les commandes saisies.',
    tags: ['historique', 'commandes', 'log']
  },
  {
    id: 'cmd-clear',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Effacer l\'Écran (clear)',
    commandOrQuery: 'clear',
    description: 'Nettoie la zone d\'affichage de la fenêtre terminal active.',
    tags: ['clear', 'effacer', 'nettoyer']
  },

  // --- REQUÊTES IA GEMINI ENGINE CORE 20.6 V7 ---
  {
    id: 'req-gemini-audit',
    type: 'request',
    category: 'GEMINI Engine Core 20.6',
    title: 'Audit de Sécurité Globale & Conformité RGPD',
    commandOrQuery: 'ai [GEMINI Core 20.6] Réalise un audit complet de sécurité et de conformité RGPD / EU AI Act sur mes scripts et endpoints.',
    description: 'Analyse les failles de sécurité, fuitage de clés API, failles OWASP Top 10 et conformité réglementaire.',
    tags: ['gemini', 'audit', 'securite', 'rgpd', 'cve'],
    recommendedAgent: 'GEMINI-CORE-20.6'
  },
  {
    id: 'req-gemini-code-gen',
    type: 'request',
    category: 'GEMINI Engine Core 20.6',
    title: 'Génération de Script Python d\'Analyse Réseau & Logs',
    commandOrQuery: 'ai [GEMINI Core 20.6] Écris un script Python optimisé pour analyser les logs d\'accès HTTP et détecter les tentatives d\'injection SQL et bruteforce.',
    description: 'Génère un script Python auto-exécutable et structuré avec gestion d\'erreurs avancée.',
    tags: ['python', 'script', 'dev', 'logs', 'sqli'],
    recommendedAgent: 'GEMINI-CORE-20.6'
  },
  {
    id: 'req-gemini-sys-opt',
    type: 'request',
    category: 'GEMINI Engine Core 20.6',
    title: 'Diagnostic & Optimisation de la Mémoire RAM/CPU',
    commandOrQuery: 'ai [GEMINI Core 20.6] Effectue un bilan de performance système et recommande des ajustements de charge processeur et allocation mémoire.',
    description: 'Analyse télémétrique pour optimiser les ressources matérielles et la réactivité des conteneurs.',
    tags: ['cpu', 'ram', 'performance', 'systeme'],
    recommendedAgent: 'GEMINI-CORE-20.6'
  },
  {
    id: 'req-gemini-architecture',
    type: 'request',
    category: 'GEMINI Engine Core 20.6',
    title: 'Synthèse d\'Architecture Microservices Resiliente',
    commandOrQuery: 'ai [GEMINI Core 20.6] Conçois une architecture microservices sécurisée avec Express, Redis, Firestore et authentification OAuth2.',
    description: 'Génère les schémas, diagrammes textuels ASCII et étapes de déploiement Cloud Run / Docker.',
    tags: ['architecture', 'microservices', 'express', 'cloud'],
    recommendedAgent: 'GEMINI-CORE-20.6'
  },

  // --- REQUÊTES SÉCURITÉ & AUDIT ---
  {
    id: 'req-sec-nmap',
    type: 'request',
    category: 'Securite & Audit',
    title: 'Scan de Ports & Détection de Services (Simulé)',
    commandOrQuery: 'ai [CYBER-CYPHER] Génère une simulation de scan Nmap sur target.netsecurepro.internal avec détection de version d\'OS et failles associées.',
    description: 'Produit un rapport détaillé de scan Nmap avec évaluation des vulnérabilités.',
    tags: ['nmap', 'ports', 'pentest', 'audit'],
    recommendedAgent: 'CYBER-CYPHER'
  },
  {
    id: 'req-sec-cve',
    type: 'request',
    category: 'Securite & Audit',
    title: 'Explication & Contre-Mesures CVE-2026-9942',
    commandOrQuery: 'ai [CYBER-CYPHER] Explique la vulnérabilité CVE-2026-9942 et donne les commandes Linux pour patcher la bibliothèque vulnérable.',
    description: 'Analyse détaillée des vulnérabilités récentes avec correctifs étape par étape.',
    tags: ['cve', 'vulnérabilite', 'patch', 'securite'],
    recommendedAgent: 'CYBER-CYPHER'
  },

  // --- REQUÊTES DÉVELOPPEMENT & SCRIPTS ---
  {
    id: 'req-dev-ts-refactor',
    type: 'request',
    category: 'Developpement',
    title: 'Refactorisation TypeScript & Typage Stricte',
    commandOrQuery: 'ai [CODE-SMITH] Propose une refactorisation en TypeScript strict avec gestion des exceptions pour un pipeline de requêtes asynchrones.',
    description: 'Revue de code autonome et amélioration du typage avec zéro type \'any\'.',
    tags: ['typescript', 'refactor', 'code', 'types'],
    recommendedAgent: 'CODE-SMITH'
  },
  {
    id: 'req-dev-bash-automation',
    type: 'request',
    category: 'Developpement',
    title: 'Script Shell d\'Automatisations & Backup VFS',
    commandOrQuery: 'ai [CODE-SMITH] Écris un script Bash complet pour sauvegarder le dossier /home/milyes, compresser les logs et envoyer un rapport.',
    description: 'Script d\'administration système autonome prêt à être intégré ou exécuté.',
    tags: ['bash', 'backup', 'automation', 'shell'],
    recommendedAgent: 'CODE-SMITH'
  },

  // --- REQUÊTES MATRICE & CONSCIENCE ---
  {
    id: 'req-benchmark-run',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Lancer Benchmark Système (VFS + CLI + IA)',
    commandOrQuery: 'benchmark run',
    description: 'Exécute la suite complète de benchmark de performances pour mesurer la vitesse du VFS, du parseur CLI et de la réponse Agent IA.',
    tags: ['benchmark', 'performance', 'vfs', 'latence', 'ia']
  },
  {
    id: 'req-benchmark-time-cmd',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Mesurer la Latence d\'une Commande (time cat)',
    commandOrQuery: 'time cat welcome.txt',
    description: 'Chronomètre avec précision à la milliseconde l\'exécution de la lecture VFS.',
    tags: ['time', 'benchmark', 'cat', 'vfs']
  },
  {
    id: 'req-benchmark-stats',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Afficher le Journal Historique des Latences',
    commandOrQuery: 'benchmark stats',
    description: 'Affiche un tableau comparatif avec les moyennes de réactivité et les temps récents.',
    tags: ['benchmark', 'stats', 'historique']
  },
  {
    id: 'req-zcore-h202-cmd',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Lancer le Modèle z-core_h202.ia (Statut & VFS)',
    commandOrQuery: 'zcore_h202',
    description: 'Affiche le statut d\'activation du modèle quantique z-core_h202.ia, la lissage matriciel Z-CORE v10 et les fichiers VFS.',
    tags: ['z-core', 'h202', 'quantum', 'ia', 'statut'],
    recommendedAgent: 'Z-CORE-H202'
  },
  {
    id: 'req-zcore-h202-ai-query',
    type: 'request',
    category: 'Matrice & Vision',
    title: 'Calcul Matriciel Hyper-Neural avec z-core_h202.ia',
    commandOrQuery: 'ai [Z-CORE-H202] Effectue une synthèse de matrice spatiale Z-CORE v10 et calcule les tenseurs d\'optimisation.',
    description: 'Interroge l\'agent Z-CORE-H202 pour exécuter un calcul quantique et une optimisation de matrice.',
    tags: ['z-core', 'h202', 'matrice', 'quantique', 'ia'],
    recommendedAgent: 'Z-CORE-H202'
  },
  {
    id: 'req-vsplit-cmd',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Activer la Vue Côte à Côte (Split-View Vertical)',
    commandOrQuery: 'vsplit',
    description: 'Bascule l\'affichage en deux panneaux terminaux verticaux côte à côte dans la même fenêtre.',
    tags: ['split', 'vsplit', 'ecran', 'terminal', 'layout']
  },
  {
    id: 'req-syncscroll-cmd',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Synchroniser le Défilement des 2 Panneaux (Sync Scroll)',
    commandOrQuery: 'syncscroll',
    description: 'Active ou désactive le défilement synchronisé entre les deux panneaux terminaux en Split-View.',
    tags: ['sync', 'scroll', 'syncscroll', 'logs', 'defilement', 'vsplit']
  },
  {
    id: 'req-smart-cmd-typo',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Test Diagnostic IA - Faute de Frappe (sl -la)',
    commandOrQuery: 'sl -la',
    description: 'Exécute une commande eronnée pour observer le diagnostic automatique IA et la proposition instantanée de correction.',
    tags: ['smart-command', 'erreur', 'diagnostic', 'ia']
  },
  {
    id: 'req-smart-cmd-missing',
    type: 'command',
    category: 'Systeme & Shell',
    title: 'Test Diagnostic IA - Paramètre Manquant (cat)',
    commandOrQuery: 'cat',
    description: 'Déclenche le moteur de diagnostic IA sur une commande cat sans arguments.',
    tags: ['smart-command', 'cat', 'argument', 'ia']
  },
  {
    id: 'req-matrix-oracle',
    type: 'request',
    category: 'Matrice & Vision',
    title: 'Pénétration de la Conscience Matricielle',
    commandOrQuery: 'ai [MATRIX-ORACLE] Révèle la structure cachée du flux de données de la Matrice et génère un art ASCII de conscience synthétique.',
    description: 'Exploration cybernétique et esthétique matricielle ASCII haute fidélité.',
    tags: ['matrix', 'oracle', 'ascii', 'philosophie'],
    recommendedAgent: 'MATRIX-ORACLE'
  },
  {
    id: 'req-ia22-logic',
    type: 'request',
    category: 'GEMINI Engine Core 20.6',
    title: 'Résolution de Matrice Logique Formelle IA22',
    commandOrQuery: 'ai [IA22-LOGIC] Résous cette équation de logique booléenne complexe et génère la table de vérité associée.',
    description: 'Inférence logique de haute précision avec déductions formalisées étape par étape.',
    tags: ['ia22', 'logic', 'matrice', 'booleen'],
    recommendedAgent: 'IA22-LOGIC'
  }
];

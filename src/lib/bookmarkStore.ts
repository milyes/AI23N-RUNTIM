export interface BookmarkItem {
  id: string;
  title: string;
  type: 'directory' | 'command';
  target: string; // e.g., "cd /src" or "ls -la && sysinfo"
  description?: string;
  category?: string;
  createdAt: string;
  isCustom?: boolean;
}

const STORAGE_KEY = 'netsecure_terminal_bookmarks_v2';

export const DEFAULT_BOOKMARKS: BookmarkItem[] = [
  {
    id: 'bm-dir-src',
    title: 'Code Source Apps (/src)',
    type: 'directory',
    target: 'cd /src',
    description: 'Naviguer directement dans le dossier /src du projet',
    category: 'Répertoires Favoris',
    createdAt: new Date().toLocaleDateString(),
    isCustom: false,
  },
  {
    id: 'bm-dir-components',
    title: 'Composants UI (/src/components)',
    type: 'directory',
    target: 'cd /src/components',
    description: 'Accès rapide aux composants React du terminal',
    category: 'Répertoires Favoris',
    createdAt: new Date().toLocaleDateString(),
    isCustom: false,
  },
  {
    id: 'bm-dir-home',
    title: 'Répertoire Racine (/home/user)',
    type: 'directory',
    target: 'cd /home/user',
    description: 'Naviguer vers le répertoire utilisateur principal',
    category: 'Répertoires Favoris',
    createdAt: new Date().toLocaleDateString(),
    isCustom: false,
  },
  {
    id: 'bm-cmd-sysinfo',
    title: 'Diagnostic Système & Processus',
    type: 'command',
    target: 'sysinfo && top',
    description: 'Affiche les métriques CPU/RAM et les processus en direct',
    category: 'Séquences de Commandes',
    createdAt: new Date().toLocaleDateString(),
    isCustom: false,
  },
  {
    id: 'bm-cmd-audit',
    title: 'Listing VFS & Audit de Sécurité IA',
    type: 'command',
    target: 'ls -la && ai Effectue un rapide audit de la structure des fichiers',
    description: 'Enchaîne le listing détaillé et une analyse IA sécuritaire',
    category: 'Séquences de Commandes',
    createdAt: new Date().toLocaleDateString(),
    isCustom: false,
  }
];

export function getBookmarks(): BookmarkItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_BOOKMARKS));
      return DEFAULT_BOOKMARKS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_BOOKMARKS;
  } catch (err) {
    console.error('Erreur lors du chargement des signets depuis localStorage:', err);
    return DEFAULT_BOOKMARKS;
  }
}

export function saveBookmarks(bookmarks: BookmarkItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
  } catch (err) {
    console.error('Erreur lors de la sauvegarde des signets dans localStorage:', err);
  }
}

export function addBookmark(item: Omit<BookmarkItem, 'id' | 'createdAt'>): BookmarkItem {
  const current = getBookmarks();
  const newBookmark: BookmarkItem = {
    ...item,
    id: `bm-custom-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    createdAt: new Date().toLocaleDateString(),
    isCustom: true,
  };
  const updated = [newBookmark, ...current];
  saveBookmarks(updated);
  return newBookmark;
}

export function removeBookmark(id: string): BookmarkItem[] {
  const current = getBookmarks();
  const updated = current.filter((b) => b.id !== id);
  saveBookmarks(updated);
  return updated;
}

export function resetBookmarksToDefault(): BookmarkItem[] {
  saveBookmarks(DEFAULT_BOOKMARKS);
  return DEFAULT_BOOKMARKS;
}

import React, { useState, useEffect } from 'react';
import { Search, Terminal, Cpu, Palette, Volume2, Activity, Code, ShieldAlert, Sparkles, X, CornerDownLeft, Download, MessageSquareText, Upload, Package, BookOpen, Bookmark, Folder, Plus, Trash2, Check, RefreshCw, Gauge, FileDown, Award, Disc, HardDrive, Zap, Boxes, Sliders, Tv } from 'lucide-react';
import { AIAgentId, TerminalTheme } from '../types';
import { getBookmarks, addBookmark, removeBookmark, resetBookmarksToDefault, BookmarkItem } from '../lib/bookmarkStore';
import { soundEngine } from '../lib/audio';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectAgent: (agentId: AIAgentId) => void;
  onChangeTheme: (theme: TerminalTheme) => void;
  onToggleMatrix: () => void;
  onToggleAudio: () => void;
  onOpenSysinfo: () => void;
  onOpenSandbox: () => void;
  onClear: () => void;
  onExecuteCommand: (cmd: string) => void;
  onOpenConversations?: () => void;
  onOpenUpload?: () => void;
  onOpenDownload?: () => void;
  onOpenCompile?: () => void;
  onOpenLibrary?: () => void;
  onOpenMarketplace?: () => void;
  onOpenExport?: () => void;
  onOpenLicense?: () => void;
  onOpenMacro?: () => void;
  onOpenDrive?: () => void;
  onOpenAlias?: () => void;
  onOpenSettings?: () => void;
  onOpenLiveStream?: () => void;
  onToggleStats?: () => void;
  currentDir?: string;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  isOpen,
  onClose,
  onSelectAgent,
  onChangeTheme,
  onToggleMatrix,
  onToggleAudio,
  onOpenSysinfo,
  onOpenSandbox,
  onClear,
  onExecuteCommand,
  onOpenConversations,
  onOpenUpload,
  onOpenDownload,
  onOpenCompile,
  onOpenLibrary,
  onOpenMarketplace,
  onOpenExport,
  onOpenLicense,
  onOpenMacro,
  onOpenDrive,
  onOpenAlias,
  onOpenSettings,
  onOpenLiveStream,
  onToggleStats,
  currentDir = '/home/user',
}) => {

  const [query, setQuery] = useState('');
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'directory' | 'command'>('directory');
  const [newTarget, setNewTarget] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Reload bookmarks whenever palette opens
  useEffect(() => {
    if (isOpen) {
      setBookmarks(getBookmarks());
      setShowAddForm(false);
      setSuccessMsg('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleCreateBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTarget.trim()) return;

    let targetCmd = newTarget.trim();
    if (newType === 'directory' && !targetCmd.startsWith('cd ')) {
      targetCmd = `cd ${targetCmd}`;
    }

    const titleStr = newTitle.trim() || (newType === 'directory' ? `Dossier ${newTarget}` : `Séquence ${newTarget}`);

    addBookmark({
      title: titleStr,
      type: newType,
      target: targetCmd,
      description: newDesc.trim() || (newType === 'directory' ? `Accès rapide au dossier` : `Séquence personnalisée`),
      category: newType === 'directory' ? 'Répertoires' : 'Séquences de Commandes'
    });

    soundEngine.playSuccess();
    setBookmarks(getBookmarks());
    setNewTitle('');
    setNewTarget('');
    setNewDesc('');
    setShowAddForm(false);
    setSuccessMsg('Signet enregistré dans LocalStorage !');
    setTimeout(() => setSuccessMsg(''), 2500);
  };

  const handleBookmarkCurrentDir = () => {
    const dir = currentDir || '/home/user';
    addBookmark({
      title: `Marque-page: ${dir}`,
      type: 'directory',
      target: `cd ${dir}`,
      description: `Dossier sauvegardé depuis le terminal actif`,
      category: 'Répertoires Favoris'
    });

    soundEngine.playSuccess();
    setBookmarks(getBookmarks());
    setSuccessMsg(`Répertoire ${dir} ajouté aux signets !`);
    setTimeout(() => setSuccessMsg(''), 2500);
  };

  const handleDeleteBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    soundEngine.playKeyClick();
    const updated = removeBookmark(id);
    setBookmarks(updated);
  };

  const handleResetBookmarks = () => {
    soundEngine.playKeyClick();
    const res = resetBookmarksToDefault();
    setBookmarks(res);
  };

  // Convert bookmarks into action list items
  const bookmarkActions = bookmarks.map((bm) => ({
    id: `bm-${bm.id}`,
    title: bm.title,
    category: `🔖 SIGNETS: ${bm.category || (bm.type === 'directory' ? 'Répertoires' : 'Commandes')}`,
    target: bm.target,
    icon: bm.type === 'directory' ? <Folder className="w-4 h-4 text-cyan-400" /> : <Bookmark className="w-4 h-4 text-amber-400" />,
    action: () => {
      soundEngine.playBeep();
      onExecuteCommand(bm.target);
      onClose();
    },
    isBookmark: true,
    bookmarkId: bm.id,
    description: bm.description,
  }));

  const standardActions = [
    { id: 'live-stream-bein', title: 'HEXA SCELLÉE V1.1 : Live Stream BEIN 1 HF (vfs_bin.html / sahbi / Direct HLS)', category: 'Multimédia & Direct', icon: <Tv className="w-4 h-4 text-rose-400 animate-pulse" />, action: () => { if (onOpenLiveStream) onOpenLiveStream(); onClose(); } },
    { id: 'ai-settings', title: 'Paramètres & Configuration Système IA (Gemini 20.6 v7, Hyperparamètres, Voix)', category: 'Configuration IA', icon: <Sliders className="w-4 h-4 text-emerald-400" />, action: () => { if (onOpenSettings) onOpenSettings(); onClose(); } },
    { id: 'marketplace-plugins', title: 'Marketplace de Plugins JS - Découvrir & Installer des Modules VFS', category: 'Plugins & Extensions', icon: <Boxes className="w-4 h-4 text-emerald-400" />, action: () => { if (onOpenMarketplace) onOpenMarketplace(); onClose(); } },
    { id: 'alias-manager', title: 'Gestionnaire d\'Alias - Importer / Exporter JSON & Raccourcis', category: 'Macros & Alias', icon: <Zap className="w-4 h-4 text-amber-400" />, action: () => { if (onOpenAlias) onOpenAlias(); onClose(); } },
    { id: 'google-drive', title: 'Google Drive - Synchronisation & Gestionnaire Cloud (OAuth 2.0)', category: 'Cloud & Fichiers', icon: <HardDrive className="w-4 h-4 text-blue-400" />, action: () => { if (onOpenDrive) onOpenDrive(); onClose(); } },
    { id: 'macro-recorder', title: 'Macro Recorder - Enregistreur & Séquences Hotkeys', category: 'Macros & Raccourcis', icon: <Disc className="w-4 h-4 text-rose-400" />, action: () => { if (onOpenMacro) onOpenMacro(); onClose(); } },
    { id: 'license-nsp', title: 'Certificat de Licence Officiel NETSECUREPRO IA (NSP-LAW-AI-2026-9942-CERT)', category: 'Système & Légal', icon: <Award className="w-4 h-4 text-emerald-400" />, action: () => { if (onOpenLicense) onOpenLicense(); onClose(); } },
    { id: 'open-library', title: 'Ouvrir la Bibliothèque de Requêtes IA & Commandes', category: 'Requêtes & Commandes', icon: <BookOpen className="w-4 h-4 text-amber-400" />, action: () => { if (onOpenLibrary) onOpenLibrary(); onClose(); } },
    { id: 'agent-gemini-20.6', title: 'Agent: GEMINI Engine Core 20.6 v7 (Ultra-Fast AI)', category: 'Agents IA', icon: <Sparkles className="w-4 h-4 text-amber-400" />, action: () => { onSelectAgent('GEMINI-CORE-20.6'); onClose(); } },
    { id: 'agent-zcore-f5', title: 'Agent: Z-CORE_CLAUDE-F5.AI (Inter-Core Quantum Neural)', category: 'Agents IA', icon: <Sparkles className="w-4 h-4 text-amber-400" />, action: () => { onSelectAgent('Z-CORE-CLAUDE-F5'); onClose(); } },
    { id: 'agent-core', title: 'Agent: MILYES-CORE (Noyau Principal)', category: 'Agents IA', icon: <Cpu className="w-4 h-4 text-emerald-400" />, action: () => { onSelectAgent('MILYES-CORE'); onClose(); } },
    { id: 'agent-ia22', title: 'Agent: INTER-IA22-LOGIC (Synthèse Logique 2026)', category: 'Agents IA', icon: <Cpu className="w-4 h-4 text-blue-400" />, action: () => { onSelectAgent('IA22-LOGIC'); onClose(); } },
    { id: 'agent-sec', title: 'Agent: CYBER-CYPHER (Auditeur Sécurité)', category: 'Agents IA', icon: <ShieldAlert className="w-4 h-4 text-cyan-400" />, action: () => { onSelectAgent('CYBER-CYPHER'); onClose(); } },
    { id: 'agent-dev', title: 'Agent: CODE-SMITH (Développeur)', category: 'Agents IA', icon: <Code className="w-4 h-4 text-amber-400" />, action: () => { onSelectAgent('CODE-SMITH'); onClose(); } },

    { id: 'upload-files', title: 'Importer des fichiers locaux (UPLOADER VFS)', category: 'Fichiers & VFS', icon: <Upload className="w-4 h-4 text-emerald-400" />, action: () => { if (onOpenUpload) onOpenUpload(); onClose(); } },
    { id: 'download-files', title: 'Gestionnaire & Téléchargeur de Fichiers VFS', category: 'Fichiers & VFS', icon: <Download className="w-4 h-4 text-cyan-400" />, action: () => { if (onOpenDownload) onOpenDownload(); onClose(); } },
    { id: 'compile-product', title: 'Compilation & Packaging Produits Finis (BUILD)', category: 'Compilation', icon: <Package className="w-4 h-4 text-purple-400" />, action: () => { if (onOpenCompile) onOpenCompile(); onClose(); } },

    { id: 'conv-history', title: 'Ouvrir l\'Historique des Conversations IA', category: 'IA & Chat', icon: <MessageSquareText className="w-4 h-4 text-cyan-400" />, action: () => { if (onOpenConversations) onOpenConversations(); onClose(); } },
    { id: 'sysinfo', title: 'Ouvrir le Moniteur Système (SYSINFO / TOP)', category: 'Système', icon: <Activity className="w-4 h-4 text-emerald-400" />, action: () => { onOpenSysinfo(); onClose(); } },
    { id: 'session-stats', title: 'Basculer l\'overlay Statistiques de Session (Tokens, Commandes, Latence IA)', category: 'Système', icon: <Gauge className="w-4 h-4 text-emerald-400" />, action: () => { if (onToggleStats) onToggleStats(); onClose(); } },
    { id: 'sandbox', title: 'Ouvrir la Sandbox de Scripts (SCRIPT)', category: 'Outils', icon: <Code className="w-4 h-4 text-amber-400" />, action: () => { onOpenSandbox(); onClose(); } },
    { id: 'matrix', title: 'Basculer l\'effet Matrix Rain', category: 'Affichage', icon: <Sparkles className="w-4 h-4 text-emerald-400" />, action: () => { onToggleMatrix(); onClose(); } },
    { id: 'audio', title: 'Activer / Désactiver les effets sonores SFX', category: 'Système', icon: <Volume2 className="w-4 h-4 text-cyan-400" />, action: () => { onToggleAudio(); onClose(); } },
    { id: 'export-session', title: 'Archiver / Exporter la session Terminal (.pdf / .txt)', category: 'Terminal', icon: <FileDown className="w-4 h-4 text-emerald-400" />, action: () => { if (onOpenExport) { onOpenExport(); } else { onExecuteCommand('export'); } onClose(); } },
    { id: 'clear', title: 'Effacer l\'historique du Terminal (CLEAR)', category: 'Terminal', icon: <Terminal className="w-4 h-4 text-rose-400" />, action: () => { onClear(); onClose(); } },

    { id: 'theme-cyber', title: 'Thème: Cyberpunk Green', category: 'Thèmes', icon: <Palette className="w-4 h-4 text-emerald-400" />, action: () => { onChangeTheme('cyberpunk'); onClose(); } },
    { id: 'theme-matrix', title: 'Thème: Matrix Classic', category: 'Thèmes', icon: <Palette className="w-4 h-4 text-emerald-500" />, action: () => { onChangeTheme('matrix'); onClose(); } },
    { id: 'theme-synth', title: 'Thème: Synthwave Neon', category: 'Thèmes', icon: <Palette className="w-4 h-4 text-pink-400" />, action: () => { onChangeTheme('synthwave'); onClose(); } },
    { id: 'theme-amber', title: 'Thème: Amber Retro', category: 'Thèmes', icon: <Palette className="w-4 h-4 text-amber-400" />, action: () => { onChangeTheme('amber'); onClose(); } },
    { id: 'theme-dracula', title: 'Thème: Dracula Dark', category: 'Thèmes', icon: <Palette className="w-4 h-4 text-purple-400" />, action: () => { onChangeTheme('dracula'); onClose(); } },

    { id: 'cmd-tree', title: 'Afficher l\'Arborescence du VFS (tree)', category: 'Commandes Rapides', icon: <Folder className="w-4 h-4 text-emerald-400" />, action: () => { onExecuteCommand('tree'); onClose(); } },
    { id: 'cmd-ghost-treker', title: 'Lancer le Protocole Inter Z-Ghost_treker-lte.code', category: 'Commandes Rapides', icon: <Terminal className="w-4 h-4 text-teal-400" />, action: () => { onExecuteCommand('Inter Z-Ghost_treker-lte.code'); onClose(); } },
    { id: 'cmd-record-macro', title: 'Lancer l\'Enregistrement Macro (record macro)', category: 'Macros & Automation', icon: <Bookmark className="w-4 h-4 text-rose-400" />, action: () => { onExecuteCommand('record macro auto_script.sh'); onClose(); } },
    { id: 'cmd-run-macro', title: 'Exécuter un Script Macro (run)', category: 'Macros & Automation', icon: <Bookmark className="w-4 h-4 text-amber-400" />, action: () => { onExecuteCommand('run matrix_protocol.sh'); onClose(); } },

    { id: 'cmd-scan', title: 'Lancer un Scan de Sécurité Réseau', category: 'Commandes Rapides', icon: <ShieldAlert className="w-4 h-4 text-cyan-400" />, action: () => { onExecuteCommand('ai Lance un scan de vulnérabilités réseau complet'); onClose(); } },
    { id: 'cmd-python', title: 'Générer un script Python d\'automatisation', category: 'Commandes Rapides', icon: <Code className="w-4 h-4 text-amber-400" />, action: () => { onExecuteCommand('ai Ecris un script Python pour surveiller l\'utilisation CPU et RAM'); onClose(); } },
  ];

  const allItems = [...bookmarkActions, ...standardActions];

  const filteredActions = allItems.filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      (('target' in item && typeof item.target === 'string') ? item.target.toLowerCase().includes(q) : false) ||
      (('description' in item && typeof item.description === 'string') ? item.description.toLowerCase().includes(q) : false)
    );
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-start justify-center pt-16 px-4 font-mono select-none animate-in fade-in duration-150">
      <div className="bg-slate-900 border border-slate-800 rounded-xl max-w-2xl w-full shadow-2xl overflow-hidden text-slate-100 flex flex-col max-h-[85vh]">
        {/* Top Header & Search Bar */}
        <div className="p-3 border-b border-slate-800 bg-slate-950/80 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs font-bold text-amber-400">
              <Bookmark className="w-4 h-4 text-amber-400" />
              <span>PALETTE DE COMMANDES & SIGNETS</span>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleBookmarkCurrentDir}
                className="px-2 py-1 rounded bg-amber-950/70 hover:bg-amber-900 border border-amber-800/80 text-amber-300 text-[11px] font-bold transition flex items-center space-x-1"
                title={`Mettre en signet le dossier actuel (${currentDir})`}
              >
                <Folder className="w-3 h-3 text-amber-400" />
                <span>+ Dossier Actuel</span>
              </button>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-bold transition flex items-center space-x-1 border border-slate-700"
              >
                <Plus className="w-3 h-3 text-emerald-400" />
                <span>Nouveau Signet</span>
              </button>
              <button
                onClick={onClose}
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Search Input */}
          <div className="relative flex items-center">
            <Search className="w-4 h-4 text-emerald-400 absolute left-3" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher signet, dossier, commande, agent, thème (ex: 'cd', 'sysinfo', 'cyber')..."
              className="w-full pl-9 pr-8 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-100 focus:outline-none focus:border-amber-500/80 placeholder-slate-500 font-mono font-bold"
              autoFocus
            />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3 text-slate-500 hover:text-slate-300 text-xs"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {successMsg && (
            <div className="text-[11px] text-emerald-400 font-bold bg-emerald-950/60 border border-emerald-800/80 px-2.5 py-1 rounded flex items-center space-x-1.5 animate-in fade-in">
              <Check className="w-3.5 h-3.5" />
              <span>{successMsg}</span>
            </div>
          )}
        </div>

        {/* Add Bookmark Inline Form */}
        {showAddForm && (
          <form onSubmit={handleCreateBookmark} className="p-3 bg-slate-950 border-b border-slate-800 space-y-2 animate-in slide-in-from-top-2 duration-150">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300">
              <span className="flex items-center space-x-1 text-emerald-400">
                <Plus className="w-3.5 h-3.5" />
                <span>Ajouter un Signet (Dossier / Séquence)</span>
              </span>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="text-slate-500 hover:text-slate-300 text-[10px]"
              >
                Annuler
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Type de Signet</label>
                <select
                  value={newType}
                  onChange={(e) => setNewType(e.target.value as 'directory' | 'command')}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-bold"
                >
                  <option value="directory">📁 Répertoire (Dossier VFS)</option>
                  <option value="command">⚡ Séquence de Commandes</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Titre du Signet</label>
                <input
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder={newType === 'directory' ? 'ex: Dossier Logs' : 'ex: Diagnostic Complet'}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Cible ({newType === 'directory' ? 'Chemin' : 'Commande'})</label>
                <input
                  type="text"
                  value={newTarget}
                  onChange={(e) => setNewTarget(e.target.value)}
                  placeholder={newType === 'directory' ? '/src/components' : 'ls -la && sysinfo'}
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-amber-300 focus:outline-none focus:border-emerald-500 font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 mb-1">Description (Optionnelle)</label>
                <input
                  type="text"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="ex: Raccourci de développement"
                  className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                className="px-3 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold text-xs transition flex items-center space-x-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Sauvegarder dans LocalStorage</span>
              </button>
            </div>
          </form>
        )}

        {/* Action List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredActions.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Aucun résultat trouvé pour "{query}". Essayez un autre terme ou ajoutez un nouveau signet.
            </div>
          ) : (
            filteredActions.map((item) => (
              <div
                key={item.id}
                onClick={item.action}
                className={`flex items-center justify-between p-2.5 rounded-lg cursor-pointer text-xs transition border group ${
                  'isBookmark' in item && item.isBookmark
                    ? 'bg-amber-950/20 hover:bg-amber-900/30 border-amber-900/40 hover:border-amber-700/60'
                    : 'hover:bg-slate-800/80 border-transparent hover:border-slate-700'
                }`}
              >
                <div className="flex items-center space-x-3 overflow-hidden">
                  <div className="p-1.5 rounded bg-slate-800/80 group-hover:bg-slate-700 shrink-0">
                    {item.icon}
                  </div>
                  <div className="truncate">
                    <div className="text-slate-200 font-bold group-hover:text-emerald-300 flex items-center space-x-2">
                      <span className="truncate">{item.title}</span>
                      {'target' in item && item.target && (
                        <span className="px-1.5 py-0.2 rounded bg-slate-950 text-amber-400 text-[10px] border border-amber-900/60 font-mono font-semibold shrink-0">
                          {item.target}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-slate-400 flex items-center space-x-2">
                      <span>{item.category}</span>
                      {'description' in item && item.description && (
                        <>
                          <span className="text-slate-600">•</span>
                          <span className="text-slate-500 truncate">{item.description}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 shrink-0 ml-2">
                  {'isBookmark' in item && item.isBookmark && item.bookmarkId && (
                    <button
                      onClick={(e) => handleDeleteBookmark(item.bookmarkId!, e)}
                      className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800 transition"
                      title="Supprimer ce signet de LocalStorage"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <CornerDownLeft className="w-3.5 h-3.5 text-slate-600 group-hover:text-emerald-400" />
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer info & LocalStorage controls */}
        <div className="p-2.5 bg-slate-950 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center space-x-3">
            <span>Signets enregistrés: <strong className="text-amber-400">{bookmarks.length}</strong></span>
            <button
              onClick={handleResetBookmarks}
              className="text-[10px] text-slate-500 hover:text-amber-400 flex items-center space-x-1"
              title="Réinitialiser les signets par défaut"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset</span>
            </button>
          </div>
          <span>Fermer: <kbd className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">ESC</kbd></span>
        </div>
      </div>
    </div>
  );
};


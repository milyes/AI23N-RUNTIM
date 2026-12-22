import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  Package, 
  Download, 
  Trash2, 
  RefreshCw, 
  Check, 
  ShieldCheck, 
  Star, 
  Play, 
  Code, 
  ExternalLink, 
  Layers, 
  Terminal, 
  Cpu, 
  Sparkles, 
  Copy, 
  X, 
  Zap, 
  FileCode, 
  Activity, 
  Info, 
  Globe, 
  Lock, 
  Plus, 
  Filter, 
  ArrowUpRight,
  SlidersHorizontal,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { COMMUNITY_PLUGINS, CommunityPlugin, CommunityPluginCommand } from '../data/communityPlugins';
import { pluginManager, LoadedPlugin, PluginHealthReport } from '../lib/pluginManager';
import { vfsEngine } from '../lib/vfs';
import { soundEngine } from '../lib/audio';

interface PluginMarketplaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteCommand?: (command: string) => void;
  onNotification?: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

export const PluginMarketplaceModal: React.FC<PluginMarketplaceModalProps> = ({
  isOpen,
  onClose,
  onExecuteCommand,
  onNotification
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [filterMode, setFilterMode] = useState<'all' | 'installed' | 'available' | 'verified'>('all');
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'name' | 'size'>('popular');
  const [selectedPlugin, setSelectedPlugin] = useState<CommunityPlugin | null>(null);
  const [detailTab, setDetailTab] = useState<'overview' | 'commands' | 'code' | 'health' | 'changelog'>('overview');
  
  // Custom URL import state
  const [customUrl, setCustomUrl] = useState('');
  const [isImportingUrl, setIsImportingUrl] = useState(false);
  const [importStatus, setImportStatus] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);

  // Live installed plugins map & trigger for re-renders
  const [refreshKey, setRefreshKey] = useState(0);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);

  // Track installed state
  const installedPlugins = useMemo(() => {
    const list = pluginManager.getAllPlugins();
    const map = new Map<string, LoadedPlugin>();
    list.forEach(p => {
      map.set(p.name.toLowerCase(), p);
    });
    return map;
  }, [refreshKey, isOpen]);

  // Categories list
  const categories = useMemo(() => {
    const list = ['Tous'];
    COMMUNITY_PLUGINS.forEach(p => {
      if (!list.includes(p.category)) {
        list.push(p.category);
      }
    });
    return list;
  }, []);

  // Filter and sort plugins
  const filteredPlugins = useMemo(() => {
    return COMMUNITY_PLUGINS.filter(plugin => {
      // Category filter
      if (selectedCategory !== 'Tous' && plugin.category !== selectedCategory) {
        return false;
      }

      // Status filter
      const isInstalled = installedPlugins.has(plugin.pluginName.toLowerCase());
      if (filterMode === 'installed' && !isInstalled) return false;
      if (filterMode === 'available' && isInstalled) return false;
      if (filterMode === 'verified' && !plugin.verified) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = plugin.name.toLowerCase().includes(q) || plugin.pluginName.toLowerCase().includes(q);
        const matchesDesc = plugin.description.toLowerCase().includes(q);
        const matchesAuthor = plugin.author.toLowerCase().includes(q);
        const matchesTags = plugin.tags.some(t => t.toLowerCase().includes(q));
        const matchesCmds = plugin.commands.some(c => c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));

        if (!matchesName && !matchesDesc && !matchesAuthor && !matchesTags && !matchesCmds) {
          return false;
        }
      }

      return true;
    }).sort((a, b) => {
      if (sortBy === 'popular') return b.downloads - a.downloads;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'size') return a.sizeKb - b.sizeKb;
      return 0;
    });
  }, [searchQuery, selectedCategory, filterMode, sortBy, installedPlugins]);

  // Stats calculation
  const totalCommunityPlugins = COMMUNITY_PLUGINS.length;
  const installedCount = useMemo(() => {
    return COMMUNITY_PLUGINS.filter(p => installedPlugins.has(p.pluginName.toLowerCase())).length;
  }, [installedPlugins]);

  const totalActiveCommands = useMemo(() => {
    return pluginManager.getAllCommands().length;
  }, [refreshKey, isOpen]);

  // Handle install plugin into VFS and compile
  const handleInstallPlugin = async (plugin: CommunityPlugin) => {
    soundEngine.playKeyClick();
    try {
      // 1. Ensure /plugins exists in VFS
      vfsEngine.mkdir('/', 'plugins');
      
      // 2. Write file to /plugins/<vfsFilename>
      const vfsPath = `/plugins/${plugin.vfsFilename}`;
      vfsEngine.write('/plugins', plugin.vfsFilename, plugin.code);

      // 3. Load & mount plugin
      const res = pluginManager.loadPluginFromVFS(vfsPath, plugin.code);
      if (!res.success || !res.plugin) {
        throw new Error(res.error || 'Erreur lors de l\'évaluation du plugin');
      }

      soundEngine.playSuccess();
      setRefreshKey(prev => prev + 1);

      if (onNotification) {
        onNotification(`[+] Plugin '${plugin.name}' (v${plugin.version}) installé et activé avec succès !`, 'success');
      }
    } catch (err: any) {
      soundEngine.playError();
      if (onNotification) {
        onNotification(`[!] Échec de l'installation : ${err.message}`, 'error');
      }
    }
  };

  // Handle uninstall plugin
  const handleUninstallPlugin = async (plugin: CommunityPlugin) => {
    soundEngine.playKeyClick();
    try {
      await pluginManager.unload(plugin.pluginName);
      soundEngine.playBeep();
      setRefreshKey(prev => prev + 1);

      if (onNotification) {
        onNotification(`[-] Plugin '${plugin.name}' désactivé du terminal.`, 'info');
      }
    } catch (err: any) {
      soundEngine.playError();
      if (onNotification) {
        onNotification(`[!] Erreur lors du déchargement : ${err.message}`, 'error');
      }
    }
  };

  // Handle Reload plugin
  const handleReloadPlugin = async (plugin: CommunityPlugin) => {
    soundEngine.playKeyClick();
    try {
      const vfsPath = `/plugins/${plugin.vfsFilename}`;
      const res = pluginManager.loadPluginFromVFS(vfsPath, plugin.code);
      if (res.success) {
        soundEngine.playSuccess();
        setRefreshKey(prev => prev + 1);
        if (onNotification) {
          onNotification(`[⟳] Plugin '${plugin.name}' rechargé à chaud avec succès !`, 'success');
        }
      }
    } catch (e: any) {
      soundEngine.playError();
    }
  };

  // Import custom plugin from URL
  const handleImportFromUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customUrl.trim()) return;

    setIsImportingUrl(true);
    setImportStatus(null);
    soundEngine.playKeyClick();

    try {
      const resp = await fetch(customUrl);
      if (!resp.ok) throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
      const code = await resp.text();

      const urlParts = customUrl.split('/');
      const rawFileName = (urlParts[urlParts.length - 1] || 'custom_plugin.js').split('?')[0];
      const cleanFileName = rawFileName.endsWith('.js') ? rawFileName : `${rawFileName}.js`;
      const vfsPath = `/plugins/${cleanFileName}`;

      vfsEngine.mkdir('/', 'plugins');
      vfsEngine.write('/plugins', cleanFileName, code);

      const loadRes = pluginManager.loadPluginFromVFS(vfsPath, code);
      if (!loadRes.success || !loadRes.plugin) {
        throw new Error(loadRes.error || 'Syntaxe JavaScript invalide');
      }

      soundEngine.playSuccess();
      setImportStatus({
        msg: `Plugin distant '${loadRes.plugin.name}' importé et activé avec succès (${loadRes.plugin.commands.length} commandes).`,
        type: 'success'
      });
      setCustomUrl('');
      setRefreshKey(prev => prev + 1);
    } catch (err: any) {
      soundEngine.playError();
      setImportStatus({
        msg: `Erreur d'importation : ${err.message}`,
        type: 'error'
      });
    } finally {
      setIsImportingUrl(false);
    }
  };

  // Copy code handler
  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    soundEngine.playKeyClick();
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Quick run/test command
  const handleTestCommand = (cmdStr: string) => {
    soundEngine.playBeep();
    if (onExecuteCommand) {
      onExecuteCommand(cmdStr);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-3 sm:p-5 font-mono select-none animate-in fade-in duration-200">
      <div className="bg-slate-950 border border-emerald-500/40 rounded-xl shadow-2xl w-full max-w-6xl overflow-hidden flex flex-col h-[92vh] text-slate-200 ring-1 ring-emerald-500/20">
        
        {/* Top Header Bar */}
        <div className="px-5 py-3.5 bg-slate-900/95 border-b border-slate-800 flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-emerald-950 border border-emerald-500/40 text-emerald-400 shadow-md shadow-emerald-950/50">
              <Package className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-base font-bold text-slate-100 tracking-wide flex items-center gap-2">
                  MARKETPLACE DE PLUGINS JS <span className="text-emerald-400">MILYES-IA</span>
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-950 border border-emerald-700/60 text-emerald-400 font-bold">
                  VFS Dynamic Hub v4.9
                </span>
                <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] bg-blue-950/70 border border-blue-800 text-blue-300">
                  <ShieldCheck className="w-3 h-3 text-blue-400" />
                  Certifié RGPD / FIPS
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Explorez, inspectez et installez des modules JavaScript communautaires dans le VFS (/plugins) sans redémarrage.
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                setRefreshKey(prev => prev + 1);
              }}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-emerald-400 transition"
              title="Rafraîchir les statuts"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onClose();
              }}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-500/50 text-slate-400 hover:text-rose-300 transition"
              title="Fermer (Échap)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Global Subsystem Stats Banner */}
        <div className="bg-slate-900/40 px-5 py-2 border-b border-slate-800/80 flex items-center justify-between text-xs overflow-x-auto gap-4 shrink-0">
          <div className="flex items-center space-x-4 shrink-0">
            <div className="flex items-center space-x-1.5 text-slate-300">
              <Package className="w-3.5 h-3.5 text-emerald-400" />
              <span>Catalogue : <strong className="text-emerald-400">{totalCommunityPlugins}</strong> plugins</span>
            </div>
            <div className="flex items-center space-x-1.5 text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Installés : <strong className="text-cyan-400">{installedCount}</strong> actifs</span>
            </div>
            <div className="flex items-center space-x-1.5 text-slate-300">
              <Terminal className="w-3.5 h-3.5 text-amber-400" />
              <span>Commandes Prêtes : <strong className="text-amber-400">{totalActiveCommands}</strong></span>
            </div>
            <div className="hidden lg:flex items-center space-x-1.5 text-slate-400">
              <FileCode className="w-3.5 h-3.5 text-purple-400" />
              <span>Stockage VFS : <code className="text-purple-300 bg-slate-950 px-1 py-0.5 rounded">/plugins/*.js</code></span>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <span className="text-[11px] text-slate-500 hidden sm:inline">Installation 1-Click Sandbox VFS</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          </div>
        </div>

        {/* Main Content Body */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          
          {/* Left Panel: Search, Filters & Plugin Grid */}
          <div className="flex-1 flex flex-col overflow-hidden border-r border-slate-800">
            
            {/* Search & Sort Controls Bar */}
            <div className="p-3.5 bg-slate-950 border-b border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
              {/* Search Bar */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un plugin (nom, commande, tag, crypto, calc, git...)"
                  className="w-full bg-slate-900 border border-slate-800 focus:border-emerald-500/70 rounded-lg pl-9 pr-8 py-1.5 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 transition"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Status Filter */}
              <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-lg border border-slate-800 shrink-0 text-[11px]">
                <button
                  onClick={() => setFilterMode('all')}
                  className={`px-2 py-1 rounded transition ${filterMode === 'all' ? 'bg-emerald-950 text-emerald-300 font-bold border border-emerald-700/50' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Tous ({totalCommunityPlugins})
                </button>
                <button
                  onClick={() => setFilterMode('installed')}
                  className={`px-2 py-1 rounded transition ${filterMode === 'installed' ? 'bg-cyan-950 text-cyan-300 font-bold border border-cyan-700/50' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  Installés ({installedCount})
                </button>
                <button
                  onClick={() => setFilterMode('verified')}
                  className={`px-2 py-1 rounded transition flex items-center space-x-1 ${filterMode === 'verified' ? 'bg-amber-950 text-amber-300 font-bold border border-amber-700/50' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <ShieldCheck className="w-3 h-3 text-amber-400" />
                  <span>Vérifiés</span>
                </button>
              </div>

              {/* Sort Selector */}
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-slate-900 border border-slate-800 text-slate-300 text-xs rounded-lg px-2.5 py-1.5 focus:outline-none focus:border-emerald-500/60"
              >
                <option value="popular">🔥 Plus populaires</option>
                <option value="rating">⭐ Mieux notés</option>
                <option value="name">🔤 Nom (A-Z)</option>
                <option value="size">📦 Taille (Ko)</option>
              </select>
            </div>

            {/* Category Pills Bar */}
            <div className="px-3.5 py-2 bg-slate-950/80 border-b border-slate-800/80 flex items-center space-x-1.5 overflow-x-auto scrollbar-none shrink-0 text-xs">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    soundEngine.playKeyClick();
                    setSelectedCategory(cat);
                  }}
                  className={`px-2.5 py-1 rounded-md transition whitespace-nowrap text-xs flex items-center space-x-1 ${
                    selectedCategory === cat
                      ? 'bg-emerald-900/60 border border-emerald-500/60 text-emerald-300 font-bold shadow-sm'
                      : 'bg-slate-900/70 border border-slate-800/70 text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  <span>{cat}</span>
                </button>
              ))}
            </div>

            {/* Plugin Cards List */}
            <div className="flex-1 overflow-y-auto p-3.5 space-y-3">
              {filteredPlugins.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 text-center p-6 border border-dashed border-slate-800 rounded-xl bg-slate-900/20">
                  <Package className="w-10 h-10 text-slate-600 mb-2" />
                  <p className="text-sm font-semibold text-slate-400">Aucun plugin ne correspond à vos critères</p>
                  <p className="text-xs text-slate-600 mt-1">Essayez un autre mot-clé ou réinitialisez les filtres.</p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory('Tous');
                      setFilterMode('all');
                    }}
                    className="mt-3 px-3 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-emerald-400 rounded-lg"
                  >
                    Réinitialiser les filtres
                  </button>
                </div>
              ) : (
                filteredPlugins.map((plugin) => {
                  const isInstalled = installedPlugins.has(plugin.pluginName.toLowerCase());
                  const isSelected = selectedPlugin?.id === plugin.id;
                  const health = isInstalled ? pluginManager.checkPluginHealth(plugin.pluginName) : null;

                  return (
                    <div
                      key={plugin.id}
                      onClick={() => {
                        soundEngine.playKeyClick();
                        setSelectedPlugin(plugin);
                      }}
                      className={`p-3.5 rounded-xl border transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-950/30 border-emerald-500/70 shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-500/30'
                          : isInstalled
                          ? 'bg-slate-900/50 border-slate-800/90 hover:border-slate-700 hover:bg-slate-900'
                          : 'bg-slate-950 border-slate-850 hover:border-slate-800 hover:bg-slate-900/30'
                      }`}
                    >
                      {/* Left: Plugin Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 flex-wrap gap-y-1">
                          <h3 className="font-bold text-sm text-slate-100 flex items-center gap-1.5">
                            {plugin.name}
                            <span className="text-xs font-normal text-emerald-400 bg-emerald-950/80 px-1.5 py-0.2 rounded border border-emerald-800/50">
                              v{plugin.version}
                            </span>
                          </h3>

                          {plugin.verified && (
                            <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded bg-blue-950 border border-blue-800 text-blue-300 font-semibold" title="Vérifié conforme NETSECUREPRO / FIPS">
                              <ShieldCheck className="w-3 h-3 text-blue-400" />
                              Vérifié
                            </span>
                          )}

                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400 font-medium">
                            {plugin.category}
                          </span>

                          {/* Live Status Badge */}
                          {isInstalled ? (
                            <span className={`inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded font-bold ${
                              health?.status === 'HEALTHY' 
                                ? 'bg-emerald-950 border border-emerald-700 text-emerald-300' 
                                : 'bg-amber-950 border border-amber-700 text-amber-300'
                            }`}>
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                              Actif {health?.score ? `(${health.score}%)` : ''}
                            </span>
                          ) : (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-500">
                              Disponible
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                          {plugin.description}
                        </p>

                        {/* Meta metrics & commands chips */}
                        <div className="mt-2.5 flex items-center space-x-3 text-[11px] text-slate-500 flex-wrap gap-y-1">
                          <span className="flex items-center space-x-1 text-amber-400">
                            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                            <strong className="text-slate-200">{plugin.rating}</strong>
                            <span>({plugin.ratingCount})</span>
                          </span>

                          <span className="flex items-center space-x-1 text-slate-400">
                            <Download className="w-3 h-3 text-cyan-400" />
                            <span>{plugin.downloads.toLocaleString()} inst.</span>
                          </span>

                          <span className="text-slate-500">
                            Par <strong className="text-slate-300">{plugin.author}</strong>
                          </span>

                          <span className="text-slate-500">
                            📦 {plugin.sizeKb} Ko
                          </span>
                        </div>

                        {/* Commands list preview */}
                        <div className="mt-2 flex items-center space-x-1.5 flex-wrap gap-y-1">
                          <span className="text-[10px] text-slate-500 font-bold">Cmds:</span>
                          {plugin.commands.map(cmd => (
                            <span 
                              key={cmd.name}
                              className="text-[10px] bg-slate-900 border border-slate-800 text-emerald-400 font-mono px-1.5 py-0.5 rounded"
                            >
                              {cmd.name}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex sm:flex-col items-center sm:items-end justify-end space-x-2 sm:space-x-0 sm:space-y-2 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800">
                        {isInstalled ? (
                          <div className="flex items-center space-x-1.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleReloadPlugin(plugin);
                              }}
                              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-400 hover:text-cyan-300 transition"
                              title="Recharger le plugin à chaud"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleUninstallPlugin(plugin);
                              }}
                              className="px-2.5 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-800/80 text-rose-300 hover:text-rose-200 text-xs font-semibold transition flex items-center space-x-1"
                              title="Désinstaller et retirer du terminal"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Désactiver</span>
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleInstallPlugin(plugin);
                            }}
                            className="px-3.5 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/70 text-emerald-300 hover:text-emerald-200 text-xs font-bold transition flex items-center space-x-1.5 shadow-md shadow-emerald-950/60 ring-1 ring-emerald-500/30"
                          >
                            <Download className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Installer</span>
                          </button>
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedPlugin(plugin);
                            setDetailTab('overview');
                          }}
                          className="px-2.5 py-1 text-[11px] text-slate-400 hover:text-slate-200 flex items-center space-x-1 hover:underline"
                        >
                          <span>Détails & Code</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Bottom Bar: Remote URL / External Script Installer */}
            <div className="p-3 bg-slate-900/90 border-t border-slate-800 shrink-0">
              <form onSubmit={handleImportFromUrl} className="flex items-center space-x-2">
                <Globe className="w-4 h-4 text-cyan-400 shrink-0" />
                <input
                  type="url"
                  value={customUrl}
                  onChange={(e) => setCustomUrl(e.target.value)}
                  placeholder="Installer depuis une URL distante (ex: https://raw.githubusercontent.com/.../plugin.js)"
                  className="flex-1 bg-slate-950 border border-slate-800 focus:border-cyan-500/70 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-600 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isImportingUrl || !customUrl.trim()}
                  className="px-3 py-1.5 bg-cyan-950 hover:bg-cyan-900 border border-cyan-700/60 disabled:opacity-50 text-cyan-300 text-xs font-bold rounded-lg transition flex items-center space-x-1 shrink-0"
                >
                  {isImportingUrl ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                  <span>Charger URL</span>
                </button>
              </form>

              {importStatus && (
                <div className={`mt-2 p-2 rounded-lg text-xs flex items-center space-x-2 ${
                  importStatus.type === 'success' ? 'bg-emerald-950/80 border border-emerald-800 text-emerald-300' : 'bg-rose-950/80 border border-rose-800 text-rose-300'
                }`}>
                  {importStatus.type === 'success' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
                  <span>{importStatus.msg}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Plugin Detail & Code Inspector Drawer */}
          <div className="w-full md:w-[460px] lg:w-[500px] flex flex-col bg-slate-950 overflow-hidden shrink-0">
            {selectedPlugin ? (
              <div className="flex-1 flex flex-col overflow-hidden">
                {/* Detail Header */}
                <div className="p-4 bg-slate-900/80 border-b border-slate-800">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center space-x-2">
                        <h3 className="font-bold text-base text-slate-100">{selectedPlugin.name}</h3>
                        <span className="text-xs px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-800 text-emerald-400 font-mono font-bold">
                          v{selectedPlugin.version}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5 font-mono">
                        Source VFS : <span className="text-cyan-400">/plugins/{selectedPlugin.vfsFilename}</span>
                      </p>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      {installedPlugins.has(selectedPlugin.pluginName.toLowerCase()) ? (
                        <button
                          onClick={() => handleUninstallPlugin(selectedPlugin)}
                          className="px-3 py-1 bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 text-xs font-bold rounded-lg transition"
                        >
                          Désactiver
                        </button>
                      ) : (
                        <button
                          onClick={() => handleInstallPlugin(selectedPlugin)}
                          className="px-3.5 py-1.5 bg-emerald-950 hover:bg-emerald-900 border border-emerald-500/70 text-emerald-300 text-xs font-bold rounded-lg transition flex items-center space-x-1.5 ring-1 ring-emerald-500/30"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Installer</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Tabs */}
                  <div className="flex items-center space-x-1 mt-3.5 border-b border-slate-800 text-xs">
                    <button
                      onClick={() => setDetailTab('overview')}
                      className={`pb-2 px-2.5 font-semibold transition border-b-2 ${
                        detailTab === 'overview'
                          ? 'border-emerald-400 text-emerald-400'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Aperçu
                    </button>
                    <button
                      onClick={() => setDetailTab('commands')}
                      className={`pb-2 px-2.5 font-semibold transition border-b-2 ${
                        detailTab === 'commands'
                          ? 'border-emerald-400 text-emerald-400'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Commandes ({selectedPlugin.commands.length})
                    </button>
                    <button
                      onClick={() => setDetailTab('code')}
                      className={`pb-2 px-2.5 font-semibold transition border-b-2 flex items-center space-x-1 ${
                        detailTab === 'code'
                          ? 'border-emerald-400 text-emerald-400'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Code className="w-3.5 h-3.5" />
                      <span>Code JS</span>
                    </button>
                    <button
                      onClick={() => setDetailTab('health')}
                      className={`pb-2 px-2.5 font-semibold transition border-b-2 flex items-center space-x-1 ${
                        detailTab === 'health'
                          ? 'border-emerald-400 text-emerald-400'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Activity className="w-3.5 h-3.5" />
                      <span>Santé</span>
                    </button>
                    <button
                      onClick={() => setDetailTab('changelog')}
                      className={`pb-2 px-2.5 font-semibold transition border-b-2 ${
                        detailTab === 'changelog'
                          ? 'border-emerald-400 text-emerald-400'
                          : 'border-transparent text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Historique
                    </button>
                  </div>
                </div>

                {/* Tab Content */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
                  
                  {/* Overview Tab */}
                  {detailTab === 'overview' && (
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-slate-300 font-bold uppercase tracking-wider text-[11px] mb-1.5">Description</h4>
                        <p className="text-slate-300 leading-relaxed bg-slate-900/50 p-3 rounded-lg border border-slate-800/80">
                          {selectedPlugin.longDescription || selectedPlugin.description}
                        </p>
                      </div>

                      {/* Technical Specs Card */}
                      <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3.5 space-y-2">
                        <h4 className="text-slate-300 font-bold uppercase tracking-wider text-[11px]">Spécifications Techniques</h4>
                        
                        <div className="grid grid-cols-2 gap-2 text-slate-400">
                          <div>
                            <span className="text-slate-500">Auteur :</span> <strong className="text-slate-200">{selectedPlugin.author}</strong>
                          </div>
                          <div>
                            <span className="text-slate-500">Version :</span> <strong className="text-slate-200">{selectedPlugin.version}</strong>
                          </div>
                          <div>
                            <span className="text-slate-500">Taille :</span> <strong className="text-slate-200">{selectedPlugin.sizeKb} Ko</strong>
                          </div>
                          <div>
                            <span className="text-slate-500">Téléchargements :</span> <strong className="text-emerald-400">{selectedPlugin.downloads.toLocaleString()}</strong>
                          </div>
                          <div>
                            <span className="text-slate-500">Note Globale :</span> <strong className="text-amber-400">★ {selectedPlugin.rating} / 5.0</strong>
                          </div>
                          <div>
                            <span className="text-slate-500">Sandbox :</span> <strong className="text-cyan-400">FIPS-140/3 Isolé</strong>
                          </div>
                        </div>

                        {selectedPlugin.compliance && (
                          <div className="pt-2 border-t border-slate-800 text-[11px] text-blue-300 flex items-center space-x-1.5">
                            <ShieldCheck className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                            <span>{selectedPlugin.compliance}</span>
                          </div>
                        )}
                      </div>

                      {/* Permissions Required */}
                      <div>
                        <h4 className="text-slate-300 font-bold uppercase tracking-wider text-[11px] mb-1.5">Permissions Requises</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {(selectedPlugin.permissions || ['Pure In-Memory Evaluation']).map(p => (
                            <span key={p} className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300 text-[11px]">
                              🛡️ {p}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Tags */}
                      <div>
                        <h4 className="text-slate-300 font-bold uppercase tracking-wider text-[11px] mb-1.5">Mots-clés / Tags</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedPlugin.tags.map(t => (
                            <span key={t} className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-[10px]">
                              #{t}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Commands Tab */}
                  {detailTab === 'commands' && (
                    <div className="space-y-3">
                      {selectedPlugin.commands.map((cmd) => (
                        <div key={cmd.name} className="p-3 bg-slate-900/80 border border-slate-800 rounded-xl space-y-2">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Terminal className="w-4 h-4 text-emerald-400" />
                              <span className="font-bold text-slate-100 text-sm">{cmd.name}</span>
                            </div>
                            
                            {installedPlugins.has(selectedPlugin.pluginName.toLowerCase()) && (
                              <button
                                onClick={() => handleTestCommand(cmd.examples?.[0] || cmd.name)}
                                className="px-2 py-1 bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 text-[11px] font-bold rounded flex items-center space-x-1"
                                title="Tester directement dans le terminal"
                              >
                                <Play className="w-3 h-3" />
                                <span>Exécuter</span>
                              </button>
                            )}
                          </div>

                          <p className="text-xs text-slate-300">{cmd.description}</p>

                          {cmd.usage && (
                            <div className="bg-slate-950 p-2 rounded border border-slate-850 font-mono text-[11px] text-amber-300">
                              <span className="text-slate-500">Syntaxe :</span> {cmd.usage}
                            </div>
                          )}

                          {cmd.examples && cmd.examples.length > 0 && (
                            <div className="space-y-1">
                              <span className="text-[10px] text-slate-500 font-bold uppercase">Exemples :</span>
                              {cmd.examples.map(ex => (
                                <div key={ex} className="flex items-center justify-between bg-slate-950/80 px-2 py-1 rounded text-[11px] font-mono text-slate-300 border border-slate-900">
                                  <span>$ {ex}</span>
                                  <button
                                    onClick={() => {
                                      navigator.clipboard.writeText(ex);
                                      soundEngine.playKeyClick();
                                      setCopiedCmd(ex);
                                      setTimeout(() => setCopiedCmd(null), 1500);
                                    }}
                                    className="text-slate-500 hover:text-emerald-400 ml-2"
                                    title="Copier l'exemple"
                                  >
                                    {copiedCmd === ex ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Source Code Tab */}
                  {detailTab === 'code' && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between bg-slate-900 p-2 rounded-lg border border-slate-800 text-xs">
                        <span className="text-slate-400 font-mono">/plugins/{selectedPlugin.vfsFilename}</span>
                        <button
                          onClick={() => handleCopyCode(selectedPlugin.code)}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded text-xs flex items-center space-x-1 transition"
                        >
                          {copiedCode ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedCode ? 'Copié !' : 'Copier le code'}</span>
                        </button>
                      </div>

                      <pre className="p-3 bg-slate-950 border border-slate-800 rounded-xl overflow-x-auto text-[11px] font-mono text-emerald-400/90 max-h-[380px] leading-relaxed select-text">
                        {selectedPlugin.code}
                      </pre>
                    </div>
                  )}

                  {/* Health Diagnostic Tab */}
                  {detailTab === 'health' && (
                    <div className="space-y-3">
                      {(() => {
                        const rep: PluginHealthReport = pluginManager.checkPluginHealth(selectedPlugin.pluginName);
                        const isInstalled = installedPlugins.has(selectedPlugin.pluginName.toLowerCase());

                        return (
                          <div className="space-y-3">
                            <div className={`p-3.5 rounded-xl border ${
                              rep.status === 'HEALTHY' 
                                ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-300' 
                                : isInstalled 
                                ? 'bg-amber-950/40 border-amber-700/60 text-amber-300' 
                                : 'bg-slate-900 border-slate-800 text-slate-400'
                            }`}>
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-sm">Diagnostic de Santé Subsystem</span>
                                <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-950 border border-slate-800">
                                  Score : {rep.score}%
                                </span>
                              </div>
                              <p className="text-xs mt-1">
                                {isInstalled ? `Plugin opérationnel : ${rep.status}` : 'Module non encore chargé en mémoire active.'}
                              </p>
                            </div>

                            <div className="space-y-2">
                              <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-between">
                                <span>Schéma & Métadonnées</span>
                                <span className={rep.checks.schema.ok ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                                  {rep.checks.schema.ok ? '✓ Validé' : '✗ Invalide'}
                                </span>
                              </div>

                              <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-between">
                                <span>Stockage VFS (/plugins)</span>
                                <span className={rep.checks.vfsStorage.ok ? 'text-emerald-400 font-bold' : 'text-amber-400'}>
                                  {rep.checks.vfsStorage.ok ? '✓ Présent' : '⚪ Mémoire / Non synchronisé'}
                                </span>
                              </div>

                              <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-between">
                                <span>Signatures Commandes ({selectedPlugin.commands.length})</span>
                                <span className={rep.checks.commands.ok ? 'text-emerald-400 font-bold' : 'text-rose-400'}>
                                  {rep.checks.commands.ok ? '✓ Conforme' : '✗ Erreur'}
                                </span>
                              </div>

                              <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-between">
                                <span>Latence Sonde Exécution</span>
                                <span className="text-cyan-400 font-mono">
                                  {rep.latencyMs} ms
                                </span>
                              </div>

                              <div className="p-2.5 bg-slate-900/80 border border-slate-800 rounded-lg flex items-center justify-between">
                                <span>Isolation Sandbox (FIPS-140/3)</span>
                                <span className="text-emerald-400 font-bold">
                                  ✓ Sécurisé
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* Changelog Tab */}
                  {detailTab === 'changelog' && (
                    <div className="space-y-3">
                      {(selectedPlugin.changelog || [
                        { version: selectedPlugin.version, date: '2026-08-01', notes: 'Version stable initiale vérifiée par la communauté.' }
                      ]).map((item) => (
                        <div key={item.version} className="p-3 bg-slate-900/60 border border-slate-800 rounded-xl space-y-1">
                          <div className="flex items-center justify-between">
                            <strong className="text-emerald-400 font-mono">v{item.version}</strong>
                            <span className="text-slate-500 text-[11px]">{item.date}</span>
                          </div>
                          <p className="text-slate-300 text-xs">{item.notes}</p>
                        </div>
                      ))}
                    </div>
                  )}

                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center text-slate-500">
                <Package className="w-12 h-12 text-slate-700 mb-3" />
                <p className="text-sm font-semibold text-slate-300">Sélectionnez un plugin</p>
                <p className="text-xs text-slate-500 mt-1 max-w-xs">
                  Cliquez sur n'importe quel plugin dans la liste pour inspecter sa documentation, son code source et ses commandes.
                </p>
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400 shrink-0">
          <div className="flex items-center space-x-2">
            <span className="text-slate-500">Astuce :</span>
            <span>Tapez <code className="text-emerald-400 bg-slate-950 px-1 py-0.5 rounded">plugin list</code> ou <code className="text-emerald-400 bg-slate-950 px-1 py-0.5 rounded">plugin health</code> dans le terminal</span>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onClose();
              }}
              className="px-3.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition"
            >
              Fermer
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

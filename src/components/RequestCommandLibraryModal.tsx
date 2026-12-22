import React, { useState, useMemo } from 'react';
import { Search, Terminal, Sparkles, Copy, Play, Check, X, Cpu, ShieldAlert, Code2, Layers, BookOpen, Zap, ArrowRight } from 'lucide-react';
import { REQUEST_COMMAND_LIBRARY, RequestOrCommandItem } from '../data/requestCommandLibrary';
import { soundEngine } from '../lib/audio';
import { AIAgentId } from '../types';

interface RequestCommandLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExecuteCommand: (commandStr: string) => void;
  onSelectAgent?: (agentId: AIAgentId) => void;
}

export const RequestCommandLibraryModal: React.FC<RequestCommandLibraryModalProps> = ({
  isOpen,
  onClose,
  onExecuteCommand,
  onSelectAgent,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Tous');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const set = new Set<string>();
    set.add('Tous');
    set.add('Commandes Shell');
    set.add('Requêtes GEMINI 20.6');
    REQUEST_COMMAND_LIBRARY.forEach((item) => set.add(item.category));
    return Array.from(set);
  }, []);

  const filteredItems = useMemo(() => {
    return REQUEST_COMMAND_LIBRARY.filter((item) => {
      // Category filter
      if (selectedCategory === 'Commandes Shell' && item.type !== 'command') return false;
      if (selectedCategory === 'Requêtes GEMINI 20.6' && item.type !== 'request') return false;
      if (
        selectedCategory !== 'Tous' &&
        selectedCategory !== 'Commandes Shell' &&
        selectedCategory !== 'Requêtes GEMINI 20.6' &&
        item.category !== selectedCategory
      ) {
        return false;
      }

      // Query filter
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.commandOrQuery.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [searchQuery, selectedCategory]);

  if (!isOpen) return null;

  const handleCopy = (item: RequestOrCommandItem) => {
    navigator.clipboard.writeText(item.commandOrQuery);
    setCopiedId(item.id);
    soundEngine.playKeyClick();
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExecute = (item: RequestOrCommandItem) => {
    soundEngine.playBeep();
    if (item.recommendedAgent && onSelectAgent) {
      onSelectAgent(item.recommendedAgent);
    }
    onExecuteCommand(item.commandOrQuery);
    onClose();
  };

  const getItemCategoryIcon = (category: string) => {
    switch (category) {
      case 'GEMINI Engine Core 20.6':
        return <Sparkles className="w-4 h-4 text-amber-400" />;
      case 'Securite & Audit':
        return <ShieldAlert className="w-4 h-4 text-cyan-400" />;
      case 'Developpement':
        return <Code2 className="w-4 h-4 text-amber-400" />;
      case 'Compilation & Packaging':
        return <Layers className="w-4 h-4 text-purple-400" />;
      case 'Matrice & Vision':
        return <Zap className="w-4 h-4 text-emerald-400" />;
      default:
        return <Terminal className="w-4 h-4 text-indigo-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 font-mono select-none animate-in fade-in duration-200">
      <div className="bg-slate-950 border border-amber-500/40 rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-amber-950/80 border border-amber-500/40 text-amber-400">
              <BookOpen className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider">
                  BIBLIOTHÈQUE DE REQUÊTES IA & COMMANDES
                </h3>
                <span className="text-[10px] px-2 py-0.5 rounded bg-amber-950 text-amber-300 border border-amber-800 font-bold">
                  GEMINI CORE 20.6 v7
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Explorez, copiez et exécutez les commandes système VFS et requêtes d'agent
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundEngine.playKeyClick();
              onClose();
            }}
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-100 border border-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Filter Bar */}
        <div className="p-4 bg-slate-900/50 border-b border-slate-800 space-y-3">
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une requête IA ou commande terminal (ex: audit, ls, python, compile, rgpd)..."
              className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-amber-300 placeholder-slate-600 focus:outline-none focus:border-amber-500/80 font-bold"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2.5 text-xs text-slate-500 hover:text-slate-300"
              >
                Effacer
              </button>
            )}
          </div>

          {/* Category Badges */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    soundEngine.playKeyClick();
                    setSelectedCategory(cat);
                  }}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 transition ${
                    isSelected
                      ? 'bg-amber-500 text-slate-950 shadow-md shadow-amber-950/50'
                      : 'bg-slate-900 text-slate-400 hover:bg-slate-800 border border-slate-800'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* List Content */}
        <div className="p-4 overflow-y-auto flex-1 space-y-3 scrollbar-thin">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <Search className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-xs text-slate-400 font-bold">Aucune requête ou commande ne correspond à votre recherche.</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('Tous');
                }}
                className="text-xs text-amber-400 hover:underline font-bold"
              >
                Réinitialiser les filtres
              </button>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className="p-3.5 bg-slate-900/60 hover:bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-xl transition space-y-2.5 group"
              >
                {/* Item Top Row */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2.5">
                    <div className="p-1.5 rounded-lg bg-slate-950 border border-slate-800">
                      {getItemCategoryIcon(item.category)}
                    </div>
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs font-bold text-slate-100 group-hover:text-amber-300 transition">
                          {item.title}
                        </span>
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase border ${
                            item.type === 'request'
                              ? 'bg-amber-950/60 text-amber-400 border-amber-800/60'
                              : 'bg-cyan-950/60 text-cyan-400 border-cyan-800/60'
                          }`}
                        >
                          {item.type === 'request' ? 'REQUÊTE GEMINI 20.6' : 'COMMANDE TERMINAL'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-0.5">{item.description}</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-1.5 shrink-0">
                    <button
                      onClick={() => handleCopy(item)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 transition flex items-center space-x-1 text-[11px] font-bold"
                      title="Copier la commande"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-400">Copié !</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copier</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleExecute(item)}
                      className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold transition flex items-center space-x-1 text-[11px] shadow-md shadow-amber-950/50"
                      title="Exécuter immédiatement dans le terminal"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Exécuter</span>
                    </button>
                  </div>
                </div>

                {/* Command / Query Code Box */}
                <div className="p-2.5 bg-slate-950 border border-slate-800/90 rounded-lg flex items-center justify-between text-xs font-mono text-amber-300 overflow-x-auto">
                  <code className="whitespace-pre-wrap break-all pr-2">{item.commandOrQuery}</code>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-600 group-hover:text-amber-400 shrink-0 transition" />
                </div>

                {/* Tags */}
                <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/40">
                  <div className="flex items-center space-x-1.5">
                    {item.tags.map((tag) => (
                      <span key={tag} className="px-1.5 py-0.5 bg-slate-950 rounded text-slate-400 border border-slate-800">
                        #{tag}
                      </span>
                    ))}
                  </div>

                  {item.recommendedAgent && (
                    <span className="text-indigo-400 font-bold flex items-center space-x-1">
                      <Cpu className="w-3 h-3" />
                      <span>Agent recommandé: {item.recommendedAgent}</span>
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <span>
            {filteredItems.length} élément(s) disponible(s) dans la bibliothèque
          </span>
          <span className="text-[11px] text-amber-400 font-bold">
            Moteur Actif: GEMINI Engine Core 20.6 v7
          </span>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Terminal,
  Folder,
  FileText,
  FileCode,
  Zap,
  Sparkles,
  History,
  CornerDownLeft,
  ChevronRight,
  BookOpen,
  Cpu,
  Flame,
  Settings,
  Package,
  Tv,
  Bot,
  Sliders,
  X
} from 'lucide-react';
import { AutocompleteItem } from '../hooks/useCommandAutocompletion';
import { soundEngine } from '../lib/audio';

interface AutocompleteDropdownProps {
  suggestions: AutocompleteItem[];
  selectedIndex: number;
  inputVal: string;
  onSelectSuggestion: (text: string) => void;
  onClose: () => void;
}

export const AutocompleteDropdown: React.FC<AutocompleteDropdownProps> = ({
  suggestions,
  selectedIndex,
  inputVal,
  onSelectSuggestion,
  onClose
}) => {
  const [filterType, setFilterType] = useState<'all' | 'alias' | 'command'>('all');
  const listRef = useRef<HTMLDivElement | null>(null);
  const selectedItemRef = useRef<HTMLButtonElement | null>(null);

  // Compute counts
  const aliasCount = useMemo(() => suggestions.filter((s) => s.type === 'alias').length, [suggestions]);
  const commandCount = useMemo(() => suggestions.filter((s) => s.type === 'command' || s.type === 'subcommand').length, [suggestions]);

  // Filtered suggestions based on tab selection
  const filteredSuggestions = useMemo(() => {
    if (filterType === 'alias') return suggestions.filter((s) => s.type === 'alias');
    if (filterType === 'command') return suggestions.filter((s) => s.type === 'command' || s.type === 'subcommand');
    return suggestions;
  }, [suggestions, filterType]);

  // Auto-scroll the list to keep the highlighted suggestion visible
  useEffect(() => {
    if (selectedItemRef.current && listRef.current) {
      const container = listRef.current;
      const item = selectedItemRef.current;
      const containerTop = container.scrollTop;
      const containerBottom = containerTop + container.clientHeight;
      const itemTop = item.offsetTop;
      const itemBottom = itemTop + item.clientHeight;

      if (itemTop < containerTop) {
        container.scrollTop = itemTop - 4;
      } else if (itemBottom > containerBottom) {
        container.scrollTop = itemBottom - container.clientHeight + 4;
      }
    }
  }, [selectedIndex]);

  if (suggestions.length === 0) return null;

  // Helper to highlight matching portion of text
  const renderHighlightedText = (text: string, query: string) => {
    if (!query || !query.trim()) return <span>{text}</span>;

    const trimmedQuery = query.trim().split(' ').pop() || query.trim();
    const lowerText = text.toLowerCase();
    const lowerQuery = trimmedQuery.toLowerCase();
    const matchIndex = lowerText.indexOf(lowerQuery);

    if (matchIndex === -1) {
      return <span>{text}</span>;
    }

    const before = text.slice(0, matchIndex);
    const match = text.slice(matchIndex, matchIndex + trimmedQuery.length);
    const after = text.slice(matchIndex + trimmedQuery.length);

    return (
      <span className="truncate">
        {before}
        <span className="text-emerald-400 font-bold underline decoration-emerald-500/70 bg-emerald-950/80 px-0.5 rounded">
          {match}
        </span>
        {after}
      </span>
    );
  };

  // Helper for icons based on item type and category
  const getItemIcon = (item: AutocompleteItem) => {
    if (item.type === 'alias') {
      return <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    }

    const text = item.text.toLowerCase();
    const category = item.category?.toLowerCase() || '';

    if (text.startsWith('sahbi') || text.startsWith('bein') || text.startsWith('tv') || text.startsWith('stream') || text.includes('vfs_bin.html')) {
      return <Tv className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
    }

    if (category.includes('ia core') || text.startsWith('ai') || text.startsWith('agents') || text.startsWith('ia22') || text.startsWith('claude') || text.startsWith('zcore')) {
      return <Bot className="w-3.5 h-3.5 text-purple-400 shrink-0" />;
    }

    if (category.includes('système') || text.startsWith('settings') || text.startsWith('config')) {
      return <Sliders className="w-3.5 h-3.5 text-blue-400 shrink-0" />;
    }

    if (category.includes('plugin') || text.startsWith('plugin') || text.startsWith('calc') || text.startsWith('weather')) {
      return <Package className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    }

    if (item.type === 'directory') {
      return <Folder className="w-3.5 h-3.5 text-amber-400 shrink-0" />;
    }

    if (item.type === 'file') {
      if (text.endsWith('.sh') || text.endsWith('.py') || text.endsWith('.js') || text.endsWith('.code')) {
        return <FileCode className="w-3.5 h-3.5 text-cyan-400 shrink-0" />;
      }
      return <FileText className="w-3.5 h-3.5 text-slate-300 shrink-0" />;
    }

    if (item.type === 'history') {
      return <History className="w-3.5 h-3.5 text-indigo-400 shrink-0" />;
    }

    return <Terminal className="w-3.5 h-3.5 text-emerald-400 shrink-0" />;
  };

  // Helper for category badge styling
  const getItemBadge = (item: AutocompleteItem) => {
    if (item.type === 'alias') {
      return (
        <span className="px-1.5 py-0.5 text-[9px] rounded bg-amber-950 text-amber-300 border border-amber-600/80 font-mono font-bold shrink-0 flex items-center space-x-1 shadow-sm">
          <Zap className="w-2.5 h-2.5 text-amber-400" />
          <span>ALIAS</span>
        </span>
      );
    }

    const text = item.text.toLowerCase();
    if (text.startsWith('sahbi') || text.startsWith('bein') || text.startsWith('tv') || text.startsWith('stream')) {
      return (
        <span className="px-1.5 py-0.5 text-[9px] rounded bg-cyan-950 text-cyan-300 border border-cyan-700/80 font-mono font-bold shrink-0">
          HEXA STREAM
        </span>
      );
    }

    if (item.category === 'IA Core' || text.startsWith('ai') || text === 'agents') {
      return (
        <span className="px-1.5 py-0.5 text-[9px] rounded bg-purple-950 text-purple-300 border border-purple-700/80 font-mono font-bold shrink-0">
          IA CORE
        </span>
      );
    }

    if (item.category === 'Système') {
      return (
        <span className="px-1.5 py-0.5 text-[9px] rounded bg-blue-950 text-blue-300 border border-blue-700/80 font-mono font-bold shrink-0">
          SYSTÈME
        </span>
      );
    }

    if (item.category === 'Plugins & Outils') {
      return (
        <span className="px-1.5 py-0.5 text-[9px] rounded bg-amber-950/80 text-amber-300 border border-amber-700/80 font-mono font-bold shrink-0">
          PLUGIN
        </span>
      );
    }

    if (item.category === 'VFS & Fichiers' || item.type === 'file' || item.type === 'directory') {
      return (
        <span className="px-1.5 py-0.5 text-[9px] rounded bg-slate-800 text-slate-300 border border-slate-700 font-mono font-bold shrink-0">
          VFS
        </span>
      );
    }

    return (
      <span className="px-1.5 py-0.5 text-[9px] rounded bg-emerald-950 text-emerald-300 border border-emerald-700/80 font-mono font-bold shrink-0">
        COMMANDE
      </span>
    );
  };

  const visibleItems = filteredSuggestions.slice(0, 12);

  return (
    <div
      id="terminal-floating-suggestion-list"
      className="w-full bg-slate-950/95 backdrop-blur-xl border border-emerald-500/50 rounded-xl shadow-2xl overflow-hidden text-xs flex flex-col z-50 ring-1 ring-emerald-500/30 animate-in fade-in slide-in-from-bottom-2 duration-150 select-none"
      style={{ maxHeight: '280px' }}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Autocomplete Header Bar with Counts & Filter Tabs */}
      <div className="flex items-center justify-between px-3 py-2 bg-slate-900/95 border-b border-slate-800/90 text-[11px]">
        <div className="flex items-center space-x-2 truncate">
          <div className="flex items-center space-x-1.5">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="font-bold text-slate-100 uppercase tracking-wider font-mono">
              Suggestions Commandes & Alias
            </span>
          </div>

          {/* Quick Counter Pills */}
          <div className="hidden sm:flex items-center space-x-1.5">
            {aliasCount > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-amber-950/90 text-amber-300 border border-amber-700/70 font-mono text-[10px] font-bold flex items-center space-x-1 shadow-sm">
                <Zap className="w-2.5 h-2.5 text-amber-400" />
                <span>{aliasCount} alias</span>
              </span>
            )}
            <span className="px-2 py-0.5 rounded-full bg-emerald-950/90 text-emerald-300 border border-emerald-700/70 font-mono text-[10px] font-bold shadow-sm">
              {commandCount} commande{commandCount > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Filter Switcher & Keyboard Navigation Guide */}
        <div className="flex items-center space-x-2 text-[10px] text-slate-400 font-mono shrink-0">
          <div className="hidden md:flex items-center bg-slate-950 rounded-lg p-0.5 border border-slate-800 space-x-0.5">
            <button
              type="button"
              onClick={() => setFilterType('all')}
              className={`px-2 py-0.5 rounded text-[10px] transition ${
                filterType === 'all'
                  ? 'bg-emerald-950 text-emerald-300 font-bold border border-emerald-800'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Tous ({suggestions.length})
            </button>
            {aliasCount > 0 && (
              <button
                type="button"
                onClick={() => setFilterType('alias')}
                className={`px-2 py-0.5 rounded text-[10px] transition ${
                  filterType === 'alias'
                    ? 'bg-amber-950 text-amber-300 font-bold border border-amber-800'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Alias ({aliasCount})
              </button>
            )}
            <button
              type="button"
              onClick={() => setFilterType('command')}
              className={`px-2 py-0.5 rounded text-[10px] transition ${
                filterType === 'command'
                  ? 'bg-emerald-950 text-emerald-300 font-bold border border-emerald-800'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Commandes ({commandCount})
            </button>
          </div>

          <span className="hidden sm:inline-flex items-center space-x-1 text-slate-400">
            <kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">Tab ↹</kbd>
            <span>/</span>
            <kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">↑↓</kbd>
          </span>

          <span className="hidden sm:inline-flex items-center space-x-1 text-slate-400">
            <kbd className="px-1 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700">↵</kbd>
            <span>Valider</span>
          </span>

          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
            title="Fermer la liste (Échap)"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Suggestion Items List */}
      <div
        ref={listRef}
        className="flex-1 overflow-y-auto p-1.5 space-y-1 scrollbar-thin max-h-52"
      >
        {visibleItems.map((item, index) => {
          const isSelected = index === selectedIndex || (selectedIndex === -1 && index === 0);

          return (
            <button
              key={item.id}
              ref={isSelected ? selectedItemRef : null}
              type="button"
              onClick={() => {
                soundEngine.playKeyClick();
                onSelectSuggestion(item.text);
              }}
              className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-mono transition flex items-center justify-between group cursor-pointer ${
                isSelected
                  ? 'bg-emerald-950/90 text-emerald-100 border border-emerald-400/90 shadow-md ring-1 ring-emerald-400/40'
                  : 'bg-slate-900/40 hover:bg-slate-900/90 text-slate-300 border border-transparent hover:border-slate-800'
              }`}
            >
              {/* Left Column: Icon + Command/Alias Name + Badges */}
              <div className="flex items-center space-x-2.5 truncate min-w-0 pr-2">
                {getItemIcon(item)}

                <div className="flex items-center space-x-2 truncate">
                  <span className={`font-mono font-bold truncate text-xs ${isSelected ? 'text-white' : 'text-slate-100'}`}>
                    {renderHighlightedText(item.displayLabel, inputVal)}
                  </span>

                  {getItemBadge(item)}

                  {/* Target Preview for User Aliases */}
                  {item.type === 'alias' && item.aliasTarget && (
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-950/50 text-amber-200/90 border border-amber-800/50 font-mono truncate hidden sm:inline">
                      → <code className="text-amber-300 font-bold">{item.aliasTarget}</code>
                    </span>
                  )}

                  {/* Frequency Counter Badge */}
                  {item.frequencyCount && item.frequencyCount > 0 ? (
                    <span className="px-1.5 py-0.2 text-[9px] rounded bg-amber-950/90 text-amber-300 border border-amber-700/60 font-bold flex items-center space-x-0.5 shrink-0">
                      <Flame className="w-2.5 h-2.5 text-amber-400" />
                      <span>x{item.frequencyCount}</span>
                    </span>
                  ) : null}
                </div>
              </div>

              {/* Right Column: Description Detail & Action Indicator */}
              <div className="flex items-center space-x-2 shrink-0 text-[10px]">
                {item.detail && (
                  <span className="text-slate-400 truncate max-w-[260px] hidden md:inline font-mono">
                    {item.detail}
                  </span>
                )}

                {isSelected ? (
                  <span className="flex items-center space-x-1 px-2 py-0.5 rounded bg-emerald-900/90 text-emerald-200 border border-emerald-500 font-bold text-[9px] shadow-sm animate-in fade-in">
                    <CornerDownLeft className="w-2.5 h-2.5 text-emerald-400" />
                    <span>Appliquer [↵]</span>
                  </span>
                ) : (
                  <span className="text-slate-600 group-hover:text-slate-400 font-mono text-[9px] hidden sm:inline">
                    Tab ↹
                  </span>
                )}
              </div>
            </button>
          );
        })}

        {filteredSuggestions.length > 12 && (
          <div className="text-[10px] text-slate-500 text-center py-1 font-mono border-t border-slate-900">
            +{filteredSuggestions.length - 12} autre{filteredSuggestions.length - 12 > 1 ? 's' : ''} résultat{filteredSuggestions.length - 12 > 1 ? 's' : ''} disponible{filteredSuggestions.length - 12 > 1 ? 's' : ''} (continuez à saisir pour filtrer)
          </div>
        )}
      </div>

      {/* Footer Navigation Tip Bar */}
      <div className="px-3 py-1 bg-slate-950/80 border-t border-slate-900 text-[10px] font-mono text-slate-500 flex items-center justify-between">
        <span className="flex items-center space-x-1.5 truncate">
          <span className="text-emerald-400 font-bold">💡 Astuce :</span>
          <span>Appuyez sur <kbd className="text-slate-300 bg-slate-800 px-1 rounded">Tab ↹</kbd> pour faire défiler, <kbd className="text-slate-300 bg-slate-800 px-1 rounded">↵</kbd> pour insérer</span>
        </span>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-400 hover:text-slate-200 underline text-[10px] shrink-0 ml-2"
        >
          Masquer
        </button>
      </div>
    </div>
  );
};

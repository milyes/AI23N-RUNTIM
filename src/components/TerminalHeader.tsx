import React from 'react';
import { TerminalTab, AIAgentId, TerminalTheme } from '../types';
import { Terminal, Plus, X, Volume2, VolumeX, Cpu, Sparkles, Activity, Shield, Maximize2, Minimize2, MessageSquareText, Upload, Download, Package, BookOpen, Columns, ArrowUpDown, Link2, Gauge, FileDown, Award, ShieldCheck, Disc, HardDrive, Boxes, Sliders } from 'lucide-react';
import { soundEngine } from '../lib/audio';

interface TerminalHeaderProps {
  tabs: TerminalTab[];
  activeTabId: string;
  secondaryTabId?: string;
  isSplitView?: boolean;
  onToggleSplitView?: () => void;
  isSyncScroll?: boolean;
  onToggleSyncScroll?: () => void;
  onSelectTab: (id: string) => void;
  onNewTab: () => void;
  onCloseTab: (id: string) => void;
  activeAgent: AIAgentId;
  onOpenAgentsModal: () => void;
  theme: TerminalTheme;
  onChangeTheme: (theme: TerminalTheme) => void;
  audioEnabled: boolean;
  onToggleAudio: () => void;
  autoAI: boolean;
  onToggleAutoAI: () => void;
  onOpenSysinfo: () => void;
  isFullscreen: boolean;
  onToggleFullscreen: () => void;
  onOpenConversationsModal?: () => void;
  onOpenUploadModal?: () => void;
  onOpenDownloadModal?: () => void;
  onOpenCompileModal?: () => void;
  onOpenLibraryModal?: () => void;
  onOpenMarketplaceModal?: () => void;
  onOpenExportModal?: () => void;
  onOpenLicenseModal?: () => void;
  onOpenMacroModal?: () => void;
  onOpenDriveModal?: () => void;
  onOpenSettingsModal?: () => void;
  isStatsOpen?: boolean;
  onToggleStats?: () => void;
}

export const TerminalHeader: React.FC<TerminalHeaderProps> = ({
  tabs,
  activeTabId,
  secondaryTabId,
  isSplitView,
  onToggleSplitView,
  isSyncScroll,
  onToggleSyncScroll,
  onSelectTab,
  onNewTab,
  onCloseTab,
  activeAgent,
  onOpenAgentsModal,
  theme,
  onChangeTheme,
  audioEnabled,
  onToggleAudio,
  autoAI,
  onToggleAutoAI,
  onOpenSysinfo,
  isFullscreen,
  onToggleFullscreen,
  onOpenConversationsModal,
  onOpenUploadModal,
  onOpenDownloadModal,
  onOpenCompileModal,
  onOpenLibraryModal,
  onOpenMarketplaceModal,
  onOpenExportModal,
  onOpenLicenseModal,
  onOpenMacroModal,
  onOpenDriveModal,
  onOpenSettingsModal,
  isStatsOpen,
  onToggleStats,
}) => {

  const getThemeBadgeColor = (t: TerminalTheme) => {
    switch (t) {
      case 'cyberpunk': return 'text-emerald-400 border-emerald-500/30 bg-emerald-950/40';
      case 'matrix': return 'text-emerald-500 border-emerald-500/40 bg-emerald-950/50';
      case 'synthwave': return 'text-pink-400 border-pink-500/30 bg-pink-950/40';
      case 'amber': return 'text-amber-400 border-amber-500/30 bg-amber-950/40';
      case 'dracula': return 'text-purple-400 border-purple-500/30 bg-purple-950/40';
      case 'cobalt': return 'text-blue-400 border-blue-500/30 bg-blue-950/40';
      default: return 'text-slate-300 border-slate-700 bg-slate-900';
    }
  };

  return (
    <div className="bg-slate-950 border-b border-slate-800/80 font-mono text-xs select-none">
      {/* Top Title & System Control Bar */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-900 bg-slate-950/90">
        {/* Left: Window Dots + App Brand */}
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-1.5">
            <span className="w-3 h-3 rounded-full bg-rose-500/80 inline-block border border-rose-600/50" />
            <span className="w-3 h-3 rounded-full bg-amber-500/80 inline-block border border-amber-600/50" />
            <span className="w-3 h-3 rounded-full bg-emerald-500/80 inline-block border border-emerald-600/50" />
          </div>

          <div className="flex items-center space-x-2 pl-2 border-l border-slate-800">
            <Terminal className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="font-bold text-slate-100 tracking-wider">
              MILYES-IA <span className="text-emerald-400">SUPER EMULATOR</span>
            </span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-800/80 text-emerald-400 font-bold">
              v4.0.9
            </span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="flex items-center space-x-2">
          {/* Agent Badge */}
          <button
            onClick={() => {
              soundEngine.playKeyClick();
              onOpenAgentsModal();
            }}
            className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition flex items-center space-x-1.5 text-xs"
            title="Changer d'Agent IA"
          >
            <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            <span className="font-bold text-emerald-400">{activeAgent}</span>
          </button>

          {/* Theme Selector */}
          <button
            onClick={() => {
              soundEngine.playKeyClick();
              const themes: TerminalTheme[] = ['cyberpunk', 'matrix', 'synthwave', 'amber', 'dracula', 'cobalt'];
              const nextIndex = (themes.indexOf(theme) + 1) % themes.length;
              onChangeTheme(themes[nextIndex]);
            }}
            className={`px-2.5 py-1 rounded border transition flex items-center space-x-1 text-xs font-bold ${getThemeBadgeColor(theme)}`}
            title="Changer le Thème Visuel"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span className="uppercase">{theme}</span>
          </button>

          {/* Auto-AI Toggle */}
          <button
            onClick={() => {
              soundEngine.playKeyClick();
              onToggleAutoAI();
            }}
            className={`px-2.5 py-1 rounded border transition flex items-center space-x-1 text-xs ${
              autoAI
                ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-400 font-bold'
                : 'bg-slate-900 border-slate-800 text-slate-500'
            }`}
            title="Auto-AI Mode: Route les commandes inconnues vers Gemini AI"
          >
            <Shield className="w-3.5 h-3.5" />
            <span>AUTO-AI: {autoAI ? 'ON' : 'OFF'}</span>
          </button>

          {/* Audio Toggle */}
          <button
            onClick={() => {
              onToggleAudio();
              soundEngine.playBeep();
            }}
            className={`p-1.5 rounded border transition ${
              audioEnabled
                ? 'bg-slate-900 border-slate-700 text-emerald-400'
                : 'bg-slate-900 border-slate-800 text-slate-600'
            }`}
            title={audioEnabled ? 'Effets sonores actifs' : 'Effets sonores muets'}
          >
            {audioEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>

          {/* Upload Button */}
          {onOpenUploadModal && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onOpenUploadModal();
              }}
              className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-emerald-400 transition"
              title="Importer des fichiers (Uploader)"
            >
              <Upload className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Export / Archive Session Button */}
          {onOpenExportModal && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onOpenExportModal();
              }}
              className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-emerald-400 hover:text-emerald-300 transition flex items-center space-x-1"
              title="Archiver & Exporter la Session (.txt / .pdf)"
            >
              <FileDown className="w-3.5 h-3.5" />
            </button>
          )}

          {/* VFS Local Persistence & Download Button */}
          {onOpenDownloadModal && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onOpenDownloadModal();
              }}
              className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-400 hover:text-cyan-300 transition"
              title="Gestionnaire & Persistance VFS (Stockage Local)"
            >
              <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          )}

          {/* License NETSECUREPRO IA Button */}
          {onOpenLicenseModal && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onOpenLicenseModal();
              }}
              className="px-2.5 py-1 rounded bg-emerald-950/90 hover:bg-emerald-900 border border-emerald-500/70 text-emerald-300 font-bold transition flex items-center space-x-1.5 text-xs shadow-md shadow-emerald-950/50 ring-1 ring-emerald-500/30"
              title="Certificat de Licence Officiel NETSECUREPRO IA (NSP-LAW-AI-2026-9942-CERT)"
            >
              <Award className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="hidden xl:inline">Licence NSP-LAW</span>
            </button>
          )}

          {/* AI Settings & Configuration Button */}
          {onOpenSettingsModal && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onOpenSettingsModal();
              }}
              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-emerald-950/80 border border-slate-700 hover:border-emerald-500/60 text-slate-200 hover:text-emerald-300 font-bold transition flex items-center space-x-1.5 text-xs shadow-md"
              title="Paramètres & Configuration Système IA (Gemini 20.6 v7)"
            >
              <Sliders className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="hidden sm:inline">Paramètres IA</span>
            </button>
          )}

          {/* Marketplace de Plugins JS Button */}
          {onOpenMarketplaceModal && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onOpenMarketplaceModal();
              }}
              className="px-2.5 py-1 rounded bg-emerald-950/80 hover:bg-emerald-900/80 border border-emerald-500/60 text-emerald-300 font-bold transition flex items-center space-x-1.5 text-xs shadow-md shadow-emerald-950/40 ring-1 ring-emerald-500/20"
              title="Marketplace de Plugins & Modules JavaScript VFS"
            >
              <Boxes className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span className="hidden sm:inline">Plugins Store</span>
            </button>
          )}

          {/* Request & Command Library Button */}
          {onOpenLibraryModal && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onOpenLibraryModal();
              }}
              className="px-2.5 py-1 rounded bg-amber-950/80 hover:bg-amber-900/80 border border-amber-500/50 text-amber-300 font-bold transition flex items-center space-x-1.5 text-xs shadow-md shadow-amber-950/40"
              title="Bibliothèque de Requêtes IA & Commandes (GEMINI 20.6 v7)"
            >
              <BookOpen className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
              <span className="hidden sm:inline">Req. & Commandes</span>
            </button>
          )}

          {/* Product Compiler Button */}
          {onOpenCompileModal && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onOpenCompileModal();
              }}
              className="px-2 py-1 rounded bg-purple-950/80 hover:bg-purple-900/80 border border-purple-800/80 text-purple-300 font-bold transition flex items-center space-x-1 text-xs"
              title="Compilation Produit Fini v2026"
            >
              <Package className="w-3.5 h-3.5 text-purple-400" />
              <span className="hidden md:inline">Produit Fini</span>
            </button>
          )}

          {/* Conversation History Button */}

          {onOpenConversationsModal && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onOpenConversationsModal();
              }}
              className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition flex items-center space-x-1 text-xs"
              title="Historique des conversations IA"
            >
              <MessageSquareText className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Historique IA</span>
            </button>
          )}

          {/* Macro Recorder Button */}
          {onOpenMacroModal && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onOpenMacroModal();
              }}
              className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-rose-300 hover:text-rose-200 transition flex items-center space-x-1 text-xs font-bold"
              title="Enregistreur de Macros & Séquences de Commandes (Hotkeys)"
            >
              <Disc className="w-3.5 h-3.5 text-rose-400 animate-pulse" />
              <span className="hidden lg:inline">Macro Recorder</span>
            </button>
          )}

          {/* Google Drive Button */}
          {onOpenDriveModal && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onOpenDriveModal();
              }}
              className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-blue-300 hover:text-blue-200 transition flex items-center space-x-1 text-xs font-semibold"
              title="Google Drive - Synchronisation Cloud & Fichiers"
            >
              <HardDrive className="w-3.5 h-3.5 text-blue-400" />
              <span className="hidden lg:inline">Google Drive</span>
            </button>
          )}

          {/* Sysinfo Button */}
          <button
            onClick={() => {
              soundEngine.playKeyClick();
              onOpenSysinfo();
            }}
            className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 transition"
            title="Moniteur Système (SYSINFO)"
          >
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
          </button>

          {/* Session Stats Overlay Button */}
          {onToggleStats && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onToggleStats();
              }}
              className={`px-2 py-1 rounded border transition flex items-center space-x-1 text-xs font-bold ${
                isStatsOpen
                  ? 'bg-emerald-950/90 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950/50 ring-1 ring-emerald-500/50'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-slate-100'
              }`}
              title="Overlay Statistiques de Session (Tokens, Commandes, Temps de Réponse IA)"
            >
              <Gauge className={`w-3.5 h-3.5 ${isStatsOpen ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
              <span className="hidden lg:inline">Stats Session</span>
            </button>
          )}

          {/* Split View Vertical Toggle */}
          {onToggleSplitView && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onToggleSplitView();
              }}
              className={`px-2.5 py-1 rounded border transition flex items-center space-x-1.5 text-xs font-bold ${
                isSplitView
                  ? 'bg-emerald-950/90 border-emerald-500 text-emerald-300 shadow-md shadow-emerald-950/50 ring-1 ring-emerald-500/50'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800 hover:text-slate-100'
              }`}
              title="Basculer la Vue Côte à Côte (Split-View Vertical) - 'vsplit'"
            >
              <Columns className={`w-3.5 h-3.5 ${isSplitView ? 'text-emerald-400 animate-pulse' : 'text-slate-400'}`} />
              <span className="hidden sm:inline">SPLIT {isSplitView ? '[||]' : ''}</span>
            </button>
          )}

          {/* Sync Scroll Toggle (visible when Split View active) */}
          {isSplitView && onToggleSyncScroll && (
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onToggleSyncScroll();
              }}
              className={`px-2.5 py-1 rounded border transition flex items-center space-x-1.5 text-xs font-bold ${
                isSyncScroll
                  ? 'bg-cyan-950/90 border-cyan-400 text-cyan-300 shadow-md shadow-cyan-950/50 ring-1 ring-cyan-400/50'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
              title="Synchroniser le défilement entre les 2 panneaux terminaux - 'syncscroll'"
            >
              <Link2 className={`w-3.5 h-3.5 ${isSyncScroll ? 'text-cyan-400 animate-spin' : 'text-slate-400'}`} style={{ animationDuration: '4s' }} />
              <span className="hidden sm:inline">SYNC {isSyncScroll ? 'ON' : 'OFF'}</span>
            </button>
          )}

          {/* Fullscreen Button */}
          <button
            onClick={onToggleFullscreen}
            className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 transition"
            title="Plein écran"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Tabs Navigation Bar */}
      <div className="flex items-center space-x-1 px-2 pt-1 bg-slate-950 overflow-x-auto">
        {tabs.map((tab) => {
          const isActive = tab.id === activeTabId;
          const isSecondary = isSplitView && tab.id === secondaryTabId;
          return (
            <div
              key={tab.id}
              onClick={() => {
                soundEngine.playKeyClick();
                onSelectTab(tab.id);
              }}
              className={`group flex items-center space-x-2 px-3 py-1.5 rounded-t-lg border-t border-x cursor-pointer transition max-w-[220px] min-w-[120px] justify-between ${
                isActive
                  ? 'bg-slate-900 border-emerald-500/50 text-slate-100 font-bold border-b-transparent'
                  : isSecondary
                  ? 'bg-slate-900/90 border-cyan-500/50 text-cyan-300 font-bold border-b-transparent'
                  : 'bg-slate-950/60 border-slate-900 text-slate-500 hover:bg-slate-900/50 hover:text-slate-300'
              }`}
            >
              <div className="flex items-center space-x-1.5 truncate">
                <Terminal className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-emerald-400' : isSecondary ? 'text-cyan-400' : 'text-slate-600'}`} />
                <span className="truncate text-xs">{tab.title}</span>
                {isSplitView && isActive && (
                  <span className="text-[9px] px-1 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 shrink-0 font-bold">
                    P1
                  </span>
                )}
                {isSplitView && isSecondary && (
                  <span className="text-[9px] px-1 py-0.2 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 shrink-0 font-bold">
                    P2
                  </span>
                )}
              </div>

              {tabs.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    soundEngine.playKeyClick();
                    onCloseTab(tab.id);
                  }}
                  className="text-slate-600 hover:text-rose-400 p-0.5 rounded hover:bg-slate-800 transition opacity-0 group-hover:opacity-100"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
          );
        })}

        {/* New Tab Button */}
        <button
          onClick={() => {
            soundEngine.playKeyClick();
            onNewTab();
          }}
          className="p-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition ml-1"
          title="Nouveau Tab Terminal"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

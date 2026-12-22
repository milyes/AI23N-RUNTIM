import React, { useState, useRef, useEffect } from 'react';
import { TerminalLine, TerminalTheme, AIAgentId, TerminalTab } from '../types';
import { soundEngine } from '../lib/audio';
import { vfsEngine } from '../lib/vfs';
import { commandFrequencyCache } from '../lib/commandFrequencyCache';
import { sessionStatsStore } from '../lib/sessionStatsStore';
import { exportTerminalSession, downloadBlob } from '../lib/exportSession';
import { generateId } from '../lib/id';
import { useCommandAutocompletion } from '../hooks/useCommandAutocompletion';
import { analyzeCommandFailureViaAI, getLocalHeuristicAnalysis } from '../lib/smartCommandAnalyzer';
import {
  addBenchmarkRecord,
  getBenchmarkRecords,
  getBenchmarkSummary,
  runAutomatedSystemBenchmark,
  clearBenchmarkRecords
} from '../lib/benchmarkStore';
import { getBookmarks, addBookmark, removeBookmark, resetBookmarksToDefault } from '../lib/bookmarkStore';
import {
  getMacros,
  addOrUpdateMacro,
  deleteMacro,
  incrementMacroRunCount,
  getMacroByNameOrTrigger,
  isMacroRecording,
  startMacroRecording,
  recordCommandStep,
  stopMacroRecording,
  getRecordingState
} from '../lib/macroStore';
import { getAccessToken, getCurrentGoogleUser } from '../lib/googleAuth';
import { uploadDriveFile, listDriveFiles } from '../lib/googleDriveService';
import { exportAliasesToJson, importAliasesFromJson, resetAliasesToDefault } from '../lib/aliasStore';
import { zPuceService, ZPuceRequestItem } from '../lib/zPuceService';
import { pluginManager } from '../lib/pluginManager';
import { settingsManager, AISettings, getTerminalFontFamily } from '../lib/settingsStore';
import { COMMUNITY_PLUGINS } from '../data/communityPlugins';
import { renderManPage, MAN_PAGES } from '../lib/manPages';
import { AutocompleteDropdown } from './AutocompleteDropdown';
import { Terminal, Send, CornerDownLeft, Sparkles, Copy, Check, ShieldAlert, Cpu, ClipboardPaste, Code, Upload, Folder, FileText, History, Zap, Trash2, Plus, BookOpen, Lightbulb, Timer, Gauge, Columns, X, Link2, Bookmark, Boxes, Layers, Sliders } from 'lucide-react';


interface TerminalWindowProps {
  history: TerminalLine[];
  onAddLine: (line: TerminalLine) => void;
  onUpdateLine?: (lineId: string, updatedFields: Partial<TerminalLine>) => void;
  onClearHistory: () => void;
  currentDir: string;
  onChangeDir: (newDir: string) => void;
  activeAgent: AIAgentId;
  onSelectAgent: (agentId: AIAgentId) => void;
  theme: TerminalTheme;
  autoAI: boolean;
  onToggleMatrix: () => void;
  onOpenSysinfo: () => void;
  onOpenSandbox: () => void;
  commandHistory: string[];
  onAddCommandToHistory: (cmd: string) => void;
  aliases: Record<string, string>;
  onSetAlias: (name: string, command: string) => void;
  onRemoveAlias: (name: string) => void;
  onRecordConversation?: (entry: { prompt: string; response: string; agent: AIAgentId }) => void;
  onOpenUploadModal?: () => void;
  onOpenDownloadModal?: () => void;
  onOpenCompileModal?: () => void;
  onOpenLibraryModal?: () => void;
  onOpenMarketplaceModal?: () => void;
  onOpenExportModal?: () => void;
  onOpenLicenseModal?: () => void;
  onOpenMacroModal?: () => void;
  onOpenDriveModal?: () => void;
  onOpenAliasModal?: () => void;
  onOpenSettingsModal?: () => void;
  onOpenAgentsModal?: () => void;
  onOpenLiveStreamModal?: (url?: string, pip?: boolean) => void;
  onUpdateAllAliases?: (newAliases: Record<string, string>) => void;
  onNewTab?: () => void;

  // Split View & Sync Scroll Props
  isSplitView?: boolean;
  onToggleSplitView?: () => void;
  isSyncScroll?: boolean;
  onToggleSyncScroll?: () => void;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  onScrollContainer?: (e: React.UIEvent<HTMLDivElement>) => void;
  tabs?: TerminalTab[];
  activeTabId?: string;
  secondaryTabId?: string;
  onSelectTab?: (id: string) => void;
  onSelectSecondaryTab?: (id: string) => void;
  onAddLineToTab?: (tabId: string, line: TerminalLine) => void;
  onUpdateLineInTab?: (tabId: string, lineId: string, updatedFields: Partial<TerminalLine>) => void;
  onClearTabHistory?: (tabId: string) => void;
  onChangeDirForTab?: (tabId: string, newDir: string) => void;
  onAddCommandToHistoryForTab?: (tabId: string, cmd: string) => void;
}

export const TerminalWindow: React.FC<TerminalWindowProps> = ({
  history,
  onAddLine,
  onUpdateLine,
  onClearHistory,
  currentDir,
  onChangeDir,
  activeAgent,
  onSelectAgent,
  theme,
  autoAI,
  onToggleMatrix,
  onOpenSysinfo,
  onOpenSandbox,
  commandHistory,
  onAddCommandToHistory,
  aliases,
  onSetAlias,
  onRemoveAlias,
  onRecordConversation,
  onOpenUploadModal,
  onOpenDownloadModal,
  onOpenCompileModal,
  onOpenLibraryModal,
  onOpenMarketplaceModal,
  onOpenExportModal,
  onOpenLicenseModal,
  onOpenMacroModal,
  onOpenDriveModal,
  onOpenAliasModal,
  onOpenSettingsModal,
  onOpenAgentsModal,
  onOpenLiveStreamModal,
  onUpdateAllAliases,
  onNewTab,
  isSplitView,
  onToggleSplitView,
  isSyncScroll,
  onToggleSyncScroll,
  scrollContainerRef,
  onScrollContainer,
  tabs,
  activeTabId,
  secondaryTabId,
  onSelectTab,
  onSelectSecondaryTab,
  onAddLineToTab,
  onUpdateLineInTab,
  onClearTabHistory,
  onChangeDirForTab,
  onAddCommandToHistoryForTab,
}) => {

  const pane1ScrollRef = useRef<HTMLDivElement | null>(null);
  const pane2ScrollRef = useRef<HTMLDivElement | null>(null);
  const isSyncingRef = useRef<boolean>(false);

  const handlePane1Scroll = () => {
    if (!isSyncScroll || isSyncingRef.current) return;
    const p1 = pane1ScrollRef.current;
    const p2 = pane2ScrollRef.current;
    if (p1 && p2) {
      isSyncingRef.current = true;
      const maxScroll1 = p1.scrollHeight - p1.clientHeight;
      const ratio = maxScroll1 > 0 ? p1.scrollTop / maxScroll1 : 0;
      const maxScroll2 = p2.scrollHeight - p2.clientHeight;
      p2.scrollTop = ratio * maxScroll2;
      requestAnimationFrame(() => {
        isSyncingRef.current = false;
      });
    }
  };

  const handlePane2Scroll = () => {
    if (!isSyncScroll || isSyncingRef.current) return;
    const p1 = pane1ScrollRef.current;
    const p2 = pane2ScrollRef.current;
    if (p1 && p2) {
      isSyncingRef.current = true;
      const maxScroll2 = p2.scrollHeight - p2.clientHeight;
      const ratio = maxScroll2 > 0 ? p2.scrollTop / maxScroll2 : 0;
      const maxScroll1 = p1.scrollHeight - p1.clientHeight;
      p1.scrollTop = ratio * maxScroll1;
      requestAnimationFrame(() => {
        isSyncingRef.current = false;
      });
    }
  };

  // Split View Layout Branch
  if (isSplitView && tabs && tabs.length >= 1) {
    const primaryTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
    const secondaryTab = tabs.find((t) => t.id === secondaryTabId) || tabs.find((t) => t.id !== primaryTab.id) || tabs[0];

    return (
      <div className="flex-1 flex flex-col min-h-0 bg-slate-950/95 border border-slate-800 rounded-b-xl overflow-hidden p-2 font-mono text-xs space-y-2">
        {/* Split View Control Header */}
        <div className="flex items-center justify-between px-3 py-1.5 bg-slate-900/90 border border-slate-800 rounded-lg text-xs">
          <div className="flex items-center space-x-2">
            <Columns className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-slate-200">VUE CÔTÉ À CÔTÉ (SPLIT-VIEW)</span>
            <span className="text-slate-600 hidden sm:inline">|</span>
            <span className="text-slate-400 text-[11px] hidden sm:inline">Panneaux Synchronisés</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onToggleSyncScroll && onToggleSyncScroll();
              }}
              className={`px-2.5 py-1 rounded border transition flex items-center space-x-1.5 font-bold ${
                isSyncScroll
                  ? 'bg-cyan-950/90 border-cyan-400 text-cyan-300 shadow-sm shadow-cyan-950/50 ring-1 ring-cyan-400/40'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`}
              title="Synchroniser le défilement des 2 panneaux terminaux - 'syncscroll'"
            >
              <Link2 className={`w-3.5 h-3.5 ${isSyncScroll ? 'text-cyan-400 animate-spin' : 'text-slate-500'}`} style={{ animationDuration: '4s' }} />
              <span>DÉFILEMENT SYNCHRONISÉ : {isSyncScroll ? 'ACTIF [ON]' : 'INACTIF [OFF]'}</span>
            </button>

            <button
              onClick={onToggleSplitView}
              className="px-2 py-1 rounded bg-slate-950 hover:bg-rose-950/50 border border-slate-800 hover:border-rose-800 text-slate-400 hover:text-rose-300 transition flex items-center space-x-1"
              title="Quitter la vue côte à côte"
            >
              <X className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Quitter</span>
            </button>
          </div>
        </div>

        {/* Panes Grid */}
        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-3 min-h-0">
          {/* Pane 1 */}
          <div className="flex-1 flex flex-col min-h-0 bg-slate-950 border border-emerald-500/40 rounded-xl overflow-hidden p-1.5 shadow-2xl ring-1 ring-emerald-500/20">
            <div className="flex items-center justify-between px-2.5 py-1.5 bg-slate-900/90 border-b border-slate-800 text-xs font-mono mb-1 rounded-t-lg">
              <div className="flex items-center space-x-2">
                <span className="px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 text-[10px] font-bold">
                  PANE 1
                </span>
                <select
                  value={primaryTab.id}
                  onChange={(e) => onSelectTab && onSelectTab(e.target.value)}
                  className="bg-slate-950 text-emerald-300 border border-slate-800 rounded px-2 py-0.5 text-xs font-bold cursor-pointer focus:outline-none focus:border-emerald-500"
                >
                  {tabs.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.id})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center space-x-2 text-slate-400 text-[11px]">
                <span className="hidden sm:inline text-slate-500 truncate max-w-[120px]">{primaryTab.currentDir}</span>
                <button
                  onClick={onToggleSplitView}
                  className="p-1 text-slate-400 hover:text-emerald-400 rounded hover:bg-slate-800 transition"
                  title="Basculer la Vue Côte à Côte"
                >
                  <Columns className="w-3.5 h-3.5 text-emerald-400" />
                </button>
              </div>
            </div>

            <TerminalWindow
              history={primaryTab.history}
              onAddLine={(line) => onAddLineToTab ? onAddLineToTab(primaryTab.id, line) : onAddLine(line)}
              onUpdateLine={(id, fields) => onUpdateLineInTab ? onUpdateLineInTab(primaryTab.id, id, fields) : onUpdateLine && onUpdateLine(id, fields)}
              onClearHistory={() => onClearTabHistory ? onClearTabHistory(primaryTab.id) : onClearHistory()}
              currentDir={primaryTab.currentDir}
              onChangeDir={(dir) => onChangeDirForTab ? onChangeDirForTab(primaryTab.id, dir) : onChangeDir(dir)}
              activeAgent={activeAgent}
              onSelectAgent={onSelectAgent}
              theme={theme}
              autoAI={autoAI}
              onToggleMatrix={onToggleMatrix}
              onOpenSysinfo={onOpenSysinfo}
              onOpenSandbox={onOpenSandbox}
              commandHistory={primaryTab.commandHistory}
              onAddCommandToHistory={(cmd) => onAddCommandToHistoryForTab ? onAddCommandToHistoryForTab(primaryTab.id, cmd) : onAddCommandToHistory(cmd)}
              aliases={aliases}
              onSetAlias={onSetAlias}
              onRemoveAlias={onRemoveAlias}
              onRecordConversation={onRecordConversation}
              onOpenUploadModal={onOpenUploadModal}
              onOpenDownloadModal={onOpenDownloadModal}
              onOpenCompileModal={onOpenCompileModal}
              onOpenLibraryModal={onOpenLibraryModal}
              onOpenMarketplaceModal={onOpenMarketplaceModal}
              onOpenExportModal={onOpenExportModal}
              onOpenLicenseModal={onOpenLicenseModal}
              onOpenMacroModal={onOpenMacroModal}
              onOpenDriveModal={onOpenDriveModal}
              onOpenAliasModal={onOpenAliasModal}
              onOpenSettingsModal={onOpenSettingsModal}
              onOpenAgentsModal={onOpenAgentsModal}
              onNewTab={onNewTab}
              isSplitView={false}
              onToggleSplitView={onToggleSplitView}
              isSyncScroll={isSyncScroll}
              onToggleSyncScroll={onToggleSyncScroll}
              scrollContainerRef={pane1ScrollRef}
              onScrollContainer={handlePane1Scroll}
            />
          </div>

          {/* Pane 2 */}
          <div className="flex-1 flex flex-col min-h-0 bg-slate-950 border border-cyan-500/40 rounded-xl overflow-hidden p-1.5 shadow-2xl ring-1 ring-cyan-500/20">
            <div className="flex items-center justify-between px-2.5 py-1.5 bg-slate-900/90 border-b border-slate-800 text-xs font-mono mb-1 rounded-t-lg">
              <div className="flex items-center space-x-2">
                <span className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 text-[10px] font-bold">
                  PANE 2
                </span>
                <select
                  value={secondaryTab.id}
                  onChange={(e) => onSelectSecondaryTab && onSelectSecondaryTab(e.target.value)}
                  className="bg-slate-950 text-cyan-300 border border-slate-800 rounded px-2 py-0.5 text-xs font-bold cursor-pointer focus:outline-none focus:border-cyan-500"
                >
                  {tabs.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title} ({t.id})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center space-x-2 text-slate-400 text-[11px]">
                <span className="hidden sm:inline text-slate-500 truncate max-w-[120px]">{secondaryTab.currentDir}</span>
                <button
                  onClick={onToggleSplitView}
                  className="p-1 text-slate-400 hover:text-rose-400 rounded hover:bg-slate-800 transition"
                  title="Quitter la Vue Côte à Côte"
                >
                  <X className="w-3.5 h-3.5 text-slate-400 hover:text-rose-400" />
                </button>
              </div>
            </div>

            <TerminalWindow
              history={secondaryTab.history}
              onAddLine={(line) => onAddLineToTab ? onAddLineToTab(secondaryTab.id, line) : onAddLine(line)}
              onUpdateLine={(id, fields) => onUpdateLineInTab ? onUpdateLineInTab(secondaryTab.id, id, fields) : onUpdateLine && onUpdateLine(id, fields)}
              onClearHistory={() => onClearTabHistory ? onClearTabHistory(secondaryTab.id) : onClearHistory()}
              currentDir={secondaryTab.currentDir}
              onChangeDir={(dir) => onChangeDirForTab ? onChangeDirForTab(secondaryTab.id, dir) : onChangeDir(dir)}
              activeAgent={activeAgent}
              onSelectAgent={onSelectAgent}
              theme={theme}
              autoAI={autoAI}
              onToggleMatrix={onToggleMatrix}
              onOpenSysinfo={onOpenSysinfo}
              onOpenSandbox={onOpenSandbox}
              commandHistory={secondaryTab.commandHistory}
              onAddCommandToHistory={(cmd) => onAddCommandToHistoryForTab ? onAddCommandToHistoryForTab(secondaryTab.id, cmd) : onAddCommandToHistory(cmd)}
              aliases={aliases}
              onSetAlias={onSetAlias}
              onRemoveAlias={onRemoveAlias}
              onRecordConversation={onRecordConversation}
              onOpenUploadModal={onOpenUploadModal}
              onOpenDownloadModal={onOpenDownloadModal}
              onOpenCompileModal={onOpenCompileModal}
              onOpenLibraryModal={onOpenLibraryModal}
              onOpenMarketplaceModal={onOpenMarketplaceModal}
              onOpenExportModal={onOpenExportModal}
              onOpenLicenseModal={onOpenLicenseModal}
              onOpenMacroModal={onOpenMacroModal}
              onOpenDriveModal={onOpenDriveModal}
              onOpenAliasModal={onOpenAliasModal}
              onOpenSettingsModal={onOpenSettingsModal}
              onOpenAgentsModal={onOpenAgentsModal}
              onNewTab={onNewTab}
              isSplitView={false}
              onToggleSplitView={onToggleSplitView}
              isSyncScroll={isSyncScroll}
              onToggleSyncScroll={onToggleSyncScroll}
              scrollContainerRef={pane2ScrollRef}
              onScrollContainer={handlePane2Scroll}
            />
          </div>
        </div>
      </div>
    );
  }

  const [inputVal, setInputVal] = useState('');
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);
  const [pastedToast, setPastedToast] = useState(false);

  // Macro Recording State
  const [recordingMacro, setRecordingMacro] = useState<{
    name: string;
    filename: string;
    commands: string[];
    startTime: string;
  } | null>(null);

  // Context Menu & Toast State
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Settings subscription (Font family, font size, CRT effects)
  const [currentSettings, setCurrentSettings] = useState<AISettings>(() => settingsManager.getSettings());

  useEffect(() => {
    const unsub = settingsManager.subscribe((newSettings) => {
      setCurrentSettings(newSettings);
    });
    return unsub;
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2000);
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    soundEngine.playKeyClick();

    // Prevent context menu from overflowing viewport
    const menuWidth = 230;
    const menuHeight = 230;
    const x = Math.min(e.clientX, window.innerWidth - menuWidth - 10);
    const y = Math.min(e.clientY, window.innerHeight - menuHeight - 10);

    setContextMenu({ x, y });
  };

  useEffect(() => {
    if (!contextMenu) return;

    const handleClickOutside = () => setContextMenu(null);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setContextMenu(null);
    };

    window.addEventListener('click', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('click', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [contextMenu]);

  const handleClearTerminalContext = () => {
    soundEngine.playBeep();
    onClearHistory();
    setContextMenu(null);
    showToast("Terminal effacé !");
  };

  const handleCopySelectionContext = () => {
    const selectedText = window.getSelection()?.toString();
    if (selectedText && selectedText.trim().length > 0) {
      navigator.clipboard.writeText(selectedText);
      soundEngine.playSuccess();
      showToast("Sélection copié !");
    } else {
      // If no text selected, copy content of last message in history
      const lastLine = history.slice().reverse().find((l) => l.content);
      if (lastLine) {
        navigator.clipboard.writeText(lastLine.content);
        soundEngine.playSuccess();
        showToast("Dernier message copié !");
      } else {
        soundEngine.playError();
        showToast("Aucune sélection à copier");
      }
    }
    setContextMenu(null);
  };

  const handleCreateNewTabContext = () => {
    soundEngine.playKeyClick();
    if (onNewTab) {
      onNewTab();
      showToast("Nouveau terminal créé !");
    }
    setContextMenu(null);
  };

  // Command Autocompletion Hook
  const autocompletion = useCommandAutocompletion({
    inputVal,
    setInputVal,
    commandHistory,
    aliases,
    currentDir,
  });

  const { suggestions, structuredSuggestions, ghostSuggestion, showSuggestions, tabIndex, applySuggestion } = autocompletion;

  const endOfTerminalRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    endOfTerminalRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, isProcessing]);

  // Initialize dynamic JS plugins from VFS on mount
  useEffect(() => {
    pluginManager.initializeDefaultPlugins();
  }, []);

  // Focus input when clicking anywhere on terminal
  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  // Theme color styles
  const getThemeTextClass = () => {
    switch (theme) {
      case 'cyberpunk': return 'text-emerald-400';
      case 'matrix': return 'text-emerald-500';
      case 'synthwave': return 'text-pink-400';
      case 'amber': return 'text-amber-400';
      case 'dracula': return 'text-purple-300';
      case 'cobalt': return 'text-cyan-400';
      default: return 'text-slate-200';
    }
  };

  // Dynamic Font size class based on user settings
  const getFontSizeClass = () => {
    switch (currentSettings.fontSize) {
      case 'base': return 'text-[13px]';
      case 'lg': return 'text-sm';
      case 'xl': return 'text-base';
      case 'sm':
      default: return 'text-xs';
    }
  };

  const getPromptUserString = () => {
    const agentPromptName = activeAgent.toLowerCase().replace('-', '_');
    return `${agentPromptName}@milyes-ia:${currentDir}$`;
  };

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    soundEngine.playSuccess();
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    soundEngine.playSuccess();
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const handlePasteInput = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setInputVal((prev) => prev + text);
        soundEngine.playKeyClick();
        setPastedToast(true);
        setTimeout(() => setPastedToast(false), 1500);
      }
    } catch (err) {
      console.warn('Erreur accès presse-papiers:', err);
    }
  };

  // Smart Command Failure Helper - emits error line and triggers AI diagnostic in background
  const emitCommandError = (rawCmd: string, errorContent: string) => {
    const lineId = generateId('line');
    soundEngine.playError();

    const lsResult = vfsEngine.ls(currentDir);
    const vfsItems = lsResult.success && lsResult.items ? lsResult.items : [];

    // Instant local heuristic analysis for immediate feedback
    const localAnalysis = getLocalHeuristicAnalysis(rawCmd, errorContent, currentDir, vfsItems);

    onAddLine({
      id: lineId,
      type: 'error',
      content: errorContent,
      timestamp: new Date().toLocaleTimeString(),
      smartAnalysis: localAnalysis || undefined,
    });

    // Run AI analysis asynchronously in background
    analyzeCommandFailureViaAI(rawCmd, errorContent, currentDir, vfsItems)
      .then((aiAnalysis) => {
        if (aiAnalysis && onUpdateLine) {
          onUpdateLine(lineId, { smartAnalysis: aiAnalysis });
        }
      })
      .catch((err) => {
        console.warn('[SmartCommand] AI analysis background error:', err);
      });

    return false;
  };

  // Process a single command statement
  const processSingleCommand = async (rawCmd: string): Promise<boolean> => {
    sessionStatsStore.recordCommandExecution(rawCmd);

    const initialParts = rawCmd.split(' ');
    const initialCmd = initialParts[0].toLowerCase();

    // Stats command
    if (initialCmd === 'stats' || initialCmd === 'sessionstats' || initialCmd === 'session-stats') {
      const stats = sessionStatsStore.getStats();
      const sessionDurationSec = Math.floor((Date.now() - stats.sessionStartTime) / 1000);
      const mins = Math.floor(sessionDurationSec / 60);
      const secs = sessionDurationSec % 60;

      const report = `================================================================
          STATISTIQUES DE SESSION EN TEMPS RÉEL (LIVE OVERLAY DATA)
================================================================
[+] Tokens Consommés          : ${stats.tokensUsed.toLocaleString()} tkn (~${Math.round(stats.tokensUsed / 4)} mots)
[+] Commandes Exécutées       : ${stats.totalCommandsExecuted}
[+] Requêtes IA Posées        : ${stats.aiQueriesCount}
[+] Latence Moyenne IA        : ${stats.averageAiResponseTimeMs} ms
[+] Durée Totale Session      : ${mins}m ${secs}s
================================================================`;

      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: report,
        timestamp: new Date().toLocaleTimeString()
      });
      soundEngine.playSuccess();
      return true;
    }

    // Alias handlers (Dictionary, Export JSON, Import JSON, UI Modal)
    if (initialCmd === 'alias') {
      const expression = rawCmd.substring(5).trim();
      const lowerExpr = expression.toLowerCase();

      // Open GUI Manager Modal
      if (
        lowerExpr === 'manager' ||
        lowerExpr === 'gui' ||
        lowerExpr === 'ui' ||
        lowerExpr === 'modal' ||
        lowerExpr === 'edit'
      ) {
        if (onOpenAliasModal) {
          onOpenAliasModal();
          onAddLine({
            id: generateId('line'),
            type: 'system',
            content: `[+] Ouverture du Gestionnaire d'Alias & Import/Export JSON...`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playBeep();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Modal d'alias indisponible dans le contexte actuel.`,
            timestamp: new Date().toLocaleTimeString()
          });
        }
        return true;
      }

      // Export Aliases to JSON
      if (lowerExpr.startsWith('export')) {
        const parts = expression.split(' ');
        const targetFilename = parts[1] || undefined;
        const res = exportAliasesToJson(aliases, targetFilename);

        if (res.success) {
          // Write copy to VFS
          vfsEngine.write(currentDir, res.filename, res.jsonContent);

          let output = `==========================================================\n`;
          output += ` ⚡ EXPORTATION DU DICTIONNAIRE D'ALIAS AU FORMAT JSON\n`;
          output += `==========================================================\n`;
          output += `  • Fichier généré   : ${res.filename}\n`;
          output += `  • Nombre d'alias   : ${res.count}\n`;
          output += `  • Sauvegarde VFS   : ${currentDir}/${res.filename}\n`;
          output += `  • Téléchargement  : Déclenché dans votre navigateur\n`;
          output += `==========================================================`;

          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: output,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Échec de l'exportation du dictionnaire d'alias au format JSON.`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        }
        return true;
      }

      // Import Aliases from JSON
      if (lowerExpr.startsWith('import')) {
        const parts = expression.split(' ');
        const filepath = parts[1];

        if (!filepath) {
          // If no filepath given, open the graphical manager modal for file selection
          if (onOpenAliasModal) {
            onOpenAliasModal();
            onAddLine({
              id: generateId('line'),
              type: 'info',
              content: `[i] Aucun fichier spécifié. Ouverture de l'interface d'importation JSON...`,
              timestamp: new Date().toLocaleTimeString()
            });
          } else {
            onAddLine({
              id: generateId('line'),
              type: 'error',
              content: `[!] Usage: alias import <fichier.json> (ex: alias import milyes_aliases.json)`,
              timestamp: new Date().toLocaleTimeString()
            });
          }
          return true;
        }

        // Attempt reading from VFS
        const vfsRes = vfsEngine.cat(currentDir, filepath);
        if (!vfsRes.success || !vfsRes.content) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Impossible d'importer: Fichier introuvable dans VFS (${currentDir}/${filepath}).\nAstuce: Téléversez le fichier JSON via le bouton 'Uploader' ou tapez 'alias manager' pour sélectionner un fichier local.`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
          return true;
        }

        const importRes = importAliasesFromJson(vfsRes.content, aliases, 'merge');
        if (importRes.success) {
          if (onUpdateAllAliases) {
            onUpdateAllAliases(importRes.updatedAliases);
          } else {
            Object.entries(importRes.updatedAliases).forEach(([k, v]) => onSetAlias(k, v));
          }

          let output = `==========================================================\n`;
          output += ` 📥 IMPORTATION RÉUSSIE DU DICTIONNAIRE D'ALIAS JSON\n`;
          output += `==========================================================\n`;
          output += `  • Source VFS      : ${filepath}\n`;
          output += `  • ${importRes.message}\n`;
          output += `==========================================================`;

          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: output,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Erreur lors de l'importation: ${importRes.message}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        }
        return true;
      }

      // Reset / Clear Aliases
      if (lowerExpr === 'reset' || lowerExpr === 'default' || lowerExpr === 'defaults') {
        const defaults = resetAliasesToDefault();
        if (onUpdateAllAliases) {
          onUpdateAllAliases(defaults);
        } else {
          Object.entries(defaults).forEach(([k, v]) => onSetAlias(k, v));
        }
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] Dictionnaire d'alias réinitialisé aux valeurs par défaut (${Object.keys(defaults).length} alias).`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      }

      // List aliases or no args
      if (!expression || lowerExpr === 'list' || lowerExpr === 'show') {
        const aliasEntries = Object.entries(aliases);
        if (aliasEntries.length === 0) {
          onAddLine({
            id: generateId('line'),
            type: 'output',
            content: `(Aucun alias configuré. Utilisez 'alias nom=commande' ou 'alias import' pour en ajouter)`,
            timestamp: new Date().toLocaleTimeString()
          });
        } else {
          let output = `==========================================================\n`;
          output += ` ⚡ DICTIONNAIRE D'ALIAS ACTIFS (${aliasEntries.length})\n`;
          output += `==========================================================\n`;
          aliasEntries.forEach(([k, v]) => {
            output += `  alias ${k}='${v}'\n`;
          });
          output += `==========================================================\n`;
          output += `💡 'alias export' -> Sauvegarder en JSON\n`;
          output += `💡 'alias import <file.json>' -> Importer depuis VFS\n`;
          output += `💡 'alias manager' -> Interface graphique d'import/export`;

          onAddLine({
            id: generateId('line'),
            type: 'output',
            content: output,
            timestamp: new Date().toLocaleTimeString()
          });
        }
        return true;
      }

      // Add single alias (alias name=value) or view single alias (alias name)
      const eqIndex = expression.indexOf('=');
      if (eqIndex > 0) {
        const name = expression.substring(0, eqIndex).trim();
        let val = expression.substring(eqIndex + 1).trim();
        if ((val.startsWith("'") && val.endsWith("'")) || (val.startsWith('"') && val.endsWith('"'))) {
          val = val.substring(1, val.length - 1);
        }
        if (name && val) {
          onSetAlias(name, val);
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] Alias défini: ${name} -> '${val}'`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
          return true;
        } else {
          return emitCommandError(rawCmd, `Syntaxe d'alias invalide. Exemple: alias ll=ls -la`);
        }
      } else {
        const aliasKey = expression;
        if (aliases[aliasKey]) {
          onAddLine({
            id: generateId('line'),
            type: 'output',
            content: `alias ${aliasKey}='${aliases[aliasKey]}'`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        } else {
          return emitCommandError(rawCmd, `alias: ${aliasKey}: non trouvé`);
        }
      }
    }

    // MAN Command Handler - Manual Pages Viewer
    if (initialCmd === 'man') {
      const targetCmd = initialParts[1]?.toLowerCase();

      if (!targetCmd) {
        const availablePages = Object.keys(MAN_PAGES).sort();
        let overview = `================================================================\n`;
        overview += `      📖 MANUEL DES COMMANDES DU TERMINAL MILYES-IA\n`;
        overview += `================================================================\n\n`;
        overview += `USAGE:\n  $ man <nom_de_commande>\n\n`;
        overview += `PAGES DE MANUEL DISPONIBLES (${availablePages.length} COMMANDES):\n`;

        // Format in clean 3-column layout
        for (let i = 0; i < availablePages.length; i += 3) {
          const col1 = availablePages[i] || '';
          const col2 = availablePages[i + 1] || '';
          const col3 = availablePages[i + 2] || '';
          overview += `  • ${col1.padEnd(18)} • ${col2.padEnd(18)} • ${col3}\n`;
        }

        overview += `\nEXEMPLES DE MANUELS D'UTILISATION:\n`;
        overview += `  $ man ls        -> Guide complet du système de fichiers VFS\n`;
        overview += `  $ man alias     -> Alias, raccourcis et gestionnaire GUI JSON\n`;
        overview += `  $ man z-puce    -> Accélérateur matériel & batch runner\n`;
        overview += `  $ man ai        -> Assistant IA Gemini & génération de code\n`;
        overview += `  $ man sysinfo   -> Spécifications et licence NETSECUREPRO\n`;
        overview += `  $ man gdrive    -> Sauvegarde Cloud & Google Drive OAuth\n`;
        overview += `================================================================`;

        onAddLine({
          id: generateId('line'),
          type: 'info',
          content: overview,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playBeep();
        return true;
      }

      const manPageOutput = renderManPage(targetCmd);
      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: manPageOutput,
        timestamp: new Date().toLocaleTimeString()
      });
      soundEngine.playSuccess();
      return true;
    }

    if (initialCmd === 'unalias') {
      const nameToRemove = initialParts[1];
      if (!nameToRemove) {
        return emitCommandError(rawCmd, `Usage: unalias <nom>`);
      }
      if (aliases[nameToRemove]) {
        onRemoveAlias(nameToRemove);
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] Alias '${nameToRemove}' supprimé.`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      } else {
        return emitCommandError(rawCmd, `unalias: ${nameToRemove}: non trouvé`);
      }
    }

    // Z-Puce API & Batch Queue Processor Handler
    if (initialCmd === 'z-puce' || initialCmd === 'z-puce-api' || initialCmd === 'zpuce') {
      const sub = initialParts[1]?.toLowerCase();

      if (!sub || sub === 'status' || sub === 'info') {
        const st = zPuceService.getStatus();
        let out = `================================================================\n`;
        out += `      ⚡ MODULE Z-PUCE API & H2000 NEURAL CHIP ACCELERATOR\n`;
        out += `================================================================\n`;
        out += `  • Modèle du Chip     : ${st.chipModel}\n`;
        out += `  • Version Firmware  : ${st.firmwareVersion}\n`;
        out += `  • Fréquence Horloge : ${st.clockSpeedGhz} GHz\n`;
        out += `  • Statut Connexion  : ${st.connected ? '🟢 EN LIGNE (SPI/PCIe Gen5)' : '🔴 DÉCONNECTÉ'}\n`;
        out += `  • Auto-Reconnexion   : ${st.autoReconnectEnabled ? '✅ ACTIVÉE (Max Retries: 2)' : '❌ DÉSACTIVÉE'}\n`;
        out += `  • Concurrence Batch  : ${st.concurrencyLimit} requêtes parallèles\n`;
        out += `  • Requêtes Traitées  : ${st.totalProcessed} total\n`;
        out += `  • Reconnexions Sys   : ${st.reconnectAttempts}\n`;
        out += `================================================================\n`;
        out += `💡 COMMANDES RECOMMANDÉES:\n`;
        out += `  z-puce batch security-scan   -> Exécuter la file d'audit de sécurité\n`;
        out += `  z-puce batch data-crunch     -> Exécuter la file de calcul matriciel\n`;
        out += `  z-puce batch code-audit      -> Exécuter la file de révision de code\n`;
        out += `  z-puce batch file.json       -> Exécuter une file VFS au format JSON\n`;
        out += `  z-puce reconnect            -> Tester le module d'auto-reconnexion`;

        onAddLine({
          id: generateId('line'),
          type: 'output',
          content: out,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      if (sub === 'reconnect') {
        await zPuceService.reconnect((msg, type) => {
          onAddLine({
            id: generateId('line'),
            type: type === 'info' ? 'system' : type,
            content: msg,
            timestamp: new Date().toLocaleTimeString()
          });
        });
        return true;
      }

      if (sub === 'config') {
        const key = initialParts[2]?.toLowerCase();
        const val = initialParts[3]?.toLowerCase();

        if (key === 'concurrency' && val) {
          const num = parseInt(val, 10);
          if (num >= 1 && num <= 10) {
            zPuceService.setConcurrency(num);
            onAddLine({
              id: generateId('line'),
              type: 'success',
              content: `[+] Concurrence Z-PUCE définie à ${num} requêtes parallèles.`,
              timestamp: new Date().toLocaleTimeString()
            });
            soundEngine.playSuccess();
          } else {
            onAddLine({ id: generateId('line'), type: 'error', content: `[!] La concurrence doit être comprise entre 1 et 10.`, timestamp: new Date().toLocaleTimeString() });
          }
          return true;
        }

        if (key === 'reconnect' && val) {
          const enabled = val === 'on' || val === 'true' || val === '1' || val === 'enable';
          zPuceService.setAutoReconnect(enabled);
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] Auto-reconnexion Z-PUCE ${enabled ? 'ACTIVÉE' : 'DÉSACTIVÉE'}.`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
          return true;
        }

        onAddLine({
          id: generateId('line'),
          type: 'info',
          content: `[i] Usage: z-puce config concurrency <1-10> | z-puce config reconnect <on|off>`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      if (sub === 'batch') {
        const arg = initialParts[2]?.toLowerCase();

        let queue: ZPuceRequestItem[] = [];

        if (arg === 'security-scan' || arg === 'security' || arg === 'sec') {
          queue = zPuceService.getPresetQueue('security-scan');
        } else if (arg === 'data-crunch' || arg === 'data' || arg === 'crunch') {
          queue = zPuceService.getPresetQueue('data-crunch');
        } else if (arg === 'code-audit' || arg === 'code' || arg === 'audit') {
          queue = zPuceService.getPresetQueue('code-audit');
        } else if (arg && arg.endsWith('.json')) {
          // Read from VFS
          const fileRes = vfsEngine.cat(currentDir, arg);
          if (fileRes.success && fileRes.content) {
            try {
              const parsed = JSON.parse(fileRes.content);
              const items = Array.isArray(parsed) ? parsed : parsed.items || parsed.queue;
              if (Array.isArray(items)) {
                queue = items.map((it: any, idx: number) => ({
                  id: it.id || `vfs_task_${idx + 1}`,
                  payload: typeof it === 'string' ? it : (it.payload || it.name || `Tâche ${idx + 1}`),
                  category: it.category || 'COMPUTE',
                }));
              }
            } catch (e) {
              onAddLine({ id: generateId('line'), type: 'error', content: `[!] Impossible de parser le fichier JSON VFS: ${arg}`, timestamp: new Date().toLocaleTimeString() });
              return true;
            }
          } else {
            onAddLine({ id: generateId('line'), type: 'error', content: `[!] Fichier VFS introuvable: ${currentDir}/${arg}`, timestamp: new Date().toLocaleTimeString() });
            return true;
          }
        } else if (arg) {
          // Custom comma separated items
          const customItems = initialParts.slice(2).join(' ').split(',');
          queue = customItems.map((itemStr, idx) => ({
            id: `custom_${idx + 1}`,
            payload: itemStr.trim(),
            category: 'COMPUTE',
          }));
        } else {
          // Default preset
          queue = zPuceService.getPresetQueue('security-scan');
        }

        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `🚀 AMORÇAGE DU BATCH Z-PUCE ENGINE (${queue.length} TÂCHES EN FILE)...`,
          timestamp: new Date().toLocaleTimeString()
        });

        // Add Progress line
        const progressLineId = generateId('line');
        onAddLine({
          id: progressLineId,
          type: 'system',
          content: `[Z-PUCE BATCH] Initialisation de la file d'attente...`,
          timestamp: new Date().toLocaleTimeString()
        });

        soundEngine.playBeep();

        await zPuceService.executeBatchQueue(
          queue,
          (progress) => {
            const progressBar = zPuceService.renderProgressBar(progress.percentage);
            const statusLine = `[Z-PUCE BATCH ENGINE] ${progressBar} (${progress.completedCount}/${progress.totalCount})\n  • Tâche active : ${progress.currentTaskName}\n  • Succès : ${progress.successfulCount} | Échecs : ${progress.failedCount} | Temps écoulé : ${progress.elapsedTimeMs} ms`;

            if (onUpdateLine) {
              onUpdateLine(progressLineId, {
                content: statusLine,
                type: progress.isComplete ? 'success' : 'system',
              });
            }
          },
          (logMsg, logType) => {
            onAddLine({
              id: generateId('line'),
              type: logType === 'info' ? 'system' : logType,
              content: logMsg,
              timestamp: new Date().toLocaleTimeString()
            });
          }
        );

        soundEngine.playSuccess();

        // Print final summary table
        let summaryReport = `================================================================\n`;
        summaryReport += `      RÉSULTATS DE L'EXÉCUTION BATCH Z-PUCE API\n`;
        summaryReport += `================================================================\n`;
        queue.forEach((qItem, idx) => {
          summaryReport += `  [${idx + 1}] [OK] ${qItem.payload.padEnd(52)} (200 OK)\n`;
        });
        summaryReport += `================================================================\n`;
        summaryReport += `✅ BATCH TERMINÉ : ${queue.length}/${queue.length} tâches résolues avec succès.\n`;
        summaryReport += `💡 Tapez 'history' pour revoir l'ensemble des journaux d'exécution.`;

        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: summaryReport,
          timestamp: new Date().toLocaleTimeString()
        });

        return true;
      }

      onAddLine({
        id: generateId('line'),
        type: 'info',
        content: `[i] Commande Z-PUCE non reconnue. Tapez 'z-puce status' ou 'z-puce batch security-scan'`,
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    // Expand Alias if matching key exists
    let expandedCmdStr = rawCmd;
    if (aliases[initialCmd]) {
      const rest = rawCmd.slice(initialCmd.length);
      expandedCmdStr = aliases[initialCmd] + rest;
    }

    const parts = expandedCmdStr.trim().split(' ');
    const cmd = parts[0].toLowerCase();
    const args = parts.slice(1);

    // Record step if macro recorder is active
    if (isMacroRecording()) {
      recordCommandStep(expandedCmdStr);
    }

    // MACRO SYSTEM DISPATCH (@macro or macro command)
    if (cmd.startsWith('@') || cmd === 'macro' || cmd === 'macro-recorder' || cmd === 'recorder') {
      const subAction = cmd.startsWith('@') ? 'play' : (args[0] ? args[0].toLowerCase() : '');

      if (subAction === 'list') {
        const allMacros = getMacros();
        let output = `================================================================\n`;
        output += `          MACROS & SÉQUENCES DE COMMANDES (LOCALSTORAGE)\n`;
        output += `================================================================\n`;
        if (allMacros.length === 0) {
          output += `  (Aucune macro enregistrée. Utilisez 'macro record <nom>' ou le bouton Macro Recorder)\n`;
        } else {
          allMacros.forEach((m, i) => {
            output += `  ${i + 1}. [${m.name}] ${m.triggerKey ? `(Hotkey: ${m.triggerKey})` : ''}\n`;
            output += `     ${m.description || 'Séquence automatique'}\n`;
            output += `     Commandes (${m.commands.length}): ${m.commands.slice(0, 3).join(' -> ')}${m.commands.length > 3 ? '...' : ''}\n`;
            output += `     Exécutée ${m.runCount} fois | Lancer avec: '@${m.name}' ou 'macro play ${m.name}'\n\n`;
          });
        }
        output += `================================================================`;
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: output,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      }

      if (subAction === 'record' || subAction === 'rec' || subAction === 'start') {
        const nameToRec = args[1] || `macro_${Date.now().toString().slice(-4)}`;
        const state = startMacroRecording(nameToRec);
        onAddLine({
          id: generateId('line'),
          type: 'warning',
          content: `🔴 DÉMARRAGE ENREGISTREMENT MACRO : '${state.name}'\n• Vos prochaines commandes tapées dans le terminal seront capturées.\n• Pour terminer et enregistrer dans localStorage, tapez 'macro stop'.`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playBeep();
        return true;
      }

      if (subAction === 'stop' || subAction === 'save') {
        const saved = stopMacroRecording();
        if (saved) {
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] MACRO '${saved.name}' ENREGISTRÉE DANS LOCALSTORAGE (${saved.commands.length} étapes) !\n• Raccourci : ${saved.triggerKey || 'Aucun (personnalisable dans Macro Recorder)'}\n• Exécuter : Tapez '@${saved.name}' ou 'macro play ${saved.name}'`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Aucun enregistrement actif ou aucune commande capturée.`,
            timestamp: new Date().toLocaleTimeString()
          });
        }
        return true;
      }

      if (subAction === 'delete' || subAction === 'rm') {
        const nameToDel = args[1];
        if (!nameToDel) {
          onAddLine({ id: generateId('line'), type: 'error', content: `[!] Usage: macro delete <nom_macro>`, timestamp: new Date().toLocaleTimeString() });
          return true;
        }
        const macroObj = getMacroByNameOrTrigger(nameToDel);
        if (macroObj) {
          deleteMacro(macroObj.id);
          onAddLine({ id: generateId('line'), type: 'success', content: `[+] Macro '${macroObj.name}' supprimée avec succès.`, timestamp: new Date().toLocaleTimeString() });
          soundEngine.playSuccess();
        } else {
          onAddLine({ id: generateId('line'), type: 'error', content: `[!] Macro introuvable: '${nameToDel}'`, timestamp: new Date().toLocaleTimeString() });
        }
        return true;
      }

      if (subAction === 'play' || subAction === 'run' || subAction === 'exec' || cmd.startsWith('@')) {
        const targetName = cmd.startsWith('@') ? cmd.substring(1) : (args[1] || args[0]);
        if (!targetName) {
          onAddLine({ id: generateId('line'), type: 'error', content: `[!] Usage: macro play <nom_macro> ou @<nom_macro>`, timestamp: new Date().toLocaleTimeString() });
          return true;
        }
        const macroObj = getMacroByNameOrTrigger(targetName);
        if (!macroObj) {
          onAddLine({ id: generateId('line'), type: 'error', content: `[!] Macro introuvable: '${targetName}'. Tapez 'macro list' pour la liste des macros.`, timestamp: new Date().toLocaleTimeString() });
          soundEngine.playError();
          return true;
        }

        incrementMacroRunCount(macroObj.id);

        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `🚀 Lancement de la Macro '${macroObj.name}' (${macroObj.commands.length} commande(s))...`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playBeep();

        for (let i = 0; i < macroObj.commands.length; i++) {
          const stepCmd = macroObj.commands[i];
          onAddLine({
            id: generateId('line'),
            type: 'system',
            content: `[Macro '${macroObj.name}' (${i + 1}/${macroObj.commands.length})]: $ ${stepCmd}`,
            timestamp: new Date().toLocaleTimeString()
          });
          await processSingleCommand(stepCmd);
        }

        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] MACRO '${macroObj.name}' EXÉCUTÉE AVEC SUCCÈS.`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      }

      // Open Macro Modal if no args or 'open' / 'ui'
      if (onOpenMacroModal) {
        onOpenMacroModal();
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `[+] Ouverture de l'Enregistreur de Macros & Raccourcis Clavier...`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }
    }

    // GOOGLE DRIVE DISPATCH (gdrive, drive)
    if (cmd === 'gdrive' || cmd === 'drive') {
      const sub = args[0] ? args[0].toLowerCase() : '';

      if (sub === 'status') {
        const token = await getAccessToken();
        const user = getCurrentGoogleUser();
        if (token && user) {
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] Google Drive : CONNECTÉ\n    Utilisateur : ${user.email}\n    OAuth 2.0 Token : ${token.substring(0, 15)}...`,
            timestamp: new Date().toLocaleTimeString()
          });
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'warning',
            content: `[!] Google Drive : NON CONNECTÉ. Tapez 'gdrive open' ou cliquez sur 'Google Drive' dans le header pour vous connecter.`,
            timestamp: new Date().toLocaleTimeString()
          });
        }
        return true;
      }

      if (sub === 'ls' || sub === 'list') {
        const token = await getAccessToken();
        if (!token) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Non connecté à Google Drive. Ouvrez le module Google Drive pour vous connecter.`,
            timestamp: new Date().toLocaleTimeString()
          });
          if (onOpenDriveModal) onOpenDriveModal();
          return true;
        }

        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `[*] Récupération des fichiers Google Drive...`,
          timestamp: new Date().toLocaleTimeString()
        });

        try {
          const files = await listDriveFiles(token);
          let out = `================================================================\n`;
          out += `                FICHIERS GOOGLE DRIVE (ROOT)\n`;
          out += `================================================================\n`;
          if (files.length === 0) {
            out += `  (Aucun fichier trouvé)\n`;
          } else {
            files.forEach((f, idx) => {
              const isF = f.mimeType === 'application/vnd.google-apps.folder';
              out += `  [${idx + 1}] ${isF ? '📁 [DOSSIER]' : '📄'} ${f.name} (ID: ${f.id})\n`;
            });
          }
          out += `================================================================`;
          onAddLine({ id: generateId('line'), type: 'output', content: out, timestamp: new Date().toLocaleTimeString() });
        } catch (err: any) {
          onAddLine({ id: generateId('line'), type: 'error', content: `[!] Erreur Google Drive: ${err.message}`, timestamp: new Date().toLocaleTimeString() });
        }
        return true;
      }

      if (sub === 'upload') {
        const vfsFileName = args[1];
        if (!vfsFileName) {
          onAddLine({ id: generateId('line'), type: 'error', content: `[!] Usage: gdrive upload <nom_fichier_vfs>`, timestamp: new Date().toLocaleTimeString() });
          return true;
        }

        const token = await getAccessToken();
        if (!token) {
          onAddLine({ id: generateId('line'), type: 'error', content: `[!] Veuillez vous connecter à Google Drive au préalable.`, timestamp: new Date().toLocaleTimeString() });
          if (onOpenDriveModal) onOpenDriveModal();
          return true;
        }

        const node = vfsEngine.getFileNode(currentDir, vfsFileName);
        if (!node) {
          onAddLine({ id: generateId('line'), type: 'error', content: `[!] Fichier local VFS introuvable: ${vfsFileName}`, timestamp: new Date().toLocaleTimeString() });
          return true;
        }

        try {
          const uploaded = await uploadDriveFile(token, node.name, 'text/plain', node.content || '');
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] Fichier '${node.name}' téléversé sur Google Drive avec succès !\n    ID Drive: ${uploaded.id}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
        } catch (err: any) {
          onAddLine({ id: generateId('line'), type: 'error', content: `[!] Échec du téléversement: ${err.message}`, timestamp: new Date().toLocaleTimeString() });
        }
        return true;
      }

      if (sub === 'export' || sub === 'export-session') {
        const token = await getAccessToken();
        if (!token) {
          onAddLine({ id: generateId('line'), type: 'error', content: `[!] Google Drive non connecté.`, timestamp: new Date().toLocaleTimeString() });
          if (onOpenDriveModal) onOpenDriveModal();
          return true;
        }

        const sessionLog = history.map(h => `[${h.timestamp}] [${h.type.toUpperCase()}] ${h.content}`).join('\n');
        const sessionFileName = `milyes_session_${Date.now()}.txt`;

        try {
          const uploaded = await uploadDriveFile(token, sessionFileName, 'text/plain', sessionLog);
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] Session terminal exportée et enregistrée sur Google Drive !\n    Nom: ${sessionFileName}\n    ID Drive: ${uploaded.id}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
        } catch (err: any) {
          onAddLine({ id: generateId('line'), type: 'error', content: `[!] Échec de l'exportation sur Google Drive: ${err.message}`, timestamp: new Date().toLocaleTimeString() });
        }
        return true;
      }

      // Default: Open Google Drive Modal
      if (onOpenDriveModal) {
        onOpenDriveModal();
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `[+] Ouverture de l'interface Google Drive (OAuth 2.0)...`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }
    }

    // 1. BUILT-IN COMMANDS
    if (cmd === 'clear') {
      onClearHistory();
      return true;
    }

    // PLUGIN / PLUGINS ARCHITECTURE (VFS DYNAMIC MODULES)
    if (cmd === 'plugin' || cmd === 'plugins') {
      const sub = (args[0] || '').toLowerCase();
      const targetNameOrPath = args[1] || '';

      // plugin list / ls / status
      if (sub === 'list' || sub === 'ls' || sub === 'all' || sub === 'status') {
        const loaded = pluginManager.getAllPlugins();
        const allRegisteredCmds = pluginManager.getAllCommands();
        const healthSummary = pluginManager.checkAllHealth();

        let out = `================================================================\n`;
        out += `       ARCHITECTURE DE PLUGINS JS VFS - MILYES-IA\n`;
        out += `================================================================\n`;
        out += `[+] Plugins Chargés en Mémoire   : ${loaded.length} (${healthSummary.activePlugins} actifs, ${healthSummary.disabledPlugins} désactivés)\n`;
        out += `[+] Commandes Dynamiques Actives : ${allRegisteredCmds.length}\n`;
        out += `[+] État de Santé Global         : ${healthSummary.systemStatus === 'OPTIMAL' ? '🟢 OPTIMAL (100% Fonctionnel)' : healthSummary.systemStatus === 'DEGRADED' ? '🟡 DÉGRADÉ' : '🔴 CRITIQUE'}\n`;
        out += `[+] Latence Moyenne Sondes       : ${healthSummary.avgLatencyMs} ms\n\n`;

        if (loaded.length === 0) {
          out += `  (Aucun plugin chargé pour l'instant)\n`;
        } else {
          loaded.forEach((p, idx) => {
            const report = pluginManager.checkPluginHealth(p.name);
            const statusStr = p.enabled ? (report.status === 'HEALTHY' ? '🟢 [ACTIF/SAIN]' : report.status === 'WARNING' ? '🟡 [ACTIF/AVERT]' : '🔴 [ACTIF/ERREUR]') : '⚪ [DÉSACTIVÉ]';
            out += `[${idx + 1}] ${statusStr} ${p.name.toUpperCase()} (v${p.version || '1.0.0'}) - Santé: ${report.score}%\n`;
            out += `    • Auteur     : ${p.author || 'Communauté MILYES-IA'}\n`;
            out += `    • Description: ${p.description || 'Module d\'extension dynamique'}\n`;
            out += `    • Source VFS : ${p.vfsPath || 'Mémoire interne'}${report.memorySizeBytes ? ` (${report.memorySizeBytes} octets)` : ''}\n`;
            out += `    • Commandes  : ${p.commands.map(c => c.name).join(', ') || 'Aucune'}\n`;
            if (p.commands.length > 0) {
              p.commands.forEach(c => {
                out += `      ↳ ${c.name.padEnd(14)} : ${c.description} ${c.usage ? `[${c.usage}]` : ''}\n`;
              });
            }
            if (p.lastExecutionMs !== undefined) {
              out += `    • Exécutions : ${p.executionCount || 1} appel(s) (Dernière: ${p.lastExecutionMs} ms)\n`;
            }
            out += `\n`;
          });
        }

        // List files in /plugins directory in VFS
        const vfsPluginsList = vfsEngine.ls('/', 'plugins');
        if (vfsPluginsList.success && vfsPluginsList.items && vfsPluginsList.items.length > 0) {
          out += `----------------------------------------------------------------\n`;
          out += `📦 FICHIERS DISPONIBLES DANS LE DOSSIER VFS (/plugins) :\n`;
          vfsPluginsList.items.forEach(item => {
            const isLoaded = loaded.some(p => p.vfsPath?.endsWith(item.name) || p.name === item.name.replace(/\.js$/, ''));
            out += `  • ${item.name.padEnd(20)} (${item.size || 0} o) ${isLoaded ? '✓ [Déjà Chargé]' : '👉 (Tapez: plugin load /plugins/' + item.name + ')'}\n`;
          });
        }

        out += `================================================================\n`;
        out += `💡 Astuces:\n`;
        out += `  • 'plugin health'            : Exécuter le diagnostic complet de santé\n`;
        out += `  • 'plugin load <url|fichier>': Charger un plugin depuis une URL ou le VFS\n`;
        out += `  • 'plugin create <nom>'      : Créer un nouveau plugin dans /plugins\n`;
        out += `  • 'man plugin'               : Afficher la documentation complète`;

        onAddLine({
          id: generateId('line'),
          type: 'output',
          content: out,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      }

      // plugin health / doctor / check / test [name]
      if (sub === 'health' || sub === 'doctor' || sub === 'check' || sub === 'test') {
        const specificName = targetNameOrPath.trim();

        if (specificName && specificName !== 'all') {
          // Specific plugin health check
          const rep = pluginManager.checkPluginHealth(specificName);
          const icon = rep.status === 'HEALTHY' ? '🟢' : rep.status === 'WARNING' ? '🟡' : '🔴';

          let out = `================================================================\n`;
          out += `   🩺 BILAN DE SANTÉ DU PLUGIN : ${rep.name.toUpperCase()} (v${rep.version})\n`;
          out += `================================================================\n`;
          out += `• Statut Global       : ${icon} [${rep.status}] (Score: ${rep.score}%)\n`;
          out += `• Emplacement VFS     : ${rep.vfsPath || 'Non spécifié'}\n`;
          out += `• Taille Mémoire/VFS  : ${rep.memorySizeBytes} octets\n`;
          out += `• Latence Sonde       : ${rep.latencyMs} ms\n`;
          out += `• État Activation     : ${rep.enabled ? 'ACTIF (ON)' : 'DÉSACTIVÉ (OFF)'}\n\n`;

          out += `RÉSULTATS DES CONTRÔLES TECHNIQUES :\n`;
          out += `  [1] Schéma & Métadonnées  : ${rep.checks.schema.ok ? '✓ PASS' : '✗ ÉCHEC'} - ${rep.checks.schema.message}\n`;
          out += `  [2] Intégrité Fichier VFS : ${rep.checks.vfsStorage.ok ? '✓ PASS' : '✗ ÉCHEC'} - ${rep.checks.vfsStorage.message}\n`;
          out += `  [3] Signatures Commandes  : ${rep.checks.commands.ok ? '✓ PASS' : '✗ ÉCHEC'} - ${rep.checks.commands.message}\n`;
          out += `  [4] Sonde & Latence Éxec  : ${rep.checks.probeExecution.ok ? '✓ PASS' : '✗ ÉCHEC'} - ${rep.checks.probeExecution.message}\n`;
          out += `  [5] Isolation & Sécurité  : ${rep.checks.sandboxSecurity.ok ? '✓ PASS' : '✗ ÉCHEC'} - ${rep.checks.sandboxSecurity.message}\n\n`;

          if (rep.recommendations.length > 0) {
            out += `RECOMMANDATIONS & CORRECTIONS :\n`;
            rep.recommendations.forEach(r => {
              out += `  👉 ${r}\n`;
            });
            out += `\n`;
          }
          out += `================================================================`;

          onAddLine({
            id: generateId('line'),
            type: rep.status === 'HEALTHY' ? 'success' : rep.status === 'WARNING' ? 'info' : 'error',
            content: out,
            timestamp: new Date().toLocaleTimeString()
          });
          if (rep.status === 'HEALTHY') soundEngine.playSuccess();
          else soundEngine.playBeep();
          return true;
        }

        // Full system health check
        const sum = pluginManager.checkAllHealth();
        const icon = sum.systemStatus === 'OPTIMAL' ? '🟢' : sum.systemStatus === 'DEGRADED' ? '🟡' : '🔴';

        let out = `================================================================\n`;
        out += `     🩺 RAPPORT DE SANTÉ DU SOUS-SYSTÈME PLUGINS MILYES-IA\n`;
        out += `================================================================\n`;
        out += `• Horodatage           : ${sum.timestamp}\n`;
        out += `• État Global          : ${icon} [${sum.systemStatus}]\n`;
        out += `• Total Plugins        : ${sum.totalPlugins} (${sum.healthyCount} sains 🟢, ${sum.warningCount} avertissements 🟡, ${sum.errorCount} erreurs 🔴)\n`;
        out += `• Commandes Actives    : ${sum.totalCommands}\n`;
        out += `• Latence Moyenne      : ${sum.avgLatencyMs} ms\n`;
        out += `• Dossier VFS /plugins : ${sum.vfsDirectoryStatus.exists ? `✓ Présent (${sum.vfsDirectoryStatus.fileCount} fichiers)` : '✗ Manquant'}\n\n`;

        out += `TABLEAU DÉTAILLÉ DES MODULES :\n`;
        out += `----------------------------------------------------------------\n`;
        out += `NOM DU PLUGIN      VERSION   STATUT       SCORE   LATENCE  COMMANDES\n`;
        out += `----------------------------------------------------------------\n`;

        sum.reports.forEach(r => {
          const statusBadge = r.status === 'HEALTHY' ? '🟢 HEALTHY' : r.status === 'WARNING' ? '🟡 WARNING' : '🔴 ERROR  ';
          const nameCol = r.name.padEnd(18).substring(0, 18);
          const verCol = (r.version || '1.0.0').padEnd(9).substring(0, 9);
          const scoreCol = `${r.score}%`.padEnd(7);
          const latCol = `${r.latencyMs}ms`.padEnd(8);
          const cmdCol = `${r.checks.commands.count || 0} cmd(s)`;
          out += `${nameCol} ${verCol} ${statusBadge}  ${scoreCol} ${latCol} ${cmdCol}\n`;
        });

        out += `----------------------------------------------------------------\n`;
        if (sum.errorCount === 0 && sum.warningCount === 0) {
          out += `✓ Tous les modules JavaScript VFS fonctionnent de manière optimale !\n`;
        } else {
          out += `⚠️ Des avertissements ou erreurs ont été relevés. Tapez 'plugin health <nom>' pour diagnostiquer un module précis.\n`;
        }
        out += `================================================================`;

        onAddLine({
          id: generateId('line'),
          type: sum.systemStatus === 'OPTIMAL' ? 'success' : 'info',
          content: out,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      }

      // plugin marketplace / store / market
      if (sub === 'marketplace' || sub === 'market' || sub === 'store' || sub === 'shop') {
        if (onOpenMarketplaceModal) {
          onOpenMarketplaceModal();
          onAddLine({
            id: generateId('line'),
            type: 'system',
            content: `[+] Ouverture de la Marketplace de Plugins JS MILYES-IA...\n    • Explorez les ${COMMUNITY_PLUGINS.length} modules communautaires certifiés RGPD & FIPS.\n    • Vous pouvez aussi installer directement via: plugin install <nom_du_plugin>`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
          return true;
        }

        // CLI fallback if modal handler not passed
        let out = `================================================================\n`;
        out += `  🏪 MARKETPLACE DE PLUGINS JS MILYES-IA (Catalogue VFS)\n`;
        out += `================================================================\n`;
        COMMUNITY_PLUGINS.forEach((p, idx) => {
          const isInst = pluginManager.hasPlugin(p.pluginName);
          out += `[${idx + 1}] ${p.name.toUpperCase()} (v${p.version}) - ★ ${p.rating}/5.0 (${p.downloads} inst.)\n`;
          out += `    • ID/Nom    : ${p.pluginName} (${p.category})\n`;
          out += `    • Statut    : ${isInst ? '🟢 Installé' : '⚪ Disponible'} | Fichier VFS: /plugins/${p.vfsFilename}\n`;
          out += `    • Commandes : ${p.commands.map(c => c.name).join(', ')}\n`;
          out += `    • Description: ${p.description}\n`;
          out += `    • Installer : plugin install ${p.pluginName}\n\n`;
        });
        out += `================================================================`;

        onAddLine({
          id: generateId('line'),
          type: 'output',
          content: out,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      }

      // plugin search <query>
      if (sub === 'search' || sub === 'find') {
        const query = targetNameOrPath.toLowerCase();
        if (!query) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Usage: plugin search <mot-clé_ou_commande>\n    Exemples: plugin search crypto, plugin search jwt, plugin search git`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }

        const matches = COMMUNITY_PLUGINS.filter(p => 
          p.name.toLowerCase().includes(query) ||
          p.pluginName.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.tags.some(t => t.toLowerCase().includes(query)) ||
          p.commands.some(c => c.name.toLowerCase().includes(query))
        );

        if (matches.length === 0) {
          onAddLine({
            id: generateId('line'),
            type: 'info',
            content: `[-] Aucun plugin trouvé pour le terme '${query}'. Tapez 'plugin marketplace' pour explorer tout le catalogue.`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }

        let out = `================================================================\n`;
        out += `  🔍 RÉSULTATS DE RECHERCHE DANS LA MARKETPLACE ('${query}')\n`;
        out += `================================================================\n`;
        matches.forEach((p, idx) => {
          const isInst = pluginManager.hasPlugin(p.pluginName);
          out += `[${idx + 1}] ${p.name.toUpperCase()} (v${p.version}) [${p.category}] - ${isInst ? '🟢 Installé' : '⚪ Disponible'}\n`;
          out += `    • ID        : ${p.pluginName}\n`;
          out += `    • Note      : ★ ${p.rating} / 5.0 (${p.downloads} téléchargements)\n`;
          out += `    • Commandes : ${p.commands.map(c => c.name).join(', ')}\n`;
          out += `    • Résumé    : ${p.description}\n`;
          out += `    • Action    : plugin install ${p.pluginName}\n\n`;
        });
        out += `================================================================`;

        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: out,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      }

      // plugin load <path|url|name> or plugin install <url|name>
      if (sub === 'load' || sub === 'import' || sub === 'install') {
        if (!targetNameOrPath) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Usage: plugin load/install <nom_catalogue|chemin_vfs|url>\n    Exemples:\n      • plugin install jwt-inspector\n      • plugin install pomodoro\n      • plugin load /plugins/calc.js\n      • plugin load https://example.com/custom_plugin.js`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
          return true;
        }

        // Check if target matches a Community Plugin in the marketplace
        const targetClean = targetNameOrPath.toLowerCase().replace(/\.js$/, '');
        const matchedCommunity = COMMUNITY_PLUGINS.find(p => 
          p.id.toLowerCase() === targetClean ||
          p.pluginName.toLowerCase() === targetClean ||
          p.name.toLowerCase() === targetClean ||
          p.vfsFilename.toLowerCase() === `${targetClean}.js` ||
          p.commands.some(c => c.name.toLowerCase() === targetClean)
        );

        if (matchedCommunity) {
          try {
            vfsEngine.mkdir('/', 'plugins');
            const vfsPath = `/plugins/${matchedCommunity.vfsFilename}`;
            vfsEngine.write('/plugins', matchedCommunity.vfsFilename, matchedCommunity.code);

            const loadRes = pluginManager.loadPluginFromVFS(vfsPath, matchedCommunity.code);
            if (!loadRes.success || !loadRes.plugin) {
              throw new Error(loadRes.error || 'Erreur lors du montage');
            }

            const p = loadRes.plugin;
            const health = pluginManager.checkPluginHealth(p.name);

            let out = `================================================================\n`;
            out += ` 📦 PLUGIN COMMUNAUTAIRE INSTALLÉ DEPUIS LA MARKETPLACE !\n`;
            out += `================================================================\n`;
            out += `  • Nom         : ${p.name.toUpperCase()} (v${p.version || matchedCommunity.version})\n`;
            out += `  • Auteur      : ${p.author || matchedCommunity.author}\n`;
            out += `  • Description : ${p.description}\n`;
            out += `  • Stockage    : ${vfsPath} (${matchedCommunity.sizeKb} Ko)\n`;
            out += `  • Santé       : ${health.status === 'HEALTHY' ? '🟢 SAIN' : '🟡 AVERTISSEMENT'} (Score: ${health.score}%)\n`;
            out += `  • Commandes Prêtes (${p.commands.length}) :\n`;
            p.commands.forEach(c => {
              out += `    ↳ ${c.name.padEnd(16)} : ${c.description}\n`;
              if (c.usage) out += `      Syntaxe : ${c.usage}\n`;
              if (c.examples && c.examples.length > 0) {
                out += `      Exemple : ${c.examples[0]}\n`;
              }
            });
            out += `================================================================\n`;
            out += `✓ Le module est immédiatement actif dans votre session de terminal !`;

            onAddLine({
              id: generateId('line'),
              type: 'success',
              content: out,
              timestamp: new Date().toLocaleTimeString()
            });
            soundEngine.playSuccess();
            return true;
          } catch (e: any) {
            onAddLine({
              id: generateId('line'),
              type: 'error',
              content: `[!] Erreur lors de l'installation du plugin communautaire: ${e.message}`,
              timestamp: new Date().toLocaleTimeString()
            });
            soundEngine.playError();
            return true;
          }
        }

        // Check if target is a Remote URL (http:// or https://)
        if (targetNameOrPath.startsWith('http://') || targetNameOrPath.startsWith('https://')) {
          try {
            onAddLine({
              id: generateId('line'),
              type: 'system',
              content: `[+] Téléchargement et intégration du plugin distant: ${targetNameOrPath}...`,
              timestamp: new Date().toLocaleTimeString()
            });

            const resp = await fetch(targetNameOrPath);
            if (!resp.ok) throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
            const code = await resp.text();

            const urlParts = targetNameOrPath.split('/');
            const rawFileName = (urlParts[urlParts.length - 1] || 'remote_plugin.js').split('?')[0];
            const cleanFileName = rawFileName.endsWith('.js') ? rawFileName : `${rawFileName}.js`;
            const vfsPath = `/plugins/${cleanFileName}`;

            // Write to VFS
            vfsEngine.mkdir('/', 'plugins');
            vfsEngine.write('/plugins', cleanFileName, code);
            
            // Load and mount plugin
            const loadRes = pluginManager.loadPluginFromVFS(vfsPath, code);
            if (!loadRes.success || !loadRes.plugin) {
              throw new Error(loadRes.error || 'Erreur lors de l\'évaluation du module JavaScript');
            }

            const p = loadRes.plugin;
            const health = pluginManager.checkPluginHealth(p.name);

            let out = `================================================================\n`;
            out += ` 🚀 PLUGIN DISTANT TÉLÉCHARGÉ ET MONTÉ DANS LE VFS !\n`;
            out += `================================================================\n`;
            out += `  • Nom         : ${p.name.toUpperCase()} (v${p.version || '1.0.0'})\n`;
            out += `  • Auteur      : ${p.author || 'Inconnu'}\n`;
            out += `  • Description : ${p.description}\n`;
            out += `  • Enregistré  : ${vfsPath} (${new Blob([code]).size} octets)\n`;
            out += `  • Santé       : ${health.status === 'HEALTHY' ? '🟢 SAIN' : '🟡 AVERTISSEMENT'} (Score: ${health.score}%)\n`;
            out += `  • Commandes Enregistrées (${p.commands.length}) :\n`;
            p.commands.forEach(c => {
              out += `    ↳ ${c.name.padEnd(16)} : ${c.description}\n`;
              if (c.usage) out += `      Syntaxe : ${c.usage}\n`;
              if (c.examples && c.examples.length > 0) {
                out += `      Exemple : ${c.examples[0]}\n`;
              }
            });
            out += `================================================================\n`;
            out += `✓ Les commandes ci-dessus sont désormais exécutables directement dans le terminal !`;

            onAddLine({
              id: generateId('line'),
              type: 'success',
              content: out,
              timestamp: new Date().toLocaleTimeString()
            });
            soundEngine.playSuccess();
            return true;
          } catch (err: any) {
            onAddLine({
              id: generateId('line'),
              type: 'error',
              content: `[!] Échec du chargement du plugin depuis l'URL: ${err.message}\n    Vérifiez l'URL ou essayez un fichier local dans /plugins.`,
              timestamp: new Date().toLocaleTimeString()
            });
            soundEngine.playError();
            return true;
          }
        }

        // Local VFS resolution
        let resolvedPath = targetNameOrPath;
        if (!resolvedPath.startsWith('/') && !resolvedPath.startsWith('.')) {
          const inPlugins = vfsEngine.cat('/plugins', resolvedPath.endsWith('.js') ? resolvedPath : `${resolvedPath}.js`);
          if (inPlugins.success && inPlugins.content) {
            resolvedPath = `/plugins/${resolvedPath.endsWith('.js') ? resolvedPath : `${resolvedPath}.js`}`;
          } else {
            resolvedPath = `${currentDir}/${resolvedPath.endsWith('.js') ? resolvedPath : `${resolvedPath}.js`}`;
          }
        }

        // Read from VFS
        const vfsRes = vfsEngine.cat(currentDir, resolvedPath);
        if (!vfsRes.success || !vfsRes.content) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Impossible de lire le plugin: Fichier introuvable dans le VFS (${resolvedPath}).\n    Vérifiez avec 'ls /plugins' ou utilisez 'plugin create ${targetNameOrPath.replace(/\.js$/, '')}' pour le générer.`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
          return true;
        }

        const loadRes = pluginManager.loadPluginFromVFS(resolvedPath, vfsRes.content);
        if (!loadRes.success || !loadRes.plugin) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Erreur lors du chargement du plugin (${resolvedPath}):\n    ${loadRes.error || 'Erreur inconnue'}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
          return true;
        }

        const p = loadRes.plugin;
        const health = pluginManager.checkPluginHealth(p.name);
        let out = `================================================================\n`;
        out += ` 🚀 PLUGIN JAVASCRIPT CHARGÉ AVEC SUCCÈS DANS LE VFS !\n`;
        out += `================================================================\n`;
        out += `  • Nom         : ${p.name.toUpperCase()} (v${p.version || '1.0.0'})\n`;
        out += `  • Auteur      : ${p.author || 'Inconnu'}\n`;
        out += `  • Description : ${p.description}\n`;
        out += `  • Source VFS  : ${resolvedPath}\n`;
        out += `  • Diagnostic  : ${health.status === 'HEALTHY' ? '🟢 HEALTHY' : '🟡 WARNING'} (${health.score}%)\n`;
        out += `  • Commandes Enregistrées (${p.commands.length}) :\n`;
        p.commands.forEach(c => {
          out += `    ↳ ${c.name.padEnd(16)} : ${c.description}\n`;
          if (c.usage) out += `      Syntaxe : ${c.usage}\n`;
          if (c.examples && c.examples.length > 0) {
            out += `      Exemple : ${c.examples[0]}\n`;
          }
        });
        out += `================================================================\n`;
        out += `✓ Les commandes ci-dessus sont désormais exécutables directement dans le terminal !`;

        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: out,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      }

      // plugin unload <name>
      if (sub === 'unload' || sub === 'remove' || sub === 'rm') {
        if (!targetNameOrPath) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Usage: plugin unload <nom_du_plugin>`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }
        const res = pluginManager.unloadPlugin(targetNameOrPath);
        if (res.success) {
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] Plugin '${targetNameOrPath}' déchargé avec succès et commandes associées retirées.`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] ${res.error || 'Impossible de décharger le plugin.'}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        }
        return true;
      }

      // plugin reload <name>
      if (sub === 'reload') {
        if (!targetNameOrPath) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Usage: plugin reload <nom_du_plugin>`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }
        const res = pluginManager.reloadPlugin(targetNameOrPath);
        if (res.success && res.plugin) {
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] Plugin '${res.plugin.name}' rechargé à chaud avec succès depuis '${res.plugin.vfsPath}' (${res.plugin.commands.length} commandes actives).`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Échec du rechargement: ${res.error}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        }
        return true;
      }

      // plugin info <name>
      if (sub === 'info' || sub === 'show') {
        if (!targetNameOrPath) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Usage: plugin info <nom_du_plugin>`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }
        const p = pluginManager.getPlugin(targetNameOrPath);
        if (!p) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Aucun plugin trouvé sous le nom '${targetNameOrPath}'. Tapez 'plugin list' pour voir les plugins chargés.`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }

        const health = pluginManager.checkPluginHealth(p.name);
        let out = `================================================================\n`;
        out += `DÉTAILS DU PLUGIN : ${p.name.toUpperCase()} (v${p.version || '1.0.0'})\n`;
        out += `================================================================\n`;
        out += `• Statut      : ${p.enabled ? 'ACTIF (ON)' : 'DÉSACTIVÉ (OFF)'}\n`;
        out += `• État Santé  : ${health.status === 'HEALTHY' ? '🟢 SAIN' : '🟡 AVERTISSEMENT'} (${health.score}%)\n`;
        out += `• Auteur      : ${p.author || 'Inconnu'}\n`;
        out += `• Description : ${p.description}\n`;
        out += `• Emplacement : ${p.vfsPath || 'Mémoire'}\n`;
        if (p.lastExecutionMs !== undefined) {
          out += `• Performance : Dernière exécution en ${p.lastExecutionMs} ms (${p.executionCount || 1} appel(s))\n`;
        }
        out += `\nCOMMANDES FOURNIES :\n`;
        p.commands.forEach((c, idx) => {
          out += `  [${idx + 1}] Commande: ${c.name}\n`;
          out += `      Description : ${c.description}\n`;
          if (c.usage) out += `      Syntaxe     : ${c.usage}\n`;
          if (c.examples && c.examples.length > 0) {
            out += `      Exemples    : ${c.examples.join(', ')}\n`;
          }
          out += `\n`;
        });
        out += `================================================================`;

        onAddLine({
          id: generateId('line'),
          type: 'output',
          content: out,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      // plugin create <name>
      if (sub === 'create' || sub === 'new') {
        const cleanName = (targetNameOrPath || 'nouveau_plugin').replace(/[^a-zA-Z0-9_-]/g, '_');
        const filename = `${cleanName}.js`;
        const vfsFilePath = `/plugins/${filename}`;

        const templateCode = `/**
 * Plugin: ${cleanName}
 * Auteur: Utilisateur MILYES-IA
 * Description: Extension dynamique pour le terminal MILYES-IA
 */

export default {
  name: '${cleanName}',
  version: '1.0.0',
  author: 'Opérateur Terminal',
  description: 'Plugin personnalisé créé dynamiquement dans le VFS',
  
  onLoad: (context) => {
    context.sound.playSuccess();
    console.log('[+] Plugin ${cleanName} initialisé avec succès !');
  },

  commands: [
    {
      name: '${cleanName}',
      description: 'Commande principale du plugin ${cleanName}',
      usage: '${cleanName} [message]',
      examples: ['${cleanName} Bonjour tout le monde !'],
      execute: async (args, context) => {
        const text = args.join(' ') || 'Exécution par défaut';
        return {
          type: 'success',
          output: '========================================\\n' +
                  ' 🌟 PLUGIN ${cleanName.toUpperCase()} EN ACTION !\\n' +
                  '========================================\\n' +
                  '  • Paramètre reçu: ' + text + '\\n' +
                  '  • Dossier actif : ' + context.currentDir + '\\n' +
                  '  • Agent actif   : ' + context.activeAgent + '\\n' +
                  '========================================'
        };
      }
    }
  ]
};
`;

        vfsEngine.write('/plugins', filename, templateCode);
        const loadRes = pluginManager.loadPluginFromVFS(vfsFilePath, templateCode);

        let out = `================================================================\n`;
        out += ` 🛠️ NOUVEAU PLUGIN CRÉÉ ET CHARGÉ AVEC SUCCÈS !\n`;
        out += `================================================================\n`;
        out += `  • Fichier généré   : ${vfsFilePath}\n`;
        out += `  • Commande ajoutée : ${cleanName}\n`;
        out += `  • Édition rapide   : Modifiez le fichier dans /plugins\n`;
        out += `  • Diagnostic santé : Tapez 'plugin health ${cleanName}'\n`;
        out += `  • Rechargement     : Tapez 'plugin reload ${cleanName}' après vos modifications\n`;
        out += `================================================================`;

        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: out,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      }

      // plugin enable <name> / disable <name>
      if (sub === 'enable' || sub === 'disable') {
        if (!targetNameOrPath) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Usage: plugin ${sub} <nom_du_plugin>`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }
        const isEnable = sub === 'enable';
        const res = pluginManager.setPluginEnabled(targetNameOrPath, isEnable);
        if (res.success) {
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] Plugin '${targetNameOrPath}' ${isEnable ? 'activé [ON]' : 'désactivé [OFF]'}.`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] ${res.error || 'Erreur lors du changement d\'état du plugin.'}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        }
        return true;
      }

      // plugin url <url>
      if (sub === 'url' || sub === 'fetch') {
        if (!targetNameOrPath || !targetNameOrPath.startsWith('http')) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Usage: plugin url <https://exemple.com/plugin.js>`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }

        try {
          onAddLine({
            id: generateId('line'),
            type: 'system',
            content: `[+] Téléchargement du module JavaScript externe: ${targetNameOrPath}...`,
            timestamp: new Date().toLocaleTimeString()
          });

          const resp = await fetch(targetNameOrPath);
          if (!resp.ok) throw new Error(`HTTP ${resp.status} ${resp.statusText}`);
          const code = await resp.text();

          const urlParts = targetNameOrPath.split('/');
          const rawFileName = (urlParts[urlParts.length - 1] || 'remote_plugin.js').split('?')[0];
          const filename = rawFileName.endsWith('.js') ? rawFileName : `${rawFileName}.js`;
          const vfsPath = `/plugins/${filename}`;

          vfsEngine.mkdir('/', 'plugins');
          vfsEngine.write('/plugins', filename, code);
          const loadRes = pluginManager.loadPluginFromVFS(vfsPath, code);

          if (!loadRes.success || !loadRes.plugin) {
            throw new Error(loadRes.error || 'Erreur d\'évaluation du module téléchargé');
          }

          const health = pluginManager.checkPluginHealth(loadRes.plugin.name);

          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] Plugin distant '${loadRes.plugin.name}' installé dans '${vfsPath}' et activé avec succès (${loadRes.plugin.commands.length} commandes enregistrées, Santé: ${health.score}%) !`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
        } catch (err: any) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Échec du chargement du plugin distant: ${err.message}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        }
        return true;
      }

      // Default: Help Guide
      const helpPluginGuide = `================================================================
          ARCHITECTURE DE PLUGINS JS VFS - GUIDE COMPLET
================================================================
L'architecture de plugins permet d'étendre les commandes du terminal
dynamiquement en exécutant des modules JavaScript stockés dans le VFS.

SOUS-COMMANDES DISPONIBLES:
  • plugin marketplace / store: Ouvrir le catalogue graphique de modules JS
  • plugin search <mot-clé>   : Rechercher un plugin dans le catalogue communautaire
  • plugin install <nom|url>  : Télécharger & installer un plugin (ex: jwt-inspector)
  • plugin list / ls / status : Lister tous les plugins chargés et leur statut
  • plugin health [nom]       : Bilan de santé diagnostic (sonde, latence, intégrité)
  • plugin load <url|fichier> : Charger un plugin (.js) depuis le VFS ou une URL
  • plugin unload <nom>       : Décharger un plugin et retirer ses commandes
  • plugin reload <nom>       : Recharger à chaud un plugin depuis le VFS
  • plugin info <nom>         : Afficher les détails et métadonnées d'un plugin
  • plugin create <nom>       : Créer un nouveau template de plugin dans /plugins
  • plugin enable/disable <n> : Activer ou désactiver temporairement un plugin

CATALOGUE COMMUNAUTAIRE CERTIFIÉ (${COMMUNITY_PLUGINS.length} modules disponibles) :
  • calc.js             -> calc <expr>, convert <val> <from> <to>
  • crypto_tools.js     -> base64, sha256, rot13, token
  • jwt_inspector.js    -> jwt-decode <token>, jwt-header, jwt-verify
  • network_recon.js    -> portscan <host>, dns-lookup, ping-sim, subnet
  • git_lite.js         -> git-init, git-status, git-commit, git-log
  • pomodoro.js         -> pomo start [min], pomo status, pomo stop
  • json_tools.js       -> json-prettify, json-minify, json-query, json-validate
  • terminal_games.js   -> guess-game, dice, rps, coinflip
  • ascii_art.js        -> cowsay <msg>, box <titre>, ascii banner
  • weather.js          -> weather <ville>

💡 EXEMPLES D'UTILISATION :
  $ plugin marketplace
  $ plugin install jwt-inspector
  $ plugin install pomodoro
  $ plugin search crypto
  $ plugin health
================================================================`;

      onAddLine({
        id: generateId('line'),
        type: 'output',
        content: helpPluginGuide,
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    if (cmd === 'marketplace' || cmd === 'store' || cmd === 'plugins' || cmd === 'shop') {
      if (onOpenMarketplaceModal) {
        onOpenMarketplaceModal();
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `[+] Ouverture de la Marketplace de Plugins JS MILYES-IA...\n    • Explorez les ${COMMUNITY_PLUGINS.length} modules communautaires certifiés RGPD & FIPS.\n    • Vous pouvez aussi installer directement via: plugin install <nom_du_plugin>`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      }
    }

    if (cmd === 'help') {
      const helpOutput = `================================================================
          COMMANDES DISPONIBLES EN TERMINAL MILYES-IA (CORE v4.0.9)
================================================================
COMMANDES IA AVANCÉES & INNOVATIONS (GEMINI 20.6 v7):
  ai <question/prompt>  : Interroger l'agent IA actif avec hyperparamètres en temps réel
  ai-reason <problème>  : Raisonnement délibératif approfondi (Thinking Level: HIGH)
  ai-audit [fichier|code]: Audit de sécurité forensique, CVE et conformité RGPD
  ai-codegen <spec>     : Synthèse de code Fullstack, TypeScript, Python, Shell
  ai-optimize <prompt>  : Méta-ingénierie & perfectionnement automatique de prompt
  ai-plan <tâche/projet>: Décomposition & roadmap d'exécution multi-étapes
  ai-benchmark          : Benchmark comparatif de latence et vitesse des modèles Gemini
  ai-model [nom_modèle] : Afficher ou basculer le modèle de fondation actif

PARAMÈTRES & CONFIGURATION SYSTÈME :
  settings / config     : Ouvrir la modale complète des paramètres IA
  config get [clé]      : Consulter la configuration active (temp, topP, tokens, etc.)
  config set <k> <v>    : Modifier un paramètre en direct (ex: config set temperature 0.2)
  config reset          : Réinitialiser tous les paramètres aux valeurs d'usine
  agents / switch [nom] : Afficher et sélectionner parmi les 17 Agents Spécialisés

PLUGINS & EXTENSIONS DYNAMIQUES JS (VFS):
  plugin marketplace    : Ouvrir la boutique de plugins communautaires
  plugin install <nom>  : Télécharger & installer un plugin VFS (ex: jwt-inspector)
  plugin list / status  : Lister les modules installés et leur état
  plugin health [nom]   : Bilan de santé diagnostic (sonde, latence, intégrité)
  plugin load <url|fich>: Charger un module JS (.js) depuis le VFS (/plugins) ou une URL
  plugin create <nom>   : Créer un template de plugin personnalisé dans le VFS

MESURE DE PERFORMANCE & BENCHMARKS:
  benchmark run / suite : Lancer le test complet (VFS I/O, CLI Parser, Agent Gemini)
  benchmark <command>   : Mesurer le temps d'exécution d'une commande (ex: time cat welcome.txt)
  benchmark stats       : Afficher l'historique et la moyenne des latences
  sysinfo / top         : Ouvrir le moniteur système en temps réel

SYSTEME, FICHIERS & PACKAGING:
  vfs [save|status|reset]: Gestion de la persistance locale VFS (localStorage)
  upload / import       : Importer des fichiers locaux vers le VFS (Drag & Drop actif)
  download / export [f] : Télécharger un fichier du VFS ou ouvrir le gestionnaire
  compile / build       : Lancer la compilation de produits finis (.pkg / .sh / .py)
  ls / tree / cat / cd  : Navigation & manipulation du système de fichiers VFS
  mkdir / rm / write    : Création et écriture de fichiers
  touch / cp / mv       : Création de fichier vide, copie et déplacement
  clear / history       : Gestion de l'affichage et historique des commandes

ENCHAÎNEMENT & AUTOMATISATION DE COMMANDES:
  cmd1 && cmd2 && cmd3  : Exécuter plusieurs commandes à la suite
  record macro <nom>    : Démarrer l'enregistrement d'une macro de commandes (.sh)
  record stop / stop    : Sauvegarder la macro enregistrée dans le VFS
  run <script.sh>       : Exécuter les commandes d'une macro ou script VFS
  alias <nom>=<cmd>     : Définir un alias personnalisé (ex: alias ll=ls -la)
================================================================`;
      onAddLine({
        id: generateId('line'),
        type: 'output',
        content: helpOutput,
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    if (cmd === 'upload' || cmd === 'import') {
      if (onOpenUploadModal) {
        onOpenUploadModal();
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: '[+] Ouverture du gestionnaire d\'importation (Uploader VFS)... Glissez-déposez également vos fichiers ici !',
          timestamp: new Date().toLocaleTimeString()
        });
      } else {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: 'Uploader indisponible',
          timestamp: new Date().toLocaleTimeString()
        });
      }
      return true;
    }

    if (cmd === 'download' || cmd === 'get') {
      if (args[0]) {
        const filePathArg = args[0];
        const res = vfsEngine.cat(currentDir, filePathArg);
        if (res.success && res.content !== undefined) {
          const fileName = filePathArg.split('/').pop() || 'file.txt';
          import('../lib/exportSession').then(({ downloadBlob }) => {
            downloadBlob(fileName, res.content!);
          });
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] Téléchargement du fichier VFS '${fileName}' (${res.content.length} octets) en cours...`,
            timestamp: new Date().toLocaleTimeString()
          });
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `download: '${filePathArg}': Fichier introuvable dans le VFS`,
            timestamp: new Date().toLocaleTimeString()
          });
        }
      } else {
        if (onOpenDownloadModal) {
          onOpenDownloadModal();
          onAddLine({
            id: generateId('line'),
            type: 'system',
            content: '[+] Ouverture du Téléchargeur & Explorateur VFS...',
            timestamp: new Date().toLocaleTimeString()
          });
        }
      }
      return true;
    }

    if (cmd === 'compile' || cmd === 'build' || cmd === 'produit-fini' || cmd === 'produits-finis') {
      if (onOpenCompileModal) {
        onOpenCompileModal();
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: '[+] Ouverture du Moteur de Compilation & Packaging Produits Finis v2026...',
          timestamp: new Date().toLocaleTimeString()
        });
      } else {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: 'Moteur de compilation non initialisé',
          timestamp: new Date().toLocaleTimeString()
        });
      }
      return true;
    }

    if (
      cmd === 'requetes' ||
      cmd === 'requete' ||
      cmd === 'commandes' ||
      cmd === 'commande' ||
      cmd === 'req' ||
      cmd === 'cmd' ||
      cmd === 'list' ||
      cmd === 'lib'
    ) {
      if (onOpenLibraryModal) {
        onOpenLibraryModal();
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: '[+] Ouverture de la Bibliothèque de Requêtes IA & Commandes (GEMINI Engine Core 20.6 v7)...',
          timestamp: new Date().toLocaleTimeString()
        });
      } else {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: 'Bibliothèque de requêtes indisponible',
          timestamp: new Date().toLocaleTimeString()
        });
      }
      return true;
    }


    if (cmd === 'banner') {
      const bannerText = `
 ███╗   ███╗██╗██╗     ██╗   ██╗███████╗███████╗    ██╗██████╗ 
 ████╗ ████║██║██║     ██║   ██║██╔════╝██╔════╝    ██║██╔══██╗
 ██╔████╔██║██║██║     ╚██╗ ██╔╝█████╗  ███████╗    ██║██████╔╝
 ██║╚██╔╝██║██║██║      ╚████╔╝ ██╔══╝  ╚════██║    ██║██╔══██╗
 ██║ ╚═╝ ██║██║███████╗  ╚██╔╝  ███████╗███████║    ██║██║  ██║
 ╚═╝     ╚═╝╚═╝╚══════╝   ╚═╝   ╚══════╝╚══════╝    ╚═╝╚═╝  ╚═╝
              [SUPER EMULATOR CYBER CORE v4.0.9]`;
      onAddLine({
        id: generateId('line'),
        type: 'banner',
        content: bannerText,
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    if (cmd === 'agents' || cmd === 'ai-agents' || cmd === 'agent-list') {
      if (onOpenAgentsModal) {
        onOpenAgentsModal();
      }
      const agentsOutput = `================================================================
      ARCHITECTURES & MODULES MULTI-AGENTS IA (17 AGENTS)
================================================================
[+] Agent Actif Actuel : [${activeAgent}]
[+] Catégories : Core System, Cyber & Sécurité, Dév & Architecture, Quantique & Math

• NOYAUX SYSTÈME :
  - MILYES-CORE            : Super-Intelligence Globale & Coordinateur
  - GEMINI-PRO             : Moteur Raisonnement & Synthèse Formelle
  - CLAUDE-NATIVE          : Assistant Code Hermétique & Architecte
  - OPENAI-GPT4            : Génération Créative & Protocoles Avancés
  - NANS-V9-CORE           : Noyau FIPS Certifié 2026

• CYBER-SÉCURITÉ & AUDIT :
  - NSP-SECURITY-AI        : Auditeur Forensique & Détecteur CVE
  - RED-TEAM-EXPLOIT       : Testeur d'Intrusion & Sandboxing
  - COMPLIANCE-RGPD        : Validateur Juridique EU AI ACT 2026

• DÉVELOPPEMENT & CODE :
  - CODE-SMITH             : Compilateur & Générateur Fullstack
  - REFACTOR-MASTER        : Optimiseur AST & Performance Profiler
  - BUG-HUNTER             : Débogueur Temps Réel & Diagnostic
  - DEVOPS-PIPELINE        : Automatisation CI/CD, Docker & Scripts

• MATHÉMATIQUES & QUANTIQUE :
  - QUANTUM-ZCORE          : Simulateur Qubit & Matrices Complexes
  - IA22-LOGIC             : Synthétiseur de Logique Formelle v22.8
  - Z-CORE-H202            : Modèle Hyper-Neural à Inférence 325ms

• SPÉCIALISÉS & MULTIMODAL :
  - VISION-FORENSIC        : Analyseur Visuel & Télémétrie
  - EMBEDDING-SEARCH       : Recherche Sémantique & Vecteurs RAG
================================================================
Astuce: Tapez 'switch <nom_agent>' ou 'agent <nom_agent>' pour basculer instantanément.`;

      onAddLine({
        id: generateId('line'),
        type: 'output',
        content: agentsOutput,
        timestamp: new Date().toLocaleTimeString()
      });
      soundEngine.playSuccess();
      return true;
    }

    if (cmd === 'agent' || cmd === 'switch' || cmd === 'switch-agent' || cmd === 'ai-switch') {
      const targetAgent = args[0]?.toUpperCase();
      if (!targetAgent) {
        if (onOpenAgentsModal) onOpenAgentsModal();
        onAddLine({
          id: generateId('line'),
          type: 'info',
          content: `[i] Agent actif: ${activeAgent}. Usage: agent <NOM_AGENT> (ex: agent CODE-SMITH)`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      // Check if matches one of the 17 agents
      const validAgents = [
        'MILYES-CORE', 'GEMINI-PRO', 'CLAUDE-NATIVE', 'OPENAI-GPT4', 'NANS-V9-CORE',
        'NSP-SECURITY-AI', 'RED-TEAM-EXPLOIT', 'COMPLIANCE-RGPD',
        'CODE-SMITH', 'REFACTOR-MASTER', 'BUG-HUNTER', 'DEVOPS-PIPELINE',
        'QUANTUM-ZCORE', 'IA22-LOGIC', 'Z-CORE-H202',
        'VISION-FORENSIC', 'EMBEDDING-SEARCH'
      ];

      const matched = validAgents.find(a => a.toLowerCase() === targetAgent.toLowerCase() || a.replace(/-/g, '').toLowerCase() === targetAgent.replace(/-/g, '').toLowerCase());

      if (matched) {
        onSelectAgent(matched as AIAgentId);
        soundEngine.playSuccess();
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] Agent IA basculé sur [${matched}] avec succès.\n    Toutes les requêtes 'ai <prompt>' seront traitées par cet agent.`,
          timestamp: new Date().toLocaleTimeString()
        });
      } else {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Agent inconnu '${targetAgent}'. Tapez 'agents' pour voir les 17 agents disponibles.`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playError();
      }
      return true;
    }

    // SETTINGS / CONFIG / PARAM COMMAND
    if (cmd === 'settings' || cmd === 'config' || cmd === 'param' || cmd === 'parametres' || cmd === 'paramètres' || cmd === 'ai-settings') {
      const sub = (args[0] || '').toLowerCase();
      const key = args[1];
      const val = args.slice(2).join(' ');

      if (!sub || sub === 'open' || sub === 'gui' || sub === 'modal') {
        if (onOpenSettingsModal) {
          onOpenSettingsModal();
          onAddLine({
            id: generateId('line'),
            type: 'system',
            content: '[+] Ouverture du panneau de configuration et paramètres IA...',
            timestamp: new Date().toLocaleTimeString()
          });
        } else {
          const cur = settingsManager.getSettings();
          onAddLine({
            id: generateId('line'),
            type: 'output',
            content: `================================================================
          CONFIGURATION & PARAMÈTRES IA ACTIFS
================================================================
• Modèle Fondation      : ${cur.model}
• Niveau Raisonnement   : ${cur.thinkingLevel}
• Température           : ${cur.temperature} (0.0=Strict, 2.0=Créatif)
• Top-P (Nucleus)       : ${cur.topP}
• Top-K                 : ${cur.topK}
• Max Output Tokens     : ${cur.maxOutputTokens}
• Auto-AI Fallback      : ${cur.autoAI ? 'ACTIVÉ [ON]' : 'DÉSACTIVÉ [OFF]'}
• Smart Diagnostic      : ${cur.smartErrorDiagnostic ? 'ACTIVÉ [ON]' : 'DÉSACTIVÉ [OFF]'}
• Mode Consensus        : ${cur.multiAgentConsensus ? 'ACTIVÉ [ON]' : 'DÉSACTIVÉ [OFF]'}
• Synthèse Vocale TTS   : Voix '${cur.ttsVoice}' (Vol: ${Math.round(cur.soundVolume * 100)}%)
• Police Terminal       : ${cur.terminalFont || 'fira-code'} (Taille: ${cur.fontSize})
• Effets CRT            : Scanlines=${cur.crtScanlines}, Glow=${cur.crtGlow}
================================================================
Astuce: Utilisez 'config set <clé> <valeur>' (ex: config set terminalFont jetbrains-mono) ou tapez 'settings'.`,
            timestamp: new Date().toLocaleTimeString()
          });
        }
        return true;
      }

      if (sub === 'get') {
        const cur = settingsManager.getSettings();
        if (key && (key in cur)) {
          onAddLine({
            id: generateId('line'),
            type: 'output',
            content: `[CONFIG] ${key} = ${JSON.stringify((cur as any)[key])}`,
            timestamp: new Date().toLocaleTimeString()
          });
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'output',
            content: JSON.stringify(cur, null, 2),
            timestamp: new Date().toLocaleTimeString()
          });
        }
        return true;
      }

      if (sub === 'set') {
        if (!key || val === undefined) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Usage: config set <clé> <valeur> (ex: config set temperature 0.3 ou config set model gemini-3.7-flash)`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }

        let parsedVal: any = val;
        if (val === 'true') parsedVal = true;
        else if (val === 'false') parsedVal = false;
        else if (!isNaN(Number(val))) parsedVal = Number(val);

        settingsManager.updateSetting(key as any, parsedVal);
        soundEngine.playSuccess();
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] Paramètre mis à jour: ${key} = ${JSON.stringify(parsedVal)}`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      if (sub === 'reset') {
        settingsManager.resetToDefaults();
        soundEngine.playSuccess();
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] Tous les paramètres ont été réinitialisés aux valeurs d'usine.`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }
    }

    if (cmd === 'sysinfo' || cmd === 'top') {
      onOpenSysinfo();
      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: '[+] Ouverture du Moniteur Système (SYSINFO/TOP)...',
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    if (cmd === 'benchmark' || cmd === 'time') {
      const subArg = args.join(' ').trim();

      if (!subArg || subArg === 'run' || subArg === 'suite') {
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: '🚀 Lancement de la Suite de Benchmark Système MILYES-IA...',
          timestamp: new Date().toLocaleTimeString()
        });

        const startTime = performance.now();
        const result = await runAutomatedSystemBenchmark(vfsEngine, activeAgent);
        const totalTime = parseFloat((performance.now() - startTime).toFixed(2));

        const benchmarkReport = `================================================================
            RAPPORT DE BENCHMARK SYSTEME & LATENCES
================================================================
Score Global Perf.  : ${result.summary.overallScore}/100 (${result.summary.performanceTier})
Temps de Test Total : ${totalTime} ms
Agent IA Mesuré     : ${activeAgent}

MESURES INDIVIDUELLES :
  1. Indexation VFS Directory   : ${result.suiteRecords[0]?.durationMs ?? 0} ms
  2. Ecriture/Lecture Storage   : ${result.suiteRecords[1]?.durationMs ?? 0} ms
  3. Parser CLI Regex (1k ops)  : ${result.suiteRecords[2]?.durationMs ?? 0} ms
  4. Latence Reseau Agent IA    : ${result.suiteRecords[3]?.durationMs ?? 0} ms

RECOMMANDATIONS D'OPTIMISATION :
${result.recommendations.map((r) => '  • ' + r).join('\n')}
================================================================`;

        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: benchmarkReport,
          timestamp: new Date().toLocaleTimeString(),
          executionTimeMs: totalTime
        });
        soundEngine.playSuccess();
        return true;
      }

      if (subArg === 'stats' || subArg === 'history' || subArg === 'log') {
        const records = getBenchmarkRecords();
        const summary = getBenchmarkSummary();

        let historyTable = `================================================================
               HISTORIQUE DES BENCHMARKS & LATENCES
================================================================
Score Global : ${summary.overallScore}/100 [${summary.performanceTier}]
Moyenne VFS   : ${summary.avgVfsLatencyMs} ms | Moyenne Agent IA : ${summary.avgAiLatencyMs} ms

DERNIERES MESURES ENREGISTREES (${records.length}) :\n`;
        records.slice(0, 10).forEach((r) => {
          historyTable += `  [${r.timestamp}] ${r.name.padEnd(35)} | ${r.category.toUpperCase().padEnd(8)} | ${r.durationMs} ms\n`;
        });
        historyTable += `================================================================`;

        onAddLine({
          id: generateId('line'),
          type: 'output',
          content: historyTable,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      if (subArg === 'clear') {
        clearBenchmarkRecords();
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: '[+] Historique des benchmarks réinitialisé avec succès.',
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      }

      // Otherwise measure execution time of target command
      const targetCmd = subArg;
      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: `⏱️ MESURE DE PERFORMANCE POUR: '${targetCmd}'...`,
        timestamp: new Date().toLocaleTimeString()
      });

      const startTime = performance.now();
      const success = await processSingleCommand(targetCmd);
      const durationMs = parseFloat((performance.now() - startTime).toFixed(2));

      const isAi = targetCmd.toLowerCase().startsWith('ai ');
      const category = isAi ? 'ai_agent' : 'vfs';

      addBenchmarkRecord({
        name: targetCmd,
        category,
        durationMs,
        status: success ? 'SUCCESS' : 'ERROR',
        details: `Mesure directe via commande time`
      });

      const rating = durationMs < 5 ? '⚡ ULTRA RAPIDE (<5ms)' : durationMs < 100 ? 'OPTIMAL (<100ms)' : 'API LATENCY';

      const report = `⏱️ RAPPORT DE MESURE CHRONOMÉTRÉE :
  • Commande   : '${targetCmd}'
  • Durée      : ${durationMs} ms (${(durationMs / 1000).toFixed(3)}s)
  • Categorie  : ${category.toUpperCase()}
  • Statut     : ${success ? 'SUCCÈS' : 'ÉCHEC'}
  • Evaluation : ${rating}`;

      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: report,
        timestamp: new Date().toLocaleTimeString(),
        executionTimeMs: durationMs
      });

      soundEngine.playSuccess();
      return true;
    }

    if (cmd === 'script') {
      onOpenSandbox();
      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: '[+] Ouverture de la Sandbox d\'exécution de scripts...',
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    if (cmd === 'matrix') {
      onToggleMatrix();
      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: '[+] Modification du flux visuel Matrix Rain.',
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    if (cmd === 'split' || cmd === 'vsplit' || cmd === 'splitview') {
      if (onToggleSplitView) {
        onToggleSplitView();
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: '[+] Basculement du mode Vue Côte à Côte (Vertical Split View).',
          timestamp: new Date().toLocaleTimeString()
        });
      } else {
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: '[+] Mode Vue Côte à Côte activable via le bouton SPLIT.',
          timestamp: new Date().toLocaleTimeString()
        });
      }
      return true;
    }

    if (cmd === 'syncscroll' || cmd === 'synclogs' || cmd === 'sync') {
      if (onToggleSyncScroll) {
        onToggleSyncScroll();
        const nextState = !isSyncScroll;
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `[+] Défilement synchronisé (Sync Scroll) ${nextState ? 'ACTIVÉ [ON]' : 'DÉSACTIVÉ [OFF]'}.`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
      } else {
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: '[+] La synchronisation du défilement est disponible en mode Vue Côte à Côte (Split-View).',
          timestamp: new Date().toLocaleTimeString()
        });
      }
      return true;
    }

    if (cmd.startsWith('bookmark') || cmd.startsWith('bm ') || cmd === 'bm') {
      const parts = rawCmd.trim().split(/\s+/);
      const subCmd = parts[1] ? parts[1].toLowerCase() : 'list';

      if (subCmd === 'list' || parts.length === 1) {
        const list = getBookmarks();
        let formatted = `🔖 SIGNETS ET RACCOURCIS ENREGISTRÉS (LOCALSTORAGE):\n`;
        formatted += `==========================================================\n`;
        list.forEach((bm, i) => {
          formatted += `[${i + 1}] ID: ${bm.id} | ${bm.type === 'directory' ? '📁 DOSSIER' : '⚡ SÉQUENCE'}\n`;
          formatted += `    Titre : ${bm.title}\n`;
          formatted += `    Cible : ${bm.target}\n`;
          if (bm.description) formatted += `    Desc  : ${bm.description}\n`;
          formatted += `\n`;
        });
        formatted += `Astuce: Utilisez la Palette (CTRL+K) ou 'bookmark add <dir|cmd> <cible> [titre]' pour gérer vos signets.`;

        onAddLine({
          id: generateId('line'),
          type: 'output',
          content: formatted,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      if (subCmd === 'add') {
        const typeArg = parts[2] ? parts[2].toLowerCase() : 'directory';
        const targetArg = parts[3];
        const titleArg = parts.slice(4).join(' ') || `Signet ${targetArg || 'Favori'}`;

        if (!targetArg) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Usage: bookmark add <dir|cmd> <cible/chemin> [titre]`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }

        const isDir = typeArg === 'dir' || typeArg === 'directory' || typeArg === 'folder';
        const finalTarget = isDir && !targetArg.startsWith('cd ') ? `cd ${targetArg}` : targetArg;

        const newBm = addBookmark({
          title: titleArg,
          type: isDir ? 'directory' : 'command',
          target: finalTarget,
          description: `Ajouté via le terminal (${new Date().toLocaleTimeString()})`,
          category: isDir ? 'Répertoires Favoris' : 'Séquences de Commandes'
        });

        soundEngine.playSuccess();
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] Signet '${newBm.title}' (${newBm.target}) enregistré avec succès dans LocalStorage !`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      if (subCmd === 'del' || subCmd === 'remove' || subCmd === 'rm') {
        const idArg = parts[2];
        if (!idArg) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Usage: bookmark del <id_ou_index>`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }

        const list = getBookmarks();
        let targetId = idArg;
        const idx = parseInt(idArg, 10);
        if (!isNaN(idx) && idx >= 1 && idx <= list.length) {
          targetId = list[idx - 1].id;
        }

        removeBookmark(targetId);
        soundEngine.playSuccess();
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] Signet '${targetId}' supprimé de LocalStorage.`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      if (subCmd === 'reset' || subCmd === 'clear') {
        resetBookmarksToDefault();
        soundEngine.playSuccess();
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] Signets réinitialisés avec les répertoires et séquences par défaut.`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }
    }

    if (cmd === 'pwd') {
      onAddLine({
        id: generateId('line'),
        type: 'output',
        content: currentDir,
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    // MACRO RECORDING & EXECUTION COMMANDS
    if (cmd === 'stop' && recordingMacro) {
      return processSingleCommand('record stop');
    }

    if (cmd === 'record' || cmd === 'macro') {
      const subAction = args[0] ? args[0].toLowerCase() : '';

      // Stop recording and save to VFS script file
      if (subAction === 'stop' || subAction === 'save' || subAction === 'end' || subAction === 'finish') {
        if (!recordingMacro) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Aucun enregistrement de macro en cours. Saisissez 'record <nom_script>' pour lancer un enregistrement.`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }

        const cmds = recordingMacro.commands;
        const filename = recordingMacro.filename;
        const fileContent = `#!/bin/bash
# ================================================================
# MILYES-IA SCRIPT MACRO ENREGISTRÉ DANS LE VFS
# Fichier     : ${filename}
# Date        : ${new Date().toLocaleDateString()} ${recordingMacro.startTime}
# Commandes   : ${cmds.length}
# ================================================================

${cmds.length > 0 ? cmds.join('\n') : '# (Macro vide - aucune commande enregistrée)'}`;

        const res = vfsEngine.write(currentDir, filename, fileContent);
        if (res.success) {
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] MACRO SAUVEGARDÉE DANS LE VFS AVEC SUCCÈS !\n• Fichier VFS : ${currentDir === '/' ? '' : currentDir}/${filename}\n• Enregistré  : ${cmds.length} commande(s)\n• Exécution   : Taper 'run ${filename}' pour réexécuter cette macro.`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Échec d'écriture VFS pour la macro '${filename}': ${res.error}`,
            timestamp: new Date().toLocaleTimeString()
          });
        }

        setRecordingMacro(null);
        return true;
      }

      // Cancel recording
      if (subAction === 'cancel' || subAction === 'abort') {
        if (!recordingMacro) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Aucun enregistrement actif à annuler.`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }
        setRecordingMacro(null);
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `[!] Enregistrement de macro annulé. Aucun fichier n'a été créé.`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      // Status / List
      if (subAction === 'status' || subAction === 'list' || (!subAction && cmd === 'record' && recordingMacro)) {
        if (recordingMacro) {
          onAddLine({
            id: generateId('line'),
            type: 'system',
            content: `🔴 ENREGISTREMENT ACTIF : '${recordingMacro.filename}' (${recordingMacro.commands.length} commandes enregistrées depuis ${recordingMacro.startTime}).\nCommandes capturées:\n${recordingMacro.commands.map((c, i) => `  ${i + 1}. ${c}`).join('\n') || '  (aucune)'}\n\nSaisissez 'record stop' pour sauvegarder dans le VFS.`,
            timestamp: new Date().toLocaleTimeString()
          });
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'system',
            content: `[i] Aucun enregistrement de macro actif.\nUsage: record <nom_script>   (ex: record backup_clean.sh)`,
            timestamp: new Date().toLocaleTimeString()
          });
        }
        return true;
      }

      // Start recording macro
      let rawName = args.join(' ').trim();
      if (subAction === 'start' || subAction === 'macro' || subAction === 'new') {
        rawName = args.slice(1).join(' ').trim();
      }

      if (!rawName) {
        rawName = `macro_${Date.now().toString().slice(-4)}.sh`;
      }

      let filename = rawName;
      if (!filename.includes('.')) {
        filename += '.sh';
      }

      if (recordingMacro) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Un enregistrement de macro est déjà en cours pour '${recordingMacro.filename}'. Saisissez 'record stop' pour le terminer avant d'en lancer un nouveau.`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      setRecordingMacro({
        name: rawName,
        filename,
        commands: [],
        startTime: new Date().toLocaleTimeString()
      });

      soundEngine.playBeep();
      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: `🔴 DÉMARRAGE ENREGISTREMENT MACRO : '${filename}'\n• Toutes les commandes saisies ci-après seront enregistrées dans ce fichier script VFS.\n• Pour terminer et sauvegarder, tapez 'record stop' (ou 'stop').\n• Pour exécuter la macro par la suite, tapez 'run ${filename}'.`,
        timestamp: new Date().toLocaleTimeString()
      });

      return true;
    }

    if (cmd === 'run') {
      let scriptArg = args.join(' ').trim();
      if (scriptArg.startsWith('script ') || scriptArg.startsWith('macro ')) {
        scriptArg = scriptArg.split(' ').slice(1).join(' ').trim();
      }

      if (!scriptArg) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Usage: run <nom_du_fichier_script> (ex: run mymacro.sh ou run matrix_protocol.sh)`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      // Attempt to find the file in VFS
      let fileRes = vfsEngine.cat(currentDir, scriptArg);
      let targetFile = scriptArg;

      if (!fileRes.success) {
        if (!scriptArg.endsWith('.sh') && vfsEngine.cat(currentDir, `${scriptArg}.sh`).success) {
          targetFile = `${scriptArg}.sh`;
          fileRes = vfsEngine.cat(currentDir, targetFile);
        } else if (!scriptArg.endsWith('.py') && vfsEngine.cat(currentDir, `${scriptArg}.py`).success) {
          targetFile = `${scriptArg}.py`;
          fileRes = vfsEngine.cat(currentDir, targetFile);
        } else if (!scriptArg.endsWith('.macro') && vfsEngine.cat(currentDir, `${scriptArg}.macro`).success) {
          targetFile = `${scriptArg}.macro`;
          fileRes = vfsEngine.cat(currentDir, targetFile);
        }
      }

      if (!fileRes.success || !fileRes.content) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Impossible d'exécuter la macro '${scriptArg}': Fichier non trouvé dans le VFS (${currentDir}).\nAstuce: Tapez 'ls' pour lister les fichiers ou 'record ${scriptArg}' pour en créer une.`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playError();
        return true;
      }

      // Parse commands from script content
      const lines = fileRes.content.split('\n');
      const cmdsToExecute: string[] = [];

      lines.forEach((line) => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('//')) {
          cmdsToExecute.push(trimmed);
        }
      });

      if (cmdsToExecute.length === 0) {
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `[!] Le fichier '${targetFile}' ne contient aucune commande exécutable.`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: `🚀 EXÉCUTION DU SCRIPT MACRO '${targetFile}' (${cmdsToExecute.length} commande(s))...`,
        timestamp: new Date().toLocaleTimeString()
      });

      soundEngine.playBeep();

      for (let i = 0; i < cmdsToExecute.length; i++) {
        const stepCmd = cmdsToExecute[i];

        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `[Macro '${targetFile}' (${i + 1}/${cmdsToExecute.length})]: $ ${stepCmd}`,
          timestamp: new Date().toLocaleTimeString()
        });

        const ok = await processSingleCommand(stepCmd);
        if (!ok) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Interruption de la macro '${targetFile}' à la commande #${i + 1}: '${stepCmd}'.`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
          return false;
        }
      }

      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: `[+] SCRIPT MACRO '${targetFile}' EXÉCUTÉ AVEC SUCCÈS (${cmdsToExecute.length} commande(s)).`,
        timestamp: new Date().toLocaleTimeString()
      });
      soundEngine.playSuccess();
      return true;
    }

    if (cmd === 'whoami') {
      onAddLine({
        id: generateId('line'),
        type: 'output',
        content: `milyes-operator (Agent: ${activeAgent} | Level 5 Clearance)`,
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    if (cmd === 'version') {
      onAddLine({
        id: generateId('line'),
        type: 'output',
        content: `MILYES-IA Terminal Super Emulator v4.0.9 (Build 2026.08) - Node.js Express + Gemini 3.6 Flash Engine`,
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    if (
      cmd === 'z-ghost_treker-lte.code' ||
      cmd === 'z-ghost_treker' ||
      cmd === 'z-ghost' ||
      cmd === 'ghost_treker' ||
      cmd === 'ghost' ||
      expandedCmdStr.toLowerCase().includes('z-ghost_treker-lte') ||
      expandedCmdStr.toLowerCase().includes('ghost_treker') ||
      (cmd === 'inter' && args.some(a => a.toLowerCase().includes('ghost') || a.toLowerCase().includes('treker') || a.toLowerCase().includes('lte')))
    ) {
      const ghostReport = `================================================================
  INTER Z-GHOST_TREKER-LTE.CODE STEALTH ENGINE [BUILD 2026.08]
================================================================
[+] Status        : ACTIVE & STEALTH TELEMETRY ONLINE
[+] Modèle ID     : Z-Ghost_treker-lte.code
[+] Agent Associé : Z-GHOST-TREKER-LTE
[+] Spectre Radio : LTE (B1, B3, B7, B20) & 5G NR (N78)
[+] Fréquence     : Dual-band 1800/2100/3500 MHz (Latence < 1.2ms)
[+] Homologation  : NSP-LAW-AI-2026-9942-CERT (NETSECUREPRO)
[+] Conformité    : RGPD / EU AI ACT (SÉCURITÉ & CONFIDENTIALITÉ)
[+] Fichiers VFS  : /home/milyes/Z-Ghost_treker-lte.code & ghost_tracker.py
[+] Utilisation   : Saisissez 'ai [Z-GHOST-TREKER-LTE] <votre requête ou analyse réseau>'
================================================================`;
      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: ghostReport,
        timestamp: new Date().toLocaleTimeString()
      });
      soundEngine.playSuccess();
      return true;
    }

    if (
      cmd === 'z-core_claude-f5.ai' ||
      cmd === 'z-core_claude-f5' ||
      cmd === 'claude-f5' ||
      cmd === 'zcore_f5' ||
      cmd === 'f5.ai' ||
      expandedCmdStr.toLowerCase().includes('z-core_claude-f5') ||
      (cmd === 'inter' && args.some(a => a.toLowerCase().includes('z-core') || a.toLowerCase().includes('claude') || a.toLowerCase().includes('f5')))
    ) {
      const f5Report = `================================================================
  INTER Z-CORE_CLAUDE-F5.AI QUANTUM ENGINE [BUILD F5.2026]
================================================================
[+] Status        : ACTIVE & HYPER-SPEED ONLINE
[+] Modèle ID     : Z-CORE_CLAUDE-F5.AI
[+] Agent Associé : Z-CORE-CLAUDE-F5
[+] Architecture  : Inter-Core Hybrid Neural Matrix & F5 Accelerator
[+] Homologation  : NSP-LAW-AI-2026-9942-CERT (NETSECUREPRO)
[+] Conformité    : RGPD / EU AI ACT (SÉCURITÉ & CONFIDENTIALITÉ)
[+] Capacité      : Traitement multi-agents, scripts haute fidélité & zéro latence
[+] Utilisation   : Saisissez 'ai <prompt>' ou 'ai [Z-CORE-CLAUDE-F5] <prompt>'
================================================================`;
      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: f5Report,
        timestamp: new Date().toLocaleTimeString()
      });
      soundEngine.playSuccess();
      return true;
    }

    if (cmd === 'ia22' || cmd === 'ia22_logic' || cmd === 'inter') {
      const ia22Report = `================================================================
  INTERACTIVE IA22 LOGIC SYNTHESIZER [NATIVE CORE v22.8]
================================================================
[+] Status: ACTIVE & ONLINE
[+] Agent associé: INTER-IA22-LOGIC
[+] Protocole: SYMBOLIC_INFERENCE_MATRIX_v22
[+] Fichiers associés: /home/milyes/IA22_logic.code & inter_ia22.py
[+] Utilisation: Saisissez 'ai [IA22-LOGIC] <votre question ou problème logique>'
================================================================`;
      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: ia22Report,
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    if (cmd === 'zcore' || cmd === 'zcore_h202' || cmd === 'h202' || cmd === 'z-core_h202.ia') {
      const h202Report = `================================================================
  Z-CORE_H202.IA QUANTUM HYPER-NEURAL MODEL [BUILD H202.2026]
================================================================
[+] Status        : ACTIVE & HYPER-SPEED ONLINE
[+] Modèle ID     : z-core_h202.ia
[+] Agent Associe : Z-CORE-H202
[+] Noyau         : Spatial Matrix Smoothing (Z-CORE v10)
[+] Conformité    : NSP-LAW-AI-2026-9942-CERT & EU AI ACT
[+] Fichiers VFS  : /home/milyes/z_core_h202.ia & h202_kernel.py
[+] Utilisation   : Saisissez 'ai [Z-CORE-H202] <votre prompt ou calcul matriciel>'
================================================================`;
      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: h202Report,
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    if (cmd === 'curl' || cmd === 'sh' || expandedCmdStr.includes('gist.github.com/milyes')) {
      const curlOutput = `[+] Téléchargement depuis https://gist.github.com/milyes/be911270363584187fe840665f77f3a9/raw...
[+] Hash SHA256 : 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08
[+] Exécution du script d'injection hyper-rapide (Mode G7 Bypass & 325ms)...
[+] Vérification Licence NSP-LAW-AI-2026-9942-CERT... [OK]
[+] Conformité RGPD & EU AI ACT... [VALIDE 100%]
[+] Génération des preuves d'exécution :
    - ~/.zcore_state.json
    - ~/zcore_audit.log
    - ~/.zcore/logs_benchmark_325ms.log
================================================================
[SUCCESS] Z-CORE_H202.IA & Termux Emulator Hub déployés avec succès !
[+] Latence d'injection : 325 ms
================================================================`;
      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: curlOutput,
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    if (cmd === 'tree') {
      const targetPath = args[0] || '.';
      const res = vfsEngine.tree(currentDir, targetPath);
      if (res.success && res.output !== undefined) {
        onAddLine({
          id: generateId('line'),
          type: 'output',
          content: res.output,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      } else {
        return emitCommandError(rawCmd, res.error || 'Erreur lors de la génération de l\'arborescence');
      }
    }

    if (cmd === 'ls') {
      const res = vfsEngine.ls(currentDir, args[0]);
      if (res.success && res.items) {
        const itemLines = res.items.map((item) => {
          const typeSymbol = item.type === 'dir' ? '[DIR]' : '[FILE]';
          const sizeStr = item.size ? ` (${item.size} bytes)` : '';
          return `${typeSymbol.padEnd(7)} ${item.name}${sizeStr}`;
        }).join('\n');

        onAddLine({
          id: generateId('line'),
          type: 'output',
          content: itemLines || '(répertoire vide)',
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      } else {
        return emitCommandError(rawCmd, res.error || 'Erreur lors de la lecture du répertoire');
      }
    }

    // --- HEXA SCELLÉE V1.1 & SOVEREIGN PROTOCOL COMMANDS ---
    if (cmd === 'sahbi') {
      const sub = args.join(' ').toLowerCase();
      const hexaDoc = `================================================================
# HEXA SCELLÉE V1.1 — DOCTRINE MILYES-IA & ALLIANCE QUANTIQUE
================================================================
Caption : VOIX. VÉRITÉ. SOUVERAINETÉ. RÉSILIENCE. ÉMERGENCE.
Quote   : "Posséder le code ne suffit pas." Il faut la Doctrine.
----------------------------------------------------------------
[SAHBI PROTOCOL] Matrice souveraine scellée active & validée.
[VFS] /home/milyes/vfs_bin.html (alias: bin_html) synchronisé.
[STREAM] BEIN 1 HF 1080p60 HLS disponible en direct & PiP.
================================================================`;

      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: hexaDoc,
        timestamp: new Date().toLocaleTimeString()
      });
      soundEngine.playSuccess();

      if (sub.includes('vfs_bin') || sub.includes('bin_html') || sub.includes('sa')) {
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `[+] SAHBI SA VFS_BIN.HTML : Déploiement du lecteur multimédia en direct...`,
          timestamp: new Date().toLocaleTimeString()
        });
        if (onOpenLiveStreamModal) {
          onOpenLiveStreamModal();
        }
      }
      return true;
    }

    if (cmd === 'bein' || cmd === 'tv' || cmd === 'stream') {
      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: `[+] HEXA SCELLÉE V1.1 : Lancement du Live Stream BEIN 1 HF...\n• Mode PiP & Plein écran disponibles dans la fenêtre dédiée.\n• Fichier source VFS : /home/milyes/vfs_bin.html\n• "Posséder le code ne suffit pas. Il faut la Doctrine."`,
        timestamp: new Date().toLocaleTimeString()
      });
      soundEngine.playSuccess();
      if (onOpenLiveStreamModal) {
        onOpenLiveStreamModal();
      }
      return true;
    }

    if (cmd === 'vfs_bin.html' || cmd === './vfs_bin.html' || cmd === 'bin_html' || cmd === './bin_html') {
      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: `[+] HEXA SCELLÉE V1.1 : Exécution du lecteur /home/milyes/vfs_bin.html\n• Flux direct : BEIN 1 HF (1080p60 HLS)\n• Caption : VOIX. VÉRITÉ. SOUVERAINETÉ. RÉSILIENCE. ÉMERGENCE.\n• Quote : "Posséder le code ne suffit pas." Il faut la Doctrine.\n[+] Ouverture de l'interface de retransmission...`,
        timestamp: new Date().toLocaleTimeString()
      });
      soundEngine.playSuccess();
      if (onOpenLiveStreamModal) {
        onOpenLiveStreamModal();
      }
      return true;
    }

    if (cmd === 'cat') {
      if (!args[0]) {
        return emitCommandError(rawCmd, 'cat: paramètre fichier manquant (Exemple: cat welcome.txt)');
      }

      const res = vfsEngine.cat(currentDir, args[0]);
      if (res.success && res.content !== undefined) {
        onAddLine({
          id: generateId('line'),
          type: 'code',
          content: res.content,
          timestamp: new Date().toLocaleTimeString()
        });

        if (args[0] === 'vfs_bin.html' || args[0] === 'bin_html' || args[0].endsWith('/vfs_bin.html') || args[0].endsWith('/bin_html')) {
          onAddLine({
            id: generateId('line'),
            type: 'system',
            content: `[HEXA SCELLÉE V1.1] Tapez 'bein' ou './vfs_bin.html' pour lancer le lecteur vidéo HLS en direct avec mode PiP.`,
            timestamp: new Date().toLocaleTimeString()
          });
        }
        return true;
      } else {
        return emitCommandError(rawCmd, res.error || 'Erreur lors de la lecture du fichier');
      }
    }

    if (cmd === 'cd') {
      const target = args[0] || '/home/milyes';
      const resolved = vfsEngine.resolvePath(currentDir, target);
      if (vfsEngine.isDir(currentDir, target)) {
        onChangeDir(resolved);
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `[+] Répertoire courant: ${resolved}`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      } else {
        return emitCommandError(rawCmd, `cd: ${target}: Aucun dossier de ce nom`);
      }
    }

    if (cmd === 'mkdir') {
      if (!args[0]) {
        return emitCommandError(rawCmd, 'mkdir: nom de dossier manquant');
      }
      const res = vfsEngine.mkdir(currentDir, args[0]);
      if (res.success) {
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] Répertoire '${args[0]}' créé avec succès.`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      } else {
        return emitCommandError(rawCmd, res.error || 'Erreur création dossier');
      }
    }

    if (cmd === 'write') {
      if (args.length < 2) {
        return emitCommandError(rawCmd, 'Usage: write <nom_fichier> <contenu_texte>');
      }
      const filename = args[0];
      const content = args.slice(1).join(' ');
      const res = vfsEngine.write(currentDir, filename, content);
      if (res.success) {
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] Fichier '${filename}' écrit avec succès (${content.length} caractères).`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      } else {
        return emitCommandError(rawCmd, res.error || 'Erreur écriture fichier');
      }
    }

    if (cmd === 'rm') {
      if (!args[0]) {
        return emitCommandError(rawCmd, 'rm: paramètre manquant');
      }
      const res = vfsEngine.rm(currentDir, args[0]);
      if (res.success) {
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] '${args[0]}' supprimé (VFS synchronisé).`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      } else {
        return emitCommandError(rawCmd, res.error || 'Erreur suppression');
      }
    }

    if (cmd === 'touch') {
      if (!args[0]) {
        return emitCommandError(rawCmd, 'Usage: touch <nom_fichier>');
      }
      const res = vfsEngine.touch(currentDir, args[0]);
      if (res.success) {
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: res.created
            ? `[+] Fichier '${args[0]}' créé et persisté dans le VFS (localStorage).`
            : `[+] Horodatage de '${args[0]}' actualisé et persisté.`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playBeep();
        return true;
      } else {
        return emitCommandError(rawCmd, res.error || 'Erreur lors de la création du fichier');
      }
    }

    if (cmd === 'cp') {
      if (args.length < 2) {
        return emitCommandError(rawCmd, 'Usage: cp <source> <destination>');
      }
      const res = vfsEngine.cp(currentDir, args[0], args[1]);
      if (res.success) {
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] '${args[0]}' copié vers '${args[1]}' (persisté en localStorage).`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      } else {
        return emitCommandError(rawCmd, res.error || 'Erreur de copie');
      }
    }

    if (cmd === 'mv') {
      if (args.length < 2) {
        return emitCommandError(rawCmd, 'Usage: mv <source> <destination>');
      }
      const res = vfsEngine.mv(currentDir, args[0], args[1]);
      if (res.success) {
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] '${args[0]}' déplacé vers '${args[1]}' (persisté en localStorage).`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playSuccess();
        return true;
      } else {
        return emitCommandError(rawCmd, res.error || 'Erreur de déplacement');
      }
    }

    if (cmd === 'vfs') {
      const sub = (args[0] || 'status').toLowerCase();

      if (sub === 'help') {
        const vfsHelp = `================================================================
       VFS PERSISTENCE LOCALE (LOCALSTORAGE) - GUIDE D'UTILISATION
================================================================
Le VFS (Virtual File System) prend en charge la persistance locale automatique.
Tous les fichiers créés, modifiés ou importés pendant vos sessions sont 
automatiquement conservés dans le localStorage de votre navigateur.

SOUS-COMMANDES DISPONIBLES :
  vfs status / info     : Afficher l'état de la persistance, taille et métadonnées
  vfs save / sync       : Forcer une sauvegarde immédiate de l'arborescence
  vfs restore / load    : Recharger l'arborescence depuis le localStorage
  vfs reset [--force]   : Réinitialiser le VFS aux fichiers d'usine par défaut
  vfs export [fichier]  : Exporter une archive JSON téléchargeable du VFS
  vfs import <fichier>  : Restaurer l'arborescence depuis un fichier JSON
  vfs list-saved        : Lister tous les fichiers actuellement persistés
  vfs autosave [on|off] : Activer ou désactiver la sauvegarde automatique en temps réel

COMMANDES COMPLÉMENTAIRES :
  touch <fichier>       : Créer un fichier vide ou actualiser son horodatage
  cp <source> <cible>   : Copier un fichier ou un dossier
  mv <source> <cible>   : Déplacer ou renommer un fichier ou dossier
  write <f> <contenu>   : Écrire du contenu dans un fichier virtuel
================================================================`;
        onAddLine({
          id: generateId('line'),
          type: 'output',
          content: vfsHelp,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      if (sub === 'save' || sub === 'sync') {
        const res = vfsEngine.saveToStorage();
        if (res.success) {
          const stats = vfsEngine.getStorageUsage();
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `💾 [VFS PERSISTENCE] Sauvegarde locale réussie dans localStorage!
  • Fichiers virtuels sauvegardés : ${stats.fileCount}
  • Répertoires virtuels          : ${stats.dirCount}
  • Espace de stockage utilisé    : ${stats.formattedSize}
  • Horodatage                    : ${res.timestamp}
  • Clé de stockage               : milyes_vfs_tree_storage_v1`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
          return true;
        } else {
          return emitCommandError(rawCmd, `Échec de la sauvegarde VFS: ${res.error}`);
        }
      }

      if (sub === 'status' || sub === 'info') {
        const usage = vfsEngine.getStorageUsage();
        const statusOutput = `================================================================
          ÉTAT DE LA PERSISTENCE VFS (LOCALSTORAGE BROWSER)
================================================================
  • Clé de stockage local       : milyes_vfs_tree_storage_v1
  • Mode Sauvegarde Auto        : ${usage.autoSave ? 'ACTIF [Temps Réel à chaque écriture]' : 'DÉSACTIVÉ'}
  • Fichiers virtuels totaux    : ${usage.fileCount} fichier(s)
  • Répertoires virtuels        : ${usage.dirCount} dossier(s)
  • Taille du stockage local    : ${usage.formattedSize}
  • Données en cache            : ${usage.isPersistent ? 'OUI (Persisté)' : 'NON (Défaut non synchronisé)'}
  • Dernière sauvegarde         : ${usage.lastSaved ? new Date(usage.lastSaved).toLocaleString() : 'Session actuelle'}
  • Statut d'intégrité          : ${usage.storageError ? '⚠️ ERREUR: ' + usage.storageError : '✅ 100% OPÉRATIONNEL'}
================================================================
Astuce : Vos créations (scripts, templates, logs) restent sauvegardées même après un rechargement de la page.`;
        onAddLine({
          id: generateId('line'),
          type: 'output',
          content: statusOutput,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playBeep();
        return true;
      }

      if (sub === 'restore' || sub === 'load') {
        const res = vfsEngine.reloadFromStorage();
        if (res.success) {
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `🔄 [VFS PERSISTENCE] Arborescence rechargée avec succès depuis localStorage (${res.stats?.fileCount} fichiers restaurés).`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
          return true;
        } else {
          return emitCommandError(rawCmd, res.error || 'Erreur lors de la restauration du VFS');
        }
      }

      if (sub === 'reset' || sub === 'clear' || sub === 'format') {
        const isForce = args.includes('--force') || args.includes('-f') || args.includes('confirm');
        if (!isForce) {
          onAddLine({
            id: generateId('line'),
            type: 'warning',
            content: `⚠️ [VFS ATTENTION] Cette action va réinitialiser tout le système de fichiers virtuel à son état d'usine et supprimer les fichiers créés en localStorage.
Pour confirmer, tapez : vfs reset --force`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }

        const res = vfsEngine.resetToDefaults();
        if (res.success) {
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `✨ [VFS PERSISTENCE] VFS réinitialisé avec succès aux fichiers d'usine. Les données de session ont été nettoyées.`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
          return true;
        } else {
          return emitCommandError(rawCmd, res.error || 'Erreur réinitialisation');
        }
      }

      if (sub === 'export') {
        const customName = args[1];
        const res = vfsEngine.exportVfsArchive(customName);
        if (res.success) {
          downloadBlob(res.filename, res.jsonString, 'application/json');
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `💾 [VFS EXPORT] Archive de sauvegarde VFS exportée : '${res.filename}' (${res.stats.fileCount} fichiers).`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
          return true;
        }
      }

      if (sub === 'import') {
        const filepath = args[1];
        if (!filepath) {
          return emitCommandError(rawCmd, 'Usage: vfs import <chemin_fichier_json_dans_vfs>');
        }
        const fileRes = vfsEngine.cat(currentDir, filepath);
        if (!fileRes.success || !fileRes.content) {
          return emitCommandError(rawCmd, `Fichier introuvable : ${filepath}`);
        }
        const importRes = vfsEngine.importVfsArchive(fileRes.content, 'merge');
        if (importRes.success) {
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `📥 [VFS IMPORT] ${importRes.message}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playSuccess();
          return true;
        } else {
          return emitCommandError(rawCmd, importRes.error || 'Erreur lors de l\'import');
        }
      }

      if (sub === 'list-saved' || sub === 'files') {
        const all = vfsEngine.getAllFiles('/');
        const listOutput = all.map(f => {
          const size = f.node.size || (f.node.content ? f.node.content.length : 0);
          return `  📄 ${f.path.padEnd(45)} [${size} octets] ${new Date(f.node.updatedAt || Date.now()).toLocaleTimeString()}`;
        }).join('\n');

        onAddLine({
          id: generateId('line'),
          type: 'output',
          content: `📁 FICHIERS VIRTUELS ACTUELLEMENT PERSISTÉS (${all.length}) :\n${listOutput}`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      if (sub === 'autosave') {
        const mode = (args[1] || '').toLowerCase();
        if (mode === 'on' || mode === 'true' || mode === '1') {
          vfsEngine.setAutoSave(true);
          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: `[+] Sauvegarde automatique du VFS dans localStorage ACTIVÉE.`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        } else if (mode === 'off' || mode === 'false' || mode === '0') {
          vfsEngine.setAutoSave(false);
          onAddLine({
            id: generateId('line'),
            type: 'warning',
            content: `[-] Sauvegarde automatique du VFS DÉSACTIVÉE. Utilisez 'vfs save' pour sauvegarder manuellement.`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'system',
            content: `Statut auto-save actuel : ${vfsEngine.isAutoSave() ? 'ACTIVÉ' : 'DÉSACTIVÉ'}. Tapez 'vfs autosave on' ou 'vfs autosave off'.`,
            timestamp: new Date().toLocaleTimeString()
          });
          return true;
        }
      }

      return emitCommandError(rawCmd, `Sous-commande VFS inconnue '${sub}'. Tapez 'vfs help' pour voir la liste.`);
    }

    if (cmd === 'history') {
      const historyFormatted = commandHistory.map((c, i) => `  ${(i + 1).toString().padStart(3, ' ')}  ${c}`).join('\n');
      onAddLine({
        id: generateId('line'),
        type: 'output',
        content: historyFormatted || '(aucun historique de commande)',
        timestamp: new Date().toLocaleTimeString()
      });
      return true;
    }

    if (cmd === 'save' || cmd === 'export' || cmd === 'save-as' || cmd === 'archive' || cmd === 'export-dialog') {
      const customName = args.join('_');

      if (!customName && onOpenExportModal) {
        onOpenExportModal();
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `[+] Ouverture de la boîte de dialogue 'Enregistrer Sous / Archiver la session' (.pdf / .txt)...`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playBeep();
        return true;
      }

      const isPdf = customName.toLowerCase().endsWith('.pdf');
      const format = isPdf ? 'pdf' : 'txt';

      const res = exportTerminalSession(history, activeAgent, currentDir, {
        filename: customName || undefined,
        format,
        includeMetadata: true,
        includeTimestamps: true,
      });

      if (res.success) {
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] Session archivée et exportée avec succès sous le nom '${res.filename}' (${res.size} octets, ${res.lineCount} lignes).`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      } else {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Échec de l'exportation de la session: ${res.error}`,
          timestamp: new Date().toLocaleTimeString()
        });
        return false;
      }
    }

    if (cmd === 'license' || cmd === 'licence' || cmd === 'nsp' || cmd === 'cert' || cmd === 'legal') {
      if (onOpenLicenseModal) {
        onOpenLicenseModal();
      }
      const certOutput = `
================================================================
          CERTIFICAT DE LICENCE OFFICIEL - NETSECUREPRO IA JURIDIQUE
================================================================
[+] Organisme d'Attestation : NETSECUREPRO SECURITY & LEGAL DIVISION
[+] N° de Licence           : NSP-LAW-AI-2026-9942-CERT
[+] Système Homologué      : MILYES-IA V9 NANS CORE
[+] Statut de Conformité    : CERTIFIÉ & CONFORME RGPD / EU AI ACT
[+] Date d'Émission        : 2026-07-26
[+] Signature Numérique    : 9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08
----------------------------------------------------------------
1. GARANTIE DE SÉCURITÉ & INTÉGRITÉ ALGORITHMIQUE:
   • Audit pour prévenir tout risque de fuite de données personnelles (FIPS-140/3, ISO/IEC 27001).
2. RESPECT DES DROITS RGPD:
   • Pas de télémétrie ni journal conservé sans consentement. Confidentialité termux-setup-storage.
3. VALIDATION EU AI ACT (2026):
   • IA transparente & maîtrisée sans risque systémique direct avec contrôles préalables.
================================================================`;
      onAddLine({
        id: generateId('line'),
        type: 'success',
        content: certOutput,
        timestamp: new Date().toLocaleTimeString()
      });
      soundEngine.playSuccess();
      return true;
    }

    // 1.8 DYNAMIC PLUGIN COMMAND DISPATCH (VFS-loaded JavaScript Plugins)
    if (pluginManager.hasCommand(cmd)) {
      const pluginCtx = pluginManager.createContext(currentDir, activeAgent);
      try {
        const res = await pluginManager.executeCommand(cmd, args, pluginCtx);
        if (res.error) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: res.error,
            timestamp: new Date().toLocaleTimeString(),
            executionTimeMs: res.executionTimeMs
          });
          soundEngine.playError();
          return false;
        }

        onAddLine({
          id: generateId('line'),
          type: res.type || 'output',
          content: res.output || `[+] Commande de plugin '${cmd}' exécutée.`,
          timestamp: new Date().toLocaleTimeString(),
          executionTimeMs: res.executionTimeMs
        });
        soundEngine.playSuccess();
        return true;
      } catch (err: any) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Erreur d'exécution du plugin (${cmd}): ${err.message}`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playError();
        return false;
      }
    }

    // 1.9 SPECIALIZED INNOVATIVE AI MODULE COMMANDS
    if (cmd === 'ai-model' || cmd === 'model') {
      const targetModel = args[0];
      const validModels = ['gemini-3.7-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite', 'gemini-3.1-pro-preview'];
      const current = settingsManager.getSettings();

      if (!targetModel) {
        onAddLine({
          id: generateId('line'),
          type: 'output',
          content: `================================================================
          MODÈLE DE FONDATION GEMINI ACTIF
================================================================
• Modèle Actuel   : ${current.model}
• Thinking Level  : ${current.thinkingLevel}
• Température     : ${current.temperature}
• Max Tokens      : ${current.maxOutputTokens}

MODÈLES DISPONIBLES :
  1. gemini-3.7-flash       (Défaut / Raisonnement Ultra-Rapide)
  2. gemini-flash-latest    (Stable v2.5 / Haute Disponibilité)
  3. gemini-3.1-flash-lite  (Éco / Ultra Vitesse)
  4. gemini-3.1-pro-preview (Raisonnement Lourd / Architecture)
================================================================
Usage: ai-model <nom_modele> (ex: ai-model gemini-3.7-flash)`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      const match = validModels.find(m => m.toLowerCase().includes(targetModel.toLowerCase()));
      if (match) {
        settingsManager.updateSetting('model', match as any);
        soundEngine.playSuccess();
        onAddLine({
          id: generateId('line'),
          type: 'success',
          content: `[+] Modèle de fondation Gemini défini sur [${match}] avec succès.`,
          timestamp: new Date().toLocaleTimeString()
        });
      } else {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Modèle inconnu '${targetModel}'. Choisissez parmi: ${validModels.join(', ')}`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playError();
      }
      return true;
    }

    // AI-REASON / AI-THINK
    if (cmd === 'ai-reason' || cmd === 'ai-think' || cmd === 'reason' || cmd === 'think') {
      const reasonPrompt = args.join(' ').trim();
      if (!reasonPrompt) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Usage: ai-reason <problème ou question complexe>\nExemple: ai-reason Comment concevoir un système de consensus Byzantin distribué en Rust ?`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      setIsProcessing(true);
      const startT = performance.now();
      const currentConf = settingsManager.getSettings();

      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: `[${activeAgent}] 🧠 Activation du Moteur de Raisonnement Délibératif Approfondi (Thinking Level: HIGH)...`,
        timestamp: new Date().toLocaleTimeString()
      });

      try {
        const resp = await fetch('/api/terminal/ai-reason', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: reasonPrompt,
            agent: activeAgent,
            model: currentConf.model,
            thinkingLevel: 'HIGH'
          })
        });

        const data = await resp.json();
        const duration = parseFloat((performance.now() - startT).toFixed(2));

        if (data.reasoning || data.conclusion) {
          let out = `================================================================\n`;
          out += `    RAPPORT DE RAISONNEMENT DÉLIBÉRATIF IA (${activeAgent})\n`;
          out += `================================================================\n`;
          if (data.reasoning) {
            out += `🧠 CHEMINEMENT DE PENSÉE & ÉTAPES LOGIQUES :\n${data.reasoning}\n\n`;
          }
          out += `🎯 CONCLUSION FORMELLE :\n${data.conclusion || '(Aucune conclusion retournée)'}\n`;
          out += `================================================================`;

          onAddLine({
            id: generateId('line'),
            type: 'ai',
            content: out,
            timestamp: new Date().toLocaleTimeString(),
            agent: activeAgent,
            executionTimeMs: duration
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Erreur de raisonnement: ${data.error || 'Réponse vide'}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        }
      } catch (err: any) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Échec d'exécution du raisonnement: ${err.message}`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playError();
      } finally {
        setIsProcessing(false);
      }
      return true;
    }

    // AI-AUDIT / AI-SECURITY
    if (cmd === 'ai-audit' || cmd === 'ai-security' || cmd === 'audit') {
      let targetFileOrCode = args.join(' ').trim();
      let codeContent = targetFileOrCode;
      let targetName = 'Snippet Code / VFS';

      if (!targetFileOrCode) {
        targetFileOrCode = 'Z-CORE_CLAUDE-MYTHOS.code';
      }

      // Check if target is a file in VFS
      const vfsRes = vfsEngine.cat(currentDir, targetFileOrCode);
      if (vfsRes.success && vfsRes.content) {
        codeContent = vfsRes.content;
        targetName = targetFileOrCode;
      }

      setIsProcessing(true);
      const startT = performance.now();
      const currentConf = settingsManager.getSettings();

      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: `[NSP-SECURITY-AI] 🛡️ Audit de Sécurité Forensique & Analyse CVE en cours sur '${targetName}'...`,
        timestamp: new Date().toLocaleTimeString()
      });

      try {
        const resp = await fetch('/api/terminal/ai-audit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            code: codeContent,
            target: targetName,
            model: currentConf.model,
            agent: 'NSP-SECURITY-AI'
          })
        });

        const data = await resp.json();
        const duration = parseFloat((performance.now() - startT).toFixed(2));

        if (data.report) {
          onAddLine({
            id: generateId('line'),
            type: 'ai',
            content: data.report,
            timestamp: new Date().toLocaleTimeString(),
            agent: 'NSP-SECURITY-AI',
            executionTimeMs: duration
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Erreur d'audit de sécurité: ${data.error || 'Rapport vide'}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        }
      } catch (err: any) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Échec de l'audit: ${err.message}`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playError();
      } finally {
        setIsProcessing(false);
      }
      return true;
    }

    // AI-CODEGEN / CODEGEN
    if (cmd === 'ai-codegen' || cmd === 'ai-generate' || cmd === 'codegen') {
      const spec = args.join(' ').trim();
      if (!spec) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Usage: ai-codegen <spécification du module ou algorithme>\nExemple: ai-codegen Un serveur Express TypeScript avec gestion de tokens JWT et rate limiting`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      setIsProcessing(true);
      const startT = performance.now();
      const currentConf = settingsManager.getSettings();

      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: `[CODE-SMITH] ⚡ Synthèse de Code & Architecture logicielle en cours...`,
        timestamp: new Date().toLocaleTimeString()
      });

      try {
        const resp = await fetch('/api/terminal/ai-codegen', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: spec,
            agent: 'CODE-SMITH',
            model: currentConf.model,
            temperature: 0.2
          })
        });

        const data = await resp.json();
        const duration = parseFloat((performance.now() - startT).toFixed(2));

        if (data.code || data.output) {
          const generated = data.code || data.output;
          let out = `================================================================\n`;
          out += `        CODE SYNTHÉTISÉ PAR L'AGENT CODE-SMITH\n`;
          out += `================================================================\n`;
          out += `${generated}\n`;
          out += `================================================================\n`;
          if (data.explanation) {
            out += `ℹ️ Explications : ${data.explanation}\n`;
          }

          onAddLine({
            id: generateId('line'),
            type: 'code',
            content: out,
            timestamp: new Date().toLocaleTimeString(),
            agent: 'CODE-SMITH',
            executionTimeMs: duration
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Erreur de génération: ${data.error || 'Code vide'}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        }
      } catch (err: any) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Échec de génération: ${err.message}`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playError();
      } finally {
        setIsProcessing(false);
      }
      return true;
    }

    // AI-OPTIMIZE / PROMPT-OPT
    if (cmd === 'ai-optimize' || cmd === 'prompt-opt' || cmd === 'ai-opt') {
      const rawPrompt = args.join(' ').trim();
      if (!rawPrompt) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Usage: ai-optimize <prompt brut à perfectionner>\nExemple: ai-optimize Fais un script de backup linux`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      setIsProcessing(true);
      const startT = performance.now();
      const currentConf = settingsManager.getSettings();

      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: `[REFACTOR-MASTER] 🔮 Meta-ingénierie & Optimisation avancée du prompt en cours...`,
        timestamp: new Date().toLocaleTimeString()
      });

      try {
        const resp = await fetch('/api/terminal/ai-optimize', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            rawPrompt,
            agent: 'REFACTOR-MASTER',
            model: currentConf.model
          })
        });

        const data = await resp.json();
        const duration = parseFloat((performance.now() - startT).toFixed(2));

        if (data.optimizedPrompt || data.analysis) {
          let out = `================================================================\n`;
          out += `        PROMPT OPTIMISÉ PAR REFACTOR-MASTER\n`;
          out += `================================================================\n`;
          if (data.analysis) {
            out += `🔍 ANALYSE DES FAIBLESSES DU PROMPT BRUT :\n${data.analysis}\n\n`;
          }
          out += `✨ PROMPT HAUTE-PRÉCISION RECOMMANDÉ :\n${data.optimizedPrompt}\n\n`;
          if (data.suggestedParameters) {
            out += `⚙️ PARAMÈTRES RECOMMANDÉS : ${JSON.stringify(data.suggestedParameters, null, 2)}\n`;
          }
          out += `================================================================`;

          onAddLine({
            id: generateId('line'),
            type: 'ai',
            content: out,
            timestamp: new Date().toLocaleTimeString(),
            agent: 'REFACTOR-MASTER',
            executionTimeMs: duration
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Erreur d'optimisation: ${data.error || 'Retour vide'}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        }
      } catch (err: any) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Échec d'optimisation: ${err.message}`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playError();
      } finally {
        setIsProcessing(false);
      }
      return true;
    }

    // AI-PLAN / AI-ROADMAP / PLAN
    if (cmd === 'ai-plan' || cmd === 'ai-roadmap' || cmd === 'plan' || cmd === 'roadmap') {
      const task = args.join(' ').trim();
      if (!task) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Usage: ai-plan <objectif ou projet complexe>\nExemple: ai-plan Déploiement d'une architecture Micro-Frontend avec Webpack 5 Module Federation`,
          timestamp: new Date().toLocaleTimeString()
        });
        return true;
      }

      setIsProcessing(true);
      const startT = performance.now();
      const currentConf = settingsManager.getSettings();

      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: `[DEVOPS-PIPELINE] 📋 Décomposition & Planification multi-phases de la tâche...`,
        timestamp: new Date().toLocaleTimeString()
      });

      try {
        const resp = await fetch('/api/terminal/ai-plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            task,
            agent: 'DEVOPS-PIPELINE',
            model: currentConf.model
          })
        });

        const data = await resp.json();
        const duration = parseFloat((performance.now() - startT).toFixed(2));

        if (data.plan) {
          onAddLine({
            id: generateId('line'),
            type: 'ai',
            content: data.plan,
            timestamp: new Date().toLocaleTimeString(),
            agent: 'DEVOPS-PIPELINE',
            executionTimeMs: duration
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Erreur de planification: ${data.error || 'Plan vide'}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        }
      } catch (err: any) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Échec de planification: ${err.message}`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playError();
      } finally {
        setIsProcessing(false);
      }
      return true;
    }

    // AI-BENCHMARK / AI-BENCH
    if (cmd === 'ai-benchmark' || cmd === 'ai-bench') {
      setIsProcessing(true);
      const startT = performance.now();
      const currentConf = settingsManager.getSettings();

      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: `🚀 Lancement du Test de Performance & Inférence Multi-Modèles Gemini...`,
        timestamp: new Date().toLocaleTimeString()
      });

      try {
        const resp = await fetch('/api/terminal/ai-benchmark', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            models: ['gemini-3.7-flash', 'gemini-flash-latest', 'gemini-3.1-flash-lite'],
            testPrompt: 'Résous en 1 ligne: Calcule le déterminant de la matrice [[4, 2], [1, 3]].'
          })
        });

        const data = await resp.json();
        const duration = parseFloat((performance.now() - startT).toFixed(2));

        if (data.results) {
          let out = `================================================================\n`;
          out += `     RÉSULTATS DU BENCHMARK COMPARATIF MODÈLES GEMINI\n`;
          out += `================================================================\n`;
          data.results.forEach((r: any, idx: number) => {
            out += `[${idx + 1}] Modèle : ${r.model.padEnd(24)} | Latence: ${r.latencyMs} ms | Statut: ${r.status}\n`;
            if (r.sampleOutput) {
              out += `    ↳ Réponse: ${r.sampleOutput.slice(0, 70)}...\n`;
            }
          });
          out += `----------------------------------------------------------------\n`;
          out += `🏆 Modèle Recommandé pour cette session : ${data.recommendedModel || currentConf.model}\n`;
          out += `================================================================`;

          onAddLine({
            id: generateId('line'),
            type: 'success',
            content: out,
            timestamp: new Date().toLocaleTimeString(),
            executionTimeMs: duration
          });
          soundEngine.playSuccess();
        } else {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Erreur benchmark: ${data.error || 'Résultats indisponibles'}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        }
      } catch (err: any) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Échec du benchmark IA: ${err.message}`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playError();
      } finally {
        setIsProcessing(false);
      }
      return true;
    }

    // 2. AI EXECUTION DISPATCH
    const isExplicitAI = cmd === 'ai';
    const aiPrompt = isExplicitAI ? args.join(' ') : rawCmd;

    if (isExplicitAI || autoAI) {
      if (!aiPrompt) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: 'ai: veuillez saisir une question ou une commande pour l\'agent IA. Exemple: ai analyse le système',
          timestamp: new Date().toLocaleTimeString()
        });
        return false;
      }

      setIsProcessing(true);
      const aiStartTime = performance.now();
      const activeSettings = settingsManager.getSettings();

      const loadingId = generateId('line');
      onAddLine({
        id: loadingId,
        type: 'system',
        content: `[${activeAgent}] Traitement de la requête en cours... [${activeSettings.model}]`,
        timestamp: new Date().toLocaleTimeString(),
        agent: activeAgent,
        isStreaming: true
      });

      try {
        const response = await fetch('/api/terminal/execute', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: aiPrompt,
            agent: activeAgent,
            model: activeSettings.model,
            temperature: activeSettings.temperature,
            topP: activeSettings.topP,
            topK: activeSettings.topK,
            maxOutputTokens: activeSettings.maxOutputTokens,
            thinkingLevel: activeSettings.thinkingLevel,
            customSystemInstruction: activeSettings.customSystemInstruction,
            context: history.slice(-6).map((h) => ({ role: h.type === 'input' ? 'user' : 'assistant', content: h.content }))
          })
        });

        const data = await response.json();
        const aiDurationMs = parseFloat((performance.now() - aiStartTime).toFixed(2));

        if (data.output) {
          sessionStatsStore.recordAIQuery(aiPrompt, data.output, aiDurationMs);

          addBenchmarkRecord({
            name: `ai ${aiPrompt.substring(0, 30)}${aiPrompt.length > 30 ? '...' : ''}`,
            category: 'ai_agent',
            durationMs: aiDurationMs,
            status: 'SUCCESS',
            details: `Agent ${activeAgent} (${data.output.length} caractères)`
          });

          onAddLine({
            id: generateId('line'),
            type: 'ai',
            content: data.output,
            timestamp: new Date().toLocaleTimeString(),
            agent: activeAgent,
            executionTimeMs: aiDurationMs
          });
          soundEngine.playSuccess();

          if (onRecordConversation) {
            onRecordConversation({
              prompt: aiPrompt,
              response: data.output,
              agent: activeAgent
            });
          }
          return true;
        } else if (data.error) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Erreur Agent (${activeAgent}): ${data.error}`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
          return false;
        }
      } catch (err: any) {
        onAddLine({
          id: generateId('line'),
          type: 'error',
          content: `[!] Échec de connexion au serveur Express local: ${err?.message || String(err)}`,
          timestamp: new Date().toLocaleTimeString()
        });
        soundEngine.playError();
        return false;
      } finally {
        setIsProcessing(false);
      }
    } else {
      // Command not found
      return emitCommandError(rawCmd, `Commande inconnue: '${cmd}'. Saisissez 'help' pour les commandes système ou 'ai <question>' pour interroger l'IA.`);
    }

    return true;
  };

  // Submit handler supporting multi-command scripting with &&
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawCmd = inputVal.trim();
    if (!rawCmd) return;

    soundEngine.playKeyClick();
    setInputVal('');
    setHistoryIndex(-1);

    onAddCommandToHistory(rawCmd);
    commandFrequencyCache.recordExecution(rawCmd);

    // Track command into active macro recording if active
    const lowerCmd = rawCmd.toLowerCase().trim();
    const isMacroControl = lowerCmd.startsWith('record ') ||
      lowerCmd.startsWith('macro ') ||
      lowerCmd === 'record' ||
      lowerCmd === 'macro' ||
      lowerCmd === 'stop';

    if (recordingMacro && !isMacroControl) {
      setRecordingMacro((prev) => prev ? ({
        ...prev,
        commands: [...prev.commands, rawCmd]
      }) : null);
    }

    // Multi-command scripting with &&
    if (rawCmd.includes('&&')) {
      const subCmds = rawCmd.split('&&').map((s) => s.trim()).filter(Boolean);
      onAddLine({
        id: generateId('line'),
        type: 'input',
        content: rawCmd,
        timestamp: new Date().toLocaleTimeString(),
        command: rawCmd
      });

      onAddLine({
        id: generateId('line'),
        type: 'system',
        content: `[+] Exécution en chaîne de ${subCmds.length} commandes...`,
        timestamp: new Date().toLocaleTimeString()
      });

      for (let i = 0; i < subCmds.length; i++) {
        const sub = subCmds[i];

        // Print sub-command header line
        onAddLine({
          id: generateId('line'),
          type: 'system',
          content: `[Scripting && (${i + 1}/${subCmds.length})]: $ ${sub}`,
          timestamp: new Date().toLocaleTimeString()
        });

        const ok = await processSingleCommand(sub);
        if (!ok) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[!] Séquence de commandes interrompue en raison d'un échec sur '${sub}'.`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
          break;
        }
      }
    } else {
      // Single command execution
      onAddLine({
        id: generateId('line'),
        type: 'input',
        content: rawCmd,
        timestamp: new Date().toLocaleTimeString(),
        command: rawCmd
      });

      await processSingleCommand(rawCmd);
    }
  };

  // Key navigation (Up / Down history & Tab / Predictive Autocomplete navigation)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Tab key ALWAYS triggers auto-completion for current directory files and aliases
    if (e.key === 'Tab') {
      e.preventDefault();
      autocompletion.handleKeyDown(e);
      return;
    }

    const hasActiveSuggestions = showSuggestions && structuredSuggestions.length > 0;

    if (hasActiveSuggestions) {
      if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'Escape' ||
        (e.key === 'Enter' && tabIndex >= 0) ||
        (e.key === 'ArrowRight' && e.currentTarget.selectionStart === inputVal.length && ghostSuggestion)
      ) {
        autocompletion.handleKeyDown(e);
        return;
      }
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
      setHistoryIndex(nextIndex);
      setInputVal(commandHistory[commandHistory.length - 1 - nextIndex] || '');
      autocompletion.setShowSuggestions(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInputVal(commandHistory[commandHistory.length - 1 - nextIndex] || '');
        autocompletion.setShowSuggestions(false);
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInputVal('');
        autocompletion.setShowSuggestions(false);
      }
    } else {
      autocompletion.handleKeyDown(e);
    }
  };

  // Render Formatted AI message with Code Source copy buttons
  const renderFormattedAIMessage = (content: string, lineId: string) => {
    const codeBlockRegex = /```(\w*)\n([\s\S]*?)```/g;
    const parts = [];
    let lastIndex = 0;
    let match;
    let index = 0;

    while ((match = codeBlockRegex.exec(content)) !== null) {
      const textBefore = content.substring(lastIndex, match.index);
      if (textBefore.trim()) {
        parts.push(
          <div key={`text-${index}`} className="whitespace-pre-wrap leading-relaxed">
            {textBefore}
          </div>
        );
      }

      const lang = match[1] || 'code';
      const codeSnippet = match[2].trim();
      const blockId = `${lineId}-code-${index}`;

      parts.push(
        <div key={`code-${index}`} className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden my-2.5 shadow-lg">
          <div className="bg-slate-900/90 px-3 py-1.5 border-b border-slate-800 flex items-center justify-between text-[11px]">
            <div className="flex items-center space-x-2 text-emerald-400 font-bold">
              <Code className="w-3.5 h-3.5" />
              <span className="uppercase text-slate-300 font-mono">{lang}</span>
            </div>
            <button
              onClick={() => handleCopyCode(codeSnippet, blockId)}
              className="px-2.5 py-1 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 font-mono text-[10px] transition flex items-center space-x-1"
            >
              {copiedCodeId === blockId ? (
                <>
                  <Check className="w-3 h-3 text-emerald-400" />
                  <span className="text-emerald-400">Code Copié !</span>
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  <span>Copier le Code Source</span>
                </>
              )}
            </button>
          </div>
          <pre className="p-3 text-emerald-300 text-xs font-mono overflow-x-auto whitespace-pre">
            {codeSnippet}
          </pre>
        </div>
      );

      lastIndex = match.index + match[0].length;
      index++;
    }

    const textAfter = content.substring(lastIndex);
    if (textAfter.trim()) {
      parts.push(
        <div key={`text-final`} className="whitespace-pre-wrap leading-relaxed">
          {textAfter}
        </div>
      );
    }

    if (parts.length === 0) {
      return <div className="whitespace-pre-wrap leading-relaxed">{content}</div>;
    }

    return <div className="space-y-2">{parts}</div>;
  };

  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const filesArray = Array.from(e.dataTransfer.files);
      soundEngine.playBeep();

      for (const file of (filesArray as File[])) {

        try {
          const text = await file.text();
          const res = vfsEngine.write(currentDir, file.name, text);
          if (res.success) {
            onAddLine({
              id: generateId('line'),
              type: 'success',
              content: `[UPLOAD DIRECT] Fichier '${file.name}' importé dans '${currentDir}' (${file.size} octets)`,
              timestamp: new Date().toLocaleTimeString()
            });
            soundEngine.playSuccess();
          }
        } catch (err) {
          onAddLine({
            id: generateId('line'),
            type: 'error',
            content: `[UPLOAD FAILED] Impossible d'importer '${file.name}'`,
            timestamp: new Date().toLocaleTimeString()
          });
        }
      }
    }
  };

  return (
    <div
      onClick={handleTerminalClick}
      onContextMenu={handleContextMenu}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{ fontFamily: getTerminalFontFamily(currentSettings.terminalFont) }}
      className={`flex-1 flex flex-col justify-between overflow-hidden p-4 select-text relative ${getFontSizeClass()} ${
        isDraggingOver ? 'bg-emerald-950/20 ring-2 ring-emerald-500/80 ring-inset' : ''
      } ${getThemeTextClass()}`}
    >
      {isDraggingOver && (
        <div className="absolute inset-0 z-40 bg-slate-950/90 backdrop-blur-sm border-2 border-dashed border-emerald-400 flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-150">
          <Upload className="w-12 h-12 text-emerald-400 animate-bounce mb-3" />
          <h3 className="text-sm font-bold text-emerald-300 uppercase tracking-widest">
            DÉPOSEZ VOS FICHIERS ICI POUR IMPORTER EN TERMINAL
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Les fichiers seront automatiquement inscrits dans le VFS sous <code className="text-emerald-400 font-bold">{currentDir}</code>
          </p>
        </div>
      )}

      {/* Scrollable Lines Output */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin" ref={scrollContainerRef} onScroll={onScrollContainer}>
        {history.map((line) => {
          return (
            <div key={line.id} className="group relative">
              {/* Input Command Line */}
              {line.type === 'input' && (
                <div className="flex items-center space-x-2 text-slate-300 font-bold">
                  <span className="text-emerald-400">{getPromptUserString()}</span>
                  <span>{line.content}</span>
                </div>
              )}

              {/* AI Output Line */}
              {line.type === 'ai' && (
                <div className="bg-slate-900/70 border border-slate-800/90 rounded-lg p-3.5 my-1 text-slate-100 relative shadow-md">
                  <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-[11px] text-slate-400">
                    <div className="flex items-center space-x-2">
                      <Cpu className="w-4 h-4 text-emerald-400" />
                      <span className="font-bold text-emerald-400">{line.agent || activeAgent}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                        MILYES-IA AI CORE
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {line.executionTimeMs !== undefined && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono font-bold flex items-center space-x-1 shadow-sm">
                          <Timer className="w-3 h-3 text-cyan-400" />
                          <span>{line.executionTimeMs > 1000 ? `${(line.executionTimeMs / 1000).toFixed(2)}s` : `${line.executionTimeMs}ms`}</span>
                        </span>
                      )}
                      <span className="text-[10px] text-slate-500">{line.timestamp}</span>
                      <button
                        onClick={() => handleCopyText(line.content, line.id)}
                        className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition flex items-center space-x-1"
                        title="Copier la réponse complète"
                      >
                        {copiedId === line.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400 text-[10px]">Copié</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span className="text-[10px]">Copier Réponse</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="font-mono text-xs text-slate-200">
                    {renderFormattedAIMessage(line.content, line.id)}
                  </div>
                </div>
              )}

              {/* Standard Output */}
              {line.type === 'output' && (
                <div className="whitespace-pre-wrap leading-relaxed text-slate-300 pl-2 border-l-2 border-slate-700">
                  {line.content}
                </div>
              )}

              {/* Banner Text */}
              {line.type === 'banner' && (
                <pre className="font-mono text-emerald-400 text-[10px] sm:text-xs leading-none font-bold py-2 overflow-x-auto">
                  {line.content}
                </pre>
              )}

              {/* Code block */}
              {line.type === 'code' && (
                <div className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden my-1.5 shadow-md">
                  <div className="bg-slate-900/90 px-3 py-1.5 border-b border-slate-800 flex items-center justify-between text-[11px]">
                    <div className="flex items-center space-x-2 text-emerald-400 font-bold">
                      <Code className="w-3.5 h-3.5" />
                      <span>CODE SOURCE</span>
                    </div>
                    <button
                      onClick={() => handleCopyCode(line.content, line.id)}
                      className="px-2.5 py-1 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 font-mono text-[10px] transition flex items-center space-x-1"
                    >
                      {copiedCodeId === line.id ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span className="text-emerald-400">Code Copié !</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copier le Code Source</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="p-3 text-emerald-300 text-xs font-mono overflow-x-auto whitespace-pre">
                    {line.content}
                  </pre>
                </div>
              )}

              {/* System message */}
              {line.type === 'system' && (
                <div className="text-cyan-400/90 text-xs font-mono flex items-center space-x-2">
                  <span>{line.content}</span>
                  {line.isStreaming && <span className="inline-block w-2 h-2 rounded-full bg-cyan-400 animate-ping" />}
                </div>
              )}

              {/* Error message with Smart Command AI Diagnostic */}
              {line.type === 'error' && (
                <div className="space-y-2 my-1">
                  <div className="text-rose-400 text-xs font-mono bg-rose-950/20 border border-rose-900/40 rounded p-2.5 flex items-center justify-between shadow-sm">
                    <div className="flex items-center space-x-2">
                      <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{line.content}</span>
                    </div>
                    <span className="text-[10px] text-rose-500/80 font-mono hidden sm:inline">{line.timestamp}</span>
                  </div>

                  {/* Smart Command AI Auto-Diagnostic & Correction Card */}
                  {line.smartAnalysis && (
                    <div className="bg-slate-950/95 border border-cyan-500/40 rounded-xl p-3 text-xs font-mono shadow-xl space-y-2.5 animate-in fade-in duration-200">
                      <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
                        <div className="flex items-center space-x-2 text-cyan-400 font-bold text-[11px]">
                          <Lightbulb className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                          <span>DIAGNOSTIC INTELLIGENT IA</span>
                          <span className="text-[9px] px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-800 uppercase font-mono">
                            {line.smartAnalysis.source === 'ai' ? 'Moteur Gemini' : 'Heuristique'}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500">Auto-Correction</span>
                      </div>

                      <p className="text-slate-300 text-xs font-sans leading-relaxed">
                        {line.smartAnalysis.analysis}
                      </p>

                      {line.smartAnalysis.explanation && (
                        <p className="text-[11px] text-amber-300/90 italic bg-amber-950/20 border-l-2 border-amber-500/60 pl-2 py-1 rounded-r">
                          💡 {line.smartAnalysis.explanation}
                        </p>
                      )}

                      {line.smartAnalysis.suggestions.length > 0 && (
                        <div className="pt-1 space-y-1.5">
                          <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                            Suggestions & Alternatives :
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {line.smartAnalysis.suggestions.map((sugCmd, sugIdx) => (
                              <button
                                key={`sug-${sugIdx}`}
                                type="button"
                                onClick={() => {
                                  soundEngine.playKeyClick();
                                  setInputVal(sugCmd);
                                  inputRef.current?.focus();
                                }}
                                className="px-2.5 py-1 bg-cyan-950/80 hover:bg-cyan-900/90 border border-cyan-500/50 hover:border-cyan-400 text-cyan-200 hover:text-cyan-100 rounded-lg text-xs font-mono transition flex items-center space-x-1.5 shadow-sm group"
                              >
                                <span className="text-emerald-400 font-bold">⚡ Exécuter:</span>
                                <span className="underline decoration-cyan-500/40 group-hover:decoration-cyan-400">{sugCmd}</span>
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Success message */}
              {line.type === 'success' && (
                <div className="text-emerald-400 text-xs font-mono">
                  {line.content}
                </div>
              )}
            </div>
          );
        })}

        <div ref={endOfTerminalRef} />
      </div>

      {/* Active Macro Recording Indicator Bar */}
      {recordingMacro && (
        <div className="mt-2 px-3 py-2 rounded-xl bg-rose-950/80 border border-rose-500/50 text-rose-200 text-xs font-mono flex items-center justify-between shadow-xl animate-in fade-in duration-200">
          <div className="flex items-center space-x-2.5 truncate">
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
            </span>
            <span className="truncate">
              🔴 ENREGISTREMENT MACRO : <strong className="text-white underline">{recordingMacro.filename}</strong>{' '}
              <span className="text-rose-300/80 font-normal">({recordingMacro.commands.length} commande(s) capturée(s))</span>
            </span>
          </div>
          <div className="flex items-center space-x-1.5 shrink-0 pl-2">
            <button
              type="button"
              onClick={() => processSingleCommand('record stop')}
              className="px-2.5 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold transition text-[11px] shadow-sm flex items-center space-x-1"
            >
              <span>💾 Sauvegarder</span>
            </button>
            <button
              type="button"
              onClick={() => processSingleCommand('record cancel')}
              className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 transition text-[11px]"
            >
              Annuler
            </button>
          </div>
        </div>
      )}

      {/* Terminal Input Line Section with Floating Suggestion Popover */}
      <div className="relative mt-2 pt-2 border-t border-slate-800/80">
        {/* Floating Command & User Alias Suggestion Popover (triggered on Tab) */}
        {structuredSuggestions.length > 0 && showSuggestions && (
          <div className="absolute bottom-full left-0 right-0 mb-2 z-40">
            <AutocompleteDropdown
              suggestions={structuredSuggestions}
              selectedIndex={tabIndex}
              inputVal={inputVal}
              onSelectSuggestion={(sug) => {
                applySuggestion(sug);
                inputRef.current?.focus();
              }}
              onClose={() => autocompletion.setShowSuggestions(false)}
            />
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-center space-x-2">
          <div className="flex items-center space-x-1.5 shrink-0">
            <span className="text-emerald-400 font-bold">{getPromptUserString()}</span>
          </div>

        <div className="relative flex-1 flex items-center overflow-hidden">
          {/* Ghost Suggestion Overlay */}
          {ghostSuggestion && (
            <div className="absolute inset-0 pointer-events-none font-mono text-xs text-slate-600 flex items-center select-none overflow-hidden pr-4">
              <span className="invisible whitespace-pre">{inputVal}</span>
              <span className="text-slate-500/80 underline decoration-slate-700/50">{ghostSuggestion}</span>
              <span className="ml-2 text-[9px] text-slate-500 bg-slate-900/90 px-1 py-0.2 rounded border border-slate-800/80 font-mono">
                [Tab ↹ / →]
              </span>
            </div>
          )}

          <input
            ref={inputRef}
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isProcessing}
            placeholder={autoAI ? "Saisissez une commande, un script '&&' ou une question IA..." : "Saisissez une commande (ou 'ai <question>', ou 'cmd1 && cmd2')..."}
            className="w-full bg-transparent text-slate-100 font-mono text-xs focus:outline-none placeholder-slate-600 relative z-10"
            autoFocus
          />
          <span className="w-2 h-4 bg-emerald-400 animate-pulse ml-0.5 inline-block shrink-0 relative z-10" />
        </div>

        {/* Paste Button */}
        <div className="relative">
          <button
            type="button"
            onClick={handlePasteInput}
            className="p-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-slate-100 transition shrink-0"
            title="Coller depuis le presse-papiers"
          >
            <ClipboardPaste className="w-3.5 h-3.5 text-cyan-400" />
          </button>
          {pastedToast && (
            <span className="absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800 text-[10px] whitespace-nowrap animate-in fade-in">
              Collé !
            </span>
          )}
        </div>

        <button
          type="submit"
          disabled={isProcessing || !inputVal.trim()}
          className="p-1.5 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold transition disabled:opacity-30 shrink-0"
          title="Exécuter la commande"
        >
          <CornerDownLeft className="w-3.5 h-3.5" />
        </button>
      </form>
      </div>

      {/* Context Menu Toast Feedback */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-3.5 py-2 bg-slate-900/95 border border-emerald-500/80 rounded-xl shadow-2xl text-emerald-400 font-mono text-xs font-bold flex items-center space-x-2 animate-in fade-in duration-150 backdrop-blur-md">
          <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Right-Click Context Menu Overlay */}
      {contextMenu && (
        <div
          style={{ top: `${contextMenu.y}px`, left: `${contextMenu.x}px` }}
          className="fixed z-50 w-56 bg-slate-950/95 border border-emerald-500/50 rounded-xl shadow-2xl backdrop-blur-md p-1.5 text-xs font-mono animate-in fade-in zoom-in-95 duration-100 select-none"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-2 py-1 text-[10px] font-bold text-emerald-400 border-b border-slate-800/80 mb-1 flex items-center justify-between uppercase tracking-wider">
            <span className="flex items-center space-x-1.5">
              <Terminal className="w-3 h-3 text-emerald-400" />
              <span>Menu Contextuel</span>
            </span>
            <span className="text-slate-500 text-[9px]">MILYES CLI</span>
          </div>

          <button
            type="button"
            onClick={handleClearTerminalContext}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-slate-200 hover:text-red-300 hover:bg-red-950/40 border border-transparent hover:border-red-800/50 transition flex items-center space-x-2 font-bold group"
          >
            <Trash2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-red-400 shrink-0" />
            <span>Effacer le Terminal</span>
          </button>

          <button
            type="button"
            onClick={handleCopySelectionContext}
            className="w-full text-left px-2.5 py-1.5 rounded-lg text-slate-200 hover:text-amber-300 hover:bg-amber-950/40 border border-transparent hover:border-amber-800/50 transition flex items-center space-x-2 font-bold group"
          >
            <Copy className="w-3.5 h-3.5 text-slate-400 group-hover:text-amber-400 shrink-0" />
            <div className="flex flex-col">
              <span>Copier la Sélection</span>
              <span className="text-[9px] text-slate-500 group-hover:text-amber-400/70 font-normal">
                (ou dernier message)
              </span>
            </div>
          </button>

          {onNewTab && (
            <button
              type="button"
              onClick={handleCreateNewTabContext}
              className="w-full text-left px-2.5 py-1.5 rounded-lg text-slate-200 hover:text-emerald-300 hover:bg-emerald-950/40 border border-transparent hover:border-emerald-800/50 transition flex items-center space-x-2 font-bold group"
            >
              <Plus className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-400 shrink-0" />
              <span>Nouveau Terminal (Onglet)</span>
            </button>
          )}

          {onOpenLibraryModal && (
            <button
              type="button"
              onClick={() => {
                soundEngine.playKeyClick();
                onOpenLibraryModal();
                setContextMenu(null);
              }}
              className="w-full text-left px-2.5 py-1.5 rounded-lg text-slate-200 hover:text-cyan-300 hover:bg-cyan-950/40 border border-transparent hover:border-cyan-800/50 transition flex items-center space-x-2 font-bold group border-t border-slate-800/80 mt-1 pt-1.5"
            >
              <BookOpen className="w-3.5 h-3.5 text-slate-400 group-hover:text-cyan-400 shrink-0" />
              <span>Bibliothèque Requêtes</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
};

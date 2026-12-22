import React, { useState, useEffect } from 'react';
import { TerminalTab, AIAgentId, TerminalTheme, TerminalLine, ConversationEntry } from './types';
import { TerminalHeader } from './components/TerminalHeader';
import { TerminalWindow } from './components/TerminalWindow';
import { QuickToolsBar } from './components/QuickToolsBar';
import { MatrixBackground } from './components/MatrixBackground';
import { AgentSelector } from './components/AgentSelector';
import { SystemMonitor } from './components/SystemMonitor';
import { ScriptSandbox } from './components/ScriptSandbox';
import { CommandPalette } from './components/CommandPalette';
import { ConversationHistoryModal } from './components/ConversationHistoryModal';
import { FileUploadModal } from './components/FileUploadModal';
import { FileDownloaderModal } from './components/FileDownloaderModal';
import { ProductCompilerModal } from './components/ProductCompilerModal';
import { RequestCommandLibraryModal } from './components/RequestCommandLibraryModal';
import { SessionStatsOverlay } from './components/SessionStatsOverlay';
import { ExportSessionModal } from './components/ExportSessionModal';
import { LicenseModal } from './components/LicenseModal';
import { MacroRecorderModal } from './components/MacroRecorderModal';
import { GoogleDriveModal } from './components/GoogleDriveModal';
import { AliasManagerModal } from './components/AliasManagerModal';
import { PluginMarketplaceModal } from './components/PluginMarketplaceModal';
import { AISettingsModal } from './components/AISettingsModal';
import { LiveStreamModal } from './components/LiveStreamModal';
import { getMacros, getRecordingState, RecordingState } from './lib/macroStore';
import { soundEngine } from './lib/audio';

import { exportTerminalSession } from './lib/exportSession';
import { generateId } from './lib/id';

const INITIAL_WELCOME_BANNER = `
 ███╗   ███╗██╗██╗     ██╗   ██╗███████╗███████╗    ██╗██████╗ 
 ████╗ ████║██║██║     ██║   ██║██╔════╝██╔════╝    ██║██╔══██╗
 ██╔████╔██║██║██║     ╚██╗ ██╔╝█████╗  ███████╗    ██║██╔══██╗
 ██║╚██╔╝██║██║██║      ╚████╔╝ ██╔══╝  ╚════██║    ██║██╔══██╗
 ██║ ╚═╝ ██║██║███████╗  ╚██╔╝  ███████╗███████║    ██║██║  ██║
 ╚═╝     ╚═╝╚═╝╚══════╝   ╚═╝   ╚══════╝╚══════╝    ╚═╝╚═╝  ╚═╝
           [SUPER ÉMULATEUR INTERACTIF IA - CORE v4.0.9]`;

const INITIAL_HELP_TEXT = `[SYSTEM] MILYES-IA Noyau actif. Tapez 'help' ou cliquez sur les Outils Rapides ci-dessous pour explorer.
[SYSTEM] Mode 'AUTO-AI' activé: toute question est directement interprétée par Gemini 3.6 Flash.
[SYSTEM] HEXA SCELLÉE V1.1 // BEIN 1 HF prêt: tapez 'sahbi', 'bein' ou 'cat vfs_bin.html'.
[SYSTEM] Aliases disponibles: 'alias ll=ls -la', 'alias', 'unalias <nom>' pour personnaliser vos commandes.`;

const DEFAULT_ALIASES: Record<string, string> = {
  'll': 'ls -la',
  'la': 'ls -a',
  'sys': 'sysinfo',
  'top': 'sysinfo',
  'cls': 'clear',
  'myai': 'ai',
  'tv': 'bein',
  'stream': 'bein',
  'sahbi': 'sahbi sa vfs_bin.html',
  'bin_html': 'cat vfs_bin.html',
  'vfs_bin': 'vfs_bin.html',
  'mythos': 'cat Z-CORE_CLAUDE-MYTHOS.code',
  'zcore': 'cat Z-CORE_CLAUDE-MYTHOS.code'
};

export default function App() {
  const [theme, setTheme] = useState<TerminalTheme>('cyberpunk');
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [matrixEnabled, setMatrixEnabled] = useState(true);
  const [activeAgent, setActiveAgent] = useState<AIAgentId>('MILYES-CORE');
  const [autoAI, setAutoAI] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // Command Aliases state
  const [aliases, setAliases] = useState<Record<string, string>>(() => {
    try {
      const saved = localStorage.getItem('milyes_terminal_aliases');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load aliases from localStorage:', e);
    }
    return DEFAULT_ALIASES;
  });

  const handleSetAlias = (name: string, command: string) => {
    setAliases((prev) => {
      const updated = { ...prev, [name]: command };
      try {
        localStorage.setItem('milyes_terminal_aliases', JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save aliases:', e);
      }
      return updated;
    });
  };

  const handleRemoveAlias = (name: string) => {
    setAliases((prev) => {
      const updated = { ...prev };
      delete updated[name];
      try {
        localStorage.setItem('milyes_terminal_aliases', JSON.stringify(updated));
      } catch (e) {
        console.error('Failed to save aliases:', e);
      }
      return updated;
    });
  };

  // Conversation History State
  const [showConversationsModal, setShowConversationsModal] = useState(false);
  const [conversations, setConversations] = useState<ConversationEntry[]>(() => {
    try {
      const saved = localStorage.getItem('milyes_ia_conversations');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      console.error('Failed to load conversations from localStorage:', e);
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('milyes_ia_conversations', JSON.stringify(conversations));
    } catch (e) {
      console.error('Failed to save conversations:', e);
    }
  }, [conversations]);

  const handleRecordConversation = (entry: { prompt: string; response: string; agent: AIAgentId }) => {
    const newEntry: ConversationEntry = {
      id: generateId('conv'),
      timestamp: new Date().toLocaleString('fr-FR'),
      agent: entry.agent,
      prompt: entry.prompt,
      response: entry.response,
    };
    setConversations((prev) => [newEntry, ...prev]);
  };

  const handleClearConversations = () => {
    setConversations([]);
    try {
      localStorage.removeItem('milyes_ia_conversations');
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteConversation = (id: string) => {
    setConversations((prev) => prev.filter((item) => item.id !== id));
  };

  // Modals state
  const [showAgentsModal, setShowAgentsModal] = useState(false);
  const [showSysinfoModal, setShowSysinfoModal] = useState(false);
  const [showSandboxModal, setShowSandboxModal] = useState(false);
  const [showPaletteModal, setShowPaletteModal] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showDownloadModal, setShowDownloadModal] = useState(false);
  const [showCompileModal, setShowCompileModal] = useState(false);
  const [showLibraryModal, setShowLibraryModal] = useState(false);
  const [showMarketplaceModal, setShowMarketplaceModal] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showLicenseModal, setShowLicenseModal] = useState(false);
  const [showMacroModal, setShowMacroModal] = useState(false);
  const [showDriveModal, setShowDriveModal] = useState(false);
  const [showAliasModal, setShowAliasModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showStreamModal, setShowStreamModal] = useState(false);
  const [streamModalUrl, setStreamModalUrl] = useState<string | undefined>(undefined);
  const [streamModalPip, setStreamModalPip] = useState<boolean>(false);
  const [macroRecordingState, setMacroRecordingState] = useState<RecordingState>(getRecordingState());
  const [showStatsOverlay, setShowStatsOverlay] = useState(true);

  const handleOpenLiveStream = (url?: string, pip?: boolean) => {
    if (url) setStreamModalUrl(url);
    if (pip !== undefined) setStreamModalPip(pip);
    setShowStreamModal(true);
  };

  // Global hotkey listener for macro triggers
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const activeEl = document.activeElement;
      const isInputFocused = activeEl && (activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || (activeEl as HTMLElement).isContentEditable);

      const parts: string[] = [];
      if (e.ctrlKey) parts.push('Ctrl');
      if (e.altKey) parts.push('Alt');
      if (e.shiftKey) parts.push('Shift');
      if (e.metaKey) parts.push('Meta');

      const keyName = e.key.toUpperCase();
      if (!['CONTROL', 'ALT', 'SHIFT', 'META'].includes(keyName)) {
        parts.push(keyName);
      }

      if (parts.length === 0) return;
      const combo = parts.join('+');

      const matchingMacro = getMacros().find(
        (m) => m.triggerKey && m.triggerKey.toLowerCase() === combo.toLowerCase()
      );

      if (matchingMacro) {
        // If user is actively typing normal text without Alt/Ctrl modifiers, do not intercept
        if (isInputFocused && !e.altKey && !e.ctrlKey && !e.metaKey) {
          return;
        }
        e.preventDefault();
        soundEngine.playBeep();
        handleExecuteCommand(`macro play ${matchingMacro.name}`);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);


  // Tabs state
  const [tabs, setTabs] = useState<TerminalTab[]>([
    {
      id: 'tab-1',
      title: 'MILYES-CLI #1',
      currentDir: '/home/milyes',
      activeAgent: 'MILYES-CORE',
      autoAI: true,
      commandHistory: ['banner', 'ls /home/milyes'],
      historyIndex: -1,
      history: [
        {
          id: '1',
          type: 'banner',
          content: INITIAL_WELCOME_BANNER,
          timestamp: new Date().toLocaleTimeString()
        },
        {
          id: '2',
          type: 'system',
          content: INITIAL_HELP_TEXT,
          timestamp: new Date().toLocaleTimeString()
        }
      ]
    }
  ]);

  const [activeTabId, setActiveTabId] = useState<string>('tab-1');

  // Split View State
  const [isSplitView, setIsSplitView] = useState<boolean>(false);
  const [secondaryTabId, setSecondaryTabId] = useState<string>('tab-2');
  const [isSyncScroll, setIsSyncScroll] = useState<boolean>(true);

  // Audio Sync
  useEffect(() => {
    soundEngine.enabled = audioEnabled;
  }, [audioEnabled]);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  // Tab operations
  const handleSelectTab = (id: string) => {
    setActiveTabId(id);
  };

  const handleToggleSyncScroll = () => {
    soundEngine.playKeyClick();
    setIsSyncScroll((prev) => !prev);
  };

  const handleToggleSplitView = () => {
    soundEngine.playKeyClick();
    if (!isSplitView) {
      if (tabs.length === 1) {
        // Create second tab automatically
        const newTabId = `tab-${generateId()}`;
        const newTabNum = 2;
        const newTab: TerminalTab = {
          id: newTabId,
          title: `MILYES-CLI #${newTabNum}`,
          currentDir: activeTab.currentDir,
          activeAgent: activeAgent,
          autoAI: autoAI,
          commandHistory: [],
          historyIndex: -1,
          history: [
            {
              id: generateId('banner'),
              type: 'banner',
              content: INITIAL_WELCOME_BANNER,
              timestamp: new Date().toLocaleTimeString()
            },
            {
              id: generateId('sys'),
              type: 'system',
              content: `[SPLIT VIEW] Second terminal initialisé (#${newTabNum}). Mode côte à côte actif.`,
              timestamp: new Date().toLocaleTimeString()
            }
          ]
        };
        setTabs((prev) => [...prev, newTab]);
        setSecondaryTabId(newTabId);
      } else {
        const otherTab = tabs.find((t) => t.id !== activeTabId) || tabs[1] || tabs[0];
        setSecondaryTabId(otherTab.id);
      }
      setIsSplitView(true);
    } else {
      setIsSplitView(false);
    }
  };

  const handleNewTab = () => {
    const newTabId = `tab-${generateId()}`;
    const newTabNum = tabs.length + 1;
    const newTab: TerminalTab = {
      id: newTabId,
      title: `MILYES-CLI #${newTabNum}`,
      currentDir: '/home/milyes',
      activeAgent: activeAgent,
      autoAI: autoAI,
      commandHistory: [],
      historyIndex: -1,
      history: [
        {
          id: generateId('banner'),
          type: 'banner',
          content: INITIAL_WELCOME_BANNER,
          timestamp: new Date().toLocaleTimeString()
        },
        {
          id: generateId('sys'),
          type: 'system',
          content: `[SYSTEM] Nouveau terminal initialisé (#${newTabNum}). Agent actif: ${activeAgent}`,
          timestamp: new Date().toLocaleTimeString()
        }
      ]
    };
    setTabs((prev) => [...prev, newTab]);
    setActiveTabId(newTabId);
  };

  const handleCloseTab = (id: string) => {
    if (tabs.length <= 1) return;
    const filtered = tabs.filter((t) => t.id !== id);
    setTabs(filtered);
    if (activeTabId === id) {
      setActiveTabId(filtered[filtered.length - 1].id);
    }
    if (secondaryTabId === id) {
      const other = filtered.find((t) => t.id !== activeTabId) || filtered[0];
      setSecondaryTabId(other.id);
    }
    if (filtered.length < 2) {
      setIsSplitView(false);
    }
  };

  // Modify Tab History
  const handleAddLineToTab = (tabId: string, line: TerminalLine) => {
    setTabs((prevTabs) =>
      prevTabs.map((t) => (t.id === tabId ? { ...t, history: [...t.history, line] } : t))
    );
  };

  const handleUpdateLineInTab = (tabId: string, lineId: string, updatedFields: Partial<TerminalLine>) => {
    setTabs((prevTabs) =>
      prevTabs.map((t) =>
        t.id === tabId
          ? {
              ...t,
              history: t.history.map((line) =>
                line.id === lineId ? { ...line, ...updatedFields } : line
              )
            }
          : t
      )
    );
  };

  const handleClearTabHistory = (tabId: string) => {
    setTabs((prevTabs) =>
      prevTabs.map((t) => (t.id === tabId ? { ...t, history: [] } : t))
    );
  };

  const handleChangeDirForTab = (tabId: string, newDir: string) => {
    setTabs((prevTabs) =>
      prevTabs.map((t) => (t.id === tabId ? { ...t, currentDir: newDir } : t))
    );
  };

  const handleAddCommandToHistoryForTab = (tabId: string, cmd: string) => {
    setTabs((prevTabs) =>
      prevTabs.map((t) =>
        t.id === tabId ? { ...t, commandHistory: [...t.commandHistory, cmd] } : t
      )
    );
  };

  // Active Tab wrappers for compatibility with existing modals & quick tools
  const handleAddLineToActiveTab = (line: TerminalLine) => handleAddLineToTab(activeTab.id, line);
  const handleUpdateLineInActiveTab = (lineId: string, updatedFields: Partial<TerminalLine>) => handleUpdateLineInTab(activeTab.id, lineId, updatedFields);
  const handleClearActiveTabHistory = () => handleClearTabHistory(activeTab.id);
  const handleClearHistory = () => handleClearActiveTabHistory();
  const handleChangeDir = (newDir: string) => handleChangeDirForTab(activeTab.id, newDir);
  const handleAddCommandToHistory = (cmd: string) => handleAddCommandToHistoryForTab(activeTab.id, cmd);

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  // Single command handler for programmatic calls
  const handleExecuteSingleCommand = (cmd: string) => {
    let resolvedCmd = cmd.trim();
    const firstWord = resolvedCmd.split(' ')[0].toLowerCase();
    if (aliases[firstWord]) {
      const rest = resolvedCmd.slice(firstWord.length);
      resolvedCmd = aliases[firstWord] + rest;
    }

    const commandWord = resolvedCmd.split(' ')[0].toLowerCase();

    // Check for save or export command directly
    if (commandWord === 'save' || commandWord === 'export') {
      const customName = resolvedCmd.split(' ').slice(1).join('_');
      const res = exportTerminalSession(activeTab.history, activeAgent, activeTab.currentDir, customName);
      const inputLine: TerminalLine = {
        id: generateId('line'),
        type: 'input',
        content: cmd,
        timestamp: new Date().toLocaleTimeString(),
        command: cmd
      };
      handleAddLineToActiveTab(inputLine);
      handleAddCommandToHistory(cmd);

      if (res.success) {
        handleAddLineToActiveTab({
          id: generateId('line'),
          type: 'success',
          content: `[+] Session exportée avec succès sous le nom '${res.filename}' (${res.size} octets, ${res.lineCount} lignes).`,
          timestamp: new Date().toLocaleTimeString()
        });
      } else {
        handleAddLineToActiveTab({
          id: generateId('line'),
          type: 'error',
          content: `[!] Échec de l'exportation de la session: ${res.error}`,
          timestamp: new Date().toLocaleTimeString()
        });
      }
      return;
    }

    if (commandWord === 'clear') {
      handleClearHistory();
      return;
    }

    // Add command as input line to terminal history and dispatch
    const inputLine: TerminalLine = {
      id: generateId('line'),
      type: 'input',
      content: cmd,
      timestamp: new Date().toLocaleTimeString(),
      command: cmd
    };
    handleAddLineToActiveTab(inputLine);
    handleAddCommandToHistory(cmd);

    const builtIns = new Set([
      'help', 'banner', 'agents', 'sysinfo', 'top', 'script', 'matrix',
      'pwd', 'whoami', 'version', 'ls', 'cat', 'cd', 'mkdir', 'rm', 'write',
      'history', 'alias', 'unalias'
    ]);

    // Call API if explicit AI or Auto-AI is enabled (and not a local built-in)
    if (!builtIns.has(commandWord) && (resolvedCmd.startsWith('ai ') || autoAI)) {
      const prompt = resolvedCmd.startsWith('ai ') ? resolvedCmd.substring(3) : resolvedCmd;

      // Loading line
      const loadingId = generateId('line');
      handleAddLineToActiveTab({
        id: loadingId,
        type: 'system',
        content: `[${activeAgent}] Traitement de la requête en cours... [Gemini 3.6 Flash]`,
        timestamp: new Date().toLocaleTimeString(),
        agent: activeAgent,
        isStreaming: true
      });

      fetch('/api/terminal/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: prompt,
          agent: activeAgent,
          context: activeTab.history.slice(-6).map((h) => ({ role: h.type === 'input' ? 'user' : 'assistant', content: h.content }))
        })
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.output) {
            handleAddLineToActiveTab({
              id: generateId('line'),
              type: 'ai',
              content: data.output,
              timestamp: new Date().toLocaleTimeString(),
              agent: activeAgent
            });
            handleRecordConversation({
              prompt: prompt,
              response: data.output,
              agent: activeAgent
            });
            soundEngine.playSuccess();
          } else if (data.error) {
            handleAddLineToActiveTab({
              id: generateId('line'),
              type: 'error',
              content: `[ERREUR MILYES-IA]: ${data.error}`,
              timestamp: new Date().toLocaleTimeString()
            });
            soundEngine.playError();
          }
        })
        .catch((err) => {
          handleAddLineToActiveTab({
            id: generateId('line'),
            type: 'error',
            content: `[ERREUR RESEAU]: Impossible de contacter le serveur Express local (${err.message}).`,
            timestamp: new Date().toLocaleTimeString()
          });
          soundEngine.playError();
        });
    }
  };

  // Execute command programmatically supporting &&
  const handleExecuteCommand = (cmd: string) => {
    if (cmd.includes('&&')) {
      const subCmds = cmd.split('&&').map((s) => s.trim()).filter(Boolean);
      for (const sub of subCmds) {
        handleExecuteSingleCommand(sub);
      }
    } else {
      handleExecuteSingleCommand(cmd);
    }
  };

  return (
    <div className="relative min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col font-sans overflow-hidden">
      {/* Dynamic Matrix Rain Background */}
      {matrixEnabled && <MatrixBackground />}

      {/* Main Terminal Dashboard Frame */}
      <div className="relative z-10 flex-1 flex flex-col max-w-7xl w-full mx-auto p-2 sm:p-4 md:p-6">
        <div className="flex-1 flex flex-col bg-slate-950/90 border border-slate-800/90 rounded-xl shadow-2xl backdrop-blur-md overflow-hidden">
          {/* Header Controls & Tab Bar */}
          <TerminalHeader
            tabs={tabs}
            activeTabId={activeTabId}
            secondaryTabId={secondaryTabId}
            isSplitView={isSplitView}
            onToggleSplitView={handleToggleSplitView}
            isSyncScroll={isSyncScroll}
            onToggleSyncScroll={handleToggleSyncScroll}
            onSelectTab={handleSelectTab}
            onNewTab={handleNewTab}
            onCloseTab={handleCloseTab}
            activeAgent={activeAgent}
            onOpenAgentsModal={() => setShowAgentsModal(true)}
            theme={theme}
            onChangeTheme={setTheme}
            audioEnabled={audioEnabled}
            onToggleAudio={() => setAudioEnabled(!audioEnabled)}
            autoAI={autoAI}
            onToggleAutoAI={() => setAutoAI(!autoAI)}
            onOpenSysinfo={() => setShowSysinfoModal(true)}
            isFullscreen={isFullscreen}
            onToggleFullscreen={toggleFullscreen}
            onOpenConversationsModal={() => setShowConversationsModal(true)}
            onOpenUploadModal={() => setShowUploadModal(true)}
            onOpenDownloadModal={() => setShowDownloadModal(true)}
            onOpenCompileModal={() => setShowCompileModal(true)}
            onOpenLibraryModal={() => setShowLibraryModal(true)}
            onOpenMarketplaceModal={() => setShowMarketplaceModal(true)}
            onOpenExportModal={() => setShowExportModal(true)}
            onOpenLicenseModal={() => setShowLicenseModal(true)}
            onOpenMacroModal={() => setShowMacroModal(true)}
            onOpenDriveModal={() => setShowDriveModal(true)}
            onOpenSettingsModal={() => setShowSettingsModal(true)}
            onOpenLiveStream={() => handleOpenLiveStream()}
            isStatsOpen={showStatsOverlay}
            onToggleStats={() => setShowStatsOverlay(!showStatsOverlay)}
          />

          {/* Active Terminal Window */}
          <TerminalWindow
            history={activeTab.history}
            onAddLine={(line) => handleAddLineToTab(activeTab.id, line)}
            onUpdateLine={(id, fields) => handleUpdateLineInTab(activeTab.id, id, fields)}
            onClearHistory={() => handleClearTabHistory(activeTab.id)}
            currentDir={activeTab.currentDir}
            onChangeDir={(dir) => handleChangeDirForTab(activeTab.id, dir)}
            activeAgent={activeAgent}
            onSelectAgent={setActiveAgent}
            theme={theme}
            autoAI={autoAI}
            onToggleMatrix={() => setMatrixEnabled(!matrixEnabled)}
            onOpenSysinfo={() => setShowSysinfoModal(true)}
            onOpenSandbox={() => setShowSandboxModal(true)}
            commandHistory={activeTab.commandHistory}
            onAddCommandToHistory={(cmd) => handleAddCommandToHistoryForTab(activeTab.id, cmd)}
            aliases={aliases}
            onSetAlias={handleSetAlias}
            onRemoveAlias={handleRemoveAlias}
            onRecordConversation={handleRecordConversation}
            onOpenUploadModal={() => setShowUploadModal(true)}
            onOpenDownloadModal={() => setShowDownloadModal(true)}
            onOpenCompileModal={() => setShowCompileModal(true)}
            onOpenLibraryModal={() => setShowLibraryModal(true)}
            onOpenMarketplaceModal={() => setShowMarketplaceModal(true)}
            onOpenExportModal={() => setShowExportModal(true)}
            onOpenLicenseModal={() => setShowLicenseModal(true)}
            onOpenMacroModal={() => setShowMacroModal(true)}
            onOpenDriveModal={() => setShowDriveModal(true)}
            onOpenAliasModal={() => setShowAliasModal(true)}
            onOpenSettingsModal={() => setShowSettingsModal(true)}
            onOpenAgentsModal={() => setShowAgentsModal(true)}
            onOpenLiveStreamModal={handleOpenLiveStream}
            onUpdateAllAliases={(newAliases) => {
              setAliases(newAliases);
              localStorage.setItem('milyes_terminal_aliases', JSON.stringify(newAliases));
            }}
            onNewTab={handleNewTab}
            isSplitView={isSplitView}
            onToggleSplitView={handleToggleSplitView}
            isSyncScroll={isSyncScroll}
            onToggleSyncScroll={handleToggleSyncScroll}
            tabs={tabs}
            activeTabId={activeTabId}
            secondaryTabId={secondaryTabId}
            onSelectTab={handleSelectTab}
            onSelectSecondaryTab={(id) => setSecondaryTabId(id)}
            onAddLineToTab={handleAddLineToTab}
            onUpdateLineInTab={handleUpdateLineInTab}
            onClearTabHistory={handleClearTabHistory}
            onChangeDirForTab={handleChangeDirForTab}
            onAddCommandToHistoryForTab={handleAddCommandToHistoryForTab}
          />

          {/* Quick Tools Action Bar */}
          <QuickToolsBar
            onExecuteCommand={handleExecuteCommand}
            onOpenSysinfo={() => setShowSysinfoModal(true)}
            onOpenSandbox={() => setShowSandboxModal(true)}
            onOpenAgentsModal={() => setShowAgentsModal(true)}
            onToggleMatrix={() => setMatrixEnabled(!matrixEnabled)}
            onOpenPalette={() => setShowPaletteModal(true)}
            onOpenConversations={() => setShowConversationsModal(true)}
            onOpenUpload={() => setShowUploadModal(true)}
            onOpenDownload={() => setShowDownloadModal(true)}
            onOpenCompile={() => setShowCompileModal(true)}
            onOpenLibrary={() => setShowLibraryModal(true)}
            onOpenMarketplace={() => setShowMarketplaceModal(true)}
            onOpenExport={() => setShowExportModal(true)}
            onOpenLicense={() => setShowLicenseModal(true)}
            onOpenMacro={() => setShowMacroModal(true)}
            onOpenDrive={() => setShowDriveModal(true)}
            onOpenAlias={() => setShowAliasModal(true)}
            onOpenSettings={() => setShowSettingsModal(true)}
            onOpenLiveStream={() => handleOpenLiveStream()}
          />

        </div>
      </div>

      {/* MODALS & OVERLAYS */}

      {/* Agent Selector Modal */}
      {showAgentsModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <AgentSelector
            currentAgent={activeAgent}
            onSelectAgent={(agent) => {
              setActiveAgent(agent);
              setShowAgentsModal(false);
              soundEngine.playSuccess();
              handleAddLineToActiveTab({
                id: generateId('line'),
                type: 'system',
                content: `[+] Agent actif basculé sur: ${agent}`,
                timestamp: new Date().toLocaleTimeString()
              });
            }}
            onClose={() => setShowAgentsModal(false)}
          />
        </div>
      )}

      {/* System Monitor Modal */}
      {/* System Monitor Modal */}
      {showSysinfoModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <SystemMonitor onClose={() => setShowSysinfoModal(false)} activeAgent={activeAgent} />
        </div>
      )}

      {/* Script Sandbox Modal */}
      {showSandboxModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <ScriptSandbox
            onClose={() => setShowSandboxModal(false)}
            onRunScriptToTerminal={(scriptName, output) => {
              handleAddLineToActiveTab({
                id: generateId('line'),
                type: 'system',
                content: `[SANDBOX SCRIPT]: Exécution de ${scriptName}...`,
                timestamp: new Date().toLocaleTimeString()
              });
              handleAddLineToActiveTab({
                id: generateId('line'),
                type: 'code',
                content: output,
                timestamp: new Date().toLocaleTimeString()
              });
            }}
          />
        </div>
      )}

      {/* Conversation History Modal */}
      <ConversationHistoryModal
        isOpen={showConversationsModal}
        onClose={() => setShowConversationsModal(false)}
        conversations={conversations}
        onClearHistory={handleClearConversations}
        onDeleteEntry={handleDeleteConversation}
        onRerunPrompt={(prompt) => handleExecuteCommand(`ai ${prompt}`)}
      />

      {/* Command Palette Modal */}
      <CommandPalette
        isOpen={showPaletteModal}
        onClose={() => setShowPaletteModal(false)}
        currentDir={activeTab.currentDir}
        onSelectAgent={(ag) => {
          setActiveAgent(ag);
          handleAddLineToActiveTab({
            id: generateId('line'),
            type: 'system',
            content: `[+] Agent sélectionné: ${ag}`,
            timestamp: new Date().toLocaleTimeString()
          });
        }}
        onChangeTheme={setTheme}
        onToggleMatrix={() => setMatrixEnabled(!matrixEnabled)}
        onToggleAudio={() => setAudioEnabled(!audioEnabled)}
        onOpenSysinfo={() => setShowSysinfoModal(true)}
        onOpenSandbox={() => setShowSandboxModal(true)}
        onClear={handleClearActiveTabHistory}
        onExecuteCommand={handleExecuteCommand}
        onOpenConversations={() => setShowConversationsModal(true)}
        onOpenUpload={() => setShowUploadModal(true)}
        onOpenDownload={() => setShowDownloadModal(true)}
        onOpenCompile={() => setShowCompileModal(true)}
        onOpenLibrary={() => setShowLibraryModal(true)}
        onOpenMarketplace={() => setShowMarketplaceModal(true)}
        onOpenExport={() => setShowExportModal(true)}
        onOpenLicense={() => setShowLicenseModal(true)}
        onOpenMacro={() => setShowMacroModal(true)}
        onOpenDrive={() => setShowDriveModal(true)}
        onOpenAlias={() => setShowAliasModal(true)}
        onOpenSettings={() => setShowSettingsModal(true)}
        onOpenLiveStream={() => handleOpenLiveStream()}
        onToggleStats={() => setShowStatsOverlay(!showStatsOverlay)}
      />

      {/* Alias Manager Modal */}
      <AliasManagerModal
        isOpen={showAliasModal}
        onClose={() => setShowAliasModal(false)}
        aliases={aliases}
        onSetAlias={handleSetAlias}
        onRemoveAlias={handleRemoveAlias}
        onUpdateAllAliases={(newAliases) => {
          setAliases(newAliases);
          localStorage.setItem('milyes_terminal_aliases', JSON.stringify(newAliases));
        }}
        currentDir={activeTab.currentDir}
      />

      {/* Google Drive Modal */}
      <GoogleDriveModal
        isOpen={showDriveModal}
        onClose={() => setShowDriveModal(false)}
        onExportSessionToDrive={() => handleExecuteCommand('gdrive export-session')}
      />

      {/* Macro Recorder Modal */}
      <MacroRecorderModal
        isOpen={showMacroModal}
        onClose={() => setShowMacroModal(false)}
        recordingState={macroRecordingState}
        onRecordingChange={(st) => setMacroRecordingState(st)}
        onRunMacro={(macro) => {
          handleExecuteCommand(`macro play ${macro.name}`);
        }}
      />

      {/* License NETSECUREPRO IA Modal */}
      <LicenseModal
        isOpen={showLicenseModal}
        onClose={() => setShowLicenseModal(false)}
      />

      {/* Export / Archive Session Log Modal */}
      <ExportSessionModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        history={activeTab.history}
        activeAgent={activeAgent}
        currentDir={activeTab.currentDir}
      />

      {/* Session Stats Live Overlay */}
      <SessionStatsOverlay
        isOpen={showStatsOverlay}
        onClose={() => setShowStatsOverlay(false)}
      />

      {/* File Upload Modal */}
      <FileUploadModal
        isOpen={showUploadModal}
        onClose={() => setShowUploadModal(false)}
        currentDir={activeTab.currentDir}
        onFileUploaded={(filePath) => {
          handleAddLineToActiveTab({
            id: generateId('line'),
            type: 'success',
            content: `[+] Fichier importé avec succès dans VFS: ${filePath}`,
            timestamp: new Date().toLocaleTimeString()
          });
        }}
      />

      {/* File Downloader & Explorer Modal */}
      <FileDownloaderModal
        isOpen={showDownloadModal}
        onClose={() => setShowDownloadModal(false)}
        currentDir={activeTab.currentDir}
      />

      {/* Product Compiler & Packaging Modal */}
      <ProductCompilerModal
        isOpen={showCompileModal}
        onClose={() => setShowCompileModal(false)}
        currentDir={activeTab.currentDir}
        onCompilationSuccess={(filename) => {
          handleAddLineToActiveTab({
            id: generateId('line'),
            type: 'success',
            content: `[BUILD] Produit fini compilé avec succès: /home/milyes/dist/${filename}`,
            timestamp: new Date().toLocaleTimeString()
          });
        }}
      />

      {/* Request & Command Library Modal */}
      <RequestCommandLibraryModal
        isOpen={showLibraryModal}
        onClose={() => setShowLibraryModal(false)}
        onExecuteCommand={handleExecuteCommand}
        onSelectAgent={setActiveAgent}
      />

      {/* JavaScript Plugin Marketplace Modal */}
      <PluginMarketplaceModal
        isOpen={showMarketplaceModal}
        onClose={() => setShowMarketplaceModal(false)}
        onExecuteCommand={handleExecuteCommand}
        onNotification={(msg, type) => {
          handleAddLineToActiveTab({
            id: generateId('line'),
            type: type === 'error' ? 'error' : type === 'success' ? 'success' : 'system',
            content: msg,
            timestamp: new Date().toLocaleTimeString()
          });
        }}
      />

      {/* AI Settings & System Configuration Modal */}
      <AISettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
      />

      {/* Live TV & BEIN 1 HF Stream Player Modal */}
      <LiveStreamModal
        isOpen={showStreamModal}
        onClose={() => setShowStreamModal(false)}
        initialUrl={streamModalUrl}
        initialPip={streamModalPip}
      />
    </div>
  );
}


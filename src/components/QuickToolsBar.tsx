import React from 'react';
import { ShieldAlert, Code2, Activity, Terminal, Sparkles, FolderTree, Cpu, Command, Download, MessageSquareText, Upload, Package, BookOpen, FileDown, Award, Disc, HardDrive, Zap, Boxes, Sliders } from 'lucide-react';
import { soundEngine } from '../lib/audio';

interface QuickToolsBarProps {
  onExecuteCommand: (cmd: string) => void;
  onOpenSysinfo: () => void;
  onOpenSandbox: () => void;
  onOpenAgentsModal: () => void;
  onToggleMatrix: () => void;
  onOpenPalette: () => void;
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
}

export const QuickToolsBar: React.FC<QuickToolsBarProps> = ({
  onExecuteCommand,
  onOpenSysinfo,
  onOpenSandbox,
  onOpenAgentsModal,
  onToggleMatrix,
  onOpenPalette,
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
}) => {
  const tools = [
    {
      label: 'Paramètres IA',
      icon: <Sliders className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />,
      action: () => {
        soundEngine.playKeyClick();
        if (onOpenSettings) onOpenSettings();
      },
      bg: 'hover:bg-emerald-950/60 border-emerald-500/60 text-emerald-300 font-bold shadow-sm shadow-emerald-950'
    },
    {
      label: 'Plugins Store',
      icon: <Boxes className="w-3.5 h-3.5 text-cyan-400" />,
      action: () => {
        soundEngine.playKeyClick();
        if (onOpenMarketplace) onOpenMarketplace();
      },
      bg: 'hover:bg-cyan-950/50 border-cyan-500/50 text-cyan-300 font-semibold'
    },
    {
      label: 'Alias Manager (JSON)',
      icon: <Zap className="w-3.5 h-3.5 text-amber-400" />,
      action: () => {
        soundEngine.playKeyClick();
        if (onOpenAlias) onOpenAlias();
      },
      bg: 'hover:bg-amber-950/40 border-amber-800/40'
    },
    {
      label: 'Google Drive',
      icon: <HardDrive className="w-3.5 h-3.5 text-blue-400" />,
      action: () => {
        soundEngine.playKeyClick();
        if (onOpenDrive) onOpenDrive();
      },
      bg: 'hover:bg-blue-950/40 border-blue-800/40'
    },
    {
      label: 'Macro Recorder',
      icon: <Disc className="w-3.5 h-3.5 text-rose-400 animate-pulse" />,
      action: () => {
        soundEngine.playKeyClick();
        if (onOpenMacro) onOpenMacro();
      },
      bg: 'hover:bg-rose-950/40 border-rose-800/40'
    },
    {
      label: 'Licence NSP-LAW',
      icon: <Award className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />,
      action: () => {
        soundEngine.playKeyClick();
        if (onOpenLicense) onOpenLicense();
      },
      bg: 'hover:bg-emerald-950/40 border-emerald-800/40'
    },
    {
      label: 'Exporter Session',
      icon: <FileDown className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />,
      action: () => {
        soundEngine.playKeyClick();
        if (onOpenExport) onOpenExport();
      },
      bg: 'hover:bg-emerald-950/40 border-emerald-800/40'
    },
    {
      label: 'Req. & Commandes',
      icon: <BookOpen className="w-3.5 h-3.5 text-amber-400" />,
      action: () => {
        soundEngine.playKeyClick();
        if (onOpenLibrary) onOpenLibrary();
      },
      bg: 'hover:bg-amber-950/40 border-amber-800/40'
    },
    {
      label: 'Uploader',
      icon: <Upload className="w-3.5 h-3.5 text-emerald-400" />,
      action: () => {
        soundEngine.playKeyClick();
        if (onOpenUpload) onOpenUpload();
      },
      bg: 'hover:bg-emerald-950/40 border-emerald-800/40'
    },
    {
      label: 'VFS & Stockage Local',
      icon: <HardDrive className="w-3.5 h-3.5 text-cyan-400" />,
      action: () => {
        soundEngine.playKeyClick();
        if (onOpenDownload) onOpenDownload();
      },
      bg: 'hover:bg-cyan-950/40 border-cyan-800/40'
    },
    {
      label: 'Produit Fini (Compile)',
      icon: <Package className="w-3.5 h-3.5 text-purple-400" />,
      action: () => {
        soundEngine.playKeyClick();
        if (onOpenCompile) onOpenCompile();
      },
      bg: 'hover:bg-purple-950/40 border-purple-800/40'
    },
    {
      label: 'Historique IA',
      icon: <MessageSquareText className="w-3.5 h-3.5 text-cyan-400" />,
      action: () => {
        soundEngine.playKeyClick();
        if (onOpenConversations) onOpenConversations();
      },
      bg: 'hover:bg-cyan-950/40 border-cyan-800/40'
    },
    {
      label: 'Scan Sécurité',
      icon: <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />,
      action: () => {
        soundEngine.playKeyClick();
        onExecuteCommand('ai Lance un audit de sécurité réseau et vérifie les ports ouverts');
      },
      bg: 'hover:bg-cyan-950/40 border-cyan-800/40'
    },
    {
      label: 'Logique IA22',
      icon: <Cpu className="w-3.5 h-3.5 text-indigo-400" />,
      action: () => {
        soundEngine.playKeyClick();
        onExecuteCommand('ai [IA22-LOGIC] Analyse et résous le système de logique formelle IA22_logic');
      },
      bg: 'hover:bg-indigo-950/40 border-indigo-800/40'
    },
    {
      label: 'Système Top',
      icon: <Activity className="w-3.5 h-3.5 text-emerald-400" />,
      action: () => {
        soundEngine.playKeyClick();
        onOpenSysinfo();
      },
      bg: 'hover:bg-emerald-950/40 border-emerald-800/40'
    },
    {
      label: 'Script Sandbox',
      icon: <Terminal className="w-3.5 h-3.5 text-amber-300" />,
      action: () => {
        soundEngine.playKeyClick();
        onOpenSandbox();
      },
      bg: 'hover:bg-amber-950/30 border-amber-800/30'
    },
    {
      label: 'Matrix Rain',
      icon: <Sparkles className="w-3.5 h-3.5 text-emerald-300" />,
      action: () => {
        soundEngine.playKeyClick();
        onToggleMatrix();
      },
      bg: 'hover:bg-emerald-950/30 border-emerald-800/30'
    },
    {
      label: 'Fichiers VFS',
      icon: <FolderTree className="w-3.5 h-3.5 text-blue-400" />,
      action: () => {
        soundEngine.playKeyClick();
        onExecuteCommand('ls -la /home/milyes');
      },
      bg: 'hover:bg-blue-950/40 border-blue-800/40'
    },
    {
      label: 'Palette [⌘K]',
      icon: <Command className="w-3.5 h-3.5 text-slate-300" />,
      action: () => {
        soundEngine.playKeyClick();
        onOpenPalette();
      },
      bg: 'hover:bg-slate-800 border-slate-700'
    },
  ];


  return (
    <div className="bg-slate-950/80 border-t border-slate-800/80 p-2.5 font-mono text-xs flex items-center justify-between gap-2 overflow-x-auto">
      <div className="flex items-center space-x-2 shrink-0">
        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider hidden sm:inline">
          OUTILS RAPIDES:
        </span>
      </div>

      <div className="flex items-center space-x-2 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
        {tools.map((t) => (
          <button
            key={t.label}
            onClick={t.action}
            className={`px-2.5 py-1 rounded bg-slate-900 border text-slate-300 transition flex items-center space-x-1.5 whitespace-nowrap text-xs ${t.bg}`}
          >
            {t.icon}
            <span>{t.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

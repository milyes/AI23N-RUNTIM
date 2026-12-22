import React, { useState, useEffect } from 'react';
import { SessionStats, sessionStatsStore } from '../lib/sessionStatsStore';
import { Activity, Cpu, Terminal, Timer, Zap, RotateCcw, X, ChevronDown, ChevronUp, Gauge, Sparkles } from 'lucide-react';
import { soundEngine } from '../lib/audio';

interface SessionStatsOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  position?: 'top-right' | 'top-left' | 'bottom-right';
}

export const SessionStatsOverlay: React.FC<SessionStatsOverlayProps> = ({
  isOpen,
  onClose,
  position = 'top-right'
}) => {
  const [stats, setStats] = useState<SessionStats>(sessionStatsStore.getStats());
  const [isMinimized, setIsMinimized] = useState<boolean>(false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [flashMetric, setFlashMetric] = useState<string | null>(null);

  // Subscribe to real-time session stats
  useEffect(() => {
    const unsubscribe = sessionStatsStore.subscribe((newStats) => {
      setStats(newStats);
      setFlashMetric('update');
      const timer = setTimeout(() => setFlashMetric(null), 600);
      return () => clearTimeout(timer);
    });
    return () => unsubscribe();
  }, []);

  // Update elapsed session time every second
  useEffect(() => {
    const interval = setInterval(() => {
      if (stats.sessionStartTime) {
        setElapsedSeconds(Math.floor((Date.now() - stats.sessionStartTime) / 1000));
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [stats.sessionStartTime]);

  if (!isOpen) return null;

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remainingSecs = secs % 60;
    if (mins >= 60) {
      const hours = Math.floor(mins / 60);
      const remMins = mins % 60;
      return `${hours}h ${remMins}m`;
    }
    return `${mins.toString().padStart(2, '0')}m ${remainingSecs.toString().padStart(2, '0')}s`;
  };

  const handleReset = () => {
    soundEngine.playBeep();
    sessionStatsStore.resetSession();
  };

  const posClasses = {
    'top-right': 'top-14 right-4',
    'top-left': 'top-14 left-4',
    'bottom-right': 'bottom-16 right-4'
  }[position];

  return (
    <div
      className={`fixed ${posClasses} z-40 transition-all duration-300 font-mono select-none`}
      style={{ maxWidth: isMinimized ? '220px' : '340px' }}
    >
      <div className={`rounded-xl border backdrop-blur-md shadow-2xl overflow-hidden transition-all duration-300 ${
        flashMetric === 'update'
          ? 'bg-slate-950/95 border-emerald-500/80 shadow-emerald-950/50 ring-1 ring-emerald-500/50'
          : 'bg-slate-950/90 border-slate-800/90 shadow-black/80'
      }`}>
        {/* Header Bar */}
        <div className="bg-slate-900/90 px-3 py-2 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Gauge className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span className="text-xs font-bold text-slate-100 tracking-wider">
              SESSION <span className="text-emerald-400">STATS</span>
            </span>
            <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 font-bold">
              LIVE
            </span>
          </div>

          <div className="flex items-center space-x-1">
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                setIsMinimized(!isMinimized);
              }}
              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition"
              title={isMinimized ? 'Agrandir l\'overlay' : 'Réduire l\'overlay'}
            >
              {isMinimized ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onClose();
              }}
              className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-rose-400 transition"
              title="Fermer l'overlay"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Minimized View */}
        {isMinimized ? (
          <div className="p-2.5 flex items-center justify-between text-xs space-x-3 bg-slate-950/80">
            <div className="flex items-center space-x-1.5 text-emerald-400 font-bold">
              <Cpu className="w-3.5 h-3.5" />
              <span>{stats.tokensUsed.toLocaleString()} tkn</span>
            </div>
            <div className="flex items-center space-x-1.5 text-cyan-400 font-bold">
              <Terminal className="w-3.5 h-3.5" />
              <span>{stats.totalCommandsExecuted} cmd</span>
            </div>
            <div className="flex items-center space-x-1.5 text-amber-400 font-bold">
              <Timer className="w-3.5 h-3.5" />
              <span>{stats.averageAiResponseTimeMs}ms</span>
            </div>
          </div>
        ) : (
          /* Expanded Detailed View */
          <div className="p-3.5 space-y-3 bg-slate-950/80">
            {/* Grid of Main Indicators */}
            <div className="grid grid-cols-2 gap-2.5">
              {/* Card 1: Tokens Used */}
              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-emerald-500/40 transition">
                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                  <span className="font-semibold uppercase tracking-wider">Tokens Utilisés</span>
                  <Cpu className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-base font-extrabold text-emerald-400 font-mono tracking-tight">
                  {stats.tokensUsed.toLocaleString()}
                  <span className="text-[10px] font-normal text-emerald-600 ml-1">tkn</span>
                </div>
                <div className="text-[9px] text-slate-500 mt-0.5 truncate">
                  ~{Math.round(stats.tokensUsed / 4)} mots synthétisés
                </div>
              </div>

              {/* Card 2: Commands Executed */}
              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 transition">
                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                  <span className="font-semibold uppercase tracking-wider">Commandes</span>
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                </div>
                <div className="text-base font-extrabold text-cyan-400 font-mono tracking-tight">
                  {stats.totalCommandsExecuted}
                  <span className="text-[10px] font-normal text-cyan-600 ml-1">exec</span>
                </div>
                <div className="text-[9px] text-slate-500 mt-0.5 truncate">
                  Fréquence VFS & Shell
                </div>
              </div>

              {/* Card 3: Avg Response Time */}
              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-amber-500/40 transition">
                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                  <span className="font-semibold uppercase tracking-wider">Temps Rép. Moyen</span>
                  <Timer className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="text-base font-extrabold text-amber-400 font-mono tracking-tight">
                  {stats.averageAiResponseTimeMs}
                  <span className="text-[10px] font-normal text-amber-600 ml-1">ms</span>
                </div>
                <div className="text-[9px] text-slate-500 mt-0.5 truncate">
                  Sur {stats.aiQueriesCount} requêtes IA
                </div>
              </div>

              {/* Card 4: AI Queries Count */}
              <div className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-purple-500/40 transition">
                <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                  <span className="font-semibold uppercase tracking-wider">Requêtes IA</span>
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                </div>
                <div className="text-base font-extrabold text-purple-400 font-mono tracking-tight">
                  {stats.aiQueriesCount}
                  <span className="text-[10px] font-normal text-purple-600 ml-1">req</span>
                </div>
                <div className="text-[9px] text-slate-500 mt-0.5 truncate">
                  {stats.totalAiResponseTimeMs > 0 ? `${(stats.totalAiResponseTimeMs / 1000).toFixed(1)}s total` : '0s total'}
                </div>
              </div>
            </div>

            {/* Bottom Bar: Session Elapsed Time & Reset Button */}
            <div className="pt-2 border-t border-slate-900 flex items-center justify-between text-[11px] text-slate-400">
              <div className="flex items-center space-x-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
                <span>Durée session:</span>
                <span className="font-bold text-slate-200">{formatTime(elapsedSeconds)}</span>
              </div>

              <button
                onClick={handleReset}
                className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-rose-500/50 text-slate-400 hover:text-rose-300 transition flex items-center space-x-1 text-[10px]"
                title="Réinitialiser les statistiques de session"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

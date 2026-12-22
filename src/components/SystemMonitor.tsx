import React, { useState, useEffect } from 'react';
import { SystemMetrics } from '../types';
import {
  Cpu,
  HardDrive,
  Activity,
  Wifi,
  X,
  Server,
  Zap,
  Timer,
  Play,
  RotateCcw,
  Sparkles,
  TrendingUp,
  Gauge,
  CheckCircle2,
  Trash2,
  ListFilter
} from 'lucide-react';
import {
  getBenchmarkRecords,
  getBenchmarkSummary,
  runAutomatedSystemBenchmark,
  clearBenchmarkRecords,
  BenchmarkRecord,
  BenchmarkMetricsSummary
} from '../lib/benchmarkStore';
import { vfsEngine } from '../lib/vfs';
import { soundEngine } from '../lib/audio';

interface SystemMonitorProps {
  onClose?: () => void;
  activeAgent?: string;
}

export const SystemMonitor: React.FC<SystemMonitorProps> = ({
  onClose,
  activeAgent = 'GEMINI-CORE-20.6'
}) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'benchmark'>('overview');

  const [metrics, setMetrics] = useState<SystemMetrics>({
    cpuUsage: 24,
    ramUsage: 3420,
    ramTotal: 16384,
    gpuUsage: 18,
    networkRx: 1.4,
    networkTx: 0.8,
    uptime: 14200,
    activeProcesses: [
      { pid: 101, name: 'milyes-core-daemon', cpu: 8.4, mem: 4.2, status: 'RUNNING' },
      { pid: 104, name: 'express-server.ts', cpu: 3.1, mem: 2.8, status: 'RUNNING' },
      { pid: 112, name: 'gemini-3.6-flash-node', cpu: 12.2, mem: 6.5, status: 'RUNNING' },
      { pid: 201, name: 'vfs-storage-engine', cpu: 0.5, mem: 1.1, status: 'SLEEP' },
      { pid: 215, name: 'matrix-rain-renderer', cpu: 2.1, mem: 1.5, status: 'RUNNING' },
      { pid: 302, name: 'audio-synth-context', cpu: 0.2, mem: 0.6, status: 'IDLE' }
    ]
  });

  const [history, setHistory] = useState<number[]>([20, 25, 18, 30, 22, 28, 24, 35, 29, 24]);

  // Benchmark States
  const [benchmarkRecords, setBenchmarkRecords] = useState<BenchmarkRecord[]>([]);
  const [benchmarkSummary, setBenchmarkSummary] = useState<BenchmarkMetricsSummary>({
    totalRuns: 0,
    avgVfsLatencyMs: 0,
    avgAiLatencyMs: 0,
    avgShellLatencyMs: 0,
    overallScore: 98,
    performanceTier: 'ULTRA_FAST'
  });
  const [isBenchmarking, setIsBenchmarking] = useState(false);
  const [recommendations, setRecommendations] = useState<string[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'vfs' | 'shell' | 'ai_agent'>('all');

  const refreshBenchmarkState = () => {
    setBenchmarkRecords(getBenchmarkRecords());
    setBenchmarkSummary(getBenchmarkSummary());
  };

  useEffect(() => {
    refreshBenchmarkState();

    const handleUpdate = () => refreshBenchmarkState();
    window.addEventListener('milyes-benchmark-update', handleUpdate);

    return () => {
      window.removeEventListener('milyes-benchmark-update', handleUpdate);
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setMetrics((prev) => {
        const nextCpu = Math.min(100, Math.max(5, Math.floor(prev.cpuUsage + (Math.random() * 12 - 6))));
        const nextRam = Math.min(prev.ramTotal, Math.max(2000, Math.floor(prev.ramUsage + (Math.random() * 200 - 100))));
        const nextGpu = Math.min(100, Math.max(2, Math.floor(prev.gpuUsage + (Math.random() * 10 - 5))));
        const nextRx = parseFloat(Math.max(0.1, prev.networkRx + (Math.random() * 0.4 - 0.2)).toFixed(2));
        const nextTx = parseFloat(Math.max(0.1, prev.networkTx + (Math.random() * 0.3 - 0.15)).toFixed(2));

        const updatedProcs = prev.activeProcesses.map((proc) => ({
          ...proc,
          cpu: parseFloat(Math.max(0.1, proc.cpu + (Math.random() * 2 - 1)).toFixed(1)),
          mem: proc.mem
        }));

        setHistory((h) => [...h.slice(1), nextCpu]);

        return {
          ...prev,
          cpuUsage: nextCpu,
          ramUsage: nextRam,
          gpuUsage: nextGpu,
          networkRx: nextRx,
          networkTx: nextTx,
          uptime: prev.uptime + 1,
          activeProcesses: updatedProcs
        };
      });
    }, 1200);

    return () => clearInterval(timer);
  }, []);

  const handleRunBenchmarkSuite = async () => {
    setIsBenchmarking(true);
    soundEngine.playBeep();

    try {
      const result = await runAutomatedSystemBenchmark(vfsEngine, activeAgent);
      setRecommendations(result.recommendations);
      refreshBenchmarkState();
      soundEngine.playSuccess();
    } catch (err) {
      console.warn('Benchmark suite error:', err);
      soundEngine.playError();
    } finally {
      setIsBenchmarking(false);
    }
  };

  const handleClearBenchmarks = () => {
    soundEngine.playBeep();
    clearBenchmarkRecords();
    refreshBenchmarkState();
    setRecommendations([]);
  };

  const formatUptime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs}h ${mins}m ${secs}s`;
  };

  const filteredRecords = benchmarkRecords.filter(
    (r) => categoryFilter === 'all' || r.category === categoryFilter
  );

  return (
    <div className="bg-slate-950/95 backdrop-blur-2xl border border-slate-800 rounded-xl p-5 text-slate-100 font-mono shadow-2xl max-w-4xl w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 mb-4 gap-3">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <Activity className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-emerald-400 uppercase tracking-wider">
                MONITEUR SYSTEME & BENCHMARK
              </h2>
              <span className="text-[10px] bg-emerald-950 text-emerald-400 border border-emerald-800 px-2 py-0.5 rounded font-mono">
                ONLINE
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Temps d'activité: {formatUptime(metrics.uptime)} | PID hôte: 3000 | Agent: {activeAgent}
            </p>
          </div>
        </div>

        {/* Tab Selector & Close */}
        <div className="flex items-center space-x-2 self-end sm:self-auto">
          <div className="flex items-center p-1 bg-slate-900 border border-slate-800 rounded-lg">
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                setActiveTab('overview');
              }}
              className={`px-3 py-1 text-xs font-bold rounded-md transition flex items-center space-x-1.5 ${
                activeTab === 'overview'
                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Ressources</span>
            </button>
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                setActiveTab('benchmark');
              }}
              className={`px-3 py-1 text-xs font-bold rounded-md transition flex items-center space-x-1.5 ${
                activeTab === 'benchmark'
                  ? 'bg-cyan-950 text-cyan-300 border border-cyan-800'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Timer className="w-3.5 h-3.5 text-cyan-400" />
              <span>Benchmarks & Latences</span>
              {benchmarkRecords.length > 0 && (
                <span className="ml-1 text-[9px] bg-cyan-900/80 px-1.5 py-0.2 rounded-full text-cyan-200">
                  {benchmarkRecords.length}
                </span>
              )}
            </button>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-100 p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* TAB 1: OVERVIEW METRICS */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Grid Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            {/* CPU Card */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="flex items-center space-x-1.5 text-emerald-400">
                  <Cpu className="w-4 h-4" />
                  <span>PROCESSEUR</span>
                </span>
                <span className="font-bold text-emerald-400">{metrics.cpuUsage}%</span>
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800 my-1">
                <div
                  className="bg-emerald-500 h-full transition-all duration-500"
                  style={{ width: `${metrics.cpuUsage}%` }}
                />
              </div>
              <div className="flex items-end space-x-1 h-8 mt-2 pt-1 border-t border-slate-800/60">
                {history.map((v, i) => (
                  <div
                    key={i}
                    className="flex-1 bg-emerald-500/40 rounded-t transition-all duration-300"
                    style={{ height: `${v}%` }}
                  />
                ))}
              </div>
            </div>

            {/* RAM Card */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="flex items-center space-x-1.5 text-cyan-400">
                  <HardDrive className="w-4 h-4" />
                  <span>MEMOIRE VIVE</span>
                </span>
                <span className="font-bold text-cyan-400">
                  {((metrics.ramUsage / metrics.ramTotal) * 100).toFixed(1)}%
                </span>
              </div>
              <div className="text-xs text-slate-300 mb-2 font-bold">
                {metrics.ramUsage} MB / {metrics.ramTotal} MB
              </div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="bg-cyan-500 h-full transition-all duration-500"
                  style={{ width: `${(metrics.ramUsage / metrics.ramTotal) * 100}%` }}
                />
              </div>
            </div>

            {/* GPU / Neural Card */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="flex items-center space-x-1.5 text-purple-400">
                  <Zap className="w-4 h-4" />
                  <span>NEURAL NPU</span>
                </span>
                <span className="font-bold text-purple-400">{metrics.gpuUsage}%</span>
              </div>
              <div className="text-xs text-slate-300 mb-2 truncate">Model: {activeAgent}</div>
              <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="bg-purple-500 h-full transition-all duration-500"
                  style={{ width: `${metrics.gpuUsage}%` }}
                />
              </div>
            </div>

            {/* Network Card */}
            <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-3.5 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                <span className="flex items-center space-x-1.5 text-amber-400">
                  <Wifi className="w-4 h-4" />
                  <span>RESEAU CLI</span>
                </span>
                <span className="text-[10px] text-amber-400">WS ACTIVE</span>
              </div>
              <div className="text-xs text-slate-300 space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">RX (Reçu):</span>
                  <span className="text-emerald-400 font-bold">{metrics.networkRx} MB/s</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">TX (Envoyé):</span>
                  <span className="text-cyan-400 font-bold">{metrics.networkTx} MB/s</span>
                </div>
              </div>
            </div>
          </div>

          {/* Active Processes Table */}
          <div className="bg-slate-900/40 border border-slate-800/80 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3 text-xs text-slate-400 uppercase font-bold tracking-wider">
              <span className="flex items-center space-x-1.5">
                <Server className="w-4 h-4 text-emerald-400" />
                <span>PROCESSUS SYSTEME EN COURS (TOP)</span>
              </span>
              <span className="text-[11px] text-slate-500">
                {metrics.activeProcesses.length} PROCESSUS ACTIFS
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-500 uppercase">
                    <th className="py-2 px-3">PID</th>
                    <th className="py-2 px-3">COMMAND / PROCESS</th>
                    <th className="py-2 px-3">CPU %</th>
                    <th className="py-2 px-3">MEM %</th>
                    <th className="py-2 px-3">STATUT</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {metrics.activeProcesses.map((proc) => (
                    <tr key={proc.pid} className="hover:bg-slate-800/30 transition">
                      <td className="py-2 px-3 text-emerald-400 font-semibold">{proc.pid}</td>
                      <td className="py-2 px-3 text-slate-200">{proc.name}</td>
                      <td className="py-2 px-3 text-amber-400">{proc.cpu}%</td>
                      <td className="py-2 px-3 text-cyan-400">{proc.mem}%</td>
                      <td className="py-2 px-3">
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                            proc.status === 'RUNNING'
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                              : proc.status === 'SLEEP'
                              ? 'bg-blue-950 text-blue-400 border border-blue-800'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {proc.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BENCHMARK & PERFORMANCE PANEL */}
      {activeTab === 'benchmark' && (
        <div className="space-y-6 animate-in fade-in duration-200">
          {/* Action Header & Gauge Score */}
          <div className="bg-slate-900/80 border border-cyan-500/30 rounded-xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-cyan-950 rounded-xl border border-cyan-500/40 text-cyan-400 relative">
                <Gauge className="w-8 h-8 text-cyan-400 animate-pulse" />
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                </span>
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xl font-bold text-cyan-300">
                    Score Perf: {benchmarkSummary.overallScore}/100
                  </span>
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                    {benchmarkSummary.performanceTier}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-0.5">
                  Mesure automatique de la réactivité du VFS, du parseur CLI et du temps de réponse Gemini.
                </p>
              </div>
            </div>

            <button
              onClick={handleRunBenchmarkSuite}
              disabled={isBenchmarking}
              className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 disabled:bg-slate-800 text-white font-bold text-xs rounded-xl border border-cyan-400 shadow-lg transition flex items-center space-x-2 shrink-0 group"
            >
              {isBenchmarking ? (
                <>
                  <RotateCcw className="w-4 h-4 animate-spin text-cyan-200" />
                  <span>Test en cours...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 text-cyan-200 fill-cyan-200 group-hover:scale-110 transition-transform" />
                  <span>Lancer Benchmark Système</span>
                </>
              )}
            </button>
          </div>

          {/* Benchmark Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5 space-y-1">
              <div className="text-[11px] text-slate-400 font-bold uppercase flex items-center justify-between">
                <span>Latence VFS (Stockage)</span>
                <span className="text-emerald-400">⚡ Fast</span>
              </div>
              <div className="text-lg font-bold text-emerald-400 font-mono">
                {benchmarkSummary.avgVfsLatencyMs} ms
              </div>
              <p className="text-[10px] text-slate-500">Temps moyen de lecture/écriture VFS RAM</p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5 space-y-1">
              <div className="text-[11px] text-slate-400 font-bold uppercase flex items-center justify-between">
                <span>Parseur CLI & Offsets</span>
                <span className="text-amber-400">Optimal</span>
              </div>
              <div className="text-lg font-bold text-amber-300 font-mono">
                {benchmarkSummary.avgShellLatencyMs} ms
              </div>
              <p className="text-[10px] text-slate-500">Overhead traitement commandes local</p>
            </div>

            <div className="bg-slate-900/60 border border-slate-800 rounded-lg p-3.5 space-y-1">
              <div className="text-[11px] text-slate-400 font-bold uppercase flex items-center justify-between">
                <span>Agent IA (Gemini 3.6)</span>
                <span className="text-cyan-400">API Reseau</span>
              </div>
              <div className="text-lg font-bold text-cyan-400 font-mono">
                {benchmarkSummary.avgAiLatencyMs} ms
              </div>
              <p className="text-[10px] text-slate-500">Aller-retour serveur Express + Gemini</p>
            </div>
          </div>

          {/* Recommendations Banner if generated */}
          {recommendations.length > 0 && (
            <div className="bg-cyan-950/40 border border-cyan-800/60 rounded-xl p-3.5 text-xs space-y-2">
              <div className="flex items-center space-x-2 text-cyan-300 font-bold uppercase text-[11px]">
                <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
                <span>Rapport & Recommandations d'Optimisation :</span>
              </div>
              <ul className="space-y-1 text-slate-300 font-sans text-xs">
                {recommendations.map((rec, idx) => (
                  <li key={idx} className="flex items-start space-x-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Benchmark History Table */}
          <div className="bg-slate-900/40 border border-slate-800 rounded-xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
              <div className="flex items-center space-x-2 text-xs text-slate-300 font-bold uppercase">
                <TrendingUp className="w-4 h-4 text-cyan-400" />
                <span>Historique des Mesures de Benchmark ({filteredRecords.length})</span>
              </div>

              {/* Filters & Clear */}
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1 text-[11px] bg-slate-950 p-1 border border-slate-800 rounded-lg">
                  <ListFilter className="w-3 h-3 text-slate-500 ml-1" />
                  <button
                    onClick={() => setCategoryFilter('all')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      categoryFilter === 'all'
                        ? 'bg-slate-800 text-slate-100'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    Tous
                  </button>
                  <button
                    onClick={() => setCategoryFilter('vfs')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      categoryFilter === 'vfs'
                        ? 'bg-slate-800 text-emerald-400'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    VFS
                  </button>
                  <button
                    onClick={() => setCategoryFilter('shell')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      categoryFilter === 'shell'
                        ? 'bg-slate-800 text-amber-400'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    CLI
                  </button>
                  <button
                    onClick={() => setCategoryFilter('ai_agent')}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      categoryFilter === 'ai_agent'
                        ? 'bg-slate-800 text-cyan-400'
                        : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    Agent IA
                  </button>
                </div>

                <button
                  onClick={handleClearBenchmarks}
                  title="Effacer les logs"
                  className="p-1.5 bg-slate-900 hover:bg-red-950/40 text-slate-400 hover:text-red-400 border border-slate-800 hover:border-red-800/50 rounded-lg transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {filteredRecords.length === 0 ? (
              <p className="text-xs text-slate-500 italic text-center py-6">
                Aucune mesure enregistrée dans cette catégorie.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500 uppercase text-[10px]">
                      <th className="py-2 px-3">HORODATAGE</th>
                      <th className="py-2 px-3">OPERATION</th>
                      <th className="py-2 px-3">TYPE</th>
                      <th className="py-2 px-3">DUREE (MS)</th>
                      <th className="py-2 px-3">EVALUATION</th>
                      <th className="py-2 px-3">DETAILS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/50">
                    {filteredRecords.map((r) => {
                      const isUltra = r.durationMs < 5;
                      const isOpt = r.durationMs < 100;
                      return (
                        <tr key={r.id} className="hover:bg-slate-800/30 transition">
                          <td className="py-2 px-3 text-slate-500 text-[10px]">{r.timestamp}</td>
                          <td className="py-2 px-3 font-bold text-slate-200">{r.name}</td>
                          <td className="py-2 px-3">
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.2 rounded uppercase ${
                                r.category === 'vfs'
                                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800'
                                  : r.category === 'ai_agent'
                                  ? 'bg-cyan-950 text-cyan-400 border border-cyan-800'
                                  : 'bg-amber-950 text-amber-400 border border-amber-800'
                              }`}
                            >
                              {r.category}
                            </span>
                          </td>
                          <td className="py-2 px-3 font-bold text-cyan-300 font-mono">
                            {r.durationMs} ms
                          </td>
                          <td className="py-2 px-3">
                            <span
                              className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                isUltra
                                  ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                  : isOpt
                                  ? 'bg-amber-950 text-amber-300 border border-amber-800'
                                  : 'bg-blue-950 text-blue-300 border border-blue-800'
                              }`}
                            >
                              {isUltra ? '⚡ ULTRA RAPIDE' : isOpt ? 'OPTIMAL' : 'API LATENCY'}
                            </span>
                          </td>
                          <td className="py-2 px-3 text-slate-400 text-[11px] truncate max-w-xs">
                            {r.details || '-'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

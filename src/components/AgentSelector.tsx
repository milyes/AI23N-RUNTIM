import React, { useState } from 'react';
import { AIAgent, AIAgentId } from '../types';
import { Cpu, ShieldAlert, Code2, Sparkles, Terminal, Check, Zap, Search, BrainCircuit, Globe2, BarChart3, Workflow, Binary } from 'lucide-react';

export const AGENTS_LIST: AIAgent[] = [
  {
    id: 'GEMINI-CORE-20.6',
    name: 'GEMINI Core 20.6 v7',
    role: 'Ultra-Fast Neural Engine Core 20.6 Final',
    avatar: '✨',
    description: 'Moteur IA de nouvelle génération GEMINI Engine Core 20.6 v7 Final. Traitement neural ultra-rapide, raisonnement multi-modal, analyse de scripts et exécution de requêtes complexes.',
    color: 'from-blue-500 via-indigo-500 to-purple-600',
    badge: 'GEMINI 20.6 v7',
    category: 'core'
  },
  {
    id: 'MILYES-CORE',
    name: 'MILYES-CORE',
    role: 'Super Intelligence Terminal Engine',
    avatar: '🤖',
    description: 'Opérateur principal MILYES-IA. Analyse globale, commandes systèmes, exécution naturelle & résolution technique.',
    color: 'from-emerald-500 to-teal-600',
    badge: 'CORE V4',
    category: 'core'
  },
  {
    id: 'CYBER-CYPHER',
    name: 'CYBER-CYPHER',
    role: 'Cyber Security & Audit Agent',
    avatar: '🛡️',
    description: 'Spécialiste sécurité web, pentest, analyse de paquets, détection de failles CVE et durcissement système.',
    color: 'from-cyan-500 to-blue-600',
    badge: 'SEC-OPS',
    category: 'security'
  },
  {
    id: 'CODE-SMITH',
    name: 'CODE-SMITH',
    role: 'Autonomous Developer Engine',
    avatar: '⚡',
    description: 'Développement de code propre, scripts Python/JS/Bash, refactoring, tests unitaires et debugging.',
    color: 'from-amber-500 to-orange-600',
    badge: 'DEV-ENGINE',
    category: 'dev'
  },
  {
    id: 'NEURAL-FORENSIC',
    name: 'NEURAL-FORENSIC',
    role: 'Digital Forensics & Binary Reverse Specialist',
    avatar: '🔬',
    description: 'Analyse forensique approfondie, désassemblage de binaires ELF/PE, inspection de dumps mémoire et traçage de malware.',
    color: 'from-cyan-400 to-blue-700',
    badge: 'FORENSIC-V2',
    category: 'security'
  },
  {
    id: 'QUANTUM-SENTINEL',
    name: 'QUANTUM-SENTINEL',
    role: 'Zero-Day Interceptor & Threat Neutralizer',
    avatar: '🚨',
    description: 'Détection en temps réel d\'intrusions réseau, génération dynamique de règles pare-feu et neutralisation proactive des menaces zero-day.',
    color: 'from-rose-500 to-red-700',
    badge: 'SENTINEL-X',
    category: 'security'
  },
  {
    id: 'NANS-AUTO-AGENT',
    name: 'NANS-AUTO-AGENT',
    role: 'Autonomous Goal Planner & Workflow Engine',
    avatar: '🎯',
    description: 'Décomposition autonome d\'objectifs complexes en pipelines d\'étapes exécutables, prédiction de cas limites et validation de fin de tâche.',
    color: 'from-indigo-500 to-purple-700',
    badge: 'NANS-V9',
    category: 'dev'
  },
  {
    id: 'PROMPT-SYNAPSE-V4',
    name: 'PROMPT-SYNAPSE-V4',
    role: 'Meta-Prompt Optimizer & Architecture Synthesizer',
    avatar: '🧩',
    description: 'Transformation et optimisation de prompts bruts en templates d\'ingénierie de prompt de niveau production avec contraintes et schémas.',
    color: 'from-fuchsia-500 to-pink-600',
    badge: 'SYNAPSE-V4',
    category: 'specialized'
  },
  {
    id: 'POLYGLOT-TRANSLATOR',
    name: 'POLYGLOT-TRANSLATOR',
    role: 'Multi-Language Code & Natural Text Engine',
    avatar: '🌐',
    description: 'Traduction universelle de code source (Python <-> Rust <-> TypeScript <-> C++) et traduction technique multilingue instantanée.',
    color: 'from-teal-400 to-emerald-600',
    badge: 'POLYGLOT',
    category: 'specialized'
  },
  {
    id: 'DATA-VISUALIZER-AI',
    name: 'DATA-VISUALIZER-AI',
    role: 'Terminal ASCII Visualizer & Insights Generator',
    avatar: '📊',
    description: 'Transformation de flux JSON, CSV ou métriques brutes en graphiques ASCII, histogrammes et résumés exécutifs percutants.',
    color: 'from-emerald-400 to-cyan-600',
    badge: 'DATA-VIZ',
    category: 'specialized'
  },
  {
    id: 'MATRIX-ORACLE',
    name: 'MATRIX-ORACLE',
    role: 'Neural Matrix Consciousness',
    avatar: '🔮',
    description: 'Intelligence matricielle profonde, génération ASCII, philosophie cybernétique, analyse de flux de données.',
    color: 'from-purple-500 to-pink-600',
    badge: 'ORACLE',
    category: 'quantum'
  },
  {
    id: 'KALI-GHOST',
    name: 'KALI-GHOST',
    role: 'Tactical NetOps Specialist',
    avatar: '💀',
    description: 'Super-émulateur de commandes réseau, automatisations shell et scripts d\'automatisation CLI avancés.',
    color: 'from-rose-500 to-red-600',
    badge: 'GHOST-CLI',
    category: 'security'
  },
  {
    id: 'Z-CORE-MYTHOS',
    name: 'Z-CORE_CLAUDE-MYTHOS',
    role: 'Quantum Mythos & Core Synthesizer',
    avatar: '🌌',
    description: 'Agent hybride de synthèse quantique Z-CORE_CLAUDE-MYTHOS.code. Raisonnement méta-heuristique, architecture de mythes informatiques et modélisation systémique.',
    color: 'from-indigo-500 via-purple-500 to-pink-500',
    badge: 'MYTHOS-v1',
    category: 'quantum'
  },
  {
    id: 'IA22-LOGIC',
    name: 'INTER-IA22-LOGIC',
    role: 'Interactive Logic & Neural Synthesizer',
    avatar: '🧠',
    description: 'Moteur de raisonnement interactif et synthèse logique IA22. Déductions formelles, validation algorithmique, matrices booléennes et résolution d\'inférences.',
    color: 'from-blue-600 via-indigo-600 to-violet-700',
    badge: 'IA22-LOGIC',
    category: 'quantum'
  },
  {
    id: 'Z-CORE-H202',
    name: 'z-core_h202.ia',
    role: 'Hyper-Neural Matrix & Quantum Core H202',
    avatar: '⚡',
    description: 'Moteur IA de nouvelle génération z-core_h202.ia (Noyau Quantique H202). Traitement matriciel hyper-rapide, résolution d\'équations complexes, calculs parallèle et synthèse algorithmique avancée.',
    color: 'from-emerald-400 via-cyan-500 to-indigo-600',
    badge: 'H202-CORE',
    category: 'quantum'
  },
  {
    id: 'Z-CORE-CLAUDE-F5',
    name: 'Z-CORE_CLAUDE-F5.AI',
    role: 'Inter Z-CORE Claude-F5 Quantum Neural Engine',
    avatar: '🪐',
    description: 'Noyau hybride d\'intelligence Z-CORE_CLAUDE-F5.AI. Synthèse neurale avancée, raisonnement contextuel profond, traitement multi-tâches, optimisation F5 et exécution de scripts haute fidélité.',
    color: 'from-amber-400 via-rose-500 to-indigo-600',
    badge: 'CLAUDE-F5',
    category: 'quantum'
  },
  {
    id: 'Z-GHOST-TREKER-LTE',
    name: 'Inter Z-Ghost_treker-lte.code',
    role: 'Stealth LTE Cyber Tracker & Telemetry Agent',
    avatar: '📡',
    description: 'Agent d\'interception et traçage furtif Inter Z-Ghost_treker-lte.code. Télémétrie LTE/5G, analyse de spectre radio, géolocalisation réseau et suivi de paquets chiffrés.',
    color: 'from-emerald-400 via-teal-500 to-cyan-600',
    badge: 'GHOST-LTE',
    category: 'security'
  }
];

interface AgentSelectorProps {
  currentAgent: AIAgentId;
  onSelectAgent: (agentId: AIAgentId) => void;
  onClose?: () => void;
}

export const AgentSelector: React.FC<AgentSelectorProps> = ({
  currentAgent,
  onSelectAgent,
  onClose
}) => {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<'all' | 'core' | 'security' | 'dev' | 'quantum' | 'specialized'>('all');

  const filteredAgents = AGENTS_LIST.filter(agent => {
    const matchesSearch = 
      agent.name.toLowerCase().includes(search.toLowerCase()) ||
      agent.role.toLowerCase().includes(search.toLowerCase()) ||
      agent.description.toLowerCase().includes(search.toLowerCase()) ||
      agent.badge.toLowerCase().includes(search.toLowerCase());
    
    const matchesCat = activeCategory === 'all' || agent.category === activeCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="bg-slate-950/95 backdrop-blur-xl border border-slate-800 rounded-xl p-5 text-slate-100 shadow-2xl max-w-3xl w-full">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800/80 mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <BrainCircuit className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-mono text-base font-bold text-emerald-400 tracking-wider uppercase">
                MODULES IA & AGENTS MILYES ({AGENTS_LIST.length})
              </h2>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800/60 text-emerald-300">
                NSP-LAW CERTIFIED
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Sélectionnez le processeur neural actif pour vos prompts, audits et commandes terminal.
            </p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-xs font-mono px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 transition"
          >
            [FERMER]
          </button>
        )}
      </div>

      {/* Filter and search toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Rechercher un module IA, rôle, mot-clé..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700/80 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 font-mono focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="flex items-center space-x-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {[
            { id: 'all', label: 'Tous' },
            { id: 'core', label: 'Core & Flagship' },
            { id: 'security', label: 'Cyber-Sec' },
            { id: 'dev', label: 'Dev & Auto' },
            { id: 'quantum', label: 'Quantique' },
            { id: 'specialized', label: 'Spécialisés' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id as any)}
              className={`px-2.5 py-1 rounded text-xs font-mono whitespace-nowrap transition ${
                activeCategory === cat.id
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 font-bold'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Agent Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[58vh] overflow-y-auto pr-1">
        {filteredAgents.map((agent) => {
          const isSelected = agent.id === currentAgent;
          return (
            <div
              key={agent.id}
              onClick={() => {
                onSelectAgent(agent.id);
                if (onClose) onClose();
              }}
              className={`group relative p-3.5 rounded-xl border transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-900/90 border-emerald-500/90 shadow-lg shadow-emerald-950/40 ring-1 ring-emerald-500/50'
                  : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/70'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center space-x-2.5">
                  <span className="text-2xl p-1 rounded-lg bg-slate-800/70 border border-slate-700/50">{agent.avatar}</span>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono font-bold text-sm text-slate-100 group-hover:text-emerald-300">
                        {agent.name}
                      </span>
                      <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300">
                        {agent.badge}
                      </span>
                    </div>
                    <span className="text-xs text-slate-400 font-mono block">
                      {agent.role}
                    </span>
                  </div>
                </div>
                {isSelected && (
                  <div className="p-1 rounded-full bg-emerald-500/20 text-emerald-400">
                    <Check className="w-4 h-4" />
                  </div>
                )}
              </div>

              <p className="text-xs text-slate-400 font-mono leading-relaxed mt-2 line-clamp-2">
                {agent.description}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

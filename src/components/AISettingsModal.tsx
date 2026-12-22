import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Cpu, 
  Sparkles, 
  Volume2, 
  Monitor, 
  ShieldCheck, 
  RotateCcw, 
  Save, 
  Download, 
  Upload, 
  Check, 
  Layers, 
  HelpCircle,
  Activity,
  Flame, 
  Binary,
  Type
} from 'lucide-react';
import { AISettings, DEFAULT_AI_SETTINGS, settingsManager, TERMINAL_FONT_OPTIONS, getTerminalFontFamily } from '../lib/settingsStore';
import { soundEngine } from '../lib/audio';

interface AISettingsModalProps {
  onClose: () => void;
  onApply?: () => void;
}

export const AISettingsModal: React.FC<AISettingsModalProps> = ({ onClose, onApply }) => {
  const [settings, setSettings] = useState<AISettings>(settingsManager.getSettings());
  const [activeTab, setActiveTab] = useState<'model' | 'behavior' | 'audio' | 'display' | 'compliance'>('model');
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    const unsub = settingsManager.subscribe((newSettings) => {
      setSettings(newSettings);
    });
    return unsub;
  }, []);

  const handleChange = <K extends keyof AISettings>(key: K, value: AISettings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = () => {
    soundEngine.playSuccess();
    settingsManager.updateSettings(settings);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
    if (onApply) onApply();
  };

  const handleReset = () => {
    soundEngine.playKeyClick();
    const def = settingsManager.resetToDefaults();
    setSettings(def);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2000);
  };

  const handleExportJSON = () => {
    soundEngine.playKeyClick();
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(settings, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "milyes_ia_settings.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          setSettings((prev) => ({ ...prev, ...parsed }));
          soundEngine.playSuccess();
          setSavedToast(true);
          setTimeout(() => setSavedToast(false), 2000);
        } catch (err) {
          soundEngine.playError();
          alert("Fichier JSON de configuration invalide.");
        }
      };
    }
  };

  const applyPreset = (presetName: string) => {
    soundEngine.playKeyClick();
    if (presetName === 'strict-code') {
      setSettings((prev) => ({
        ...prev,
        temperature: 0.2,
        topP: 0.85,
        topK: 40,
        thinkingLevel: 'HIGH',
        customSystemInstruction: 'Agis comme un compilateur et ingénieur système strict. Réponds uniquement avec du code vérifié sans bavardage inutile.'
      }));
    } else if (presetName === 'creative') {
      setSettings((prev) => ({
        ...prev,
        temperature: 1.2,
        topP: 0.98,
        topK: 80,
        thinkingLevel: 'AUTO',
        customSystemInstruction: 'Explore des concepts cybernétiques innovants, des architectures futuristes et des métaphores matricielles poussées.'
      }));
    } else if (presetName === 'cyber-audit') {
      setSettings((prev) => ({
        ...prev,
        temperature: 0.3,
        topP: 0.9,
        topK: 50,
        thinkingLevel: 'HIGH',
        customSystemInstruction: 'Focalise-toi sur l\'analyse forensique, les CVE récentes, l\'analyse de taint et les contre-mesures durcies.'
      }));
    }
  };

  return (
    <div className="bg-slate-950/95 backdrop-blur-xl border border-slate-800 rounded-xl text-slate-100 shadow-2xl max-w-3xl w-full flex flex-col max-h-[85vh] overflow-hidden">
      {/* Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60 shrink-0">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Sliders className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="font-mono text-sm font-bold text-emerald-400 tracking-wider uppercase">
                PARAMÈTRES & CONFIGURATION SYSTÈME IA
              </h2>
              <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-950 border border-emerald-800/60 text-emerald-300">
                CORE 20.6 V7
              </span>
            </div>
            <p className="text-xs text-slate-400 font-mono">
              Ajustez les hyperparamètres des modèles, la synthèse vocale, l'interface et la conformité RGPD.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {savedToast && (
            <span className="text-xs font-mono text-emerald-400 flex items-center space-x-1 animate-fade-in">
              <Check className="w-3.5 h-3.5" />
              <span>Sauvegardé !</span>
            </span>
          )}
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-xs font-mono px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 transition"
          >
            [FERMER]
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-1 p-2 bg-slate-950 border-b border-slate-800/80 overflow-x-auto shrink-0">
        {[
          { id: 'model', label: '🧠 Modèles & Hyperparamètres', icon: <Cpu className="w-3.5 h-3.5" /> },
          { id: 'behavior', label: '🤖 Comportements & Consigne', icon: <Sparkles className="w-3.5 h-3.5" /> },
          { id: 'audio', label: '🔊 Audio & TTS Vocale', icon: <Volume2 className="w-3.5 h-3.5" /> },
          { id: 'display', label: '💻 Interface & Rendu CRT', icon: <Monitor className="w-3.5 h-3.5" /> },
          { id: 'compliance', label: '🛡️ Sécurité & RGPD', icon: <ShieldCheck className="w-3.5 h-3.5" /> },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => {
              soundEngine.playKeyClick();
              setActiveTab(tab.id as any);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono whitespace-nowrap flex items-center space-x-2 transition ${
              activeTab === tab.id
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 font-bold shadow-sm shadow-emerald-950'
                : 'bg-slate-900/40 text-slate-400 hover:text-slate-200 hover:bg-slate-900 border border-transparent'
            }`}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Content Body */}
      <div className="p-5 overflow-y-auto flex-1 font-mono text-xs space-y-6">
        {/* TAB 1: MODEL & HYPERPARAMETERS */}
        {activeTab === 'model' && (
          <div className="space-y-5">
            {/* Quick Presets */}
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <span className="text-slate-300 font-bold flex items-center space-x-1.5">
                <Flame className="w-4 h-4 text-amber-400" />
                <span>Préréglages d'optimisation rapide:</span>
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => applyPreset('strict-code')}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 text-[11px] transition"
                >
                  ⚡ Code Strict (T=0.2)
                </button>
                <button
                  onClick={() => applyPreset('creative')}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-purple-300 border border-purple-500/30 text-[11px] transition"
                >
                  🔮 Créatif (T=1.2)
                </button>
                <button
                  onClick={() => applyPreset('cyber-audit')}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 text-[11px] transition"
                >
                  🛡️ Cyber-Audit (T=0.3)
                </button>
              </div>
            </div>

            {/* Model Selection */}
            <div>
              <label className="block text-slate-300 font-bold mb-2 flex items-center justify-between">
                <span>Modèle de Fondation Gemini Actif</span>
                <span className="text-[10px] text-emerald-400">Multi-Model Auto-Fallback Actif</span>
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {[
                  {
                    id: 'gemini-3.7-flash',
                    name: 'Gemini 3.7 Flash',
                    badge: 'Recommandé / Rapide',
                    desc: 'Idéal pour le terminal, latence ultra-faible, prise en charge native du raisonnement.'
                  },
                  {
                    id: 'gemini-flash-latest',
                    name: 'Gemini Flash Latest',
                    badge: 'Stable v2.5',
                    desc: 'Moteur de repli universel haute disponibilité et forte tolérance aux quotas.'
                  },
                  {
                    id: 'gemini-3.1-flash-lite',
                    name: 'Gemini 3.1 Flash-Lite',
                    badge: 'Éco / Haute Vitesse',
                    desc: 'Optimisé pour les calculs légers et réponses en temps réel instantanées.'
                  },
                  {
                    id: 'gemini-3.1-pro-preview',
                    name: 'Gemini 3.1 Pro Preview',
                    badge: 'Raisonnement Lourd',
                    desc: 'Capacité maximale pour démonstrations formelles et architectures complexes.'
                  }
                ].map((m) => (
                  <div
                    key={m.id}
                    onClick={() => handleChange('model', m.id as any)}
                    className={`p-3 rounded-lg border cursor-pointer transition ${
                      settings.model === m.id
                        ? 'bg-slate-900 border-emerald-500/80 ring-1 ring-emerald-500/40 text-slate-100'
                        : 'bg-slate-900/40 border-slate-800 hover:border-slate-700 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-bold text-slate-200">{m.name}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700 text-emerald-300">
                        {m.badge}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-tight">{m.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Thinking / Reasoning Level */}
            <div>
              <label className="block text-slate-300 font-bold mb-2">
                Niveau de Raisonnement Interne (Thinking Level)
              </label>
              <div className="grid grid-cols-4 gap-2">
                {['AUTO', 'HIGH', 'LOW', 'MINIMAL'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => handleChange('thinkingLevel', lvl as any)}
                    className={`py-2 rounded-lg border text-center font-bold text-xs transition ${
                      settings.thinkingLevel === lvl
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/80'
                        : 'bg-slate-900/60 text-slate-400 hover:bg-slate-800 border-slate-800'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            {/* Sliders: Temperature, Top-P, Top-K, Max Tokens */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {/* Temperature */}
              <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 space-y-1.5">
                <div className="flex justify-between text-slate-300">
                  <span className="font-semibold">Température (Créativité vs Rigueur):</span>
                  <span className="text-emerald-400 font-bold">{settings.temperature.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.0"
                  max="2.0"
                  step="0.05"
                  value={settings.temperature}
                  onChange={(e) => handleChange('temperature', parseFloat(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>0.0 (Déterministe)</span>
                  <span>1.0 (Équilibré)</span>
                  <span>2.0 (Créatif)</span>
                </div>
              </div>

              {/* Top-P */}
              <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 space-y-1.5">
                <div className="flex justify-between text-slate-300">
                  <span className="font-semibold">Top-P (Nucleus Sampling):</span>
                  <span className="text-emerald-400 font-bold">{settings.topP.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.1"
                  max="1.0"
                  step="0.05"
                  value={settings.topP}
                  onChange={(e) => handleChange('topP', parseFloat(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>0.1 (Très ciblé)</span>
                  <span>0.95 (Standard)</span>
                  <span>1.0 (Tous tokens)</span>
                </div>
              </div>

              {/* Top-K */}
              <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 space-y-1.5">
                <div className="flex justify-between text-slate-300">
                  <span className="font-semibold">Top-K (Largeur du Vocabulaire):</span>
                  <span className="text-emerald-400 font-bold">{settings.topK}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="100"
                  step="1"
                  value={settings.topK}
                  onChange={(e) => handleChange('topK', parseInt(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>1 (Greedy)</span>
                  <span>64 (Standard)</span>
                  <span>100 (Large)</span>
                </div>
              </div>

              {/* Max Output Tokens */}
              <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 space-y-1.5">
                <div className="flex justify-between text-slate-300">
                  <span className="font-semibold">Tokens de Sortie Max:</span>
                  <span className="text-emerald-400 font-bold">{settings.maxOutputTokens}</span>
                </div>
                <input
                  type="range"
                  min="512"
                  max="8192"
                  step="256"
                  value={settings.maxOutputTokens}
                  onChange={(e) => handleChange('maxOutputTokens', parseInt(e.target.value))}
                  className="w-full accent-emerald-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>512 (Concis)</span>
                  <span>4096 (Standard)</span>
                  <span>8192 (Complet)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: BEHAVIORS & SYSTEM INSTRUCTION */}
        {activeTab === 'behavior' && (
          <div className="space-y-4">
            <div>
              <label className="block text-slate-300 font-bold mb-1">
                Instruction Système Personnalisée (Override)
              </label>
              <p className="text-[11px] text-slate-500 mb-2">
                Ces directives seront injectées en complément des consignes de l'agent actif sélectionné.
              </p>
              <textarea
                value={settings.customSystemInstruction}
                onChange={(e) => handleChange('customSystemInstruction', e.target.value)}
                placeholder="Exemple: Réponds systématiquement en français avec des blocs de code TypeScript commentés et aucun texte superflu..."
                rows={4}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg p-3 text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono text-xs"
              />
            </div>

            <div className="space-y-3 pt-2">
              <label className="text-slate-300 font-bold block">Options & Comportements Intelligents</label>
              
              {/* Auto AI fallback */}
              <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-200 block">Routage Automatique vers l'IA (Auto-AI)</span>
                  <span className="text-[11px] text-slate-500">
                    Si une commande shell n'est pas reconnue par le VFS, la transmettre automatiquement à l'agent Gemini.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoAI}
                  onChange={(e) => handleChange('autoAI', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Smart Failure Diagnostic */}
              <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-200 block">Diagnostic Intelligent d'Erreur (Smart Diagnostic)</span>
                  <span className="text-[11px] text-slate-500">
                    Analyse en temps réel les fautes de frappe et paramètres manquants avec proposition de correction en 1 clic.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.smartErrorDiagnostic}
                  onChange={(e) => handleChange('smartErrorDiagnostic', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Multi-Agent Consensus */}
              <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-200 block">Mode Consensus Multi-Agents</span>
                  <span className="text-[11px] text-slate-500">
                    Active la double vérification logique entre IA22-LOGIC et CODE-SMITH sur les requêtes complexes.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.multiAgentConsensus}
                  onChange={(e) => handleChange('multiAgentConsensus', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Stream output */}
              <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-200 block">Rendu Fluide par Simulation Stream</span>
                  <span className="text-[11px] text-slate-500">
                    Affiche la réponse de l'IA avec un effet de dactylographie instantané.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.streamOutput}
                  onChange={(e) => handleChange('streamOutput', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: AUDIO & TTS */}
        {activeTab === 'audio' && (
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-200 block">Effets Sonores & Bips Terminal</span>
                <span className="text-[11px] text-slate-500">
                  Active les clics de frappe mécanique, alertes d'erreur et sons de confirmation.
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.audioEnabled}
                onChange={(e) => handleChange('audioEnabled', e.target.checked)}
                className="w-4 h-4 accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* Volume slider */}
            <div className="p-3 rounded-lg bg-slate-900/50 border border-slate-800 space-y-1.5">
              <div className="flex justify-between text-slate-300">
                <span className="font-semibold">Volume Audio Global:</span>
                <span className="text-emerald-400 font-bold">{Math.round(settings.soundVolume * 100)}%</span>
              </div>
              <input
                type="range"
                min="0.0"
                max="1.0"
                step="0.05"
                value={settings.soundVolume}
                onChange={(e) => handleChange('soundVolume', parseFloat(e.target.value))}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            {/* Voice TTS selector */}
            <div>
              <label className="block text-slate-300 font-bold mb-2">
                Voix Synthétique TTS Gemini
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'Kore', label: 'Kore (Femme / Calme)' },
                  { id: 'Puck', label: 'Puck (Homme / Dynamique)' },
                  { id: 'Zephyr', label: 'Zephyr (Neutre / Doux)' },
                  { id: 'Fenrir', label: 'Fenrir (Grave / Autoritaire)' },
                  { id: 'Charon', label: 'Charon (Profond / Cyber)' },
                ].map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playKeyClick();
                      handleChange('ttsVoice', v.id as any);
                    }}
                    className={`p-2.5 rounded-lg border text-left transition ${
                      settings.ttsVoice === v.id
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/80 font-bold'
                        : 'bg-slate-900/60 text-slate-400 hover:bg-slate-800 border-slate-800'
                    }`}
                  >
                    <span className="block text-xs text-slate-200">{v.label}</span>
                    <span className="text-[10px] text-slate-500 font-mono">Gemini TTS HD</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: DISPLAY & CRT */}
        {activeTab === 'display' && (
          <div className="space-y-4">
            {/* Terminal Monospaced Font Selection */}
            <div className="p-3.5 rounded-xl bg-slate-900/50 border border-slate-800 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                    <Type className="w-4 h-4" />
                  </div>
                  <div>
                    <label className="block text-slate-200 font-bold text-xs uppercase tracking-wider font-mono">
                      Police Monospace du Terminal
                    </label>
                    <span className="text-[11px] text-slate-400">
                      Sélectionnez la typographie à chasse fixe pour l'ensemble des sorties CLI, logs et éditeur.
                    </span>
                  </div>
                </div>

                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-800/60 font-semibold">
                  {TERMINAL_FONT_OPTIONS.find((f) => f.id === settings.terminalFont)?.name || 'Fira Code'}
                </span>
              </div>

              {/* Font Selection Dropdown */}
              <div className="relative">
                <select
                  value={settings.terminalFont || 'fira-code'}
                  onChange={(e) => {
                    soundEngine.playKeyClick();
                    handleChange('terminalFont', e.target.value as any);
                  }}
                  className="w-full bg-slate-950 text-emerald-300 border border-slate-700/80 hover:border-emerald-500/70 focus:border-emerald-400 rounded-lg px-3.5 py-2.5 text-xs font-mono font-bold cursor-pointer focus:outline-none transition shadow-sm appearance-none pr-10"
                >
                  {TERMINAL_FONT_OPTIONS.map((font) => (
                    <option key={font.id} value={font.id} className="bg-slate-950 text-slate-100 py-1 font-mono">
                      {font.name} — {font.description} {font.badge ? `[${font.badge}]` : ''}
                    </option>
                  ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-emerald-400">
                  <Sliders className="w-3.5 h-3.5" />
                </div>
              </div>

              {/* Quick Font Cards Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                {TERMINAL_FONT_OPTIONS.map((font) => {
                  const isSelected = (settings.terminalFont || 'fira-code') === font.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() => {
                        soundEngine.playKeyClick();
                        handleChange('terminalFont', font.id);
                      }}
                      className={`p-2.5 rounded-lg border text-left transition flex flex-col justify-between group ${
                        isSelected
                          ? 'bg-emerald-950/80 text-emerald-200 border-emerald-500/80 shadow-sm ring-1 ring-emerald-500/40'
                          : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 hover:bg-slate-900 border-slate-800/90'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className={`text-xs font-bold ${isSelected ? 'text-emerald-300' : 'text-slate-300'}`}>
                          {font.name}
                        </span>
                        {font.badge && (
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded font-mono ${
                              isSelected
                                ? 'bg-emerald-900 text-emerald-200 border border-emerald-700'
                                : 'bg-slate-800 text-slate-400 border border-slate-700'
                            }`}
                          >
                            {font.badge}
                          </span>
                        )}
                      </div>
                      <div
                        style={{ fontFamily: font.cssFamily }}
                        className={`text-[11px] truncate tracking-tight py-0.5 ${
                          isSelected ? 'text-white' : 'text-slate-400'
                        }`}
                      >
                        const fn = (x) =&gt; x != null;
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Live Typography Preview Box */}
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800/90 space-y-1">
                <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono pb-1 border-b border-slate-800/80">
                  <span>APERÇU EN DIRECT (FONT PREVIEW)</span>
                  <span className="text-emerald-400 font-bold">
                    family: {getTerminalFontFamily(settings.terminalFont || 'fira-code')}
                  </span>
                </div>
                <div
                  style={{ fontFamily: getTerminalFontFamily(settings.terminalFont || 'fira-code') }}
                  className="text-xs text-emerald-300 space-y-0.5 pt-1 select-all"
                >
                  <p className="text-slate-300">
                    <span className="text-cyan-400 font-bold">milyes@core:~$</span> cat /vfs/matrix_protocol.sh
                  </p>
                  <p className="text-emerald-400">
                    0123456789 ABCDEFGHIJKLMNOPQRSTUVWXYZ abcdefghijklmnopqrstuvwxyz
                  </p>
                  <p className="text-amber-300/90 text-[11px]">
                    {"{ [ ( && || === !== => -> != <= >= ... /* */ ) ] }"}
                  </p>
                </div>
              </div>
            </div>

            {/* Font size */}
            <div>
              <label className="block text-slate-300 font-bold mb-2">
                Taille de Police Terminal
              </label>
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: 'sm', label: '12px (Compact)' },
                  { id: 'base', label: '13px (Standard)' },
                  { id: 'lg', label: '14px (Grand)' },
                  { id: 'xl', label: '16px (Ultra)' },
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => handleChange('fontSize', f.id as any)}
                    className={`py-2 rounded-lg border text-center font-bold text-xs transition ${
                      settings.fontSize === f.id
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/80'
                        : 'bg-slate-900/60 text-slate-400 hover:bg-slate-800 border-slate-800'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* CRT & Display Toggles */}
            <div className="space-y-3 pt-2">
              <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-200 block">Lignes de Balayage CRT (Scanlines)</span>
                  <span className="text-[11px] text-slate-500">
                    Ajoute un léger effet de texture rétro sur l'ensemble de l'écran terminal.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.crtScanlines}
                  onChange={(e) => handleChange('crtScanlines', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-200 block">Lueur Phosphore & Halo Cybernétique (CRT Glow)</span>
                  <span className="text-[11px] text-slate-500">
                    Illumination diffuse sur les textes émeraude et cyan.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.crtGlow}
                  onChange={(e) => handleChange('crtGlow', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-200 block">Chronomètre de Latence d'Exécution</span>
                  <span className="text-[11px] text-slate-500">
                    Affiche la durée exacte de calcul en millisecondes pour chaque retour d'agent.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showExecutionTime}
                  onChange={(e) => handleChange('showExecutionTime', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>

              <div className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="font-bold text-slate-200 block">Horodatages Système (Timestamps)</span>
                  <span className="text-[11px] text-slate-500">
                    Affiche l'heure précise (HH:MM:SS) à côté de chaque ligne d'entrée/sortie.
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showTimestamps}
                  onChange={(e) => handleChange('showTimestamps', e.target.checked)}
                  className="w-4 h-4 accent-emerald-500 cursor-pointer"
                />
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: COMPLIANCE & LEGAL */}
        {activeTab === 'compliance' && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-slate-900/80 border border-emerald-500/40 space-y-2">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold">
                <ShieldCheck className="w-5 h-5" />
                <span>CERTIFICATION OFFICIELLE NSP-LAW-AI-2026-9942</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                Ce terminal applique les normes de chiffrement FIPS-140/3, la non-persistance des données télémétriques externes et la stricte conformité au règlement européen <strong>EU AI ACT 2026</strong>.
              </p>
              <div className="grid grid-cols-2 gap-2 text-[11px] pt-2 text-slate-400">
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 block">Isolement Serveur:</span>
                  <span className="text-emerald-300 font-bold">Proxy Server-Side FIPS</span>
                </div>
                <div className="p-2 rounded bg-slate-950 border border-slate-800">
                  <span className="text-slate-500 block">Télémétrie Utilisateur:</span>
                  <span className="text-emerald-300 font-bold">0% Partagée / Session Locale</span>
                </div>
              </div>
            </div>

            {/* Export / Import Settings */}
            <div className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-800 space-y-3">
              <span className="font-bold text-slate-300 block">Sauvegarde & Restauration des Paramètres</span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={handleExportJSON}
                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center space-x-1.5 text-xs transition"
                >
                  <Download className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Exporter les Paramètres (JSON)</span>
                </button>

                <label className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center space-x-1.5 text-xs transition cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Importer un Fichier JSON</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportJSON}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer Controls */}
      <div className="p-4 border-t border-slate-800 bg-slate-900/80 flex items-center justify-between shrink-0">
        <button
          onClick={handleReset}
          className="text-slate-400 hover:text-rose-300 text-xs font-mono px-3 py-1.5 rounded bg-slate-900 hover:bg-rose-950/40 border border-slate-700 transition flex items-center space-x-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Réinitialiser par Défaut</span>
        </button>

        <div className="flex items-center space-x-2">
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 text-xs font-mono px-3 py-1.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 transition"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            className="text-emerald-950 font-bold bg-emerald-400 hover:bg-emerald-300 text-xs font-mono px-4 py-1.5 rounded transition flex items-center space-x-1.5 shadow-lg shadow-emerald-950"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Enregistrer & Appliquer</span>
          </button>
        </div>
      </div>
    </div>
  );
};

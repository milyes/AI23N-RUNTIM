import React, { useState, useEffect } from 'react';
import { Play, Square, Circle, Plus, Trash2, Edit2, Copy, Check, X, Keyboard, Sparkles, Terminal, Download, Upload, Clock, Flame, ShieldAlert, FileCode } from 'lucide-react';
import {
  Macro,
  getMacros,
  addOrUpdateMacro,
  deleteMacro,
  startMacroRecording,
  stopMacroRecording,
  cancelMacroRecording,
  isMacroRecording,
  getRecordingState,
  RecordingState
} from '../lib/macroStore';
import { soundEngine } from '../lib/audio';

interface MacroRecorderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRunMacro?: (macro: Macro) => void;
  onExecuteMacroCommands?: (commands: string[], macroName: string) => void;
  recordingState?: RecordingState;
  onRecordingChange?: (state: RecordingState) => void;
}

export const MacroRecorderModal: React.FC<MacroRecorderModalProps> = ({
  isOpen,
  onClose,
  onRunMacro,
  onExecuteMacroCommands,
  recordingState: passedRecordingState,
  onRecordingChange,
}) => {
  const [macros, setMacros] = useState<Macro[]>([]);
  const [activeTab, setActiveTab] = useState<'list' | 'create' | 'edit'>('list');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [importText, setImportText] = useState('');
  const [showImportBox, setShowImportBox] = useState(false);
  const [localRecordingState, setLocalRecordingState] = useState<RecordingState>(getRecordingState());

  const recordingState = passedRecordingState || localRecordingState;

  const updateRecordingState = (newState: RecordingState) => {
    setLocalRecordingState(newState);
    if (onRecordingChange) {
      onRecordingChange(newState);
    }
  };

  // New/Edit macro form
  const [editingMacroId, setEditingMacroId] = useState<string | null>(null);
  const [macroName, setMacroName] = useState('');
  const [macroDesc, setMacroDesc] = useState('');
  const [macroHotkey, setMacroHotkey] = useState('');
  const [macroCommandsRaw, setMacroCommandsRaw] = useState('');
  const [isCapturingKey, setIsCapturingKey] = useState(false);

  // Load macros on open
  useEffect(() => {
    if (isOpen) {
      setMacros(getMacros());
    }
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isCapturingKey) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, isCapturingKey]);

  // Key capture handler for hotkey input
  useEffect(() => {
    if (!isCapturingKey) return;

    const handleKeyCapture = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === 'Escape') {
        setIsCapturingKey(false);
        return;
      }

      const parts: string[] = [];
      if (e.ctrlKey) parts.push('Ctrl');
      if (e.altKey) parts.push('Alt');
      if (e.shiftKey) parts.push('Shift');
      if (e.metaKey) parts.push('Meta');

      const keyName = e.key.toUpperCase();
      if (!['CONTROL', 'ALT', 'SHIFT', 'META'].includes(keyName)) {
        parts.push(keyName.length === 1 ? keyName : keyName);
      }

      if (parts.length > 0) {
        const combo = parts.join('+');
        setMacroHotkey(combo);
        setIsCapturingKey(false);
        soundEngine.playSuccess();
      }
    };

    window.addEventListener('keydown', handleKeyCapture, true);
    return () => window.removeEventListener('keydown', handleKeyCapture, true);
  }, [isCapturingKey]);

  if (!isOpen) return null;

  const handleStartRecording = () => {
    soundEngine.playBeep();
    const nameToUse = macroName.trim() || `macro_${Date.now().toString().slice(-4)}`;
    const newState = startMacroRecording(nameToUse, macroDesc, macroHotkey);
    updateRecordingState(newState);
    onClose();
  };

  const handleStopRecording = () => {
    soundEngine.playSuccess();
    const savedMacro = stopMacroRecording();
    updateRecordingState(getRecordingState());
    if (savedMacro) {
      setMacros(getMacros());
    }
  };

  const handleCancelRecording = () => {
    soundEngine.playKeyClick();
    cancelMacroRecording();
    updateRecordingState(getRecordingState());
  };

  const handleExecute = (macro: Macro) => {
    soundEngine.playSuccess();
    if (onRunMacro) {
      onRunMacro(macro);
    } else if (onExecuteMacroCommands) {
      onExecuteMacroCommands(macro.commands, macro.name);
    }
    onClose();
  };

  const handleDelete = (id: string) => {
    soundEngine.playKeyClick();
    const updated = deleteMacro(id);
    setMacros(updated);
  };

  const handleStartEdit = (macro: Macro) => {
    setEditingMacroId(macro.id);
    setMacroName(macro.name);
    setMacroDesc(macro.description || '');
    setMacroHotkey(macro.triggerKey || '');
    setMacroCommandsRaw(macro.commands.join('\n'));
    setActiveTab('edit');
  };

  const handleSaveManualMacro = () => {
    if (!macroName.trim()) return;
    soundEngine.playSuccess();

    const cmdList = macroCommandsRaw
      .split('\n')
      .map(c => c.trim())
      .filter(c => c.length > 0);

    addOrUpdateMacro({
      id: editingMacroId || undefined,
      name: macroName,
      description: macroDesc,
      triggerKey: macroHotkey,
      commands: cmdList,
    });

    setMacros(getMacros());
    setActiveTab('list');
    setEditingMacroId(null);
    setMacroName('');
    setMacroDesc('');
    setMacroHotkey('');
    setMacroCommandsRaw('');
  };

  const handleCopyJson = (macro: Macro) => {
    navigator.clipboard.writeText(JSON.stringify(macro, null, 2));
    setCopiedId(macro.id);
    soundEngine.playSuccess();
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportAll = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(macros, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `milyes_macros_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    soundEngine.playSuccess();
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(importText);
      const items = Array.isArray(parsed) ? parsed : [parsed];
      items.forEach(m => {
        if (m.name && Array.isArray(m.commands)) {
          addOrUpdateMacro({
            name: m.name,
            description: m.description,
            triggerKey: m.triggerKey,
            commands: m.commands,
          });
        }
      });
      setMacros(getMacros());
      setShowImportBox(false);
      setImportText('');
      soundEngine.playSuccess();
    } catch (e) {
      soundEngine.playError();
      alert('Format JSON de macro invalide.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 font-mono select-none animate-in fade-in duration-200">
      <div className="bg-slate-950 border border-emerald-500/50 rounded-2xl shadow-2xl shadow-emerald-950/60 w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className={`p-2.5 rounded-xl border ${
              recordingState.isRecording 
                ? 'bg-rose-950 border-rose-500 text-rose-400 animate-pulse ring-2 ring-rose-500/50' 
                : 'bg-emerald-950 border-emerald-500/60 text-emerald-400 shadow-md ring-1 ring-emerald-500/30'
            }`}>
              {recordingState.isRecording ? <Circle className="w-5 h-5 fill-rose-500" /> : <Square className="w-5 h-5" />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-extrabold text-slate-100 tracking-wide">
                  MACRO RECORDER & ENREGISTREUR DE SÉQUENCES
                </h3>
                {recordingState.isRecording ? (
                  <span className="px-2 py-0.5 rounded text-[10px] font-extrabold bg-rose-950 border border-rose-500 text-rose-300 animate-pulse">
                    ENREGISTREMENT EN COURS ({recordingState.commands.length} LIGNES)
                  </span>
                ) : (
                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 border border-emerald-500/60 text-emerald-300">
                    {macros.length} MACROS SAUVEGARDÉES
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Enregistrez vos suites de commandes et déclenchez-les avec un raccourci clavier personnalisé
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
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Recording Banner if actively recording */}
        {recordingState.isRecording && (
          <div className="px-6 py-3 bg-rose-950/80 border-b border-rose-500/50 flex items-center justify-between">
            <div className="flex items-center space-x-3 text-xs text-rose-200">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
              <div>
                <strong>Macro en cours:</strong> <code className="text-rose-300">{recordingState.name}</code> ({recordingState.commands.length} commandes capturées)
                {recordingState.triggerKey && <span className="ml-2 text-rose-400">Raccourci: [{recordingState.triggerKey}]</span>}
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={handleStopRecording}
                className="px-3 py-1 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition flex items-center space-x-1.5 shadow-md"
              >
                <Square className="w-3.5 h-3.5 fill-white" />
                <span>TERMINER ET SAUVEGARDER</span>
              </button>
              <button
                onClick={handleCancelRecording}
                className="px-3 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs transition"
              >
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* Nav Tabs */}
        <div className="px-6 pt-3 bg-slate-900/40 border-b border-slate-800 flex items-center justify-between">
          <div className="flex space-x-2">
            <button
              onClick={() => { setActiveTab('list'); soundEngine.playKeyClick(); }}
              className={`px-4 py-2 text-xs font-bold rounded-t-lg transition border-t border-x ${
                activeTab === 'list'
                  ? 'bg-slate-950 border-slate-700 text-emerald-400 border-b-transparent'
                  : 'bg-slate-900/40 border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Mes Macros ({macros.length})
            </button>
            <button
              onClick={() => {
                setEditingMacroId(null);
                setMacroName('');
                setMacroDesc('');
                setMacroHotkey('');
                setMacroCommandsRaw('');
                setActiveTab('create');
                soundEngine.playKeyClick();
              }}
              className={`px-4 py-2 text-xs font-bold rounded-t-lg transition border-t border-x flex items-center space-x-1.5 ${
                activeTab === 'create' || activeTab === 'edit'
                  ? 'bg-slate-950 border-slate-700 text-emerald-400 border-b-transparent'
                  : 'bg-slate-900/40 border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{activeTab === 'edit' ? 'Éditer la Macro' : 'Nouvelle Macro / Enregistrer'}</span>
            </button>
          </div>

          <div className="flex items-center space-x-2 pb-2">
            <button
              onClick={handleExportAll}
              className="text-[11px] text-slate-400 hover:text-emerald-300 flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 transition"
              title="Exporter toutes les macros en JSON"
            >
              <Download className="w-3 h-3" />
              <span>Exporter JSON</span>
            </button>
            <button
              onClick={() => setShowImportBox(!showImportBox)}
              className="text-[11px] text-slate-400 hover:text-cyan-300 flex items-center space-x-1 px-2.5 py-1 rounded bg-slate-900 border border-slate-800 transition"
              title="Importer des macros JSON"
            >
              <Upload className="w-3 h-3" />
              <span>Importer</span>
            </button>
          </div>
        </div>

        {/* Import Box Drawer */}
        {showImportBox && (
          <div className="p-4 bg-slate-900/90 border-b border-slate-800 space-y-2 animate-in slide-in-from-top-2">
            <label className="text-xs font-bold text-cyan-400 block">
              COLLER UN CONTENU JSON DE MACRO(S) À IMPORTER
            </label>
            <textarea
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              placeholder="Collez le JSON exporté ici..."
              className="w-full h-24 bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-cyan-500"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowImportBox(false)}
                className="px-3 py-1 text-xs text-slate-400 hover:text-slate-200"
              >
                Annuler
              </button>
              <button
                onClick={handleImportJson}
                className="px-4 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold"
              >
                Valider l'importation
              </button>
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto scrollbar-thin flex-1 space-y-4">
          
          {/* TAB 1: MACRO LIST */}
          {activeTab === 'list' && (
            <div className="space-y-3">
              {macros.length === 0 ? (
                <div className="text-center py-12 text-slate-500 space-y-3 border border-dashed border-slate-800 rounded-xl">
                  <FileCode className="w-10 h-10 mx-auto text-slate-600" />
                  <p className="text-xs">Aucune macro enregistrée pour le moment.</p>
                  <button
                    onClick={() => setActiveTab('create')}
                    className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold"
                  >
                    Créer votre première Macro
                  </button>
                </div>
              ) : (
                macros.map((macro) => (
                  <div
                    key={macro.id}
                    className="p-4 rounded-xl bg-slate-900/70 border border-slate-800/90 hover:border-emerald-500/50 transition space-y-3 group"
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2.5">
                          <span className="text-sm font-extrabold text-emerald-300 font-mono">
                            {macro.name}
                          </span>
                          {macro.triggerKey && (
                            <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-500/60 text-emerald-400 text-[11px] font-bold shadow-sm flex items-center space-x-1">
                              <Keyboard className="w-3 h-3 text-emerald-400" />
                              <span>{macro.triggerKey}</span>
                            </span>
                          )}
                          <span className="text-[10px] px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800">
                            {macro.commands.length} étapes
                          </span>
                        </div>
                        <p className="text-xs text-slate-400">
                          {macro.description || 'Séquence automatique de commandes terminal'}
                        </p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleExecute(macro)}
                          className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center space-x-1.5 shadow-md shadow-emerald-950/50"
                          title="Exécuter la séquence immédiatement"
                        >
                          <Play className="w-3.5 h-3.5 fill-white" />
                          <span>LANCER</span>
                        </button>

                        <button
                          onClick={() => handleStartEdit(macro)}
                          className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition"
                          title="Éditer la macro"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>

                        <button
                          onClick={() => handleCopyJson(macro)}
                          className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800 transition"
                          title="Copier le JSON"
                        >
                          {copiedId === macro.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>

                        <button
                          onClick={() => handleDelete(macro.id)}
                          className="p-1.5 rounded-lg bg-slate-950 hover:bg-rose-950 text-slate-400 hover:text-rose-300 border border-slate-800 transition"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Command Steps Preview */}
                    <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 font-mono text-xs space-y-1">
                      <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mb-1">
                        Séquence des commandes :
                      </div>
                      {macro.commands.map((cmd, idx) => (
                        <div key={idx} className="text-slate-300 flex items-center space-x-2">
                          <span className="text-slate-600 w-4 text-right text-[10px]">{idx + 1}.</span>
                          <span className="text-emerald-400">$</span>
                          <span className="text-slate-200">{cmd}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500">
                      <span>Exécutée {macro.runCount} fois</span>
                      <span>Dernière modif : {macro.updatedAt}</span>
                    </div>

                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 2: CREATE / EDIT FORM */}
          {(activeTab === 'create' || activeTab === 'edit') && (
            <div className="space-y-4">
              
              {/* Live Record Start Block */}
              {!recordingState.isRecording && activeTab === 'create' && (
                <div className="p-4 rounded-xl bg-gradient-to-r from-rose-950/60 via-slate-900 to-emerald-950/60 border border-rose-500/40 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <div className="text-xs font-extrabold text-rose-300 flex items-center space-x-1.5">
                        <Circle className="w-3.5 h-3.5 fill-rose-500 text-rose-500 animate-pulse" />
                        <span>OPTION 1 : ENREGISTRER EN DIRECT DANS LE TERMINAL</span>
                      </div>
                      <p className="text-xs text-slate-400">
                        Cliquez ci-dessous pour capturer directement vos prochaines commandes tapées dans le terminal.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleStartRecording}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition flex items-center space-x-2 shadow-lg shadow-rose-950/60"
                    >
                      <Circle className="w-3.5 h-3.5 fill-white" />
                      <span>DÉMARRER L'ENREGISTREMENT</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="border-t border-slate-800 pt-2">
                <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider mb-3">
                  {editingMacroId ? 'ÉDITER LA MACRO MANUELLEMENT' : 'OPTION 2 : CRÉATION MANUELLE DE SÉQUENCE'}
                </h4>

                <div className="space-y-3">
                  
                  {/* Name & Hotkey */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-bold text-slate-300 mb-1 block">
                        NOM DE LA MACRO (Identifiant)
                      </label>
                      <input
                        type="text"
                        value={macroName}
                        onChange={(e) => setMacroName(e.target.value)}
                        placeholder="ex: sys_audit_quick"
                        className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-300 mb-1 block">
                        RACCOURCI CLAVIER HOTKEY
                      </label>
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={macroHotkey}
                          onChange={(e) => setMacroHotkey(e.target.value)}
                          placeholder="ex: Alt+1 ou Ctrl+Alt+M"
                          className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                        />
                        <button
                          type="button"
                          onClick={() => setIsCapturingKey(!isCapturingKey)}
                          className={`px-3 py-2 rounded-lg border text-xs font-bold shrink-0 transition flex items-center space-x-1 ${
                            isCapturingKey
                              ? 'bg-rose-950 border-rose-500 text-rose-300 animate-pulse'
                              : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          <Keyboard className="w-3.5 h-3.5" />
                          <span>{isCapturingKey ? 'Appuyez sur une touche...' : 'Capturer'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="text-xs font-bold text-slate-300 mb-1 block">
                      DESCRIPTION COURTE
                    </label>
                    <input
                      type="text"
                      value={macroDesc}
                      onChange={(e) => setMacroDesc(e.target.value)}
                      placeholder="ex: Bilan mémoire et audit rapide"
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>

                  {/* Commands Raw Textarea */}
                  <div>
                    <label className="text-xs font-bold text-slate-300 mb-1 block">
                      COMMANDES À ENCHAÎNER (Une commande par ligne)
                    </label>
                    <textarea
                      value={macroCommandsRaw}
                      onChange={(e) => setMacroCommandsRaw(e.target.value)}
                      placeholder="sysinfo&#10;ls -la&#10;top"
                      className="w-full h-36 bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono leading-relaxed"
                    />
                  </div>

                  <div className="flex justify-end space-x-2 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('list');
                        setEditingMacroId(null);
                      }}
                      className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-bold"
                    >
                      Annuler
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveManualMacro}
                      className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center space-x-1.5"
                    >
                      <Check className="w-4 h-4" />
                      <span>SAUVEGARDER LA MACRO</span>
                    </button>
                  </div>

                </div>
              </div>

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between">
          <div className="text-[11px] text-slate-500 flex items-center space-x-2">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Raccourcis globaux actifs : Appuyez sur [Alt+1], [Alt+2], [Alt+3] ou vos combinaisons personnalisées.</span>
          </div>

          <button
            onClick={() => {
              soundEngine.playKeyClick();
              onClose();
            }}
            className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-bold transition"
          >
            Fermer
          </button>
        </div>

      </div>
    </div>
  );
};

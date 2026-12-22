import React, { useState, useRef } from 'react';
import {
  X,
  Zap,
  Download,
  Upload,
  Plus,
  Trash2,
  Search,
  Check,
  Copy,
  RotateCcw,
  FileJson,
  Edit2,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  HardDrive
} from 'lucide-react';
import {
  exportAliasesToJson,
  importAliasesFromJson,
  resetAliasesToDefault,
  DEFAULT_ALIASES
} from '../lib/aliasStore';
import { vfsEngine } from '../lib/vfs';
import { soundEngine } from '../lib/audio';

interface AliasManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  aliases: Record<string, string>;
  onSetAlias: (name: string, command: string) => void;
  onRemoveAlias: (name: string) => void;
  onUpdateAllAliases: (newAliases: Record<string, string>) => void;
  currentDir?: string;
}

export const AliasManagerModal: React.FC<AliasManagerModalProps> = ({
  isOpen,
  onClose,
  aliases,
  onSetAlias,
  onRemoveAlias,
  onUpdateAllAliases,
  currentDir = '/home/milyes'
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [newName, setNewName] = useState('');
  const [newCommand, setNewCommand] = useState('');
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editVal, setEditVal] = useState('');

  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [saveToVfs, setSaveToVfs] = useState(true);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!isOpen) return null;

  const showStatus = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setStatusMessage({ type, text });
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const handleAddAlias = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanName = newName.trim().toLowerCase();
    const cleanCmd = newCommand.trim();

    if (!cleanName || !cleanCmd) {
      showStatus('Veuillez saisir un nom et une commande cible.', 'error');
      soundEngine.playError();
      return;
    }

    if (cleanName.includes(' ')) {
      showStatus('Le nom de l\'alias ne doit pas contenir d\'espaces.', 'error');
      soundEngine.playError();
      return;
    }

    onSetAlias(cleanName, cleanCmd);
    setNewName('');
    setNewCommand('');
    showStatus(`Alias '${cleanName}' -> '${cleanCmd}' ajouté avec succès !`, 'success');
    soundEngine.playSuccess();
  };

  const handleDeleteAlias = (name: string) => {
    onRemoveAlias(name);
    showStatus(`Alias '${name}' supprimé.`, 'info');
    soundEngine.playBeep();
  };

  const handleStartEdit = (key: string, val: string) => {
    setEditingKey(key);
    setEditVal(val);
  };

  const handleSaveEdit = (key: string) => {
    const cleanVal = editVal.trim();
    if (!cleanVal) {
      showStatus('La commande ne peut pas être vide.', 'error');
      soundEngine.playError();
      return;
    }

    onSetAlias(key, cleanVal);
    setEditingKey(null);
    setEditVal('');
    showStatus(`Alias '${key}' mis à jour.`, 'success');
    soundEngine.playSuccess();
  };

  const handleCopyAlias = (key: string, val: string) => {
    navigator.clipboard.writeText(`alias ${key}='${val}'`);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
    soundEngine.playSuccess();
  };

  const handleExportJson = () => {
    const res = exportAliasesToJson(aliases);
    if (res.success) {
      if (saveToVfs) {
        vfsEngine.write(currentDir, res.filename, res.jsonContent);
        showStatus(
          `Exporté vers '${res.filename}' (téléchargé & enregistré dans VFS: ${currentDir}).`,
          'success'
        );
      } else {
        showStatus(`Dictionnaire d'alias exporté avec succès (${res.count} alias).`, 'success');
      }
      soundEngine.playSuccess();
    } else {
      showStatus('Échec lors de l\'exportation JSON.', 'error');
      soundEngine.playError();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const res = importAliasesFromJson(content, aliases, importMode);
        if (res.success) {
          onUpdateAllAliases(res.updatedAliases);
          showStatus(res.message, 'success');
          soundEngine.playSuccess();
        } else {
          showStatus(res.message, 'error');
          soundEngine.playError();
        }
      }
    };
    reader.onerror = () => {
      showStatus('Erreur de lecture du fichier.', 'error');
      soundEngine.playError();
    };
    reader.readAsText(file);

    // Reset input
    e.target.value = '';
  };

  const handleResetDefaults = () => {
    if (window.confirm('Voulez-vous réinitialiser le dictionnaire d\'alias aux valeurs par défaut ?')) {
      const defaults = resetAliasesToDefault();
      onUpdateAllAliases(defaults);
      showStatus('Dictionnaire réinitialisé aux alias par défaut.', 'info');
      soundEngine.playSuccess();
    }
  };

  const filteredAliases = Object.entries(aliases).filter(
    ([k, v]) =>
      k.toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(v).toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-950/80 border-b border-slate-800">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100 flex items-center gap-2">
                Dictionnaire d'Alias Personnalisés
                <span className="px-2 py-0.5 text-[10px] uppercase font-mono font-bold bg-amber-950/80 border border-amber-600/40 text-amber-300 rounded-md">
                  JSON BACKUP & SHARE
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Gérez, sauvegardez, importez et exportez vos raccourcis de commandes au format JSON.
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              soundEngine.playBeep();
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-slate-200 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Toolbar & Quick Stats */}
        <div className="p-6 space-y-4 overflow-y-auto flex-1 font-mono text-xs">
          
          {/* Status Message Alert */}
          {statusMessage && (
            <div
              className={`p-3 rounded-xl border flex items-center space-x-3 animate-fadeIn ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
                  : statusMessage.type === 'error'
                  ? 'bg-rose-950/40 border-rose-800/60 text-rose-300'
                  : 'bg-blue-950/40 border-blue-800/60 text-blue-300'
              }`}
            >
              {statusMessage.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              {statusMessage.type === 'error' && <AlertCircle className="w-4 h-4 shrink-0" />}
              {statusMessage.type === 'info' && <Zap className="w-4 h-4 shrink-0" />}
              <span className="flex-1 font-sans text-xs font-medium">{statusMessage.text}</span>
            </div>
          )}

          {/* Action Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            <button
              onClick={handleExportJson}
              className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-slate-950 font-bold rounded-xl shadow-lg transition"
            >
              <Download className="w-4 h-4" />
              <span>Exporter en JSON</span>
            </button>

            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-bold rounded-xl transition"
            >
              <Upload className="w-4 h-4 text-emerald-400" />
              <span>Importer un Fichier JSON</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".json,application/json"
              className="hidden"
            />

            <div className="flex items-center justify-between px-3.5 py-2 bg-slate-950/60 border border-slate-800 rounded-xl text-slate-300">
              <span className="text-[11px] text-slate-400">Mode d'Import:</span>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => setImportMode('merge')}
                  className={`px-2 py-1 rounded text-[10px] font-bold ${
                    importMode === 'merge'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Fusionner les nouveaux alias avec les existants"
                >
                  Fusionner
                </button>
                <button
                  onClick={() => setImportMode('replace')}
                  className={`px-2 py-1 rounded text-[10px] font-bold ${
                    importMode === 'replace'
                      ? 'bg-rose-500 text-slate-100'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  title="Remplacer totalement le dictionnaire d'alias"
                >
                  Remplacer
                </button>
              </div>
            </div>

            <button
              onClick={handleResetDefaults}
              className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-slate-950/80 hover:bg-rose-950/40 text-slate-400 hover:text-rose-300 border border-slate-800 hover:border-rose-800/60 font-semibold rounded-xl transition"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Réinitialiser Défaults</span>
            </button>
          </div>

          {/* VFS Copy Sync Option */}
          <div className="flex items-center justify-between px-4 py-2.5 bg-slate-950/40 border border-slate-800/80 rounded-xl text-slate-300">
            <div className="flex items-center space-x-2">
              <HardDrive className="w-4 h-4 text-cyan-400" />
              <span className="text-xs">
                Enregistrer aussi une copie dans le système de fichiers VFS (<span className="text-cyan-300 font-mono">{currentDir}</span>) lors de l'exportation
              </span>
            </div>
            <input
              type="checkbox"
              checked={saveToVfs}
              onChange={(e) => setSaveToVfs(e.target.checked)}
              className="w-4 h-4 accent-amber-500 rounded cursor-pointer"
            />
          </div>

          {/* Add New Alias Form */}
          <form onSubmit={handleAddAlias} className="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl space-y-3">
            <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center space-x-2">
              <Plus className="w-4 h-4 text-amber-400" />
              <span>Créer un Nouvel Alias</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
              <div className="md:col-span-4">
                <input
                  type="text"
                  placeholder="Nom de l'alias (ex: ll, sys, gup)"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 focus:border-amber-500 text-slate-200 placeholder-slate-500 rounded-xl outline-none font-mono text-xs"
                />
              </div>
              <div className="md:col-span-6">
                <input
                  type="text"
                  placeholder="Commande cible (ex: ls -la, sysinfo, gdrive upload)"
                  value={newCommand}
                  onChange={(e) => setNewCommand(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 focus:border-amber-500 text-slate-200 placeholder-slate-500 rounded-xl outline-none font-mono text-xs"
                />
              </div>
              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full h-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl transition flex items-center justify-center space-x-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>Ajouter</span>
                </button>
              </div>
            </div>
          </form>

          {/* Search & List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2 text-slate-400">
                <FileJson className="w-4 h-4 text-amber-400" />
                <span className="font-bold text-slate-200">
                  Liste des Alias ({filteredAliases.length} / {Object.keys(aliases).length})
                </span>
              </div>

              {/* Search Bar */}
              <div className="relative w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  placeholder="Filtrer les alias..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-950 border border-slate-800 focus:border-slate-700 text-slate-200 text-xs rounded-xl outline-none"
                />
              </div>
            </div>

            {/* Alias Table */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden divide-y divide-slate-800/60 max-h-72 overflow-y-auto">
              {filteredAliases.length === 0 ? (
                <div className="p-8 text-center text-slate-500 font-sans text-xs">
                  Aucun alias ne correspond à votre recherche.
                </div>
              ) : (
                filteredAliases.map(([key, val]) => (
                  <div
                    key={key}
                    className="p-3 flex items-center justify-between hover:bg-slate-900/60 transition group"
                  >
                    <div className="flex items-center space-x-3 flex-1 min-w-0 pr-4">
                      <span className="px-2.5 py-1 bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono font-bold rounded-lg shrink-0">
                        {key}
                      </span>
                      <span className="text-slate-600 font-bold shrink-0">➔</span>

                      {editingKey === key ? (
                        <div className="flex items-center space-x-2 flex-1">
                          <input
                            type="text"
                            value={editVal}
                            onChange={(e) => setEditVal(e.target.value)}
                            className="flex-1 px-2.5 py-1 bg-slate-900 border border-amber-500 text-slate-100 rounded-lg text-xs outline-none font-mono"
                            autoFocus
                          />
                          <button
                            onClick={() => handleSaveEdit(key)}
                            className="p-1 text-emerald-400 hover:bg-emerald-950/40 rounded transition"
                            title="Enregistrer"
                          >
                            <Check className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setEditingKey(null)}
                            className="p-1 text-slate-500 hover:bg-slate-800 rounded transition"
                            title="Annuler"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <code className="text-slate-300 font-mono text-xs truncate bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800/60 flex-1">
                          {val}
                        </code>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center space-x-1 opacity-90 group-hover:opacity-100 transition shrink-0">
                      <button
                        onClick={() => handleCopyAlias(key, String(val))}
                        className="p-1.5 text-slate-400 hover:text-amber-400 rounded-lg hover:bg-slate-800 transition"
                        title="Copier la définition d'alias"
                      >
                        {copiedKey === key ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {editingKey !== key && (
                        <button
                          onClick={() => handleStartEdit(key, String(val))}
                          className="p-1.5 text-slate-400 hover:text-blue-400 rounded-lg hover:bg-slate-800 transition"
                          title="Modifier la commande cible"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <button
                        onClick={() => handleDeleteAlias(key)}
                        className="p-1.5 text-slate-400 hover:text-rose-400 rounded-lg hover:bg-slate-800 transition"
                        title="Supprimer cet alias"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-3.5 bg-slate-950/90 border-t border-slate-800 font-mono text-xs text-slate-400">
          <div className="flex items-center space-x-2 text-[11px]">
            <HelpCircle className="w-3.5 h-3.5 text-amber-400" />
            <span>CLI Usage: <code className="text-amber-300">alias export</code> | <code className="text-amber-300">alias import &lt;file.json&gt;</code></span>
          </div>
          <button
            onClick={() => {
              soundEngine.playBeep();
              onClose();
            }}
            className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold rounded-xl transition"
          >
            Fermer
          </button>
        </div>

      </div>
    </div>
  );
};

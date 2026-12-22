import React, { useState, useMemo, useEffect } from 'react';
import {
  Download,
  X,
  FileText,
  Eye,
  Search,
  Package,
  Check,
  Copy,
  Save,
  RotateCcw,
  Plus,
  HardDrive,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { vfsEngine, VFSStorageStats } from '../lib/vfs';
import { downloadBlob } from '../lib/exportSession';
import { soundEngine } from '../lib/audio';

interface FileDownloaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDir: string;
}

export const FileDownloaderModal: React.FC<FileDownloaderModalProps> = ({
  isOpen,
  onClose,
  currentDir,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilePath, setSelectedFilePath] = useState<string | null>(null);
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [showNewFileDialog, setShowNewFileDialog] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [newFileContent, setNewFileContent] = useState('');
  const [newFileError, setNewFileError] = useState<string | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Subscribe to VFS events to auto-refresh whenever files are modified
  useEffect(() => {
    if (!isOpen) return;
    const unsubscribe = vfsEngine.subscribe(() => {
      setRefreshTrigger((prev) => prev + 1);
    });
    return unsubscribe;
  }, [isOpen]);

  // Retrieve storage statistics
  const storageStats: VFSStorageStats = useMemo(() => {
    return vfsEngine.getStorageUsage();
  }, [isOpen, refreshTrigger]);

  // Retrieve all files in VFS
  const allFiles = useMemo(() => {
    return vfsEngine.getAllFiles('/');
  }, [isOpen, refreshTrigger]);

  // Filtered files list based on search query
  const filteredFiles = useMemo(() => {
    if (!searchQuery.trim()) return allFiles;
    const q = searchQuery.toLowerCase();
    return allFiles.filter(
      (f) => f.path.toLowerCase().includes(q) || f.node.name.toLowerCase().includes(q)
    );
  }, [allFiles, searchQuery]);

  // Active selected file details
  const activeFile = useMemo(() => {
    if (!selectedFilePath) return filteredFiles[0] || null;
    return allFiles.find((f) => f.path === selectedFilePath) || null;
  }, [selectedFilePath, filteredFiles, allFiles]);

  if (!isOpen) return null;

  const handleDownloadSingle = (filename: string, content?: string) => {
    if (!content) content = '';
    downloadBlob(filename, content);
    soundEngine.playSuccess();
  };

  const handleDownloadAllPackage = () => {
    const archive = vfsEngine.exportVfsArchive();
    if (archive.success) {
      downloadBlob(archive.filename, archive.jsonString, 'application/json');
      soundEngine.playSuccess();
    }
  };

  const handleManualSave = () => {
    const res = vfsEngine.saveToStorage();
    if (res.success) {
      setSaveSuccessMsg(`Arborescence VFS (${res.fileCount} fichiers) sauvegardée dans localStorage!`);
      soundEngine.playSuccess();
      setTimeout(() => setSaveSuccessMsg(null), 3000);
    }
  };

  const handleCreateFile = () => {
    if (!newFileName.trim()) {
      setNewFileError('Le nom du fichier est requis.');
      return;
    }
    const cleanName = newFileName.trim();
    const targetDir = currentDir || '/home/milyes';
    const writeRes = vfsEngine.write(targetDir, cleanName, newFileContent);
    if (!writeRes.success) {
      setNewFileError(writeRes.error || 'Erreur lors de la création du fichier.');
      return;
    }

    soundEngine.playSuccess();
    const fullCreatedPath = targetDir === '/' ? `/${cleanName}` : `${targetDir}/${cleanName}`;
    setSelectedFilePath(fullCreatedPath);
    setShowNewFileDialog(false);
    setNewFileName('');
    setNewFileContent('');
    setNewFileError(null);
    setSaveSuccessMsg(`Fichier '${cleanName}' créé et persisté dans localStorage!`);
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  const handleResetDefaults = () => {
    vfsEngine.resetToDefaults();
    soundEngine.playSuccess();
    setShowResetConfirm(false);
    setSaveSuccessMsg('VFS réinitialisé aux fichiers par défaut d\'usine.');
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  const handleCopyContent = (content?: string) => {
    if (!content) return;
    navigator.clipboard.writeText(content);
    setCopiedSuccess(true);
    soundEngine.playKeyClick();
    setTimeout(() => setCopiedSuccess(false), 2000);
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-mono select-none animate-in fade-in duration-200">
      <div className="bg-slate-950 border border-cyan-500/40 rounded-xl shadow-2xl w-full max-w-4xl overflow-hidden flex flex-col h-[85vh]">
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-cyan-950 border border-cyan-800/80 text-cyan-400">
              <Download className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                <span>GESTIONNAIRE & PERSISTANCE VFS</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-cyan-950 text-cyan-400 border border-cyan-800">
                  {allFiles.length} FICHIERS
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 flex items-center space-x-1">
                  <HardDrive className="w-3 h-3 text-emerald-400 inline" />
                  <span>LOCALSTORAGE ACTIF</span>
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Explorez, créez, sauvegardez et persistez vos fichiers virtuels de session
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowNewFileDialog(true)}
              className="px-3 py-1.5 rounded-lg bg-emerald-950 hover:bg-emerald-900 text-emerald-300 border border-emerald-800 text-xs font-bold transition flex items-center space-x-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Nouveau Fichier</span>
            </button>

            <button
              onClick={handleManualSave}
              className="px-3 py-1.5 rounded-lg bg-blue-950 hover:bg-blue-900 text-blue-300 border border-blue-800 text-xs font-bold transition flex items-center space-x-1.5 shadow-sm"
              title="Sauvegarder immédiatement l'arborescence VFS dans localStorage"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Sauvegarder VFS</span>
            </button>

            <button
              onClick={handleDownloadAllPackage}
              className="px-3 py-1.5 rounded-lg bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-800 text-xs font-bold transition flex items-center space-x-1.5 hidden sm:flex"
            >
              <Package className="w-3.5 h-3.5" />
              <span>Exporter Archive (.json)</span>
            </button>

            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onClose();
              }}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-slate-100 border border-slate-800 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Success / Feedback Toast Banner */}
        {saveSuccessMsg && (
          <div className="bg-emerald-950/90 border-b border-emerald-500/50 px-4 py-2 flex items-center justify-between text-xs text-emerald-300 animate-in fade-in">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{saveSuccessMsg}</span>
            </div>
            <span className="text-[10px] text-emerald-400/80 font-mono">Persisté en LocalStorage</span>
          </div>
        )}

        {/* Inline New File Modal / Overlay */}
        {showNewFileDialog && (
          <div className="bg-slate-900 border-b border-emerald-500/40 p-4 animate-in fade-in space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-emerald-400 flex items-center space-x-2">
                <Plus className="w-4 h-4" />
                <span>CRÉER UN NOUVEAU FICHIER VIRTUEL PERSISTANT</span>
              </h4>
              <button
                onClick={() => setShowNewFileDialog(false)}
                className="text-slate-400 hover:text-slate-200 text-xs"
              >
                Annuler
              </button>
            </div>
            {newFileError && (
              <p className="text-rose-400 text-xs">{newFileError}</p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 block mb-1">Nom du fichier :</label>
                <input
                  type="text"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="ex: notes.txt, test.py, script.sh"
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[10px] text-slate-400 block mb-1">Contenu texte :</label>
                <textarea
                  value={newFileContent}
                  onChange={(e) => setNewFileContent(e.target.value)}
                  rows={2}
                  placeholder="Contenu initial du fichier virtuel..."
                  className="w-full px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-emerald-500 font-mono resize-none"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-1">
              <button
                onClick={() => setShowNewFileDialog(false)}
                className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs transition"
              >
                Fermer
              </button>
              <button
                onClick={handleCreateFile}
                className="px-4 py-1 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center space-x-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Créer et Sauvegarder</span>
              </button>
            </div>
          </div>
        )}

        {/* Reset Confirmation Overlay */}
        {showResetConfirm && (
          <div className="bg-rose-950/90 border-b border-rose-500/50 p-4 animate-in fade-in space-y-2">
            <div className="flex items-center space-x-2 text-rose-300 text-xs font-bold">
              <AlertTriangle className="w-4 h-4 text-rose-400" />
              <span>Confirmer la réinitialisation du VFS à l'état d'usine ?</span>
            </div>
            <p className="text-[11px] text-rose-200/90">
              Tous les fichiers et modifications enregistrés dans localStorage seront écrasés et réinitialisés aux fichiers d'origine de l'application.
            </p>
            <div className="flex space-x-2 pt-1">
              <button
                onClick={handleResetDefaults}
                className="px-3 py-1 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs"
              >
                Oui, Réinitialiser
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="px-3 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs"
              >
                Annuler
              </button>
            </div>
          </div>
        )}

        {/* Main Body Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 overflow-hidden">
          {/* Left Panel: Files Directory Browser */}
          <div className="md:col-span-5 border-r border-slate-800 flex flex-col bg-slate-950/60 p-3 space-y-3 overflow-hidden">
            {/* Search Input */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher un fichier VFS..."
                className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-800 rounded text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-cyan-500/80 font-mono"
              />
            </div>

            {/* Files List */}
            <div className="flex-1 overflow-y-auto space-y-1 pr-1 scrollbar-thin">
              {filteredFiles.length === 0 ? (
                <div className="text-center py-8 text-slate-500 text-xs">
                  Aucun fichier trouvé.
                </div>
              ) : (
                filteredFiles.map((file) => {
                  const isSelected = activeFile?.path === file.path;
                  return (
                    <button
                      key={file.path}
                      onClick={() => {
                        setSelectedFilePath(file.path);
                        soundEngine.playKeyClick();
                      }}
                      className={`w-full text-left p-2 rounded-lg border transition flex items-center justify-between font-mono text-xs ${
                        isSelected
                          ? 'bg-cyan-950/80 border-cyan-500/80 text-cyan-200 shadow-sm'
                          : 'bg-slate-900/50 border-slate-800 text-slate-300 hover:bg-slate-900 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center space-x-2 truncate">
                        <FileText className={`w-4 h-4 shrink-0 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
                        <div className="truncate">
                          <p className="font-bold truncate">{file.node.name}</p>
                          <p className="text-[10px] text-slate-500 truncate">{file.path}</p>
                        </div>
                      </div>

                      <span className="text-[10px] text-slate-400 font-mono shrink-0 pl-1">
                        {formatSize(file.node.size || file.node.content?.length)}
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Panel: Code & File Content Preview */}
          <div className="md:col-span-7 flex flex-col bg-slate-950 p-4 space-y-3 overflow-hidden">
            {activeFile ? (
              <>
                <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-cyan-400" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-100">{activeFile.node.name}</h4>
                      <p className="text-[10px] text-slate-500">{activeFile.path}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handleCopyContent(activeFile.node.content)}
                      className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs transition flex items-center space-x-1"
                      title="Copier le contenu"
                    >
                      {copiedSuccess ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                      <span>{copiedSuccess ? 'Copié!' : 'Copier'}</span>
                    </button>

                    <button
                      onClick={() => handleDownloadSingle(activeFile.node.name, activeFile.node.content)}
                      className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded text-xs font-bold transition flex items-center space-x-1.5 shadow-md shadow-cyan-950/50"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Télécharger</span>
                    </button>
                  </div>
                </div>

                {/* Code Preview Viewer */}
                <div className="flex-1 bg-slate-900/80 border border-slate-800 rounded-lg p-3 overflow-y-auto font-mono text-xs text-slate-200 whitespace-pre-wrap scrollbar-thin">
                  {activeFile.node.content || (
                    <span className="text-slate-600 italic">[Fichier vide ou binaire sans contenu texte]</span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-800/80 pt-2 font-mono">
                  <span>Taille: {formatSize(activeFile.node.size || activeFile.node.content?.length)}</span>
                  <span>Permissions: {activeFile.node.permissions || '-rw-r--r--'}</span>
                  <span>Modifié: {new Date(activeFile.node.updatedAt || Date.now()).toLocaleTimeString()}</span>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-600 text-xs">
                <Eye className="w-8 h-8 mb-2 opacity-50" />
                <p>Sélectionnez un fichier dans la liste de gauche pour prévisualiser son contenu.</p>
              </div>
            )}
          </div>
        </div>

        {/* Footer Persistence Status & Management Toolbar */}
        <div className="px-4 py-2.5 bg-slate-950 border-t border-slate-800/90 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center space-x-3 text-slate-400 text-[11px]">
            <span className="flex items-center space-x-1.5 text-emerald-400 font-semibold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse inline-block" />
              <span>Persistance localStorage : Active</span>
            </span>
            <span className="text-slate-600 hidden sm:inline">•</span>
            <span className="hidden sm:inline">Stockage : <strong className="text-slate-200">{storageStats.formattedSize}</strong></span>
            <span className="text-slate-600 hidden sm:inline">•</span>
            <span className="hidden md:inline">
              Dernière synchro : <strong className="text-slate-300">{storageStats.lastSaved ? new Date(storageStats.lastSaved).toLocaleTimeString() : 'Session actuelle'}</strong>
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowResetConfirm(true)}
              className="px-2.5 py-1 rounded bg-slate-900 hover:bg-rose-950/50 text-slate-400 hover:text-rose-300 border border-slate-800 hover:border-rose-800 text-[11px] transition flex items-center space-x-1"
              title="Réinitialiser le VFS aux fichiers d'origine"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Défaut Usine</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useRef } from 'react';
import { Upload, X, FileText, CheckCircle2, AlertCircle, Folder, HardDrive, ArrowRight } from 'lucide-react';
import { vfsEngine } from '../lib/vfs';
import { soundEngine } from '../lib/audio';

interface FileUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentDir: string;
  onUploadSuccess?: (filenames: string[], targetDir: string) => void;
}

interface StagedFile {
  id: string;
  name: string;
  size: number;
  type: string;
  content: string;
  status: 'pending' | 'success' | 'error';
  errorMsg?: string;
}

export const FileUploadModal: React.FC<FileUploadModalProps> = ({
  isOpen,
  onClose,
  currentDir,
  onUploadSuccess,
}) => {
  const [targetDirectory, setTargetDirectory] = useState<string>(currentDir || '/home/milyes');
  const [stagedFiles, setStagedFiles] = useState<StagedFile[]>([]);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileSelect = (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const fileList: File[] = Array.from(files);
    
    fileList.forEach((file) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const textContent = e.target?.result as string || '';
        setStagedFiles((prev) => [
          ...prev,
          {
            id: `${file.name}-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
            name: file.name,
            size: file.size,
            type: file.type || 'text/plain',
            content: textContent,
            status: 'pending',
          },
        ]);
      };

      reader.onerror = () => {
        setStagedFiles((prev) => [
          ...prev,
          {
            id: `${file.name}-${Date.now()}`,
            name: file.name,
            size: file.size,
            type: file.type,
            content: '',
            status: 'error',
            errorMsg: 'Échec de lecture du fichier',
          },
        ]);
      };

      // Read text files or fallback to DataURL
      if (file.type.startsWith('image/') || file.type.includes('pdf') || file.type.includes('zip')) {
        reader.readAsDataURL(file);
      } else {
        reader.readAsText(file);
      }
    });

    soundEngine.playKeyClick();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleRemoveStaged = (id: string) => {
    setStagedFiles((prev) => prev.filter((f) => f.id !== id));
    soundEngine.playKeyClick();
  };

  const handleCommitUpload = () => {
    if (stagedFiles.length === 0) return;

    setIsUploading(true);
    soundEngine.playBeep();

    // Ensure target folder exists
    vfsEngine.ensureDir(targetDirectory);

    const uploadedNames: string[] = [];

    const updatedStaged = stagedFiles.map((sf) => {
      if (sf.status === 'error') return sf;

      const res = vfsEngine.write(targetDirectory, sf.name, sf.content);
      if (res.success) {
        uploadedNames.push(sf.name);
        return { ...sf, status: 'success' as const };
      } else {
        return { ...sf, status: 'error' as const, errorMsg: res.error || 'Erreur lors de l’écriture VFS' };
      }
    });

    setStagedFiles(updatedStaged);
    setIsUploading(false);

    if (uploadedNames.length > 0) {
      soundEngine.playSuccess();
      if (onUploadSuccess) {
        onUploadSuccess(uploadedNames, targetDirectory);
      }
      setTimeout(() => {
        onClose();
        setStagedFiles([]);
      }, 1000);
    } else {
      soundEngine.playError();
    }
  };

  const formatSize = (bytes: number) => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-mono select-none animate-in fade-in duration-200">
      <div className="bg-slate-950 border border-emerald-500/40 rounded-xl shadow-2xl w-full max-w-xl overflow-hidden flex flex-col max-h-[85vh]">
        {/* Modal Header */}
        <div className="px-5 py-3.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-emerald-950 border border-emerald-800/80 text-emerald-400">
              <Upload className="w-5 h-5 animate-bounce" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                <span>IMPORTER DES FICHIERS</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                  VFS UPLOADER
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Chargez des fichiers locaux dans le système de fichiers virtuel Milyes-IA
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
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Target Directory Selector */}
          <div className="p-3 bg-slate-900/60 rounded-lg border border-slate-800/80 space-y-2">
            <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
              <Folder className="w-3.5 h-3.5 text-emerald-400" />
              <span>Répertoire VFS de Destination :</span>
            </label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={targetDirectory}
                onChange={(e) => setTargetDirectory(e.target.value)}
                placeholder="/home/milyes"
                className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 rounded text-xs text-emerald-300 font-mono focus:outline-none focus:border-emerald-500/80"
              />
              <button
                type="button"
                onClick={() => setTargetDirectory(currentDir || '/home/milyes')}
                className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-xs font-bold border border-slate-700 transition"
              >
                Par défaut
              </button>
            </div>
          </div>

          {/* Drag and Drop Zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center space-y-3 ${
              isDragging
                ? 'border-emerald-400 bg-emerald-950/30 text-emerald-300 scale-[0.99]'
                : 'border-slate-800 hover:border-emerald-500/50 bg-slate-900/40 hover:bg-slate-900/80 text-slate-400'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />
            <div className="p-3 rounded-full bg-slate-950 border border-slate-800 text-emerald-400">
              <HardDrive className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-bold text-slate-200">
                Glissez-déposez vos fichiers ici, ou <span className="text-emerald-400 underline">parcourir</span>
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Formats acceptés: .py, .js, .ts, .sh, .json, .txt, .code, .md, images, archives, etc.
              </p>
            </div>
          </div>

          {/* Staged Files List */}
          {stagedFiles.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-bold text-slate-200">
                  Fichiers en attente ({stagedFiles.length}) :
                </span>
                <button
                  type="button"
                  onClick={() => setStagedFiles([])}
                  className="text-[11px] text-rose-400 hover:underline"
                >
                  Tout effacer
                </button>
              </div>

              <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                {stagedFiles.map((file) => (
                  <div
                    key={file.id}
                    className="p-2 bg-slate-900/90 border border-slate-800 rounded-lg flex items-center justify-between text-xs font-mono"
                  >
                    <div className="flex items-center space-x-2 truncate pr-2">
                      <FileText className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div className="truncate">
                        <p className="text-slate-200 font-bold truncate">{file.name}</p>
                        <p className="text-[10px] text-slate-500">
                          {formatSize(file.size)} • {file.type || 'Fichier texte'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      {file.status === 'success' && (
                        <span className="flex items-center space-x-1 text-emerald-400 text-[11px]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Importé</span>
                        </span>
                      )}
                      {file.status === 'error' && (
                        <span className="flex items-center space-x-1 text-rose-400 text-[11px]">
                          <AlertCircle className="w-3.5 h-3.5" />
                          <span>{file.errorMsg || 'Erreur'}</span>
                        </span>
                      )}
                      {file.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleRemoveStaged(file.id)}
                          className="p-1 rounded text-slate-500 hover:text-rose-400 hover:bg-slate-800"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-500">
            {stagedFiles.length} fichier(s) sélectionné(s)
          </span>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-bold transition"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleCommitUpload}
              disabled={stagedFiles.length === 0 || isUploading}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition ${
                stagedFiles.length > 0 && !isUploading
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-950/50'
                  : 'bg-slate-800 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span>{isUploading ? 'Transfert...' : 'Enregistrer dans VFS'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

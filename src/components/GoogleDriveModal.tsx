import React, { useState, useEffect } from 'react';
import {
  HardDrive,
  X,
  Upload,
  FolderPlus,
  Trash2,
  Download,
  Search,
  RefreshCw,
  Folder,
  FileText,
  FileCode,
  FileSpreadsheet,
  Image as ImageIcon,
  ExternalLink,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  LogOut,
  Sparkles,
  FileUp,
  ArrowLeft
} from 'lucide-react';
import { googleSignIn, logoutGoogle, getAccessToken, getCurrentGoogleUser } from '../lib/googleAuth';
import {
  DriveFile,
  DriveQuota,
  listDriveFiles,
  createDriveFolder,
  uploadDriveFile,
  downloadDriveFileContent,
  deleteDriveFile,
  getDriveQuota
} from '../lib/googleDriveService';
import { soundEngine } from '../lib/audio';
import { User } from 'firebase/auth';

interface GoogleDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExportSessionToDrive?: () => void;
}

export const GoogleDriveModal: React.FC<GoogleDriveModalProps> = ({
  isOpen,
  onClose,
  onExportSessionToDrive,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Drive state
  const [files, setFiles] = useState<DriveFile[]>([]);
  const [currentFolderId, setCurrentFolderId] = useState<string>('root');
  const [folderHistory, setFolderHistory] = useState<{ id: string; name: string }[]>([
    { id: 'root', name: 'Mon Google Drive' }
  ]);
  const [quota, setQuota] = useState<DriveQuota>({});
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // New folder dialog
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  // Upload dialog / text file creation
  const [showNewFileModal, setShowNewFileModal] = useState(false);
  const [newFileName, setNewFileName] = useState('session_log.txt');
  const [newFileContent, setNewFileContent] = useState('');

  // File preview/content viewer
  const [selectedFileContent, setSelectedFileContent] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [isDownloadingContent, setIsDownloadingContent] = useState(false);

  // Destructive Action Confirmation (Mandatory RGPD / Security rule)
  const [fileToDelete, setFileToDelete] = useState<DriveFile | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Notification / Success
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error' | 'info'; text: string } | null>(null);

  useEffect(() => {
    if (isOpen) {
      checkExistingSession();
    }
  }, [isOpen]);

  const checkExistingSession = async () => {
    const token = await getAccessToken();
    const currUser = getCurrentGoogleUser();
    if (token && currUser) {
      setAccessToken(token);
      setUser(currUser);
      loadDriveData(token, currentFolderId);
    }
  };

  const loadDriveData = async (token: string, folderId: string, search?: string) => {
    setIsLoadingFiles(true);
    setAuthError(null);
    try {
      const [fetchedFiles, fetchedQuota] = await Promise.all([
        listDriveFiles(token, folderId, search),
        getDriveQuota(token),
      ]);
      setFiles(fetchedFiles);
      setQuota(fetchedQuota);
    } catch (err: any) {
      console.error('Drive Load Error:', err);
      if (err.message?.includes('401') || err.message?.includes('token') || err.message?.includes('Auth')) {
        setAuthError('Session expirée ou non autorisée. Veuillez vous reconnecter avec Google.');
        setAccessToken(null);
      } else {
        setStatusMessage({ type: 'error', text: err.message || 'Erreur de chargement Google Drive' });
      }
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleLogin = async () => {
    setIsLoadingAuth(true);
    setAuthError(null);
    soundEngine.playBeep();
    try {
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setAccessToken(res.accessToken);
        soundEngine.playSuccess();
        loadDriveData(res.accessToken, 'root');
      }
    } catch (err: any) {
      soundEngine.playError();
      setAuthError(err.message || 'Échec de la connexion à Google Drive.');
    } finally {
      setIsLoadingAuth(false);
    }
  };

  const handleLogout = async () => {
    soundEngine.playKeyClick();
    await logoutGoogle();
    setUser(null);
    setAccessToken(null);
    setFiles([]);
    setStatusMessage({ type: 'info', text: 'Déconnecté de Google Drive' });
  };

  const handleOpenFolder = (folder: DriveFile) => {
    soundEngine.playKeyClick();
    const newHist = [...folderHistory, { id: folder.id, name: folder.name }];
    setFolderHistory(newHist);
    setCurrentFolderId(folder.id);
    if (accessToken) {
      loadDriveData(accessToken, folder.id);
    }
  };

  const handleNavigateHistory = (index: number) => {
    soundEngine.playKeyClick();
    const newHist = folderHistory.slice(0, index + 1);
    const target = newHist[newHist.length - 1];
    setFolderHistory(newHist);
    setCurrentFolderId(target.id);
    if (accessToken) {
      loadDriveData(accessToken, target.id);
    }
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim() || !accessToken) return;
    soundEngine.playBeep();
    try {
      await createDriveFolder(accessToken, newFolderName.trim(), currentFolderId);
      soundEngine.playSuccess();
      setShowNewFolderModal(false);
      setNewFolderName('');
      setStatusMessage({ type: 'success', text: `Dossier '${newFolderName}' créé sur Google Drive !` });
      loadDriveData(accessToken, currentFolderId);
    } catch (err: any) {
      soundEngine.playError();
      setStatusMessage({ type: 'error', text: err.message || 'Erreur lors de la création du dossier' });
    }
  };

  const handleCreateFile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim() || !accessToken) return;
    soundEngine.playBeep();
    try {
      await uploadDriveFile(accessToken, newFileName.trim(), 'text/plain', newFileContent, currentFolderId);
      soundEngine.playSuccess();
      setShowNewFileModal(false);
      setNewFileName('session_log.txt');
      setNewFileContent('');
      setStatusMessage({ type: 'success', text: `Fichier '${newFileName}' téléversé sur Google Drive !` });
      loadDriveData(accessToken, currentFolderId);
    } catch (err: any) {
      soundEngine.playError();
      setStatusMessage({ type: 'error', text: err.message || 'Erreur lors du téléversement' });
    }
  };

  const handleViewFile = async (file: DriveFile) => {
    if (!accessToken) return;
    soundEngine.playKeyClick();
    setSelectedFileName(file.name);
    setIsDownloadingContent(true);
    setSelectedFileContent(null);
    try {
      const text = await downloadDriveFileContent(accessToken, file.id);
      setSelectedFileContent(text);
    } catch (err: any) {
      setSelectedFileContent(`[!] Impossible de prévisualiser le fichier directement : ${err.message}`);
    } finally {
      setIsDownloadingContent(false);
    }
  };

  const handleDeleteConfirmed = async () => {
    if (!fileToDelete || !accessToken) return;
    setIsDeleting(true);
    soundEngine.playBeep();
    try {
      await deleteDriveFile(accessToken, fileToDelete.id);
      soundEngine.playSuccess();
      setStatusMessage({ type: 'success', text: `Fichier '${fileToDelete.name}' supprimé de Google Drive.` });
      setFileToDelete(null);
      loadDriveData(accessToken, currentFolderId);
    } catch (err: any) {
      soundEngine.playError();
      setStatusMessage({ type: 'error', text: err.message || 'Erreur lors de la suppression' });
    } finally {
      setIsDeleting(false);
    }
  };

  const formatBytes = (bytes?: string | number) => {
    if (!bytes) return '0 B';
    const num = typeof bytes === 'string' ? parseInt(bytes, 10) : bytes;
    if (isNaN(num)) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    let n = num;
    while (n >= 1024 && i < units.length - 1) {
      n /= 1024;
      i++;
    }
    return `${n.toFixed(1)} ${units[i]}`;
  };

  const getFileIcon = (mimeType: string) => {
    if (mimeType === 'application/vnd.google-apps.folder') {
      return <Folder className="w-5 h-5 text-amber-400 fill-amber-400/20" />;
    }
    if (mimeType.includes('pdf') || mimeType.includes('text') || mimeType.includes('doc')) {
      return <FileText className="w-5 h-5 text-sky-400" />;
    }
    if (mimeType.includes('json') || mimeType.includes('javascript') || mimeType.includes('code')) {
      return <FileCode className="w-5 h-5 text-emerald-400" />;
    }
    if (mimeType.includes('sheet') || mimeType.includes('csv')) {
      return <FileSpreadsheet className="w-5 h-5 text-green-400" />;
    }
    if (mimeType.includes('image')) {
      return <ImageIcon className="w-5 h-5 text-purple-400" />;
    }
    return <FileText className="w-5 h-5 text-slate-400" />;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-fade-in">
      <div className="relative w-full max-w-4xl max-h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col text-slate-100">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-blue-500/20 to-emerald-500/20 border border-blue-500/30">
              <HardDrive className="w-6 h-6 text-blue-400 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-bold tracking-wide flex items-center space-x-2">
                <span>Google Drive Integration</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono">
                  OAuth 2.0 Ready
                </span>
              </h2>
              <p className="text-xs text-slate-400">
                Synchronisation, sauvegarde de sessions et gestion de fichiers cloud
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              soundEngine.playKeyClick();
              onClose();
            }}
            className="p-2 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800/80 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">

          {/* Status Message */}
          {statusMessage && (
            <div
              className={`p-3 rounded-lg text-xs font-semibold flex items-center justify-between ${
                statusMessage.type === 'success'
                  ? 'bg-emerald-950/60 border border-emerald-800/50 text-emerald-300'
                  : statusMessage.type === 'error'
                  ? 'bg-rose-950/60 border border-rose-800/50 text-rose-300'
                  : 'bg-slate-800 border border-slate-700 text-slate-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                {statusMessage.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-400" />
                )}
                <span>{statusMessage.text}</span>
              </div>
              <button
                onClick={() => setStatusMessage(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Auth State: NOT LOGGED IN */}
          {!user || !accessToken ? (
            <div className="py-12 px-6 flex flex-col items-center justify-center text-center space-y-6 bg-slate-950/40 rounded-2xl border border-slate-800/80">
              <div className="w-16 h-16 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                <HardDrive className="w-8 h-8 text-blue-400" />
              </div>

              <div className="max-w-md space-y-2">
                <h3 className="text-xl font-bold text-white">Connectez votre compte Google</h3>
                <p className="text-sm text-slate-400">
                  Accédez directement à vos fichiers Google Drive, téléversez vos historiques de terminal MILYES-IA, et enregistrez vos sauvegardes en toute sécurité.
                </p>
              </div>

              {authError && (
                <div className="p-3 bg-rose-950/50 border border-rose-800/50 text-rose-300 text-xs rounded-lg max-w-md">
                  {authError}
                </div>
              )}

              {/* Official Google Sign-In Button */}
              <button
                onClick={handleLogin}
                disabled={isLoadingAuth}
                className="px-6 py-3 bg-white hover:bg-slate-100 text-slate-900 rounded-xl font-medium shadow-lg transition flex items-center space-x-3 text-sm disabled:opacity-50"
              >
                <svg className="w-5 h-5" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
                </svg>
                <span>{isLoadingAuth ? 'Connexion en cours...' : 'Se connecter avec Google'}</span>
              </button>

              <div className="flex items-center space-x-2 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Authentification sécurisée Firebase OAuth 2.0 & RGPD</span>
              </div>
            </div>
          ) : (
            /* Auth State: LOGGED IN */
            <div className="space-y-6">

              {/* User Account Bar */}
              <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center space-x-3">
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="Avatar" className="w-10 h-10 rounded-full border border-slate-700" />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-blue-600/30 border border-blue-500/30 flex items-center justify-center text-blue-300 font-bold">
                      {user.displayName?.[0] || user.email?.[0] || 'G'}
                    </div>
                  )}
                  <div>
                    <div className="font-semibold text-sm text-white flex items-center space-x-2">
                      <span>{user.displayName || 'Utilisateur Google'}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">Connecté</span>
                    </div>
                    <div className="text-xs text-slate-400 font-mono">{user.email}</div>
                  </div>
                </div>

                {/* Drive Quota */}
                {quota.usage && (
                  <div className="text-right text-xs space-y-1">
                    <div className="text-slate-400">Stockage Google Drive</div>
                    <div className="font-mono text-slate-200">
                      {formatBytes(quota.usage)} {quota.limit ? `/ ${formatBytes(quota.limit)}` : ''}
                    </div>
                  </div>
                )}

                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleLogout}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-rose-300 hover:text-rose-200 text-xs font-semibold flex items-center space-x-1.5 transition"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Déconnexion</span>
                  </button>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                
                {/* Breadcrumbs */}
                <div className="flex items-center space-x-1 text-xs font-mono bg-slate-950/80 px-3 py-2 rounded-lg border border-slate-800 overflow-x-auto">
                  {folderHistory.map((folder, index) => (
                    <React.Fragment key={folder.id}>
                      {index > 0 && <span className="text-slate-600">/</span>}
                      <button
                        onClick={() => handleNavigateHistory(index)}
                        className={`hover:text-blue-400 transition ${
                          index === folderHistory.length - 1 ? 'text-blue-400 font-bold' : 'text-slate-400'
                        }`}
                      >
                        {folder.name}
                      </button>
                    </React.Fragment>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => {
                      soundEngine.playKeyClick();
                      setShowNewFolderModal(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition"
                  >
                    <FolderPlus className="w-3.5 h-3.5 text-amber-400" />
                    <span>Nouveau Dossier</span>
                  </button>

                  <button
                    onClick={() => {
                      soundEngine.playKeyClick();
                      setShowNewFileModal(true);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-1.5 transition"
                  >
                    <Upload className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Créer/Téléverser Fichier</span>
                  </button>

                  {onExportSessionToDrive && (
                    <button
                      onClick={() => {
                        soundEngine.playBeep();
                        onExportSessionToDrive();
                        setStatusMessage({ type: 'success', text: 'Exporter la session terminal directement vers Google Drive...' });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-blue-600/30 hover:bg-blue-600/50 border border-blue-500/40 text-blue-200 text-xs font-semibold flex items-center space-x-1.5 transition"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                      <span>Exporter Session Terminal</span>
                    </button>
                  )}

                  <button
                    onClick={() => {
                      soundEngine.playKeyClick();
                      if (accessToken) loadDriveData(accessToken, currentFolderId, searchQuery);
                    }}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                    title="Actualiser"
                  >
                    <RefreshCw className={`w-4 h-4 ${isLoadingFiles ? 'animate-spin' : ''}`} />
                  </button>
                </div>
              </div>

              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (accessToken) {
                      loadDriveData(accessToken, currentFolderId, e.target.value);
                    }
                  }}
                  placeholder="Rechercher dans Google Drive..."
                  className="w-full pl-9 pr-4 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition"
                />
              </div>

              {/* Files Table / Grid */}
              <div className="border border-slate-800 rounded-xl overflow-hidden bg-slate-950/40 min-h-[250px]">
                {isLoadingFiles ? (
                  <div className="py-16 flex flex-col items-center justify-center text-slate-400 space-y-3">
                    <RefreshCw className="w-8 h-8 animate-spin text-blue-400" />
                    <span className="text-xs">Chargement des fichiers Google Drive...</span>
                  </div>
                ) : files.length === 0 ? (
                  <div className="py-16 flex flex-col items-center justify-center text-slate-500 space-y-2">
                    <HardDrive className="w-10 h-10 opacity-30" />
                    <span className="text-xs font-mono">Dossier vide ou aucun fichier trouvé.</span>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-800/60">
                    {files.map((file) => {
                      const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                      return (
                        <div
                          key={file.id}
                          className="px-4 py-3 flex items-center justify-between hover:bg-slate-800/40 transition group"
                        >
                          <div className="flex items-center space-x-3 min-w-0 flex-1">
                            {getFileIcon(file.mimeType)}
                            <div className="min-w-0 flex-1">
                              {isFolder ? (
                                <button
                                  onClick={() => handleOpenFolder(file)}
                                  className="text-xs font-semibold text-slate-200 hover:text-blue-400 truncate block text-left"
                                >
                                  {file.name}
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleViewFile(file)}
                                  className="text-xs font-medium text-slate-300 hover:text-emerald-400 truncate block text-left"
                                >
                                  {file.name}
                                </button>
                              )}
                              <div className="text-[10px] text-slate-500 flex items-center space-x-3 font-mono">
                                {file.size && <span>{formatBytes(file.size)}</span>}
                                {file.modifiedTime && (
                                  <span>Modifié: {new Date(file.modifiedTime).toLocaleDateString('fr-FR')}</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            {file.webViewLink && (
                              <a
                                href={file.webViewLink}
                                target="_blank"
                                rel="noreferrer"
                                className="p-1.5 rounded bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-white transition"
                                title="Ouvrir dans Google Drive"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}

                            {!isFolder && (
                              <button
                                onClick={() => handleViewFile(file)}
                                className="p-1.5 rounded bg-slate-800/60 hover:bg-slate-700 text-slate-400 hover:text-emerald-400 transition"
                                title="Aafficher le contenu"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <button
                              onClick={() => {
                                soundEngine.playKeyClick();
                                setFileToDelete(file);
                              }}
                              className="p-1.5 rounded bg-slate-800/60 hover:bg-rose-900/40 text-slate-400 hover:text-rose-400 transition"
                              title="Supprimer du Drive"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* File Preview Box */}
              {selectedFileName && (
                <div className="p-4 bg-slate-950/80 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-400 flex items-center space-x-2 font-mono">
                      <FileText className="w-4 h-4" />
                      <span>Aperçu de : {selectedFileName}</span>
                    </span>
                    <button
                      onClick={() => setSelectedFileName('')}
                      className="text-xs text-slate-400 hover:text-white"
                    >
                      Fermer
                    </button>
                  </div>

                  {isDownloadingContent ? (
                    <div className="py-6 text-center text-xs text-slate-400 flex items-center justify-center space-x-2">
                      <RefreshCw className="w-4 h-4 animate-spin text-emerald-400" />
                      <span>Téléchargement du contenu depuis Google Drive...</span>
                    </div>
                  ) : (
                    <pre className="p-3 bg-slate-900 border border-slate-800 rounded-lg text-xs font-mono text-slate-300 max-h-48 overflow-y-auto whitespace-pre-wrap break-all">
                      {selectedFileContent || '(Contenu binaire ou vide)'}
                    </pre>
                  )}
                </div>
              )}

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Project: auspicious-quarter-b5fd2</span>
          </div>
          <button
            onClick={() => {
              soundEngine.playKeyClick();
              onClose();
            }}
            className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 transition font-semibold"
          >
            Fermer
          </button>
        </div>

      </div>

      {/* NEW FOLDER DIALOG */}
      {showNewFolderModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <FolderPlus className="w-4 h-4 text-amber-400" />
              <span>Créer un nouveau dossier sur Drive</span>
            </h3>
            <form onSubmit={handleCreateFolder} className="space-y-4">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="Nom du dossier (ex: MILYES_Logs)"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                autoFocus
              />
              <div className="flex items-center justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowNewFolderModal(false)}
                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-amber-500 hover:bg-amber-600 text-slate-950 text-xs font-bold"
                >
                  Créer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* NEW FILE DIALOG */}
      {showNewFileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold text-white flex items-center space-x-2">
              <Upload className="w-4 h-4 text-emerald-400" />
              <span>Créer et téléverser un fichier sur Google Drive</span>
            </h3>
            <form onSubmit={handleCreateFile} className="space-y-3">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Nom du Fichier</label>
                <input
                  type="text"
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  placeholder="ex: backup_2026.txt"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-white font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] text-slate-400 block mb-1">Contenu texte du fichier</label>
                <textarea
                  value={newFileContent}
                  onChange={(e) => setNewFileContent(e.target.value)}
                  rows={6}
                  placeholder="Insérez votre texte, vos données de session, ou du code ici..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-lg text-xs text-slate-200 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewFileModal(false)}
                  className="px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-xs text-slate-300"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-bold flex items-center space-x-1"
                >
                  <FileUp className="w-3.5 h-3.5" />
                  <span>Téléverser sur Drive</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MANDATORY CONFIRMATION DIALOG FOR DESTRUCTIVE OPERATIONS */}
      {fileToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
          <div className="w-full max-w-md bg-slate-900 border border-rose-900/50 rounded-2xl p-6 space-y-4 shadow-2xl animate-fade-in">
            <div className="flex items-center space-x-3 text-rose-400">
              <div className="p-3 bg-rose-950/80 rounded-xl border border-rose-800/50">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Confirmation de Suppression</h3>
                <p className="text-xs text-rose-300">Action irréversible sur Google Drive</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Êtes-vous absolument sûr de vouloir supprimer le fichier <strong className="text-white font-mono">{fileToDelete.name}</strong> ({fileToDelete.id}) de votre Google Drive ?
            </p>

            <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg text-[11px] text-slate-400 font-mono">
              <div>Type: {fileToDelete.mimeType}</div>
              <div>ID: {fileToDelete.id}</div>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-2">
              <button
                type="button"
                onClick={() => setFileToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-300 font-semibold"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={handleDeleteConfirmed}
                disabled={isDeleting}
                className="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-lg transition flex items-center space-x-1.5"
              >
                {isDeleting ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Suppression...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Confirmer la Suppression</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

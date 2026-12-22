import React, { useState, useMemo, useEffect } from 'react';
import { Download, FileText, FileCode, Check, Copy, X, Filter, Settings, FileCheck, Sparkles, Shield, Cpu, Clock } from 'lucide-react';
import { TerminalLine, AIAgentId } from '../types';
import {
  exportTerminalSession,
  generateTextExport,
  filterTerminalHistory,
  ExportFormat,
  FilterScope,
  PdfTheme
} from '../lib/exportSession';
import { soundEngine } from '../lib/audio';

interface ExportSessionModalProps {
  isOpen: boolean;
  onClose: () => void;
  history: TerminalLine[];
  activeAgent: AIAgentId;
  currentDir: string;
}

export const ExportSessionModal: React.FC<ExportSessionModalProps> = ({
  isOpen,
  onClose,
  history,
  activeAgent,
  currentDir,
}) => {
  const [filename, setFilename] = useState('');
  const [format, setFormat] = useState<ExportFormat>('pdf');
  const [filterScope, setFilterScope] = useState<FilterScope>('all');
  const [includeMetadata, setIncludeMetadata] = useState(true);
  const [includeTimestamps, setIncludeTimestamps] = useState(true);
  const [pdfTheme, setPdfTheme] = useState<PdfTheme>('dark_cyber');
  const [copiedSuccess, setCopiedSuccess] = useState(false);
  const [exportedSuccess, setExportedSuccess] = useState(false);

  // Set default filename upon opening
  useEffect(() => {
    if (isOpen) {
      const now = new Date();
      const dateStr = now.toISOString().slice(0, 10);
      const timeStr = now.toTimeString().slice(0, 8).replace(/:/g, '-');
      setFilename(`milyes_session_archive_${dateStr}_${timeStr}`);
      setCopiedSuccess(false);
      setExportedSuccess(false);
    }
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Filtered lines preview
  const filteredLines = useMemo(() => {
    return filterTerminalHistory(history, filterScope);
  }, [history, filterScope]);

  // Live text preview string
  const previewText = useMemo(() => {
    return generateTextExport(history, activeAgent, currentDir, {
      includeMetadata,
      includeTimestamps,
      filterScope,
    });
  }, [history, activeAgent, currentDir, includeMetadata, includeTimestamps, filterScope]);

  if (!isOpen) return null;

  const handleExport = () => {
    soundEngine.playKeyClick();
    const result = exportTerminalSession(history, activeAgent, currentDir, {
      filename,
      format,
      includeMetadata,
      includeTimestamps,
      filterScope,
      pdfTheme,
    });

    if (result.success) {
      setExportedSuccess(true);
      setTimeout(() => setExportedSuccess(false), 3000);
    }
  };

  const handleCopyText = () => {
    navigator.clipboard.writeText(previewText);
    setCopiedSuccess(true);
    soundEngine.playSuccess();
    setTimeout(() => setCopiedSuccess(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 font-mono select-none animate-in fade-in duration-200">
      <div className="bg-slate-950 border border-emerald-500/40 rounded-xl shadow-2xl w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-5 py-3.5 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-emerald-950 border border-emerald-800 text-emerald-400">
              <Download className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                <span>ENREGISTRER / ARCHIVER L'HISTORIQUE DE SESSION</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800 font-bold">
                  {filteredLines.length} LIGNES
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Exportez vos échanges IA et commandes terminal au format rédigé .TXT ou document PDF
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
        <div className="p-5 space-y-4 overflow-y-auto scrollbar-thin flex-1">
          
          {/* Format Selection Cards */}
          <div>
            <label className="text-xs font-bold text-slate-300 mb-1.5 block flex items-center space-x-1.5">
              <span>1. CHOIX DU FORMAT D'EXPORTATION</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              
              {/* PDF Card */}
              <button
                type="button"
                onClick={() => {
                  setFormat('pdf');
                  soundEngine.playKeyClick();
                }}
                className={`p-3 rounded-lg border text-left transition flex items-start space-x-3 ${
                  format === 'pdf'
                    ? 'bg-emerald-950/70 border-emerald-500 text-emerald-100 shadow-md ring-1 ring-emerald-500/40'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <FileText className={`w-6 h-6 shrink-0 ${format === 'pdf' ? 'text-emerald-400' : 'text-slate-500'}`} />
                <div>
                  <div className="flex items-center space-x-1.5">
                    <span className="font-bold text-xs">Document PDF (.pdf)</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-900/80 text-emerald-300 font-semibold">RECOMMANDÉ</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Document haute qualité prêt à imprimer avec typographie stylisée, en-têtes et numérotation de pages.
                  </p>
                </div>
              </button>

              {/* TXT Card */}
              <button
                type="button"
                onClick={() => {
                  setFormat('txt');
                  soundEngine.playKeyClick();
                }}
                className={`p-3 rounded-lg border text-left transition flex items-start space-x-3 ${
                  format === 'txt'
                    ? 'bg-cyan-950/70 border-cyan-500 text-cyan-100 shadow-md ring-1 ring-cyan-500/40'
                    : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                }`}
              >
                <FileCode className={`w-6 h-6 shrink-0 ${format === 'txt' ? 'text-cyan-400' : 'text-slate-500'}`} />
                <div>
                  <span className="font-bold text-xs">Fichier Texte brut (.txt)</span>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Fichier journal épuré compatible avec tout éditeur de texte (VS Code, Notepad, Vim).
                  </p>
                </div>
              </button>

            </div>
          </div>

          {/* Filename Input */}
          <div>
            <label className="text-xs font-bold text-slate-300 mb-1 block">
              2. NOM DU FICHIER A ENREGISTRER
            </label>
            <div className="relative flex items-center">
              <input
                type="text"
                value={filename}
                onChange={(e) => setFilename(e.target.value)}
                placeholder="Entrez le nom du fichier..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500 font-mono pr-16"
              />
              <span className="absolute right-3 text-xs text-slate-500 font-bold">
                .{format}
              </span>
            </div>
          </div>

          {/* Filter Scope & Options Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-900/40 border border-slate-800 p-3.5 rounded-lg">
            
            {/* Left: Scope Selection */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
                <Filter className="w-3.5 h-3.5 text-emerald-400" />
                <span>FILTRER LES LIGNES</span>
              </label>
              <div className="space-y-1">
                {[
                  { id: 'all', label: 'Toutes les lignes de la session' },
                  { id: 'ai_and_inputs', label: 'Commandes utilisateur + Réponses IA' },
                  { id: 'ai_only', label: 'Réponses IA uniquement' },
                  { id: 'inputs_only', label: 'Saisies utilisateur uniquement' },
                ].map((item) => (
                  <label
                    key={item.id}
                    className={`flex items-center space-x-2 p-1.5 rounded cursor-pointer text-xs border transition ${
                      filterScope === item.id
                        ? 'bg-slate-900 border-emerald-500/60 text-emerald-300'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="filterScope"
                      checked={filterScope === item.id}
                      onChange={() => {
                        setFilterScope(item.id as FilterScope);
                        soundEngine.playKeyClick();
                      }}
                      className="accent-emerald-500"
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Right: Toggles & Options */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-300 flex items-center space-x-1.5">
                <Settings className="w-3.5 h-3.5 text-cyan-400" />
                <span>OPTIONS D'AFFICHAGE</span>
              </label>

              <div className="space-y-2 text-xs text-slate-300">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeMetadata}
                    onChange={(e) => setIncludeMetadata(e.target.checked)}
                    className="accent-emerald-500 rounded"
                  />
                  <span>En-tête de Métadonnées (Agent, Date, Licence)</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeTimestamps}
                    onChange={(e) => setIncludeTimestamps(e.target.checked)}
                    className="accent-emerald-500 rounded"
                  />
                  <span>Horodatage [HH:MM:SS] sur chaque ligne</span>
                </label>

                {format === 'pdf' && (
                  <div className="pt-1">
                    <span className="text-[11px] text-slate-400 block mb-1 font-bold">Thème Visuel PDF:</span>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPdfTheme('dark_cyber')}
                        className={`px-2 py-1 rounded text-[11px] border text-center ${
                          pdfTheme === 'dark_cyber'
                            ? 'bg-slate-900 border-emerald-500 text-emerald-300 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        Cyber Dark
                      </button>
                      <button
                        type="button"
                        onClick={() => setPdfTheme('light_print')}
                        className={`px-2 py-1 rounded text-[11px] border text-center ${
                          pdfTheme === 'light_print'
                            ? 'bg-slate-100 border-slate-400 text-slate-900 font-bold'
                            : 'bg-slate-950 border-slate-800 text-slate-400'
                        }`}
                      >
                        Print Light
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Live Text Preview Box */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-slate-400 flex items-center space-x-1.5">
                <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>APERÇU EN DIRECT DU CONTENU EXPORTÉ</span>
              </label>

              <button
                onClick={handleCopyText}
                className="text-[11px] text-slate-400 hover:text-emerald-300 flex items-center space-x-1 px-2 py-0.5 rounded bg-slate-900 border border-slate-800 transition"
              >
                {copiedSuccess ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedSuccess ? 'Copié !' : 'Copier texte'}</span>
              </button>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-3 h-36 overflow-y-auto text-[11px] text-slate-300 font-mono whitespace-pre-wrap scrollbar-thin">
              {previewText || <span className="text-slate-600 italic">Aucun contenu à afficher pour ce filtre.</span>}
            </div>
          </div>

          {/* Success Banner Toast */}
          {exportedSuccess && (
            <div className="p-3 bg-emerald-950/90 border border-emerald-500/80 rounded-lg text-emerald-200 text-xs flex items-center space-x-2 animate-in fade-in duration-200 shadow-lg">
              <FileCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>Session archivée avec succès !</strong> Le fichier <code>{filename}.{format}</code> a été généré et téléchargé dans vos fichiers locaux.
              </span>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-5 py-3.5 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between">
          <div className="text-[11px] text-slate-500 flex items-center space-x-2">
            <Shield className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>Archive certifiée NSP-LAW-AI-2026-9942-CERT (Conforme RGPD)</span>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onClose();
              }}
              className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-bold transition"
            >
              Annuler
            </button>

            <button
              onClick={handleExport}
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center space-x-2 shadow-lg shadow-emerald-950/50"
            >
              <Download className="w-4 h-4" />
              <span>TÉLÉCHARGER ({format.toUpperCase()})</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

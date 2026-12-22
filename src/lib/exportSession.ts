import { TerminalLine, AIAgentId } from '../types';
import { soundEngine } from './audio';
import { jsPDF } from 'jspdf';

export type ExportFormat = 'txt' | 'pdf';
export type FilterScope = 'all' | 'ai_and_inputs' | 'ai_only' | 'inputs_only';
export type PdfTheme = 'dark_cyber' | 'light_print';

export interface ExportOptions {
  filename?: string;
  format?: ExportFormat;
  includeMetadata?: boolean;
  includeTimestamps?: boolean;
  filterScope?: FilterScope;
  pdfTheme?: PdfTheme;
}

export interface ExportResult {
  success: boolean;
  filename: string;
  size: number;
  lineCount: number;
  error?: string;
}

/**
 * Filter lines according to selected scope
 */
export function filterTerminalHistory(
  history: TerminalLine[],
  scope: FilterScope = 'all'
): TerminalLine[] {
  switch (scope) {
    case 'ai_and_inputs':
      return history.filter((l) => l.type === 'input' || l.type === 'ai');
    case 'ai_only':
      return history.filter((l) => l.type === 'ai');
    case 'inputs_only':
      return history.filter((l) => l.type === 'input');
    case 'all':
    default:
      return history;
  }
}

/**
 * Generate formatted plain text export
 */
export function generateTextExport(
  history: TerminalLine[],
  activeAgent: AIAgentId,
  currentDir: string,
  options: ExportOptions = {}
): string {
  const includeMeta = options.includeMetadata !== false;
  const includeTime = options.includeTimestamps !== false;
  const filtered = filterTerminalHistory(history, options.filterScope);

  let output = '';

  if (includeMeta) {
    output += `================================================================
          MILYES-IA TERMINAL SESSION EXPORT LOG
================================================================
Date Export     : ${new Date().toLocaleString('fr-FR')}
Agent Actif     : ${activeAgent}
Répertoire      : ${currentDir}
Lignes Filtrées : ${filtered.length} / ${history.length}
Certification   : NSP-LAW-AI-2026-9942-CERT (NETSECUREPRO)
================================================================\n\n`;
  }

  const body = filtered
    .map((line) => {
      const timeStr = includeTime && line.timestamp ? `[${line.timestamp}] ` : '';
      switch (line.type) {
        case 'input':
          return `${timeStr}$ ${line.content}`;
        case 'ai':
          return `${timeStr}[${line.agent || activeAgent}]: ${line.content}`;
        case 'error':
          return `${timeStr}[ERREUR]: ${line.content}`;
        case 'system':
          return `${timeStr}[SYSTEM]: ${line.content}`;
        case 'success':
          return `${timeStr}[SUCCÈS]: ${line.content}`;
        case 'banner':
          return `${timeStr}\n${line.content}\n`;
        default:
          return `${timeStr}${line.content}`;
      }
    })
    .join('\n');

  return output + body;
}

/**
 * Generate formatted PDF export using jsPDF
 */
export function generatePdfExport(
  history: TerminalLine[],
  activeAgent: AIAgentId,
  currentDir: string,
  options: ExportOptions = {}
): Blob {
  const includeMeta = options.includeMetadata !== false;
  const includeTime = options.includeTimestamps !== false;
  const isDark = options.pdfTheme !== 'light_print';
  const filtered = filterTerminalHistory(history, options.filterScope);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = 210;
  const pageHeight = 297;
  const marginX = 12;
  const marginY = 15;
  const printableWidth = pageWidth - marginX * 2;
  let y = marginY;

  const drawPageBackground = () => {
    if (isDark) {
      doc.setFillColor(10, 15, 26); // Slate 950
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
    } else {
      doc.setFillColor(252, 252, 253);
      doc.rect(0, 0, pageWidth, pageHeight, 'F');
    }
  };

  // Initial page setup
  drawPageBackground();

  // Draw Header Banner on Page 1 if metadata enabled
  if (includeMeta) {
    if (isDark) {
      doc.setFillColor(15, 23, 42); // slate 900
      doc.setDrawColor(16, 185, 129); // emerald 500
    } else {
      doc.setFillColor(241, 245, 249); // slate 100
      doc.setDrawColor(203, 213, 225); // slate 300
    }

    doc.roundedRect(marginX, y, printableWidth, 32, 2, 2, 'FD');

    // Title
    doc.setFont('courier', 'bold');
    doc.setFontSize(12);
    if (isDark) {
      doc.setTextColor(52, 211, 153); // emerald 400
    } else {
      doc.setTextColor(15, 118, 110); // teal 700
    }
    doc.text('MILYES-IA TERMINAL SESSION LOG ARCHIVE', marginX + 5, y + 8);

    // Sub-metadata
    doc.setFont('courier', 'normal');
    doc.setFontSize(8.5);
    if (isDark) {
      doc.setTextColor(148, 163, 184); // slate 400
    } else {
      doc.setTextColor(71, 85, 105); // slate 600
    }

    doc.text(`Date Export   : ${new Date().toLocaleString('fr-FR')}`, marginX + 5, y + 15);
    doc.text(`Agent Actif   : ${activeAgent}`, marginX + 5, y + 20);
    doc.text(`Répertoire    : ${currentDir}`, marginX + 5, y + 25);

    doc.text(`Total Lignes  : ${filtered.length} / ${history.length}`, marginX + 100, y + 15);
    doc.text(`Homologation  : NSP-LAW-AI-2026-9942-CERT`, marginX + 100, y + 20);
    doc.text(`Conformité    : RGPD / EU AI ACT CERTIFIÉ`, marginX + 100, y + 25);

    y += 38;
  }

  // Draw Line Entries
  doc.setFont('courier', 'normal');
  doc.setFontSize(8);

  filtered.forEach((line) => {
    const timeStr = includeTime && line.timestamp ? `[${line.timestamp}] ` : '';
    let label = '';
    let contentText = line.content || '';

    // Choose colors per line type
    if (isDark) {
      switch (line.type) {
        case 'input':
          label = '$ ';
          doc.setTextColor(56, 189, 248); // sky 400
          break;
        case 'ai':
          label = `[${line.agent || activeAgent}]: `;
          doc.setTextColor(168, 85, 247); // purple 400
          break;
        case 'error':
          label = '[ERREUR]: ';
          doc.setTextColor(244, 63, 94); // rose 500
          break;
        case 'system':
          label = '[SYS]: ';
          doc.setTextColor(251, 146, 60); // amber 400
          break;
        case 'success':
          label = '[OK]: ';
          doc.setTextColor(52, 211, 153); // emerald 400
          break;
        case 'banner':
          label = '';
          doc.setTextColor(34, 211, 238); // cyan 400
          break;
        default:
          label = '> ';
          doc.setTextColor(226, 232, 240); // slate 200
          break;
      }
    } else {
      switch (line.type) {
        case 'input':
          label = '$ ';
          doc.setTextColor(3, 105, 161); // sky 700
          break;
        case 'ai':
          label = `[${line.agent || activeAgent}]: `;
          doc.setTextColor(126, 34, 206); // purple 700
          break;
        case 'error':
          label = '[ERREUR]: ';
          doc.setTextColor(190, 18, 60); // rose 700
          break;
        case 'system':
          label = '[SYS]: ';
          doc.setTextColor(194, 65, 12); // orange 700
          break;
        case 'success':
          label = '[OK]: ';
          doc.setTextColor(4, 120, 87); // emerald 700
          break;
        default:
          label = '> ';
          doc.setTextColor(30, 41, 59); // slate 800
          break;
      }
    }

    const fullLineStr = `${timeStr}${label}${contentText}`;

    // Split line to fit page width
    const splitLines = doc.splitTextToSize(fullLineStr, printableWidth);

    splitLines.forEach((splitLineText: string) => {
      if (y > pageHeight - marginY - 10) {
        doc.addPage();
        drawPageBackground();
        y = marginY;
      }
      doc.text(splitLineText, marginX, y);
      y += 4.5;
    });

    y += 1; // Small gap between terminal lines
  });

  // Footer & Page numbers on all pages
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFont('courier', 'normal');
    doc.setFontSize(7);
    if (isDark) {
      doc.setTextColor(100, 116, 139); // slate 500
    } else {
      doc.setTextColor(148, 163, 184); // slate 400
    }
    doc.text(
      `MILYES-IA Session Log Archive • Page ${i} sur ${totalPages}`,
      pageWidth / 2,
      pageHeight - 6,
      { align: 'center' }
    );
  }

  return doc.output('blob');
}

/**
 * Export Terminal Session with format (.txt or .pdf) and options
 */
export function exportTerminalSession(
  history: TerminalLine[],
  activeAgent: AIAgentId,
  currentDir: string,
  optionsOrCustomFilename?: string | ExportOptions
): ExportResult {
  try {
    let opts: ExportOptions = {};
    if (typeof optionsOrCustomFilename === 'string') {
      opts = { filename: optionsOrCustomFilename, format: 'txt' };
    } else if (optionsOrCustomFilename) {
      opts = optionsOrCustomFilename;
    }

    const format: ExportFormat = opts.format || 'txt';
    const timestampStr = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-');
    let baseName = opts.filename ? opts.filename.trim() : '';

    if (!baseName) {
      baseName = `milyes_terminal_session_${timestampStr}`;
    }

    // Strip existing extension if present to sanitize
    baseName = baseName.replace(/\.(txt|pdf|log)$/i, '');
    baseName = baseName.replace(/[^a-zA-Z0-9_\-\.]/g, '_');

    const targetFilename = `${baseName}.${format}`;

    let blob: Blob;
    const filteredCount = filterTerminalHistory(history, opts.filterScope).length;

    if (format === 'pdf') {
      blob = generatePdfExport(history, activeAgent, currentDir, opts);
    } else {
      const textContent = generateTextExport(history, activeAgent, currentDir, opts);
      blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = targetFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    soundEngine.playSuccess();

    return {
      success: true,
      filename: targetFilename,
      size: blob.size,
      lineCount: filteredCount
    };
  } catch (err: any) {
    soundEngine.playError();
    return {
      success: false,
      filename: 'session_export',
      size: 0,
      lineCount: 0,
      error: err?.message || String(err)
    };
  }
}

export function downloadBlob(filename: string, content: string | Blob, mimeType = 'text/plain;charset=utf-8'): boolean {
  try {
    const blob = typeof content === 'string' ? new Blob([content], { type: mimeType }) : content;
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    soundEngine.playSuccess();
    return true;
  } catch (err) {
    console.error('Download failed:', err);
    soundEngine.playError();
    return false;
  }
}



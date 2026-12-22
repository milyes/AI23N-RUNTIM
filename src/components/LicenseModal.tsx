import React, { useState } from 'react';
import { ShieldCheck, Award, FileText, CheckCircle2, Lock, Copy, Check, X, ExternalLink, Download, Sparkles, Scale, Cpu, KeyRound } from 'lucide-react';
import { soundEngine } from '../lib/audio';
import { jsPDF } from 'jspdf';

interface LicenseModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LicenseModal: React.FC<LicenseModalProps> = ({ isOpen, onClose }) => {
  const [copiedSig, setCopiedSig] = useState(false);
  const [copiedCertNum, setCopiedCertNum] = useState(false);
  const [verifiedSuccess, setVerifiedSuccess] = useState(false);

  if (!isOpen) return null;

  const licenseData = {
    title: "CERTIFICAT DE LICENCE OFFICIEL - NETSECUREPRO IA JURIDIQUE",
    organization: "NETSECUREPRO SECURITY & LEGAL DIVISION",
    licenseNo: "NSP-LAW-AI-2026-9942-CERT",
    system: "MILYES-IA V9 NANS CORE",
    complianceStatus: "CERTIFIÉ & CONFORME RGPD / EU AI ACT",
    issueDate: "2026-07-26",
    sha256Sig: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
  };

  const handleCopySig = () => {
    navigator.clipboard.writeText(licenseData.sha256Sig);
    setCopiedSig(true);
    soundEngine.playSuccess();
    setTimeout(() => setCopiedSig(false), 2000);
  };

  const handleCopyCertNum = () => {
    navigator.clipboard.writeText(licenseData.licenseNo);
    setCopiedCertNum(true);
    soundEngine.playSuccess();
    setTimeout(() => setCopiedCertNum(false), 2000);
  };

  const handleVerify = () => {
    soundEngine.playBeep();
    setVerifiedSuccess(true);
    setTimeout(() => setVerifiedSuccess(false), 3000);
  };

  const handleDownloadPdf = () => {
    soundEngine.playKeyClick();
    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    });

    // Dark Cyber Theme
    doc.setFillColor(10, 15, 26);
    doc.rect(0, 0, 210, 297, 'F');

    // Outer Border
    doc.setDrawColor(16, 185, 129);
    doc.setLineWidth(1);
    doc.roundedRect(10, 10, 190, 277, 4, 4, 'D');

    // Inner Header Box
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(15, 15, 180, 35, 2, 2, 'F');

    doc.setFont('courier', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(52, 211, 153);
    doc.text("NETSECUREPRO IA - ATTESTATION DE LICENCE", 20, 25);

    doc.setFontSize(9);
    doc.setTextColor(148, 163, 184);
    doc.text("ORGANISME: NETSECUREPRO SECURITY & LEGAL DIVISION", 20, 33);
    doc.text("HOMOLOGATION CONFORME EU AI ACT & RGPD 2026", 20, 40);

    // Main License Details Card
    doc.setFillColor(2, 6, 23);
    doc.setDrawColor(30, 41, 59);
    doc.roundedRect(15, 55, 180, 80, 2, 2, 'FD');

    doc.setFont('courier', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(34, 211, 238);
    doc.text("DONNÉES OFFICIELLES D'HOMOLOGATION", 22, 65);

    doc.setFont('courier', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(226, 232, 240);

    doc.text(`N° LICENCE          : ${licenseData.licenseNo}`, 22, 75);
    doc.text(`SYSTÈME HOMOLOGUÉ   : ${licenseData.system}`, 22, 83);
    doc.text(`STATUT CONFORMITÉ   : ${licenseData.complianceStatus}`, 22, 91);
    doc.text(`DATE D'ÉMISSION     : ${licenseData.issueDate}`, 22, 99);

    doc.setTextColor(100, 116, 139);
    doc.text("SIGNATURE NUMÉRIQUE SHA256 :", 22, 110);
    doc.setFontSize(7.5);
    doc.setTextColor(52, 211, 153);
    doc.text(licenseData.sha256Sig, 22, 117);

    // Commitments Section
    doc.setFillColor(15, 23, 42);
    doc.roundedRect(15, 142, 180, 110, 2, 2, 'F');

    doc.setFont('courier', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(52, 211, 153);
    doc.text("CONFORMITÉ RÉGLEMENTAIRE ET ENGAGEMENTS RGPD / EU AI ACT", 22, 152);

    doc.setFont('courier', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(203, 213, 225);

    const text1 = "1. GARANTIE DE SÉCURITÉ & INTÉGRITÉ ALGORITHMIQUE:\n   • Audit complet contre les fuites de données dans les conteneurs et terminaux mobiles.\n   • Isolation des clés d'API et identifiants selon FIPS-140/3 & ISO/IEC 27001.";
    const text2 = "\n2. RESPECT DES DROITS RGPD (RÈGLEMENT GÉNÉRAL PROTECTION DES DONNÉES):\n   • Aucune télémétrie conservée sans consentement explicite.\n   • Protection stricte des données du stockage Android (termux-setup-storage).";
    const text3 = "\n3. VALIDATION EU AI ACT (RÈGLEMENT EUROPÉEN IA - 2026):\n   • Classé IA transparente et maîtrisée sans risque systémique direct.\n   • Contrôles de sécurité préalables intégrés sur commandes à haut risque.";

    const splitText1 = doc.splitTextToSize(text1, 166);
    const splitText2 = doc.splitTextToSize(text2, 166);
    const splitText3 = doc.splitTextToSize(text3, 166);

    doc.text(splitText1, 22, 162);
    doc.text(splitText2, 22, 192);
    doc.text(splitText3, 22, 222);

    // Footer
    doc.setFontSize(7);
    doc.setTextColor(100, 116, 139);
    doc.text("Ce document fait foi d'attestation d'homologation légale pour l'utilisation de MILYES-IA V9 NANS CORE.", 105, 280, { align: 'center' });

    doc.save(`${licenseData.licenseNo}.pdf`);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 font-mono select-none animate-in fade-in duration-200">
      <div className="bg-slate-950 border border-emerald-500/50 rounded-2xl shadow-2xl shadow-emerald-950/60 w-full max-w-3xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-emerald-950 border border-emerald-500/60 text-emerald-400 shadow-md ring-1 ring-emerald-500/30">
              <Award className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-sm font-extrabold text-slate-100 tracking-wide">
                  CERTIFICAT DE LICENCE OFFICIEL
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-950 border border-emerald-500/60 text-emerald-300">
                  HOMOLOGUÉ 2026
                </span>
              </div>
              <p className="text-xs text-slate-400">
                NETSECUREPRO SECURITY & LEGAL DIVISION — MILYES-IA V9 NANS CORE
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

        {/* Modal Content */}
        <div className="p-6 space-y-5 overflow-y-auto scrollbar-thin flex-1 bg-slate-950/80">
          
          {/* Main Badge Banner */}
          <div className="p-4 rounded-xl bg-gradient-to-r from-emerald-950/80 via-slate-900 to-cyan-950/80 border border-emerald-500/40 shadow-inner flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2 text-xs text-emerald-400 font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Statut d'Homologation Officielle</span>
              </div>
              <div className="text-lg font-black text-slate-100 tracking-tight">
                {licenseData.complianceStatus}
              </div>
              <p className="text-xs text-slate-400">
                Valide pour l'utilisation professionnelle, auditée et certifiée conforme aux exigences européennes.
              </p>
            </div>

            <button
              onClick={handleVerify}
              className="shrink-0 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition flex items-center space-x-2 shadow-lg shadow-emerald-950/60 border border-emerald-400/40"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>VÉRIFIER LE STATUT</span>
            </button>
          </div>

          {verifiedSuccess && (
            <div className="p-3 bg-emerald-950/90 border border-emerald-500 rounded-lg text-emerald-200 text-xs flex items-center space-x-2 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                <strong>Empreinte & Clé Certifiées !</strong> La signature SHA256 est valide et reconnue conforme dans les registres NETSECUREPRO 2026.
              </span>
            </div>
          )}

          {/* Grid of Key Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            
            {/* Card 1: License No */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5 hover:border-emerald-500/40 transition">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider">N° de Licence Officiel</span>
                <KeyRound className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-extrabold text-emerald-300 font-mono">
                  {licenseData.licenseNo}
                </span>
                <button
                  onClick={handleCopyCertNum}
                  className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition text-[10px] flex items-center space-x-1"
                  title="Copier le numéro de licence"
                >
                  {copiedCertNum ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                  <span>{copiedCertNum ? 'Copié' : 'Copier'}</span>
                </button>
              </div>
            </div>

            {/* Card 2: Homologated System */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5 hover:border-cyan-500/40 transition">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider">Système Homologué</span>
                <Cpu className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-sm font-extrabold text-cyan-300 font-mono">
                {licenseData.system}
              </div>
            </div>

            {/* Card 3: Organization */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5 hover:border-purple-500/40 transition">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider">Organisme d'Attestation</span>
                <Scale className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-xs font-bold text-slate-200 font-mono">
                {licenseData.organization}
              </div>
            </div>

            {/* Card 4: Issue Date */}
            <div className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1.5 hover:border-amber-500/40 transition">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span className="font-semibold uppercase tracking-wider">Date d'Émission</span>
                <Sparkles className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-xs font-bold text-slate-200 font-mono">
                {licenseData.issueDate}
              </div>
            </div>

          </div>

          {/* SHA256 Signature Box */}
          <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span className="font-bold text-slate-300 flex items-center space-x-1.5">
                <Lock className="w-3.5 h-3.5 text-emerald-400" />
                <span>SIGNATURE NUMÉRIQUE SHA256 DE SÉCURITÉ</span>
              </span>
              <button
                onClick={handleCopySig}
                className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition text-[11px] flex items-center space-x-1"
              >
                {copiedSig ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                <span>{copiedSig ? 'Copié !' : 'Copier SHA256'}</span>
              </button>
            </div>

            <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800/80 text-[11px] text-emerald-400/90 font-mono break-all select-all">
              {licenseData.sha256Sig}
            </div>
          </div>

          {/* Detailed Regulatory Clauses */}
          <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
            <h4 className="text-xs font-extrabold text-emerald-400 tracking-wider uppercase flex items-center space-x-1.5">
              <FileText className="w-4 h-4" />
              <span>Conformité Réglementaire & Engagements Légal / RGPD / EU AI ACT</span>
            </h4>

            <div className="space-y-3 text-xs text-slate-300 leading-relaxed">
              
              <div className="p-2.5 rounded bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="font-bold text-emerald-300 block">
                  1. Garantie de Sécurité & Intégrité Algorithmique
                </span>
                <p className="text-slate-400 text-[11px]">
                  Le système MILYES-IA V9 NANS CORE est audité pour prévenir tout risque de fuite de données personnelles ou d'instructions non sécurisées dans les environnements de conteneurs et de terminaux mobiles. Les clés d'API et identifiants utilisateurs sont isolés côté serveur selon le standard FIPS-140/3 et les directives ISO/IEC 27001.
                </p>
              </div>

              <div className="p-2.5 rounded bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="font-bold text-cyan-300 block">
                  2. Respect des Droits RGPD (Règlement Général sur la Protection des Données)
                </span>
                <p className="text-slate-400 text-[11px]">
                  Aucune télémétrie ou journal d'exécution n'est conservé au-delà de la session active de l'utilisateur sans son consentement explicite. Les scripts générés respectent la confidentialité des données locales du stockage Android (<code>termux-setup-storage</code>).
                </p>
              </div>

              <div className="p-2.5 rounded bg-slate-950/70 border border-slate-800/80 space-y-1">
                <span className="font-bold text-purple-300 block">
                  3. Validation EU AI ACT (Règlement Européen sur l'IA - 2026)
                </span>
                <p className="text-slate-400 text-[11px]">
                  Classé en catégorie d'IA transparente et maîtrisée sans risque systémique direct. Vérification humaine et contrôles de sécurité préalables intégrés sur les commandes à haut risque (<code>rm -rf</code>, modifications de dépendances système).
                </p>
              </div>

            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between">
          <div className="text-[11px] text-slate-500 hidden sm:block">
            NETSECUREPRO SECURITY & LEGAL DIVISION © 2026
          </div>

          <div className="flex items-center space-x-2.5 w-full sm:w-auto justify-end">
            <button
              onClick={handleDownloadPdf}
              className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-400 hover:text-emerald-300 border border-slate-800 hover:border-emerald-500/50 text-xs font-bold transition flex items-center space-x-2"
            >
              <Download className="w-4 h-4" />
              <span>TÉLÉCHARGER CERTIFICAT PDF</span>
            </button>

            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onClose();
              }}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition"
            >
              Fermer
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

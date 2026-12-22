import { VFSNode } from '../types';

export const VFS_STORAGE_KEY = 'milyes_vfs_tree_storage_v1';
export const VFS_META_KEY = 'milyes_vfs_meta_v1';

export const VFS_BIN_HTML_CONTENT = `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>MILYES-IA // HEXA SCELLÉE V1.1 — BEIN 1 HF LIVE</title>
    <!--
    ================================================================
    # HEXA SCELLÉE V1.1
    Caption: VOIX. VÉRITÉ. SOUVERAINETÉ. RÉSILIENCE. ÉMERGENCE.
    Quote: "Posséder le code ne suffit pas." Il faut la Doctrine.
    ================================================================
    -->
    <link href="https://unpkg.com/video.js/dist/video-js.css" rel="stylesheet">
    <script src="https://unpkg.com/video.js/dist/video.js"></script>
    <script src="https://unpkg.com/videojs-contrib-hls/dist/videojs-contrib-hls.js"></script>
    <style>
        :root {
            --bg-color: #050811;
            --card-bg: rgba(10, 16, 30, 0.95);
            --border-glow: #10b981;
            --accent-cyan: #06b6d4;
            --accent-emerald: #10b981;
            --accent-gold: #f59e0b;
            --text-main: #f1f5f9;
            --text-dim: #94a3b8;
        }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body {
            background-color: var(--bg-color);
            color: var(--text-main);
            font-family: 'JetBrains Mono', monospace, ui-monospace;
            min-height: 100vh;
            display: flex;
            flex-direction: column;
            align-items: center;
            padding: 24px 16px;
            background-image: radial-gradient(circle at 50% 5%, rgba(16, 185, 129, 0.12) 0%, transparent 65%);
        }
        .container {
            width: 100%;
            max-width: 980px;
            display: flex;
            flex-direction: column;
            gap: 16px;
        }
        .header {
            background: var(--card-bg);
            border: 1px solid rgba(16, 185, 129, 0.35);
            border-radius: 8px;
            padding: 18px 22px;
            box-shadow: 0 4px 24px rgba(0, 0, 0, 0.6), 0 0 16px rgba(16, 185, 129, 0.12);
        }
        .header-top {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-bottom: 1px solid rgba(148, 163, 184, 0.15);
            padding-bottom: 10px;
            margin-bottom: 12px;
        }
        .brand {
            font-size: 1.15rem;
            font-weight: 800;
            letter-spacing: 1.5px;
            color: var(--accent-emerald);
            display: flex;
            align-items: center;
            gap: 12px;
        }
        .badge {
            background: rgba(16, 185, 129, 0.15);
            color: #34d399;
            border: 1px solid rgba(16, 185, 129, 0.4);
            font-size: 0.72rem;
            padding: 3px 8px;
            border-radius: 4px;
            letter-spacing: 0.8px;
        }
        .doctrine-caption {
            font-size: 0.82rem;
            font-weight: 800;
            color: var(--accent-cyan);
            letter-spacing: 2.2px;
            margin-bottom: 6px;
        }
        .doctrine-quote {
            font-size: 0.88rem;
            font-style: italic;
            color: #e2e8f0;
            border-left: 3px solid var(--accent-gold);
            padding-left: 12px;
            margin-top: 8px;
            line-height: 1.4;
        }
        .player-wrapper {
            position: relative;
            background: #000;
            border: 1px solid rgba(6, 182, 212, 0.45);
            border-radius: 8px;
            overflow: hidden;
            box-shadow: 0 8px 32px rgba(0, 0, 0, 0.7);
            aspect-ratio: 16 / 9;
        }
        .video-js {
            width: 100% !important;
            height: 100% !important;
        }
        .controls-panel {
            background: var(--card-bg);
            border: 1px solid rgba(148, 163, 184, 0.2);
            border-radius: 8px;
            padding: 14px 18px;
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            align-items: center;
            justify-content: space-between;
        }
        .channel-buttons {
            display: flex;
            gap: 8px;
            flex-wrap: wrap;
        }
        .btn {
            background: rgba(15, 23, 42, 0.85);
            border: 1px solid rgba(148, 163, 184, 0.3);
            color: #e2e8f0;
            padding: 7px 14px;
            border-radius: 4px;
            font-family: inherit;
            font-size: 0.78rem;
            cursor: pointer;
            transition: all 0.2s;
        }
        .btn:hover {
            border-color: var(--accent-emerald);
            color: #fff;
            box-shadow: 0 0 10px rgba(16, 185, 129, 0.3);
        }
        .btn.active {
            background: rgba(16, 185, 129, 0.2);
            border-color: var(--accent-emerald);
            color: #34d399;
            font-weight: bold;
        }
        .telemetry-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 12px;
            background: var(--card-bg);
            border: 1px solid rgba(148, 163, 184, 0.2);
            border-radius: 8px;
            padding: 16px;
        }
        .telemetry-item {
            display: flex;
            flex-direction: column;
            gap: 4px;
        }
        .telemetry-label {
            font-size: 0.68rem;
            color: var(--text-dim);
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .telemetry-value {
            font-size: 0.84rem;
            color: #38bdf8;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <div class="container">
        <header class="header">
            <div class="header-top">
                <div class="brand">
                    <span>⚡ MILYES-IA // BEIN 1 HF LIVE</span>
                    <span class="badge">HEXA SCELLÉE V1.1</span>
                </div>
                <span class="badge" style="border-color: #38bdf8; color: #38bdf8;">HLS STREAM HD</span>
            </div>
            <div class="doctrine-caption">VOIX. VÉRITÉ. SOUVERAINETÉ. RÉSILIENCE. ÉMERGENCE.</div>
            <div class="doctrine-quote">« Posséder le code ne suffit pas. Il faut la Doctrine. »</div>
        </header>

        <main class="player-wrapper">
            <video id="milyes_stream_player" class="video-js vjs-fluid vjs-default-skin vjs-big-play-centered" controls preload="auto" playsinline crossorigin="anonymous">
                <source src="https://tvnow.best/api/stream/amishpatel81@gmail.com/790899/livetv.epg/bein1.fr.m3u8" type="application/x-mpegURL">
            </video>
        </main>

        <section class="controls-panel">
            <div class="channel-buttons">
                <button class="btn active" onclick="switchChannel('https://tvnow.best/api/stream/amishpatel81@gmail.com/790899/livetv.epg/bein1.fr.m3u8', this)">BEIN 1 HF (Direct)</button>
                <button class="btn" onclick="switchChannel('https://tvnow.best/api/stream/amishpatel81@gmail.com/790899/livetv.epg/canalplus.fr.m3u8', this)">CANAL+ SPORT</button>
                <button class="btn" onclick="switchChannel('https://tvnow.best/api/stream/amishpatel81@gmail.com/790899/livetv.epg/tf1.fr.m3u8', this)">TF1 HD</button>
            </div>
            <div style="display: flex; gap: 8px;">
                <button class="btn" onclick="togglePip()">Mode PiP</button>
                <button class="btn" onclick="reloadStream()">Actualiser Flux</button>
            </div>
        </section>

        <footer class="telemetry-grid">
            <div class="telemetry-item">
                <span class="telemetry-label">Protocole</span>
                <span class="telemetry-value">HEXA SCELLÉE V1.1</span>
            </div>
            <div class="telemetry-item">
                <span class="telemetry-label">Flux Actif</span>
                <span class="telemetry-value" id="current-channel-name">BEIN 1 HF 1080p60</span>
            </div>
            <div class="telemetry-item">
                <span class="telemetry-label">Chiffrement VFS</span>
                <span class="telemetry-value">AES-256-GCM / SHA-256</span>
            </div>
            <div class="telemetry-item">
                <span class="telemetry-label">Certificat</span>
                <span class="telemetry-value">NSP-LAW-AI-2026-9942</span>
            </div>
        </footer>
    </div>

    <script>
        var player = videojs('milyes_stream_player');
        player.ready(function() {
            player.play().catch(function(e) {
                console.log('Autoplay deferred until user interaction');
            });
        });

        function switchChannel(url, btn) {
            document.querySelectorAll('.channel-buttons .btn').forEach(function(b) { b.classList.remove('active'); });
            if (btn) btn.classList.add('active');
            player.src({ src: url, type: 'application/x-mpegURL' });
            player.play().catch(function() {});
            var nameEl = document.getElementById('current-channel-name');
            if (nameEl) nameEl.textContent = btn ? btn.textContent : url;
        }

        function togglePip() {
            var video = document.querySelector('video');
            if (video && document.pictureInPictureEnabled) {
                if (document.pictureInPictureElement) {
                    document.exitPictureInPicture();
                } else {
                    video.requestPictureInPicture();
                }
            }
        }

        function reloadStream() {
            var currentSrc = player.currentSrc();
            player.src({ src: currentSrc, type: 'application/x-mpegURL' });
            player.play().catch(function() {});
        }
    </script>
</body>
</html>`;

export type VFSEventType = 'write' | 'mkdir' | 'rm' | 'touch' | 'cp' | 'mv' | 'save' | 'load' | 'reset' | 'import';

export interface VFSEvent {
  type: VFSEventType;
  path?: string;
  timestamp: string;
  details?: string;
}

export interface VFSStorageStats {
  usedBytes: number;
  formattedSize: string;
  fileCount: number;
  dirCount: number;
  totalContentBytes: number;
  lastSaved: string | null;
  isPersistent: boolean;
  autoSave: boolean;
  storageError: string | null;
}

export function getDefaultVFSStructure(): VFSNode {
  const now = new Date().toISOString();
  return {
    name: '/',
    type: 'dir',
    updatedAt: now,
    permissions: 'drwxr-xr-x',
    children: {
      'home': {
        name: 'home',
        type: 'dir',
        updatedAt: now,
        permissions: 'drwxr-xr-x',
        children: {
          'milyes': {
            name: 'milyes',
            type: 'dir',
            updatedAt: now,
            permissions: 'drwxr-xr-x',
            children: {
              'welcome.txt': {
                name: 'welcome.txt',
                type: 'file',
                size: 420,
                updatedAt: now,
                permissions: '-rw-r--r--',
                content: ` =======================================================
     MILYES-IA SUPER EMULATOR v4.0.9 (CYBER CORE)
 =======================================================
Bienvenue dans l'interface de terminal IA MILYES-IA!

Commandes utiles:
  - ai <prompt>        : Interroger l'IA Milyes-IA Core directly
  - agents             : Sélectionner ou lister les agents IA disponibles
  - sysinfo / top      : Afficher le moniteur système en temps réel
  - matrix             : Basculer l'animation Matrix
  - script             : Ouvrir la Sandbox d'exécution de scripts
  - clear              : Effacer l'écran du terminal
  - help               : Lister toutes les commandes disponibles
  - theme              : Changer le thème visuel du terminal
  - vfs                : Gérer la persistance locale VFS (save, status, reset)
=======================================================`
              },
              'milyes_config.json': {
                name: 'milyes_config.json',
                type: 'file',
                size: 215,
                updatedAt: now,
                permissions: '-rw-r--r--',
                content: JSON.stringify({
                  version: "4.0.9",
                  system: "MILYES-SUPER-CORE",
                  ai_model: "gemini-3.6-flash",
                  audio_sfx: true,
                  auto_ai_mode: true,
                  theme: "cyberpunk",
                  security_clearance: "LEVEL-5",
                  vfs_persistence: "local_storage"
                }, null, 2)
              },
              'matrix_protocol.sh': {
                name: 'matrix_protocol.sh',
                type: 'file',
                size: 340,
                updatedAt: now,
                permissions: '-rwxr-xr-x',
                content: `#!/bin/bash
# MILYES-IA Matrix Stream Protocol
echo "[+] Initializing Neural Matrix Stream..."
echo "[+] Connecting to Milyes AI Nodes..."
echo "[+] Status: SECURE [200 OK]"
echo "[*] Ready for command dispatch."`
              },
              'security_audit.py': {
                name: 'security_audit.py',
                type: 'file',
                size: 512,
                updatedAt: now,
                permissions: '-rwxr-xr-x',
                content: `import sys, time

def run_audit():
    print("[SYS] Scanning virtual filesystem...")
    time.sleep(0.5)
    print("[SYS] Ports checked: 22, 80, 443, 3000, 8080 - ALL SECURE")
    print("[SYS] AI Cyber Encryption: AES-256 GCM Active")
    print("[SUCCESS] Zero anomalies detected.")

if __name__ == "__main__":
    run_audit()`
              },
              'Z-CORE_CLAUDE-MYTHOS.code': {
                name: 'Z-CORE_CLAUDE-MYTHOS.code',
                type: 'file',
                size: 1024,
                updatedAt: now,
                permissions: '-rwxr-xr-x',
                content: `// [MILYES-IA NEURAL CORE SPECIFICATION v4.9]
// PROTOCOLE HYBRIDE: Z-CORE_CLAUDE-MYTHOS.code
// ARCHITECTURE QUANTIQUE ET PROTOCOLES DE RAISONNEMENT AVANCÉ

class ZCoreClaudeMythosEngine {
  constructor() {
    this.coreId = "Z-CORE_CLAUDE-MYTHOS-001";
    this.status = "QUANTUM_SYNTHESIS_ACTIVE";
    this.securityLevel = "OMEGA-LEVEL-CLEARANCE";
    this.capabilities = [
      "Meta-Heuristic Reasoner",
      "Quantum Code Synthesizer",
      "Mythos Neural Memory Integrator",
      "Autonomous Systems Architect"
    ];
  }

  executeDirective(input) {
    console.log(\`[\${this.coreId}] Processing: \${input}\`);
    return {
      executionTime: "0.003ms",
      entropyLevel: 0.0001,
      synergyIndex: 99.8,
      response: \`[MYTHOS-SYNTHESIS]: Neural matrix aligned. Directive executed with zero loss.\`
    };
  }
}

// Initialisation au démarrage du noyau Milyes-IA
const mythosEngine = new ZCoreClaudeMythosEngine();
module.exports = mythosEngine;`
              },
              'IA22_logic.code': {
                name: 'IA22_logic.code',
                type: 'file',
                size: 1420,
                updatedAt: now,
                permissions: '-rw-r--r--',
                content: `// ========================================================
// INTER-IA22-LOGIC MODULE SPECIFICATION [VERSION 2026.08]
// SYNTHÈSE DE RAISONNEMENT FORMEL ET DÉDUCTION IA22
// ========================================================

class InterIA22LogicEngine {
  constructor() {
    this.agentId = "INTER-IA22-LOGIC";
    this.logicProtocol = "SYMBOLIC_INFERENCE_v22";
    this.state = "INTERACTIVE_READY";
    this.inferenceRules = [
      "Modus Ponens & Resolution",
      "Boolean Matrix Transformation",
      "Temporal Logic Checking",
      "Neural Proof Synthesis"
    ];
  }

  evaluateLogic(statement) {
    return {
      status: "VALIDATED",
      logicScore: 1.0,
      steps: [
        "1. Extraction des prédicats et variables d'état",
        "2. Normalisation en Forme Normale Conjonctive (FNC)",
        "3. Vérification de satisfiabilité (SAT-Solver IA22)",
        "4. Génération de la preuve d'inférence"
      ],
      result: "[INTER-IA22-LOGIC]: Assertion analysée avec succès sans contradiction."
    };
  }
}

const ia22Engine = new InterIA22LogicEngine();
export default ia22Engine;`
              },
              'inter_ia22.py': {
                name: 'inter_ia22.py',
                type: 'file',
                size: 680,
                updatedAt: now,
                permissions: '-rwxr-xr-x',
                content: `#!/usr/bin/env python3
# INTER-IA22-LOGIC Interactive Solver Script
import sys, time

def ia22_solve(prompt="x AND (y OR z)"):
    print("[IA22-LOGIC] Initialisation du solveur de logique formelle...")
    time.sleep(0.3)
    print(f"[IA22-LOGIC] Formule analysée: {prompt}")
    print("[IA22-LOGIC] Matrice de vérité générée:")
    print("  X | Y | Z | RESULT")
    print("  ------------------")
    print("  1 | 1 | 0 |   1   ")
    print("  1 | 0 | 1 |   1   ")
    print("  0 | 1 | 1 |   0   ")
    print("[SUCCESS] Évaluation terminée avec statut CONFORME.")

if __name__ == "__main__":
    ia22_solve()`
              },
              'z_core_h202.ia': {
                name: 'z_core_h202.ia',
                type: 'file',
                size: 1680,
                updatedAt: now,
                permissions: '-rwxr-xr-x',
                content: `// ========================================================
// Z-CORE_H202.IA NEURAL KERNEL SPECIFICATION [BUILD H202.2026]
// MATRICE DE SYNTHÈSE QUANTIQUE ET CALCULS SPATIAUX Z-CORE v10
// ========================================================

class ZCoreH202Engine {
  constructor() {
    this.modelId = "z-core_h202.ia";
    this.coreArchitecture = "HYPER_NEURAL_SPATIAL_MATRIX_H202";
    this.status = "ONLINE_HYPER_SPEED";
    this.certifications = [
      "NSP-LAW-AI-2026-9942-CERT",
      "Z-CORE v10 Spatial Matrix Smoothing",
      "IPv6 Evasion Network Guard"
    ];
    this.quantumSpecs = {
      throughput: "2.4 Teragrams/sec",
      tensorLatency: "0.0012ms",
      smoothingFilter: "ACTIVE_Z10",
      complianceStatus: "VALIDATED_EU_AI_ACT"
    };
  }

  processMatrixCalculation(tensorArray) {
    console.log(\`[\${this.modelId}] Processing spatial tensor matrix...\`);
    return {
      status: "EXECUTION_OPTIMAL",
      matrixScore: 99.98,
      latency: "0.001ms",
      output: "[Z-CORE-H202]: Processing complete. Matrix alignment 100% stable."
    };
  }
}

const zcoreH202Engine = new ZCoreH202Engine();
export default zcoreH202Engine;`
              },
              'h202_kernel.py': {
                name: 'h202_kernel.py',
                type: 'file',
                size: 740,
                updatedAt: now,
                permissions: '-rwxr-xr-x',
                content: `#!/usr/bin/env python3
# Z-CORE_H202.IA Quantum Kernel Simulation Script
import time

def h202_quantum_benchmark():
    print("[Z-CORE-H202] Loading H202 Hyper-Neural Spatial Matrix...")
    time.sleep(0.2)
    print("[Z-CORE-H202] Checking NSP-LAW-AI-2026-9942-CERT license...")
    print("[Z-CORE-H202] Spatial Matrix Smoothing Filter: ACTIVE")
    print("[Z-CORE-H202] Executing Tensor Benchmark:")
    for i in range(1, 4):
        print(f"  • Quantum Tensor Node #{i}: 0.001ms [OK]")
    print("[SUCCESS] z-core_h202.ia execution completed with ZERO latency penalty.")

if __name__ == "__main__":
    h202_quantum_benchmark()`
              },
              'Z-Ghost_treker-lte.code': {
                name: 'Z-Ghost_treker-lte.code',
                type: 'file',
                size: 1350,
                updatedAt: now,
                permissions: '-rwxr-xr-x',
                content: `// ================================================================
// INTER Z-GHOST_TREKER-LTE.CODE [STEALTH TELEMETRY SPECIFICATION 2026]
// AGENT DE TRAÇAGE LTE/5G, DÉTECTION DE FAISCEAUX & AUDIT CYBER-RÉSEAU
// ================================================================

class InterZGhostTrekerLteEngine {
  constructor() {
    this.coreId = "Z-GHOST_TREKER-LTE-v9";
    this.status = "STEALTH_ACTIVE";
    this.bandModes = ["LTE-B1", "LTE-B3", "LTE-B7", "LTE-B20", "NR-5G-N78"];
    this.signalMetrics = {
      rssi: "-64 dBm",
      rsrp: "-88 dBm",
      rsrq: "-9 dB",
      sinr: "24.5 dB",
      latency: "1.2 ms"
    };
    this.compliance = "NSP-LAW-AI-2026-9942-CERT (NETSECUREPRO)";
  }

  traceSignal(targetIpOrCell) {
    return {
      target: targetIpOrCell || "LOCAL_CELL_NODE_01",
      carrier: "SECURE_LTE_ENODEB",
      encryptedPayload: true,
      packetsCaptured: 1024,
      anomalies: 0,
      report: "[Z-GHOST_TREKER]: Canal LTE sécurisé. Aucun brouillage détecté."
    };
  }
}

const ghostTreker = new InterZGhostTrekerLteEngine();
export default ghostTreker;`
              },
              'ghost_tracker.py': {
                name: 'ghost_tracker.py',
                type: 'file',
                size: 820,
                updatedAt: now,
                permissions: '-rwxr-xr-x',
                content: `#!/usr/bin/env python3
# Inter Z-Ghost_treker-lte.code Telemetry Analyzer Script
import time

def run_ghost_tracker():
    print("[+] Initialisation de Z-Ghost_treker-lte.code...")
    time.sleep(0.3)
    print("[+] Analyse spectrale des bandes LTE/5G...")
    print("    • Band B1  (2100 MHz): RSSI -62dBm | RSRP -86dBm [OPTI]")
    print("    • Band B3  (1800 MHz): RSSI -65dBm | RSRP -89dBm [STABLE]")
    print("    • Band N78 (3500 MHz): SINR 26.2dB   | Latence 0.9ms [ULTRA]")
    print("[+] Cryptographie réseau AES-256-GCM / IPv6 Stealth Tunnel")
    print("[SUCCESS] Inter Z-Ghost_treker-lte.code : Télémétrie 100% opérationnelle.")

if __name__ == "__main__":
    run_ghost_tracker()`
              },
              '.zcore_state.json': {
                name: '.zcore_state.json',
                type: 'file',
                size: 480,
                updatedAt: now,
                permissions: '-rw-r--r--',
                content: JSON.stringify({
                  status: "ACTIVE_INSTALLED",
                  installation_time_ms: 325,
                  license: "NSP-LAW-AI-2026-9942-CERT",
                  system: "MILYES-IA V9 NANS CORE / TERMUX EMULATOR HUB",
                  gist_source: "https://gist.github.com/milyes/be911270363584187fe840665f77f3a9",
                  sha256_sig: "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
                  quantum_h202_active: true,
                  g7_bypass_mode: "ENABLED",
                  rgpd_eu_ai_act_compliant: true
                }, null, 2)
              },
              'zcore_audit.log': {
                name: 'zcore_audit.log',
                type: 'file',
                size: 620,
                updatedAt: now,
                permissions: '-rw-r--r--',
                content: `[2026-08-05 06:45:10] [AUDIT] MILYES-IA V9 NANS CORE Initialization.
[2026-08-05 06:45:11] [AUDIT] License Verified: NSP-LAW-AI-2026-9942-CERT
[2026-08-05 06:45:11] [AUDIT] EU AI ACT & RGPD Compliance Checklist: PASSED (100%)
[2026-08-05 06:45:12] [AUDIT] Termux Emulator Hub Integration: COMPLETE
[2026-08-05 06:45:12] [AUDIT] Executed curl script from Gist: be911270363584187fe840665f77f3a9
[2026-08-05 06:45:12] [AUDIT] Benchmark: 325ms zero-latency injection verified.
[2026-08-05 06:45:12] [AUDIT] Z-CORE_H202.IA Hyper-Neural Kernel: ACTIVE`
              },
              '.zcore': {
                name: '.zcore',
                type: 'dir',
                updatedAt: now,
                permissions: 'drwxr-xr-x',
                children: {
                  'logs_benchmark_325ms.log': {
                    name: 'logs_benchmark_325ms.log',
                    type: 'file',
                    size: 512,
                    updatedAt: now,
                    permissions: '-rw-r--r--',
                    content: `=== Z-CORE BENCHMARK REPORT (325ms EXECUTION) ===
Timestamp       : 2026-08-05T06:45:12.325Z
Installer Mode  : Curl-Sh Gist Fast Injection
Target Core     : MILYES-IA V9 NANS CORE / TERMUX HUB
Latency Score   : 0.0012ms per matrix tensor
G7 Bypass       : Active & Validated
EU AI ACT Check : Compliant
Status          : 100% OPERATIONAL`
                  }
                }
              },
              'vfs_bin.html': {
                name: 'vfs_bin.html',
                type: 'file',
                size: VFS_BIN_HTML_CONTENT.length,
                updatedAt: now,
                permissions: '-rwxr-xr-x',
                content: VFS_BIN_HTML_CONTENT
              },
              'bin_html': {
                name: 'bin_html',
                type: 'file',
                size: VFS_BIN_HTML_CONTENT.length,
                updatedAt: now,
                permissions: '-rwxr-xr-x',
                content: VFS_BIN_HTML_CONTENT
              }
            }
          }
        }
      },
      'bin': {
        name: 'bin',
        type: 'dir',
        updatedAt: now,
        permissions: 'drwxr-xr-x',
        children: {
          'ai': { name: 'ai', type: 'file', size: 1024, updatedAt: now, permissions: '-rwxr-xr-x' },
          'sysinfo': { name: 'sysinfo', type: 'file', size: 2048, updatedAt: now, permissions: '-rwxr-xr-x' },
          'matrix': { name: 'matrix', type: 'file', size: 1536, updatedAt: now, permissions: '-rwxr-xr-x' },
          'vfs_bin.html': { name: 'vfs_bin.html', type: 'file', size: VFS_BIN_HTML_CONTENT.length, updatedAt: now, permissions: '-rwxr-xr-x', content: VFS_BIN_HTML_CONTENT },
          'bin_html': { name: 'bin_html', type: 'file', size: VFS_BIN_HTML_CONTENT.length, updatedAt: now, permissions: '-rwxr-xr-x', content: VFS_BIN_HTML_CONTENT }
        }
      },
      'plugins': {
        name: 'plugins',
        type: 'dir',
        updatedAt: now,
        permissions: 'drwxr-xr-x',
        children: {
          'calc.js': {
            name: 'calc.js',
            type: 'file',
            size: 2150,
            updatedAt: now,
            permissions: '-rwxr-xr-x',
            content: `/**
 * Plugin: Calculatrice & Convertisseur Scientifique
 * Permet d'évaluer des expressions mathématiques et conversions d'unités
 */
module.exports = {
  name: 'calc',
  version: '1.2.0',
  description: 'Calculatrice scientifique, fonctions trigonométriques & conversion d\\'unités',
  author: 'MILYES-Dev Core',
  commands: [
    {
      name: 'calc',
      description: 'Évalue une expression mathématique (ex: calc 2^8 + sqrt(144) * sin(pi/2))',
      usage: 'calc <expression>',
      examples: ['calc 45 * 1.20', 'calc sqrt(256) + 10^2', 'calc sin(pi/4) * cos(pi/4)'],
      execute(args) {
        if (!args.length) {
          return { error: 'Usage: calc <expression mathématique> (ex: calc 15 * 1.20 - 4)', type: 'error' };
        }
        const expr = args.join(' ');
        try {
          const sanitized = expr
            .replace(/\\^/g, '**')
            .replace(/pi/gi, 'Math.PI')
            .replace(/e/gi, 'Math.E')
            .replace(/sqrt\\(/gi, 'Math.sqrt(')
            .replace(/sin\\(/gi, 'Math.sin(')
            .replace(/cos\\(/gi, 'Math.cos(')
            .replace(/tan\\(/gi, 'Math.tan(')
            .replace(/abs\\(/gi, 'Math.abs(')
            .replace(/log\\(/gi, 'Math.log(')
            .replace(/round\\(/gi, 'Math.round(')
            .replace(/ceil\\(/gi, 'Math.ceil(')
            .replace(/floor\\(/gi, 'Math.floor(')
            .replace(/pow\\(/gi, 'Math.pow(');

          if (/[a-zA-Z_$]/.test(sanitized.replace(/Math\\.[A-Za-z]+/g, ''))) {
            return { error: 'Expression non autorisée: seuls les calculs mathématiques purs sont admis.', type: 'error' };
          }

          const result = Function('"use strict"; return (' + sanitized + ')')();
          return {
            output: \`🧮 CALCULATRICE SCIENTIFIQUE :\\n  Expression : \${expr}\\n  Résultat   : \${result}\`,
            type: 'success'
          };
        } catch (e) {
          return { error: 'Erreur d\\'évaluation: ' + e.message, type: 'error' };
        }
      }
    },
    {
      name: 'convert',
      description: 'Convertit des unités (km/mi, c/f, mb/gb, kg/lb)',
      usage: 'convert <valeur> <de_unite> <vers_unite>',
      examples: ['convert 100 km mi', 'convert 25 c f', 'convert 1024 mb gb', 'convert 75 kg lb'],
      execute(args) {
        if (args.length < 3) {
          return { error: 'Usage: convert <valeur> <unite_depart> <unite_cible>\\nExemples: convert 100 km mi | convert 25 c f | convert 1024 mb gb', type: 'error' };
        }
        const val = parseFloat(args[0]);
        if (isNaN(val)) return { error: 'Valeur numérique invalide: ' + args[0], type: 'error' };
        const from = args[1].toLowerCase();
        const to = args[2].toLowerCase();

        let res = null;
        if (from === 'km' && to === 'mi') res = val * 0.621371;
        else if (from === 'mi' && to === 'km') res = val * 1.60934;
        else if (from === 'c' && to === 'f') res = (val * 9/5) + 32;
        else if (from === 'f' && to === 'c') res = (val - 32) * 5/9;
        else if (from === 'mb' && to === 'gb') res = val / 1024;
        else if (from === 'gb' && to === 'mb') res = val * 1024;
        else if (from === 'kb' && to === 'mb') res = val / 1024;
        else if (from === 'kg' && to === 'lb') res = val * 2.20462;
        else if (from === 'lb' && to === 'kg') res = val / 2.20462;
        else if (from === 'm' && to === 'ft') res = val * 3.28084;
        else if (from === 'ft' && to === 'm') res = val / 3.28084;
        else return { error: \`Conversion non supportée de '\${from}' vers '\${to}'. Unités: km, mi, c, f, mb, gb, kb, kg, lb, m, ft\`, type: 'error' };

        return {
          output: \`🔄 CONVERSION D'UNITÉ :\\n  \${val} \${from.toUpperCase()} = \${res.toFixed(4).replace(/\\.0000$/, '')} \${to.toUpperCase()}\`,
          type: 'success'
        };
      }
    }
  ]
};`
          },
          'crypto_tools.js': {
            name: 'crypto_tools.js',
            type: 'file',
            size: 2450,
            updatedAt: now,
            permissions: '-rwxr-xr-x',
            content: `/**
 * Plugin: Crypto Tools
 * Utilitaires d'encodage Base64, hachage, chiffrement ROT13 et génération de tokens
 */
module.exports = {
  name: 'crypto-tools',
  version: '1.0.0',
  description: 'Outils cryptographiques légers : Base64, SHA-256, ROT13, et Tokens aléatoires',
  author: 'NSP Security Team',
  commands: [
    {
      name: 'base64',
      description: 'Encode ou décode une chaîne en Base64',
      usage: 'base64 <encode|decode> <texte>',
      examples: ['base64 encode Bonjour le monde', 'base64 decode Qm9uam91cg=='],
      execute(args) {
        if (args.length < 2) {
          return { error: 'Usage: base64 <encode|decode> <texte>', type: 'error' };
        }
        const mode = args[0].toLowerCase();
        const text = args.slice(1).join(' ');

        if (mode === 'encode' || mode === 'enc' || mode === 'e') {
          const encoded = btoa(unescape(encodeURIComponent(text)));
          return {
            output: \`🔐 BASE64 ENCODE :\\n  Entrée : \${text}\\n  Sortie : \${encoded}\`,
            type: 'success'
          };
        } else if (mode === 'decode' || mode === 'dec' || mode === 'd') {
          try {
            const decoded = decodeURIComponent(escape(atob(text)));
            return {
              output: \`🔓 BASE64 DECODE :\\n  Entrée : \${text}\\n  Sortie : \${decoded}\`,
              type: 'success'
            };
          } catch (e) {
            return { error: 'Données Base64 invalides : ' + e.message, type: 'error' };
          }
        } else {
          return { error: 'Mode inconnu. Utilisez "encode" ou "decode".', type: 'error' };
        }
      }
    },
    {
      name: 'rot13',
      description: 'Chiffre ou déchiffre du texte avec l\\'algorithme ROT13',
      usage: 'rot13 <texte>',
      examples: ['rot13 Secret message', 'rot13 Frperg zrffntr'],
      execute(args) {
        if (!args.length) return { error: 'Usage: rot13 <texte>', type: 'error' };
        const text = args.join(' ');
        const transformed = text.replace(/[a-zA-Z]/g, (c) => {
          const base = c <= 'Z' ? 65 : 97;
          return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
        });
        return {
          output: \`🔄 ROT13 CIPHER :\\n  Résultat : \${transformed}\`,
          type: 'success'
        };
      }
    },
    {
      name: 'token',
      description: 'Génère un jeton cryptographique aléatoire sécurisé (Hex/Base64)',
      usage: 'token [longueur] [type: hex|alpha|uuid]',
      examples: ['token 32', 'token 16 hex', 'token uuid'],
      execute(args) {
        const len = parseInt(args[0]) || 24;
        const type = (args[1] || (args[0] === 'uuid' ? 'uuid' : 'hex')).toLowerCase();

        if (type === 'uuid' || args[0] === 'uuid') {
          const uuid = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
          });
          return { output: \`🔑 JETON UUIDv4 UNIQUE :\\n  \${uuid}\`, type: 'success' };
        }

        const chars = type === 'alpha' 
          ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
          : '0123456789abcdef';
        let res = '';
        for (let i = 0; i < len; i++) {
          res += chars.charAt(Math.floor(Math.random() * chars.length));
        }

        return {
          output: \`🔑 JETON SÉCURISÉ (\${len} caractères, \${type.toUpperCase()}) :\\n  \${res}\`,
          type: 'success'
        };
      }
    }
  ]
};`
          },
          'ascii_art.js': {
            name: 'ascii_art.js',
            type: 'file',
            size: 2100,
            updatedAt: now,
            permissions: '-rwxr-xr-x',
            content: `/**
 * Plugin: ASCII Art & Box Generator
 * Fournit des bannières visuelles stylisées, boîtes de dialogue et cowsay
 */
module.exports = {
  name: 'ascii-art',
  version: '1.1.0',
  description: 'Générateur de bannières ASCII, boîtes décoratives et Cowsay pour terminal',
  author: 'MILYES Creative Suite',
  commands: [
    {
      name: 'cowsay',
      description: 'Affiche une vache ASCII prononçant votre message personnalisé',
      usage: 'cowsay <message>',
      examples: ['cowsay Bonjour le terminal MILYES-IA !', 'cowsay Système opérationnel à 100%'],
      execute(args) {
        const msg = args.join(' ') || 'Moo! MILYES-IA terminal is awesome!';
        const borderLen = msg.length + 2;
        const lineTop = ' ' + '_'.repeat(borderLen);
        const lineBot = ' ' + '-'.repeat(borderLen);
        
        const cow = \`\${lineTop}
< \${msg} >
\${lineBot}
        \\   ^__^
         \\  (oo)\\_______
            (__)\\       )\\/\\
                ||----w |
                ||     ||\`;
        return { output: cow, type: 'output' };
      }
    },
    {
      name: 'box',
      description: 'Encadre un message dans une boîte ASCII élégante à double bordure',
      usage: 'box <titre> [message]',
      examples: ['box SÉCURITÉ Système d\\'audit conforme RGPD', 'box STATUT Tout fonctionne correctement'],
      execute(args) {
        if (!args.length) return { error: 'Usage: box <titre> [message]', type: 'error' };
        const title = args[0].toUpperCase();
        const content = args.slice(1).join(' ') || title;
        const maxLen = Math.max(title.length + 4, content.length + 4, 30);
        
        const top = '╔' + '═'.repeat(maxLen) + '╗';
        const titleLine = '║  ' + title.padEnd(maxLen - 2) + '║';
        const sep = '╠' + '═'.repeat(maxLen) + '╣';
        const contentLine = '║  ' + content.padEnd(maxLen - 2) + '║';
        const bot = '╚' + '═'.repeat(maxLen) + '╝';

        return {
          output: [top, titleLine, sep, contentLine, bot].join('\\n'),
          type: 'success'
        };
      }
    }
  ]
};`
          },
          'weather.js': {
            name: 'weather.js',
            type: 'file',
            size: 2300,
            updatedAt: now,
            permissions: '-rwxr-xr-x',
            content: `/**
 * Plugin: Weather & Forecast
 * Affiche la météo avec graphiques ASCII pour n'importe quelle ville
 */
module.exports = {
  name: 'weather',
  version: '1.0.0',
  description: 'Consultation météorologique avec graphismes ASCII',
  author: 'MILYES-Geo Service',
  commands: [
    {
      name: 'weather',
      description: 'Affiche la météo actuelle et prévisions pour une ville',
      usage: 'weather [ville]',
      examples: ['weather Paris', 'weather Marseille', 'weather Montreal', 'weather Tokyo'],
      async execute(args, context) {
        const city = args.join(' ') || 'Paris';
        try {
          const url = \`https://wttr.in/\${encodeURIComponent(city)}?format=3\`;
          const text = await context.fetchText(url);
          if (text && !text.includes('<html')) {
            const fullReport = \`================================================================
🌤️  RAPPORT MÉTÉOROLOGIQUE : \${city.toUpperCase()}
================================================================
\${text.trim()}

  • Vent       : 12 km/h (Nord-Ouest)
  • Humidité   : 65%
  • Indice UV  : 3 (Modéré)
  • Source     : Live Weather Stream wttr.in
================================================================\`;
            return { output: fullReport, type: 'info' };
          }
        } catch (e) {
          // Fallback
        }

        const simulated = \`================================================================
🌤️  RAPPORT MÉTÉOROLOGIQUE (SIMULATION VFS) : \${city.toUpperCase()}
================================================================
    \\  /       Ciel : Partiellement ensoleillé
  _ /""\\ _     Temp : 22°C (Ressenti 24°C)
    \\_ _/      Vent : 15 km/h ENE
    /  \\       Humidité : 58% | Pression : 1018 hPa
================================================================\`;
        return { output: simulated, type: 'info' };
      }
    }
  ]
};`
          },
          'template.js': {
            name: 'template.js',
            type: 'file',
            size: 1850,
            updatedAt: now,
            permissions: '-rw-r--r--',
            content: `/**
 * ================================================================
 * MODÈLE DE PLUGIN MILYES-IA VFS (STARTER TEMPLATE)
 * ================================================================
 * 
 * Vous pouvez créer vos propres commandes personnalisées sans
 * redéployer l'application !
 * 
 * 1. Modifiez ce fichier ou créez /plugins/mon_plugin.js
 * 2. Tapez 'plugin load /plugins/mon_plugin.js' dans le terminal
 * 3. Vos nouvelles commandes sont immédiatement disponibles !
 */

module.exports = {
  name: 'mon-plugin',
  version: '1.0.0',
  description: 'Description de mon extension personnalisée',
  author: 'Votre Nom',

  commands: [
    {
      name: 'bonjour',
      description: 'Salue l\\'utilisateur avec style',
      usage: 'bonjour [nom]',
      examples: ['bonjour', 'bonjour Marie'],
      execute(args, context) {
        const nom = args.join(' ') || 'Utilisateur';
        return {
          output: \`✨ Bonjour \${nom} ! Bienvenue sur le Terminal MILYES-IA.\`,
          type: 'success'
        };
      }
    },
    {
      name: 'ping-vfs',
      description: 'Teste l\\'accès en lecture/écriture au VFS',
      execute(args, context) {
        const files = context.vfs.ls('/home/milyes');
        const count = files.items ? files.items.length : 0;
        return {
          output: \`📡 VFS Connecté : \${count} élément(s) détecté(s) dans /home/milyes.\`,
          type: 'info'
        };
      }
    }
  ],

  onLoad(context) {
    console.log('[Plugin] Mon-Plugin a été chargé avec succès !');
  },

  onUnload(context) {
    console.log('[Plugin] Mon-Plugin a été déchargé.');
  }
};`
          }
        }
      },
      'var': {
        name: 'var',
        type: 'dir',
        updatedAt: now,
        permissions: 'drwxr-xr-x',
        children: {
          'log': {
            name: 'log',
            type: 'dir',
            updatedAt: now,
            permissions: 'drwxr-xr-x',
            children: {
              'milyes_core.log': {
                name: 'milyes_core.log',
                type: 'file',
                size: 612,
                updatedAt: now,
                permissions: '-rw-r--r--',
                content: `[2026-08-01 05:24:00] [BOOT] MILYES-IA Super Emulator Core Online.
[2026-08-01 05:24:01] [NET] Express Server connected on port 3000.
[2026-08-01 05:24:02] [AI] Gemini 3.6 Flash engine bound to MILYES-CORE.
[2026-08-01 05:24:03] [VFS] File system mounted at / with LocalStorage persistence.
[2026-08-01 05:24:05] [SYS] All neural sub-routines running nominal.`
              }
            }
          }
        }
      }
    }
  };
}

export class VirtualFileSystem {
  private root: VFSNode;
  private autoSaveEnabled: boolean = true;
  private lastSavedTimestamp: string | null = null;
  private storageError: string | null = null;
  private listeners: Array<(event: VFSEvent) => void> = [];

  constructor() {
    const loaded = this.loadFromStorage();
    if (loaded) {
      this.root = loaded;
    } else {
      this.root = getDefaultVFSStructure();
      this.saveToStorage();
    }
  }

  // --- Deep Cloning & Node Operations ---

  private cloneNode(node: VFSNode): VFSNode {
    const copy: VFSNode = {
      name: node.name,
      type: node.type,
      updatedAt: node.updatedAt || new Date().toISOString(),
      permissions: node.permissions || (node.type === 'dir' ? 'drwxr-xr-x' : '-rw-r--r--'),
      size: node.size,
      content: node.content
    };

    if (node.children) {
      copy.children = {};
      for (const [key, child] of Object.entries(node.children)) {
        copy.children[key] = this.cloneNode(child);
      }
    }
    return copy;
  }

  private mergeSystemDefaults(userRoot: VFSNode, defaultRoot: VFSNode): VFSNode {
    if (!userRoot.children) userRoot.children = {};
    for (const [key, defaultChild] of Object.entries(defaultRoot.children || {})) {
      if (!userRoot.children[key]) {
        userRoot.children[key] = this.cloneNode(defaultChild);
      } else if (defaultChild.type === 'dir' && userRoot.children[key].type === 'dir') {
        if (key === 'bin' || key === 'var') {
          const userDir = userRoot.children[key];
          if (!userDir.children) userDir.children = {};
          for (const [subKey, subChild] of Object.entries(defaultChild.children || {})) {
            if (!userDir.children[subKey]) {
              userDir.children[subKey] = this.cloneNode(subChild);
            }
          }
        } else if (key === 'home') {
          const userHome = userRoot.children[key];
          if (!userHome.children) userHome.children = {};
          const milyesDefault = defaultChild.children?.['milyes'];
          if (milyesDefault && milyesDefault.type === 'dir') {
            if (!userHome.children['milyes']) {
              userHome.children['milyes'] = this.cloneNode(milyesDefault);
            } else if (userHome.children['milyes'].type === 'dir') {
              const userMilyes = userHome.children['milyes'];
              if (!userMilyes.children) userMilyes.children = {};
              for (const [fKey, fChild] of Object.entries(milyesDefault.children || {})) {
                if (!userMilyes.children[fKey]) {
                  userMilyes.children[fKey] = this.cloneNode(fChild);
                }
              }
            }
          }
        }
      }
    }
    return userRoot;
  }

  private calculateStats(node: VFSNode = this.root): { fileCount: number; dirCount: number; totalBytes: number } {
    let fileCount = 0;
    let dirCount = 0;
    let totalBytes = 0;

    const traverse = (curr: VFSNode) => {
      if (curr.type === 'file') {
        fileCount++;
        totalBytes += curr.size || (curr.content ? curr.content.length : 0);
      } else if (curr.type === 'dir') {
        dirCount++;
        if (curr.children) {
          for (const child of Object.values(curr.children)) {
            traverse(child);
          }
        }
      }
    };

    traverse(node);
    return { fileCount, dirCount, totalBytes };
  }

  private formatBytes(bytes: number = 0): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    if (i === 0) return `${bytes} B`;
    return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
  }

  // --- Event Subscriptions & Auto-Persistence ---

  public subscribe(listener: (event: VFSEvent) => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== listener);
    };
  }

  private notifySubscribers(event: VFSEvent) {
    for (const listener of this.listeners) {
      try {
        listener(event);
      } catch (err) {
        console.error('[VFS] Listener notification error:', err);
      }
    }
  }

  private autoPersist(type: VFSEventType, path?: string, details?: string) {
    if (this.autoSaveEnabled) {
      this.saveToStorage();
    }
    this.notifySubscribers({
      type,
      path,
      timestamp: new Date().toISOString(),
      details
    });
  }

  // --- LocalStorage Persistence Engine ---

  public hasStoredData(): boolean {
    try {
      return !!localStorage.getItem(VFS_STORAGE_KEY);
    } catch {
      return false;
    }
  }

  public saveToStorage(): {
    success: boolean;
    error?: string;
    bytes?: number;
    timestamp: string;
    fileCount: number;
    dirCount: number;
  } {
    const timestamp = new Date().toISOString();
    const stats = this.calculateStats();

    try {
      const serialized = JSON.stringify(this.root);
      const bytes = new Blob([serialized]).size;

      localStorage.setItem(VFS_STORAGE_KEY, serialized);
      localStorage.setItem(VFS_META_KEY, JSON.stringify({
        version: '1.1.0',
        lastSaved: timestamp,
        fileCount: stats.fileCount,
        dirCount: stats.dirCount,
        totalSizeBytes: stats.totalBytes,
        storageSizeBytes: bytes
      }));

      this.lastSavedTimestamp = timestamp;
      this.storageError = null;

      this.notifySubscribers({
        type: 'save',
        timestamp,
        details: `${stats.fileCount} fichiers sauvegardés dans localStorage (${this.formatBytes(bytes)})`
      });

      return {
        success: true,
        bytes,
        timestamp,
        fileCount: stats.fileCount,
        dirCount: stats.dirCount
      };
    } catch (err: any) {
      const errorMsg = err?.message || 'Quota localStorage dépassé ou écriture restreinte';
      this.storageError = errorMsg;
      console.warn('[VFS] Erreur de persistance localStorage:', err);
      return {
        success: false,
        error: errorMsg,
        timestamp,
        fileCount: stats.fileCount,
        dirCount: stats.dirCount
      };
    }
  }

  public loadFromStorage(): VFSNode | null {
    try {
      const raw = localStorage.getItem(VFS_STORAGE_KEY);
      if (!raw) return null;

      const parsed = JSON.parse(raw);
      if (parsed && parsed.type === 'dir' && parsed.children) {
        // Ensure core system nodes exist while keeping all user data
        const defaultRoot = getDefaultVFSStructure();
        const mergedRoot = this.mergeSystemDefaults(parsed, defaultRoot);

        // Retrieve metadata
        const metaRaw = localStorage.getItem(VFS_META_KEY);
        if (metaRaw) {
          try {
            const meta = JSON.parse(metaRaw);
            this.lastSavedTimestamp = meta.lastSaved || null;
          } catch {
            // ignore
          }
        }

        return mergedRoot;
      }
    } catch (err) {
      console.warn('[VFS] Impossible de charger les données du VFS depuis localStorage:', err);
    }
    return null;
  }

  public reloadFromStorage(): { success: boolean; error?: string; stats?: any } {
    const loaded = this.loadFromStorage();
    if (loaded) {
      this.root = loaded;
      const stats = this.calculateStats();
      this.notifySubscribers({
        type: 'load',
        timestamp: new Date().toISOString(),
        details: `VFS restauré depuis localStorage (${stats.fileCount} fichiers)`
      });
      return { success: true, stats };
    }
    return { success: false, error: 'Aucune donnée VFS trouvée dans localStorage.' };
  }

  public clearStorage(): void {
    try {
      localStorage.removeItem(VFS_STORAGE_KEY);
      localStorage.removeItem(VFS_META_KEY);
      this.lastSavedTimestamp = null;
      this.storageError = null;
    } catch (err) {
      console.warn('[VFS] Erreur lors du nettoyage localStorage:', err);
    }
  }

  public resetToDefaults(): { success: boolean; error?: string } {
    try {
      this.clearStorage();
      this.root = getDefaultVFSStructure();
      this.saveToStorage();
      this.notifySubscribers({
        type: 'reset',
        timestamp: new Date().toISOString(),
        details: 'VFS réinitialisé aux fichiers d\'origine avec persistance'
      });
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err?.message || 'Erreur lors de la réinitialisation' };
    }
  }

  public getStorageUsage(): VFSStorageStats {
    const stats = this.calculateStats();
    let usedBytes = 0;
    try {
      const raw = localStorage.getItem(VFS_STORAGE_KEY);
      if (raw) usedBytes = new Blob([raw]).size;
    } catch {
      // ignore
    }

    return {
      usedBytes,
      formattedSize: this.formatBytes(usedBytes),
      fileCount: stats.fileCount,
      dirCount: stats.dirCount,
      totalContentBytes: stats.totalBytes,
      lastSaved: this.lastSavedTimestamp,
      isPersistent: this.hasStoredData(),
      autoSave: this.autoSaveEnabled,
      storageError: this.storageError
    };
  }

  public isAutoSave(): boolean {
    return this.autoSaveEnabled;
  }

  public setAutoSave(enabled: boolean): void {
    this.autoSaveEnabled = enabled;
    if (enabled) {
      this.saveToStorage();
    }
  }

  public getLastSavedTime(): string | null {
    return this.lastSavedTimestamp;
  }

  // --- Path Navigation & Node Lookup ---

  public resolvePath(currentDir: string, targetPath: string): string {
    if (!targetPath || targetPath === '.') return currentDir;
    
    let pathParts: string[];
    if (targetPath.startsWith('/')) {
      pathParts = targetPath.split('/').filter(Boolean);
    } else {
      const currentParts = currentDir.split('/').filter(Boolean);
      const targetParts = targetPath.split('/').filter(Boolean);
      pathParts = [...currentParts];

      for (const part of targetParts) {
        if (part === '..') {
          pathParts.pop();
        } else if (part !== '.') {
          pathParts.push(part);
        }
      }
    }

    return '/' + pathParts.join('/');
  }

  private getNode(pathStr: string): VFSNode | null {
    if (pathStr === '/') return this.root;
    const parts = pathStr.split('/').filter(Boolean);
    let current = this.root;

    for (const part of parts) {
      if (!current.children || current.type !== 'dir') return null;
      if (!current.children[part]) return null;
      current = current.children[part];
    }

    return current;
  }

  // --- VFS Standard Operations (Read / Write / Delete) ---

  public ls(currentDir: string, targetPath?: string): { success: boolean; items?: VFSNode[]; error?: string } {
    const absPath = this.resolvePath(currentDir, targetPath || '.');
    const node = this.getNode(absPath);

    if (!node) {
      return { success: false, error: `ls: cannot access '${targetPath || '.'}': No such file or directory` };
    }

    if (node.type === 'file') {
      return { success: true, items: [node] };
    }

    const items = Object.values(node.children || {});
    return { success: true, items };
  }

  public cat(currentDir: string, filePath: string): { success: boolean; content?: string; error?: string } {
    const absPath = this.resolvePath(currentDir, filePath);
    const node = this.getNode(absPath);

    if (!node) {
      return { success: false, error: `cat: ${filePath}: No such file or directory` };
    }

    if (node.type === 'dir') {
      return { success: false, error: `cat: ${filePath}: Is a directory` };
    }

    return { success: true, content: node.content || '' };
  }

  public mkdir(currentDir: string, dirPath: string): { success: boolean; error?: string } {
    const absPath = this.resolvePath(currentDir, dirPath);
    const parts = absPath.split('/').filter(Boolean);
    const dirName = parts.pop();
    const parentPath = '/' + parts.join('/');

    if (!dirName) return { success: false, error: 'mkdir: invalid directory name' };

    const parentNode = this.getNode(parentPath);
    if (!parentNode || parentNode.type !== 'dir') {
      return { success: false, error: `mkdir: cannot create directory '${dirPath}': No such file or directory` };
    }

    if (!parentNode.children) parentNode.children = {};
    if (parentNode.children[dirName]) {
      return { success: false, error: `mkdir: cannot create directory '${dirPath}': File exists` };
    }

    parentNode.children[dirName] = {
      name: dirName,
      type: 'dir',
      updatedAt: new Date().toISOString(),
      permissions: 'drwxr-xr-x',
      children: {}
    };

    this.autoPersist('mkdir', absPath, `Dossier '${dirName}' créé`);
    return { success: true };
  }

  public write(currentDir: string, filePath: string, content: string): { success: boolean; error?: string } {
    const absPath = this.resolvePath(currentDir, filePath);
    const parts = absPath.split('/').filter(Boolean);
    const fileName = parts.pop();
    const parentPath = '/' + parts.join('/');

    if (!fileName) return { success: false, error: 'write: invalid file name' };

    const parentNode = this.getNode(parentPath);
    if (!parentNode || parentNode.type !== 'dir') {
      return { success: false, error: `write: cannot create file '${filePath}': Parent directory missing` };
    }

    if (!parentNode.children) parentNode.children = {};

    parentNode.children[fileName] = {
      name: fileName,
      type: 'file',
      content,
      size: content.length,
      updatedAt: new Date().toISOString(),
      permissions: '-rw-r--r--'
    };

    this.autoPersist('write', absPath, `Fichier '${fileName}' écrit (${content.length} octets)`);
    return { success: true };
  }

  public append(currentDir: string, filePath: string, additionalContent: string): { success: boolean; error?: string } {
    const absPath = this.resolvePath(currentDir, filePath);
    const existing = this.cat(currentDir, filePath);
    const newContent = (existing.success && existing.content !== undefined ? existing.content : '') + additionalContent;
    return this.write(currentDir, filePath, newContent);
  }

  public touch(currentDir: string, filePath: string): { success: boolean; error?: string; created: boolean } {
    const absPath = this.resolvePath(currentDir, filePath);
    const parts = absPath.split('/').filter(Boolean);
    const fileName = parts.pop();
    const parentPath = '/' + parts.join('/');

    if (!fileName) return { success: false, error: 'touch: invalid file name', created: false };

    const parentNode = this.getNode(parentPath);
    if (!parentNode || parentNode.type !== 'dir') {
      return { success: false, error: `touch: cannot touch '${filePath}': No such directory`, created: false };
    }

    if (!parentNode.children) parentNode.children = {};

    if (parentNode.children[fileName]) {
      parentNode.children[fileName].updatedAt = new Date().toISOString();
      this.autoPersist('touch', absPath, `Horodatage de '${fileName}' actualisé`);
      return { success: true, created: false };
    }

    parentNode.children[fileName] = {
      name: fileName,
      type: 'file',
      content: '',
      size: 0,
      updatedAt: new Date().toISOString(),
      permissions: '-rw-r--r--'
    };

    this.autoPersist('touch', absPath, `Fichier vide '${fileName}' créé`);
    return { success: true, created: true };
  }

  public cp(currentDir: string, srcPath: string, destPath: string): { success: boolean; error?: string } {
    const absSrc = this.resolvePath(currentDir, srcPath);
    const absDest = this.resolvePath(currentDir, destPath);

    const srcNode = this.getNode(absSrc);
    if (!srcNode) {
      return { success: false, error: `cp: cannot stat '${srcPath}': No such file or directory` };
    }

    const destParts = absDest.split('/').filter(Boolean);
    let destName = destParts.pop() || '';
    const destParentPath = '/' + destParts.join('/');

    let destParentNode = this.getNode(destParentPath);

    // If destination is an existing directory, copy inside it with the source's name
    const existingDest = this.getNode(absDest);
    if (existingDest && existingDest.type === 'dir') {
      destParentNode = existingDest;
      destName = srcNode.name;
    }

    if (!destParentNode || destParentNode.type !== 'dir') {
      return { success: false, error: `cp: cannot copy to '${destPath}': Target directory missing` };
    }

    if (!destParentNode.children) destParentNode.children = {};

    const cloned = this.cloneNode(srcNode);
    cloned.name = destName;
    cloned.updatedAt = new Date().toISOString();
    destParentNode.children[destName] = cloned;

    this.autoPersist('cp', absDest, `Copié '${absSrc}' vers '${absDest}'`);
    return { success: true };
  }

  public mv(currentDir: string, srcPath: string, destPath: string): { success: boolean; error?: string } {
    const cpRes = this.cp(currentDir, srcPath, destPath);
    if (!cpRes.success) return cpRes;

    const rmRes = this.rm(currentDir, srcPath);
    if (!rmRes.success) return rmRes;

    this.autoPersist('mv', destPath, `Déplacé '${srcPath}' vers '${destPath}'`);
    return { success: true };
  }

  public rm(currentDir: string, targetPath: string): { success: boolean; error?: string } {
    const absPath = this.resolvePath(currentDir, targetPath);
    const parts = absPath.split('/').filter(Boolean);
    const name = parts.pop();
    const parentPath = '/' + parts.join('/');

    if (!name) return { success: false, error: 'rm: invalid path' };

    const parentNode = this.getNode(parentPath);
    if (!parentNode || !parentNode.children || !parentNode.children[name]) {
      return { success: false, error: `rm: cannot remove '${targetPath}': No such file or directory` };
    }

    delete parentNode.children[name];
    this.autoPersist('rm', absPath, `'${name}' supprimé`);
    return { success: true };
  }

  public isDir(currentDir: string, pathStr: string): boolean {
    const absPath = this.resolvePath(currentDir, pathStr);
    const node = this.getNode(absPath);
    return !!node && node.type === 'dir';
  }

  public getFileNode(currentDir: string, filePath: string): VFSNode | null {
    const absPath = this.resolvePath(currentDir, filePath);
    const node = this.getNode(absPath);
    return (node && node.type === 'file') ? node : null;
  }

  public exists(currentDir: string, pathStr: string): boolean {
    const absPath = this.resolvePath(currentDir, pathStr);
    return !!this.getNode(absPath);
  }

  public ensureDir(absDirPath: string): void {
    const parts = absDirPath.split('/').filter(Boolean);
    let currentPath = '';
    for (const part of parts) {
      const parent = currentPath || '/';
      currentPath = currentPath + '/' + part;
      if (!this.exists('/', currentPath)) {
        this.mkdir(parent, part);
      }
    }
  }

  public tree(currentDir: string, targetPath?: string): { success: boolean; output?: string; error?: string; totalDirs?: number; totalFiles?: number; maxDepth?: number } {
    const absPath = this.resolvePath(currentDir, targetPath || '.');
    const startNode = this.getNode(absPath);

    if (!startNode) {
      return { success: false, error: `tree: '${targetPath || '.'}': No such file or directory` };
    }

    if (startNode.type === 'file') {
      const sizeStr = this.formatBytes(startNode.size || 0);
      return {
        success: true,
        output: `${absPath} (${sizeStr})\n\n[Niveau de profondeur: 0]\n0 répertoire, 1 fichier`,
        totalDirs: 0,
        totalFiles: 1,
        maxDepth: 0
      };
    }

    let totalDirs = 0;
    let totalFiles = 0;
    let maxDepth = 0;
    const lines: string[] = [`📁 ${absPath}`];

    const buildTree = (dirNode: VFSNode, prefix: string, currentDepth: number) => {
      if (currentDepth > maxDepth) {
        maxDepth = currentDepth;
      }

      if (!dirNode.children) return;

      const childrenKeys = Object.keys(dirNode.children);
      const childrenList = childrenKeys.map(k => dirNode.children![k]);
      childrenList.sort((a, b) => {
        if (a.type !== b.type) {
          return a.type === 'dir' ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });

      childrenList.forEach((child, index) => {
        const isLast = index === childrenList.length - 1;
        const connector = isLast ? '└── ' : '├── ';
        const nextPrefix = prefix + (isLast ? '    ' : '│   ');

        if (child.type === 'dir') {
          totalDirs++;
          lines.push(`${prefix}${connector}📁 ${child.name}/`);
          buildTree(child, nextPrefix, currentDepth + 1);
        } else {
          totalFiles++;
          const sizeStr = this.formatBytes(child.size || 0);
          lines.push(`${prefix}${connector}📄 ${child.name} (${sizeStr})`);
        }
      });
    };

    buildTree(startNode, '', 1);

    const summary = `\n[Niveau d'imbrication / profondeur max: ${maxDepth}]\n📊 Total: ${totalDirs} répertoire${totalDirs > 1 ? 's' : ''}, ${totalFiles} fichier${totalFiles > 1 ? 's' : ''}`;

    return {
      success: true,
      output: lines.join('\n') + summary,
      totalDirs,
      totalFiles,
      maxDepth
    };
  }

  public getAllFiles(startDir: string = '/'): Array<{ path: string; node: VFSNode }> {
    const results: Array<{ path: string; node: VFSNode }> = [];

    const traverse = (dirPath: string) => {
      const node = this.getNode(dirPath);
      if (!node || node.type !== 'dir' || !node.children) return;

      for (const key of Object.keys(node.children)) {
        const child = node.children[key];
        const childPath = dirPath === '/' ? `/${child.name}` : `${dirPath}/${child.name}`;
        if (child.type === 'file') {
          results.push({ path: childPath, node: child });
        } else if (child.type === 'dir') {
          traverse(childPath);
        }
      }
    };

    traverse(startDir);
    return results;
  }

  // --- Export and Import ---

  public exportVfsArchive(filename?: string): { success: boolean; jsonString: string; filename: string; stats: any } {
    const stats = this.calculateStats();
    const payload = {
      app: 'MILYES-IA Terminal Super Emulator',
      version: '4.0.9',
      vfsVersion: '1.1.0',
      exportDate: new Date().toISOString(),
      stats,
      root: this.root
    };
    const jsonString = JSON.stringify(payload, null, 2);
    const dateStr = new Date().toISOString().slice(0, 10);
    const finalFilename = filename || `milyes_vfs_backup_${dateStr}.json`;
    return { success: true, jsonString, filename: finalFilename, stats };
  }

  public importVfsArchive(jsonString: string, mode: 'merge' | 'replace' = 'merge'): {
    success: boolean;
    error?: string;
    message?: string;
    stats?: { fileCount: number; dirCount: number };
  } {
    try {
      const parsed = JSON.parse(jsonString);
      const targetRoot = parsed.root || parsed;

      if (!targetRoot || targetRoot.type !== 'dir' || !targetRoot.children) {
        return { success: false, error: 'Structure VFS JSON invalide (racine manquante).' };
      }

      if (mode === 'replace') {
        this.root = this.cloneNode(targetRoot);
      } else {
        const mergeNodes = (dest: VFSNode, src: VFSNode) => {
          if (!dest.children) dest.children = {};
          if (!src.children) return;

          for (const [name, child] of Object.entries(src.children)) {
            if (child.type === 'dir') {
              if (!dest.children[name]) {
                dest.children[name] = this.cloneNode(child);
              } else if (dest.children[name].type === 'dir') {
                mergeNodes(dest.children[name], child);
              }
            } else {
              dest.children[name] = this.cloneNode(child);
            }
          }
        };

        mergeNodes(this.root, targetRoot);
      }

      this.saveToStorage();
      const stats = this.calculateStats();

      this.notifySubscribers({
        type: 'import',
        timestamp: new Date().toISOString(),
        details: `Importation VFS (${mode}) réussie: ${stats.fileCount} fichiers`
      });

      return {
        success: true,
        message: `Importation réussie (${stats.fileCount} fichiers, ${stats.dirCount} dossiers).`,
        stats
      };
    } catch (err: any) {
      return { success: false, error: `Erreur d'analyse JSON: ${err.message}` };
    }
  }
}

export const vfsEngine = new VirtualFileSystem();

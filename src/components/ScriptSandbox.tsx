import React, { useState } from 'react';
import { Play, RotateCcw, X, Code, Terminal, CheckCircle2, AlertTriangle } from 'lucide-react';
import { soundEngine } from '../lib/audio';

interface ScriptSandboxProps {
  onClose?: () => void;
  onRunScriptToTerminal?: (scriptName: string, output: string) => void;
}

const DEFAULT_SCRIPTS = [
  {
    name: 'milyes_neural_scan.js',
    lang: 'javascript',
    code: `// MILYES-IA Neural Node Scanner
console.log("[+] Initializing Neural Mesh...");
const nodes = ["PARIS-01", "CYBER-02", "ORACLE-03", "KALI-04"];

nodes.forEach((node, idx) => {
  const latency = Math.floor(Math.random() * 15) + 5;
  console.log(\`[NODE \${idx + 1}] \${node} -> LATENCY: \${latency}ms [ONLINE]\`);
});

console.log("[SUCCESS] All 4 neural nodes responding nominal.");`
  },
  {
    name: 'cyber_vulnerability_audit.py',
    lang: 'python',
    code: `# MILYES-IA Security Audit Simulator
def run_security_scan():
    print("[*] Target IP: 192.168.1.100")
    print("[*] Scanning ports 1-1024...")
    print("[+] Port 22 (SSH): Open")
    print("[+] Port 80 (HTTP): Open")
    print("[+] Port 443 (HTTPS): Open (TLS 1.3)")
    print("[!] Security Assessment: SECURE - No high CVE vulnerabilities detected.")

run_security_scan()`
  },
  {
    name: 'matrix_flow_calculator.js',
    lang: 'javascript',
    code: `// Quantum Entropy Calculation
function calculateEntropy(packets) {
  let total = 0;
  for(let i=0; i<packets; i++) {
    total += Math.sin(i) * Math.cos(i);
  }
  return total.toFixed(4);
}

console.log("[QUANTUM] Running 1,000 iterations...");
const result = calculateEntropy(1000);
console.log("[RESULT] Neural Quantum Entropy Value: " + result);`
  }
];

export const ScriptSandbox: React.FC<ScriptSandboxProps> = ({ onClose, onRunScriptToTerminal }) => {
  const [selectedScriptIndex, setSelectedScriptIndex] = useState(0);
  const [code, setCode] = useState(DEFAULT_SCRIPTS[0].code);
  const [output, setOutput] = useState<string>('');
  const [isRunning, setIsRunning] = useState(false);

  const handleSelectScript = (index: number) => {
    setSelectedScriptIndex(index);
    setCode(DEFAULT_SCRIPTS[index].code);
    setOutput('');
  };

  const handleRun = () => {
    soundEngine.playKeyClick();
    setIsRunning(true);
    setOutput('[+] Execution started in sandbox...\n');

    setTimeout(() => {
      let logs: string[] = [];
      const currentScript = DEFAULT_SCRIPTS[selectedScriptIndex];

      if (currentScript.lang === 'javascript') {
        // Safe console capturing for demo execution
        try {
          const originalLog = console.log;
          const capturedLogs: string[] = [];
          console.log = (...args: any[]) => {
            capturedLogs.push(args.join(' '));
          };

          const runFn = new Function(code);
          runFn();

          console.log = originalLog;
          logs = capturedLogs;
        } catch (err: any) {
          logs = [`[ERROR] Script Execution Error: ${err.message}`];
          soundEngine.playError();
        }
      } else {
        // Simulated Python output parser
        logs = [
          "[*] Target IP: 192.168.1.100",
          "[*] Scanning ports 1-1024...",
          "[+] Port 22 (SSH): Open",
          "[+] Port 80 (HTTP): Open",
          "[+] Port 443 (HTTPS): Open (TLS 1.3)",
          "[!] Security Assessment: SECURE - No high CVE vulnerabilities detected.",
          "[SUCCESS] Python script completed with status 0."
        ];
      }

      const finalOutput = logs.join('\n');
      setOutput(finalOutput);
      setIsRunning(false);
      soundEngine.playSuccess();

      if (onRunScriptToTerminal) {
        onRunScriptToTerminal(currentScript.name, finalOutput);
      }
    }, 600);
  };

  return (
    <div className="bg-slate-950/95 backdrop-blur-2xl border border-slate-800 rounded-xl p-5 text-slate-100 font-mono shadow-2xl max-w-4xl w-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Code className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-amber-400 uppercase tracking-wider">
              SANDBOX D'EXECUTION DE SCRIPTS MILYES-IA
            </h2>
            <p className="text-xs text-slate-400">
              Editez et exécutez des scripts JavaScript / Python dans l'émulateur isolée.
            </p>
          </div>
        </div>

        {onClose && (
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-100 p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Script Selection Tabs */}
      <div className="flex items-center space-x-2 mb-3 overflow-x-auto pb-1">
        {DEFAULT_SCRIPTS.map((script, idx) => (
          <button
            key={script.name}
            onClick={() => handleSelectScript(idx)}
            className={`px-3 py-1.5 rounded-md text-xs font-mono transition flex items-center space-x-2 border whitespace-nowrap ${
              selectedScriptIndex === idx
                ? 'bg-amber-500/15 border-amber-500/60 text-amber-300 font-bold'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-800 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-amber-400" />
            <span>{script.name}</span>
          </button>
        ))}
      </div>

      {/* Editor + Console split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Code Editor */}
        <div className="flex flex-col bg-slate-900/60 border border-slate-800 rounded-lg p-3">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/80 text-xs text-slate-400">
            <span>EDITEUR DE CODE</span>
            <span className="text-[10px] text-amber-400 uppercase font-bold">
              {DEFAULT_SCRIPTS[selectedScriptIndex].lang}
            </span>
          </div>
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-64 bg-slate-950 text-slate-200 font-mono text-xs p-3 rounded border border-slate-800 focus:outline-none focus:border-amber-500/60 resize-none"
            spellCheck={false}
          />
          <div className="flex items-center justify-between mt-3">
            <button
              onClick={() => setCode(DEFAULT_SCRIPTS[selectedScriptIndex].code)}
              className="px-3 py-1.5 rounded text-xs bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700 transition flex items-center space-x-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Réinitialiser</span>
            </button>
            <button
              onClick={handleRun}
              disabled={isRunning}
              className="px-4 py-1.5 rounded text-xs bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold transition flex items-center space-x-1.5 shadow-lg shadow-amber-950/40 disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>{isRunning ? 'Exécution...' : 'EXECUTER SCRIPT'}</span>
            </button>
          </div>
        </div>

        {/* Console Output */}
        <div className="flex flex-col bg-slate-900/60 border border-slate-800 rounded-lg p-3">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800/80 text-xs text-slate-400">
            <span>SORTIE CONSOLE</span>
            <span className="text-[10px] text-emerald-400 font-mono">STATUS: OK</span>
          </div>
          <div className="w-full h-64 bg-slate-950 text-emerald-400 font-mono text-xs p-3 rounded border border-slate-800 overflow-y-auto whitespace-pre-wrap leading-relaxed">
            {output || (
              <span className="text-slate-600 italic">
                Cliquez sur "EXECUTER SCRIPT" pour afficher le résultat de la console...
              </span>
            )}
          </div>
          <div className="mt-3 text-right">
            <span className="text-[10px] text-slate-500">
              Résultat également copié dans le flux du terminal actif.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

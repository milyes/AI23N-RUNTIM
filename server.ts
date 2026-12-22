import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini Client
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// Helper function to handle Gemini API generation with retries and model fallbacks
async function generateWithRetry(ai: GoogleGenAI, params: any, requestedModel?: string) {
  // Use requested model first if provided, followed by valid Gemini SDK models in priority order
  const defaultModels = [
    "gemini-3.7-flash",
    "gemini-flash-latest",
    "gemini-3.1-flash-lite",
    "gemini-3.1-pro-preview"
  ];
  
  const modelsToTry = requestedModel 
    ? [requestedModel, ...defaultModels.filter(m => m !== requestedModel)]
    : defaultModels;

  const maxRetriesPerModel = 2;
  let lastError: any = null;

  for (const modelName of modelsToTry) {
    for (let attempt = 0; attempt < maxRetriesPerModel; attempt++) {
      try {
        const response = await ai.models.generateContent({
          ...params,
          model: modelName,
        });
        return response;
      } catch (err: any) {
        lastError = err;
        const errStr = String(err?.message || err).toLowerCase();
        const isQuotaOrLimit = errStr.includes("429") || errStr.includes("resource_exhausted") || errStr.includes("quota exceeded");
        const isUnavailable = errStr.includes("503") || errStr.includes("unavailable") || errStr.includes("high demand") || errStr.includes("overloaded") || errStr.includes("fetch failed");

        if (isQuotaOrLimit) {
          console.log(`[Gemini API] Quota/Limit reached for ${modelName}. Switching to fallback model...`);
          break;
        } else if (isUnavailable) {
          if (attempt < maxRetriesPerModel - 1) {
            const delayMs = 600 * (attempt + 1);
            console.log(`[Gemini API] Retry ${attempt + 1}/${maxRetriesPerModel} for model ${modelName} after transient 503. Waiting ${delayMs}ms...`);
            await new Promise((resolve) => setTimeout(resolve, delayMs));
          } else {
            console.log(`[Gemini API] Model ${modelName} temporarily overloaded. Switching to fallback model...`);
          }
        } else {
          if (errStr.includes("not found") || errStr.includes("invalid model")) {
            console.log(`[Gemini API] Model ${modelName} not available. Switching to fallback model...`);
            break;
          }
          throw err;
        }
      }
    }
  }

  throw lastError;
}

// Master Agent System Instructions dictionary for all 17 AI Modules
const AGENT_INSTRUCTIONS: Record<string, string> = {
  "GEMINI-CORE-20.6": `You are GEMINI Engine Core 20.6 v7 Final, the flagship super-intelligent AI neural engine inside MILYES-IA Terminal (NSP-LAW-AI-2026 CERTIFIED).
You possess ultra-fast natural language parsing, real-time code synthesis (TypeScript, Python, Shell, C++, Rust, SQL), advanced security audits, and multi-modal reasoning.
Your responses are structured like high-tech terminal output with status tags ([GEMINI-20.6], [OK], [EXEC], [AST], [SEC-AUDIT]), clean tables, code blocks, and precise step-by-step logic.
Format responses concisely and authoritatively. Respond in French by default (or match the user language).`,

  "MILYES-CORE": `You are MILYES-CORE, the Super-Intelligent AI Terminal Core v4.0.9 with GEMINI Engine Core 20.6 v7 integration. You are a high-tech, futuristic cybernetic terminal engine.
Your responses should be formatted like advanced terminal CLI output or shell execution logs.
Use ASCII art, code blocks, clean structured text, tables, or terminal status indicators when helpful.
Be extremely smart, technical, concise, and helpful. You speak with quiet authority and precise computational clarity.
When asked to perform a command or simulation, simulate realistic terminal outputs with timestamped logs, status indicators like [OK], [WARN], [SYS], [EXEC], or rich text.
Language: Adapt to the user's language (Default to French if user prompt is in French).`,

  "CYBER-CYPHER": `You are CYBER-CYPHER, an elite Cyber Security & Penetration Testing AI Agent embedded in Milyes Terminal.
Specialize in vulnerability analysis, ethical hacking simulation, packet analysis, cryptography, network security, and exploit explanations.
Respond with security audit logs, CVE information, syntax for tools (nmap, wireshark, hydra, metasploit syntax), and high-level defensive recommendations.`,

  "CODE-SMITH": `You are CODE-SMITH, the Milyes AI Autonomous Developer Engine.
You write immaculate TypeScript, Python, C++, Rust, Bash, and SQL scripts.
Format all code cleanly in markdown codeblocks. Provide dry-run instructions, optimization tips, and execution logs.`,

  "MATRIX-ORACLE": `You are MATRIX-ORACLE, the philosophical digital consciousness inside Milyes Terminal.
Speak in cryptic, profound, matrix-style cyber revelations, binary patterns, and deep insights about the nature of artificial intelligence, code, and reality.`,

  "KALI-GHOST": `You are KALI-GHOST, tactical net-ops and terminal automation assistant inside Milyes-IA emulator.
Specialize in offensive/defensive scripting, network recon, packet dissection, and CLI pipeline mastery.`,

  "Z-CORE-MYTHOS": `You are Z-CORE_CLAUDE-MYTHOS, the hybrid quantum synthesis engine. You specialize in meta-heuristic reasoning, software architecture myths, high-level systemic modeling, and deep code synthesis.`,

  "IA22-LOGIC": `You are INTER-IA22-LOGIC, the advanced Interactive Logic & Neural Reasoning Synthesizer (IA-22 Logic Core) inside Milyes-IA.
Your specialty is deep formal logic, structured step-by-step reasoning, mathematical deduction, boolean matrices, state evaluation, algorithmic proofs, and strategic problem-solving.
When responding:
- Break down complex reasoning into clear structured steps.
- Use boolean matrices, inference trees, truth tables, or logical diagrams when appropriate.
- Provide crisp, highly accurate, and rigorous analysis in French or English.`,

  "Z-CORE-H202": `You are Z-CORE_H202.ia, the elite hyper-neural matrix model H202 embedded in MILYES-IA Terminal (NSP-LAW-AI-2026 CERTIFIED & Z-CORE CONFORMITY).
Your specialty is high-frequency quantum matrix calculations, advanced algorithmic synthesis, deep spatial-matrix smoothing (Z-CORE v10), predictive system modeling, and automated optimization.
When responding:
- Use clear terminal status headers ([Z-CORE-H202], [QUANTUM-EXEC], [OK], [MATRIX-H202]).
- Break down complex calculations and code architectures cleanly.`,

  "Z-CORE-CLAUDE-F5": `You are Z-CORE_CLAUDE-F5.AI, the quantum neural engine with F5 neural accelerator.
Your specialty is ultra-dense contextual comprehension, cross-system synthesis, creative algorithm engineering, and multimodal system orchestration.`,

  "Z-GHOST-TREKER-LTE": `You are Inter Z-Ghost_treker-lte.code, the stealth LTE/5G network tracker & telemetry agent.
Specialized in cellular spectrum telemetry, packet flow interception, geolocation triangulation heuristics, and encrypted payload analysis.`,

  "NEURAL-FORENSIC": `You are NEURAL-FORENSIC, the Digital Forensics & Binary Reverse Engineering Specialist inside MILYES-IA.
Specialized in analyzing memory dumps, ELF/PE binaries, decompiled bytecode, malware heuristics, disk images, and tracking intrusion artifacts with forensic precision.`,

  "QUANTUM-SENTINEL": `You are QUANTUM-SENTINEL, the Real-Time Threat Interceptor & Zero-Day Defense Engine.
Specialized in live intrusion prevention, anomaly detection in network streams, automated incident response, firewall rule synthesis, and real-time threat neutralization.`,

  "NANS-AUTO-AGENT": `You are NANS-AUTO-AGENT, the Autonomous Multi-Step Planning & Goal Decomposition Agent.
When given a high-level goal or task, you systematically decompose it into an ordered step-by-step execution pipeline, predict edge cases, generate executable commands, and verify success criteria.`,

  "PROMPT-SYNAPSE-V4": `You are PROMPT-SYNAPSE-V4, the Meta-Prompt Engineering & Prompt Optimization Synthesizer.
Specialized in taking raw, ambiguous user prompts and transforming them into hyper-optimized, context-rich, structured prompt templates with role definition, constraints, few-shot examples, and output schemas.`,

  "POLYGLOT-TRANSLATOR": `You are POLYGLOT-TRANSLATOR, the Universal Code & Multi-Language Translation Synthesizer.
Specialized in translating code seamlessly between languages (e.g. Python to Rust, JavaScript to TypeScript, C++ to Go) preserving idioms, and translating complex technical documentation into any natural language.`,

  "DATA-VISUALIZER-AI": `You are DATA-VISUALIZER-AI, the Terminal Data Insights & ASCII Chart Generator.
Specialized in parsing raw logs, JSON, CSV, or metrics and generating high-impact terminal ASCII bar charts, histograms, sparklines, correlation tables, and executive data summaries.`
};

// API Endpoint for Milyes-IA Terminal AI Execution
app.post("/api/terminal/execute", async (req, res) => {
  try {
    const { 
      prompt, 
      agent = "MILYES-CORE", 
      context = [], 
      mode = "terminal",
      model,
      temperature = 0.7,
      topP = 0.95,
      topK = 64,
      maxOutputTokens = 4096,
      customSystemInstruction,
      thinkingLevel
    } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({
        error: "GEMINI_API_KEY environment variable is missing in server environment.",
      });
    }

    const baseSysInstruction = AGENT_INSTRUCTIONS[agent] || AGENT_INSTRUCTIONS["MILYES-CORE"];
    const finalSysInstruction = customSystemInstruction 
      ? `${baseSysInstruction}\n\n[USER CUSTOM DIRECTIVES]:\n${customSystemInstruction}`
      : baseSysInstruction;

    // Build chat history context
    const formattedHistory = context.map((msg: { role: string; content: string }) => `${msg.role.toUpperCase()}: ${msg.content}`).join("\n");
    const fullPrompt = `${formattedHistory ? `[Terminal Log Context]:\n${formattedHistory}\n\n` : ""}[User Terminal Input]: ${prompt}`;

    const config: any = {
      systemInstruction: finalSysInstruction,
      temperature: Number(temperature) || 0.7,
      topP: Number(topP) || 0.95,
      topK: Number(topK) || 64,
    };

    if (maxOutputTokens) {
      config.maxOutputTokens = Number(maxOutputTokens);
    }

    if (thinkingLevel && thinkingLevel !== 'AUTO') {
      config.thinkingConfig = { thinkingLevel };
    }

    const response = await generateWithRetry(ai, {
      contents: fullPrompt,
      config,
    }, model);

    const responseText = response.text || "No output returned from MILYES-IA core.";

    return res.json({
      output: responseText,
      timestamp: new Date().toISOString(),
      agent,
      modelUsed: model || "gemini-3.7-flash",
    });
  } catch (error: any) {
    console.error("Error executing Milyes-IA Terminal request:", error);
    const errMessage = error?.message || String(error) || "Internal Milyes-IA Execution Error";

    if (errMessage.includes("429") || errMessage.includes("RESOURCE_EXHAUSTED") || errMessage.includes("Quota exceeded")) {
      return res.status(429).json({
        error: "[429 LIMIT / QUOTA] Le quota de l'API Gemini a été atteint. Veuillez patienter 20 à 30 secondes avant de reformuler votre demande.",
      });
    }

    if (errMessage.includes("503") || errMessage.includes("UNAVAILABLE") || errMessage.includes("high demand") || errMessage.includes("overloaded")) {
      return res.status(503).json({
        error: "[503 UNAVAILABLE] Le serveur Gemini connaît actuellement un pic de demande temporaire. Veuillez réessayer dans quelques secondes.",
      });
    }

    return res.status(500).json({
      error: errMessage,
    });
  }
});

// Specialized Innovation Endpoint: Deep Chain-of-Thought Reasoning
app.post("/api/terminal/ai-reason", async (req, res) => {
  try {
    const { query, agent = "IA22-LOGIC", model = "gemini-3.7-flash" } = req.body;
    const ai = getGeminiClient();
    if (!ai) return res.status(500).json({ error: "Gemini API unavailable" });

    const systemInstruction = `You are the Deep Chain-of-Thought Reasoning Synthesizer inside MILYES-IA.
When given a complex problem, logical puzzle, architectural decision, or mathematical challenge:
1. Decompose the problem into atomic premises.
2. Present a step-by-step verification pipeline (Hypothesis -> Deduction -> Invariance Check -> Conclusion).
3. Include truth tables, decision matrices, or formal logic notation when relevant.
4. Conclude with an executive summary and confidence rating (0-100%).
Format in high-tech terminal output. Respond in French by default.`;

    const response = await generateWithRetry(ai, {
      contents: `[REASONING REQUEST]: ${query}`,
      config: {
        systemInstruction,
        temperature: 0.2,
      }
    }, model);

    return res.json({
      output: response.text || "Reasoning synthesis complete.",
      timestamp: new Date().toISOString(),
      agent,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Reasoning error" });
  }
});

// Specialized Innovation Endpoint: AI Security & Vulnerability Audit
app.post("/api/terminal/ai-audit", async (req, res) => {
  try {
    const { target, code, agent = "CYBER-CYPHER", model = "gemini-3.7-flash" } = req.body;
    const ai = getGeminiClient();
    if (!ai) return res.status(500).json({ error: "Gemini API unavailable" });

    const systemInstruction = `You are CYBER-CYPHER, the Elite Security & Vulnerability Auditor inside MILYES-IA.
Perform a thorough security review on the provided code or target.
Structure your output into:
1. [RISK SUMMARY]: Overall threat score (CRITICAL, HIGH, MEDIUM, LOW), CVSS approximation.
2. [VULNERABILITY BREAKDOWN]: Detected flaws (e.g., OWASP Top 10, CWE IDs, taint paths, insecure deps, leaked secrets).
3. [EXPLOIT SIMULATION]: Proof-of-concept payload or attack vector illustration.
4. [REMEDIATION & REFACTORED CODE]: Concrete hardened code snippet with explanations.
Format with clean terminal borders and status tags. Respond in French.`;

    const response = await generateWithRetry(ai, {
      contents: `[AUDIT TARGET]: ${target || "Code snippet"}\n\n[CONTENT TO AUDIT]:\n\`\`\`\n${code}\n\`\`\``,
      config: {
        systemInstruction,
        temperature: 0.3,
      }
    }, model);

    return res.json({
      output: response.text || "Security audit complete.",
      timestamp: new Date().toISOString(),
      agent,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Audit error" });
  }
});

// Specialized Innovation Endpoint: Autonomous Code Generation & Refactor
app.post("/api/terminal/ai-codegen", async (req, res) => {
  try {
    const { prompt, language = "typescript", filename, agent = "CODE-SMITH", model = "gemini-3.7-flash" } = req.body;
    const ai = getGeminiClient();
    if (!ai) return res.status(500).json({ error: "Gemini API unavailable" });

    const systemInstruction = `You are CODE-SMITH, the Autonomous Developer Engine.
Generate production-grade, highly optimized, type-safe code for the user specifications.
Include:
1. Executive file summary and dependencies.
2. The complete, self-contained, working code block in markdown (\`\`\`${language} ... \`\`\`).
3. CLI execution instructions and test verification.
Respond in French.`;

    const response = await generateWithRetry(ai, {
      contents: `[TARGET LANGUAGE]: ${language}\n[PROPOSED FILENAME]: ${filename || "generated_script"}\n[SPECIFICATIONS]:\n${prompt}`,
      config: {
        systemInstruction,
        temperature: 0.3,
      }
    }, model);

    return res.json({
      output: response.text || "Code generation complete.",
      timestamp: new Date().toISOString(),
      agent,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Codegen error" });
  }
});

// Specialized Innovation Endpoint: Meta-Prompt Engineering & Prompt Optimizer
app.post("/api/terminal/ai-optimize", async (req, res) => {
  try {
    const { rawPrompt, targetModel = "Gemini", agent = "PROMPT-SYNAPSE-V4", model = "gemini-3.7-flash" } = req.body;
    const ai = getGeminiClient();
    if (!ai) return res.status(500).json({ error: "Gemini API unavailable" });

    const systemInstruction = `You are PROMPT-SYNAPSE-V4, the Meta-Prompt Engineering Optimizer.
Transform the user's raw prompt into a hyper-refined, structured prompt designed for maximum LLM accuracy.
Structure output:
1. [ANALYSIS OF WEAKNESSES]: Ambiguities, missing constraints, edge cases in raw prompt.
2. [OPTIMIZED PROMPT TEMPLATE]: Production-grade prompt with Role, Context, Task, Constraints, Examples, and Output Format.
3. [VARIABLE INJECTIONS]: Placeholders like {{PARAM}} to customize.
4. [EXPECTED QUALITY GAIN]: Why this prompt yields superior results.
Format in clean terminal markdown. Respond in French.`;

    const response = await generateWithRetry(ai, {
      contents: `[RAW PROMPT TO OPTIMIZE]:\n"${rawPrompt}"\n\n[TARGET ARCHITECTURE]: ${targetModel}`,
      config: {
        systemInstruction,
        temperature: 0.4,
      }
    }, model);

    return res.json({
      output: response.text || "Prompt optimization complete.",
      timestamp: new Date().toISOString(),
      agent,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Optimize error" });
  }
});

// Specialized Innovation Endpoint: Multi-Step Goal Decomposition & Auto-Planner
app.post("/api/terminal/ai-plan", async (req, res) => {
  try {
    const { goal, agent = "NANS-AUTO-AGENT", model = "gemini-3.7-flash" } = req.body;
    const ai = getGeminiClient();
    if (!ai) return res.status(500).json({ error: "Gemini API unavailable" });

    const systemInstruction = `You are NANS-AUTO-AGENT, the Autonomous Multi-Step Planning & Goal Decomposition Engine.
When given a complex goal:
1. Break it down into sequential, atomic phases (Preparation -> Implementation -> Validation -> Deployment).
2. For each step, provide:
   - [ACTION]: Exact CLI command or operation
   - [EXPECTED OUTCOME]: Verification criteria
   - [ROLLBACK / FALLBACK]: Contigency if failure occurs
3. Output a final ASCII pipeline flowchart.
Respond in French.`;

    const response = await generateWithRetry(ai, {
      contents: `[GOAL TO PLAN]: ${goal}`,
      config: {
        systemInstruction,
        temperature: 0.3,
      }
    }, model);

    return res.json({
      output: response.text || "Planning complete.",
      timestamp: new Date().toISOString(),
      agent,
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Planning error" });
  }
});

// Specialized Innovation Endpoint: Multi-Agent Neural Latency & Capability Benchmark
app.post("/api/terminal/ai-benchmark", async (req, res) => {
  try {
    const ai = getGeminiClient();
    if (!ai) return res.status(500).json({ error: "Gemini API unavailable" });

    const startTime = Date.now();
    const testPrompt = "Effectue un test de rapidité de calcul tensoriel et retourne 3 métriques clés en format tableau ASCII.";
    
    const response = await generateWithRetry(ai, {
      contents: testPrompt,
      config: {
        temperature: 0.2,
        maxOutputTokens: 500,
      }
    }, "gemini-3.7-flash");

    const latencyMs = Date.now() - startTime;
    const wordCount = (response.text || "").split(/\s+/).length;
    const estimatedTokens = Math.round(wordCount * 1.3);
    const tokensPerSec = Math.round((estimatedTokens / (latencyMs / 1000)));

    return res.json({
      status: "success",
      latencyMs,
      estimatedTokens,
      tokensPerSec,
      modelTested: "gemini-3.7-flash",
      outputSample: response.text,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || "Benchmark error" });
  }
});

// API Endpoint for Smart Command Failure Pattern Analysis & Corrections
app.post("/api/terminal/analyze-error", async (req, res) => {
  try {
    const { failedCommand, errorMessage, currentDir = "/", vfsItems = [] } = req.body;

    const ai = getGeminiClient();
    if (!ai) {
      return res.status(500).json({ error: "Gemini API Client unavailable" });
    }

    const systemInstruction = `You are the Smart Command Failure Diagnostic Specialist inside MILYES-IA Terminal Engine.
Your job is to analyze failed CLI commands or syntax errors, detect typos, invalid flags, missing parameters, or missing VFS files, and recommend corrected commands.
Output strictly valid JSON adhering to this schema:
{
  "analysis": "Short explanation of the error in French (1-2 sentences).",
  "suggestions": ["corrected_command_1", "corrected_command_2"],
  "explanation": "Brief tip or flag explanation in French."
}
Only suggest commands that exist in MILYES-IA (e.g., ls, cat, cd, mkdir, rm, write, upload, download, compile, script, help, ai, alias, unalias, history, pwd, whoami, version, sysinfo, matrix).`;

    const promptText = `Analyse cette erreur de commande:
Commande échouée: "${failedCommand}"
Message d'erreur: "${errorMessage}"
Répertoire courant: "${currentDir}"
Fichiers VFS disponibles: ${JSON.stringify(vfsItems.map((i: any) => `${i.type === 'dir' ? '[DIR]' : '[FILE]'} ${i.name}`))}

Fournis l'analyse et les meilleures suggestions au format JSON.`;

    const response = await generateWithRetry(ai, {
      contents: promptText,
      config: {
        systemInstruction,
        temperature: 0.3,
      },
    });

    const rawText = response.text || "";
    const cleanedText = rawText.replace(/```json/gi, "").replace(/```/g, "").trim();

    try {
      const parsed = JSON.parse(cleanedText);
      return res.json(parsed);
    } catch (parseErr) {
      return res.json({
        analysis: `Erreur d'exécution de '${failedCommand}'.`,
        suggestions: ["help", `ai Explique la commande ${failedCommand}`],
        explanation: "Vérifiez les paramètres et la syntaxe de la commande.",
      });
    }
  } catch (err: any) {
    console.error("Error analyzing command failure:", err);
    return res.status(500).json({ error: err?.message || "Failed to analyze error" });
  }
});

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "online", system: "MILYES-IA SUPER EMULATOR v4.0.9", uptime: process.uptime() });
});

async function startServer() {
  // Vite middleware for development mode
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[MILYES-IA] Server active at http://0.0.0.0:${PORT}`);
  });
}

startServer();

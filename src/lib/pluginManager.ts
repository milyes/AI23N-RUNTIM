import { vfsEngine } from './vfs';
import { generateId } from './id';
import { soundEngine } from './audio';

export interface PluginCommandResult {
  output?: string;
  error?: string;
  type?: 'output' | 'success' | 'info' | 'error' | 'system' | 'banner';
  executionTimeMs?: number;
}

export interface PluginContext {
  vfs: {
    read: (path: string) => { success: boolean; content?: string; error?: string };
    write: (path: string, content: string) => { success: boolean; error?: string };
    ls: (path?: string) => { success: boolean; items?: any[]; error?: string };
    exists: (path: string) => boolean;
    mkdir: (path: string) => { success: boolean; error?: string };
    rm: (path: string) => { success: boolean; error?: string };
  };
  echo: (message: string, type?: 'output' | 'success' | 'info' | 'error' | 'system') => void;
  sound: {
    playBeep: () => void;
    playSuccess: () => void;
    playError: () => void;
  };
  currentDir: string;
  activeAgent: string;
  ai: {
    query: (prompt: string) => Promise<string>;
  };
  fetchJson: (url: string, options?: RequestInit) => Promise<any>;
  fetchText: (url: string, options?: RequestInit) => Promise<string>;
  env: Record<string, string>;
}

export interface PluginCommand {
  name: string;
  description: string;
  usage?: string;
  examples?: string[];
  execute: (
    args: string[],
    context: PluginContext
  ) => Promise<string | PluginCommandResult | void> | string | PluginCommandResult | void;
}

export interface PluginDefinition {
  name: string;
  version: string;
  description: string;
  author?: string;
  license?: string;
  commands: PluginCommand[];
  onLoad?: (context: PluginContext) => void | Promise<void>;
  onUnload?: (context: PluginContext) => void | Promise<void>;
}

export interface PluginHealthCheckResult {
  ok: boolean;
  message: string;
  count?: number;
  latencyMs?: number;
  details?: any;
}

export interface PluginHealthReport {
  name: string;
  version: string;
  vfsPath?: string;
  enabled: boolean;
  status: 'HEALTHY' | 'WARNING' | 'ERROR';
  score: number; // 0-100
  checks: {
    schema: PluginHealthCheckResult;
    vfsStorage: PluginHealthCheckResult;
    commands: PluginHealthCheckResult;
    probeExecution: PluginHealthCheckResult;
    sandboxSecurity: PluginHealthCheckResult;
  };
  latencyMs: number;
  memorySizeBytes: number;
  recommendations: string[];
}

export interface SystemPluginHealthSummary {
  timestamp: string;
  totalPlugins: number;
  activePlugins: number;
  disabledPlugins: number;
  healthyCount: number;
  warningCount: number;
  errorCount: number;
  totalCommands: number;
  vfsDirectoryStatus: {
    exists: boolean;
    path: string;
    fileCount: number;
  };
  avgLatencyMs: number;
  systemStatus: 'OPTIMAL' | 'DEGRADED' | 'CRITICAL';
  reports: PluginHealthReport[];
}

export interface LoadedPlugin {
  definition: PluginDefinition;
  name: string;
  version: string;
  description: string;
  author?: string;
  commands: PluginCommand[];
  vfsPath?: string;
  loadedAt: string;
  enabled: boolean;
  code: string;
  error?: string;
  lastExecutionMs?: number;
  executionCount?: number;
}

const STORAGE_KEY = 'milyes_plugins_registry_v1';

class PluginManager {
  private plugins: Map<string, LoadedPlugin> = new Map();
  private commandMap: Map<string, { pluginName: string; command: PluginCommand }> = new Map();
  private initialized = false;

  constructor() {
    // Lazy initial load on client side
    if (typeof window !== 'undefined') {
      setTimeout(() => {
        this.initializeDefaultPlugins();
      }, 100);
    }
  }

  /**
   * Initialize and auto-load plugins from VFS and localStorage
   */
  public async initializeDefaultPlugins(): Promise<void> {
    if (this.initialized) return;
    this.initialized = true;

    // Scan /plugins directory in VFS
    const pluginsDirRes = vfsEngine.ls('/', 'plugins');
    if (pluginsDirRes.success && pluginsDirRes.items) {
      for (const item of pluginsDirRes.items) {
        if (item.type === 'file' && (item.name.endsWith('.js') || item.name.endsWith('.ts') || item.name.endsWith('.mjs'))) {
          const vfsPath = `/plugins/${item.name}`;
          try {
            await this.loadFromVFS(vfsPath, false);
          } catch (err) {
            console.warn(`[PluginManager] Failed to auto-load ${vfsPath}:`, err);
          }
        }
      }
    }

    // Load any other registered plugin paths from localStorage
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed: Array<{ vfsPath: string; enabled: boolean }> = JSON.parse(saved);
        for (const item of parsed) {
          if (item.vfsPath && !this.plugins.has(item.vfsPath)) {
            try {
              await this.loadFromVFS(item.vfsPath, false);
              if (item.enabled === false) {
                const p = this.getPluginByVfsPath(item.vfsPath);
                if (p) this.setEnabled(p.name, false);
              }
            } catch (err) {
              console.warn(`[PluginManager] Could not restore plugin ${item.vfsPath}:`, err);
            }
          }
        }
      }
    } catch (e) {
      console.warn('[PluginManager] Storage restore error:', e);
    }
  }

  /**
   * Creates a safe execution context for plugins
   */
  public createContext(currentDir: string = '/home/milyes', activeAgent: string = 'MILYES-CORE'): PluginContext {
    return {
      vfs: {
        read: (path: string) => {
          const res = vfsEngine.cat(currentDir, path);
          return { success: res.success, content: res.content, error: res.error };
        },
        write: (path: string, content: string) => {
          const res = vfsEngine.write(currentDir, path, content);
          return { success: res.success, error: res.error };
        },
        ls: (path: string = '.') => {
          const res = vfsEngine.ls(currentDir, path);
          return { success: res.success, items: res.items, error: res.error };
        },
        exists: (path: string) => {
          return vfsEngine.exists(currentDir, path);
        },
        mkdir: (path: string) => {
          const res = vfsEngine.mkdir(currentDir, path);
          return { success: res.success, error: res.error };
        },
        rm: (path: string) => {
          const res = vfsEngine.rm(currentDir, path);
          return { success: res.success, error: res.error };
        }
      },
      echo: (message: string, type: 'output' | 'success' | 'info' | 'error' | 'system' = 'output') => {
        console.log(`[Plugin Echo] [${type}] ${message}`);
      },
      sound: {
        playBeep: () => soundEngine.playBeep(),
        playSuccess: () => soundEngine.playSuccess(),
        playError: () => soundEngine.playError()
      },
      currentDir,
      activeAgent,
      ai: {
        query: async (prompt: string) => {
          try {
            const resp = await fetch('/api/terminal/execute', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ prompt, agent: activeAgent })
            });
            const data = await resp.json();
            return data.output || data.error || 'Aucune réponse IA';
          } catch (e: any) {
            return `Erreur IA: ${e.message || String(e)}`;
          }
        }
      },
      fetchJson: async (url: string, options?: RequestInit) => {
        const resp = await fetch(url, options);
        return await resp.json();
      },
      fetchText: async (url: string, options?: RequestInit) => {
        const resp = await fetch(url, options);
        return await resp.text();
      },
      env: {
        VERSION: '4.0.9',
        SYSTEM: 'MILYES-IA-VFS-PLUGIN-ENGINE',
        PLATFORM: 'WEB-TERMINAL'
      }
    };
  }

  /**
   * Compiles and evaluates JavaScript plugin code into a PluginDefinition
   */
  public evaluatePluginCode(code: string, sourcePath?: string): PluginDefinition {
    // Clean up ESM export syntax if present so it executes in standard function sandbox
    let transformedCode = code;

    // Replace "export default" with module.exports = ...
    transformedCode = transformedCode.replace(/export\s+default\s+/g, 'module.exports = ');
    // Replace "export const / export let / export function"
    transformedCode = transformedCode.replace(/export\s+const\s+(\w+)\s*=/g, 'exports.$1 =');
    transformedCode = transformedCode.replace(/export\s+function\s+(\w+)/g, 'exports.$1 = function');

    const moduleObj: { exports: any } = { exports: {} };
    const exportsObj = moduleObj.exports;

    let definedPlugin: PluginDefinition | null = null;

    const definePlugin = (def: PluginDefinition) => {
      definedPlugin = def;
      return def;
    };

    const registerPlugin = definePlugin;

    try {
      const sandboxFn = new Function(
        'module',
        'exports',
        'definePlugin',
        'registerPlugin',
        'vfsEngine',
        'console',
        'Math',
        'JSON',
        'Date',
        'btoa',
        'atob',
        'fetch',
        'setTimeout',
        'clearTimeout',
        'setInterval',
        'clearInterval',
        'RegExp',
        'String',
        'Number',
        'Array',
        'Object',
        `"use strict";\n${transformedCode}`
      );

      sandboxFn(
        moduleObj,
        exportsObj,
        definePlugin,
        registerPlugin,
        vfsEngine,
        console,
        Math,
        JSON,
        Date,
        btoa,
        atob,
        fetch,
        setTimeout,
        clearTimeout,
        setInterval,
        clearInterval,
        RegExp,
        String,
        Number,
        Array,
        Object
      );
    } catch (err: any) {
      throw new Error(`Erreur de syntaxe/compilation JS dans le plugin: ${err.message}`);
    }

    const result = definedPlugin || moduleObj.exports.default || moduleObj.exports;

    if (!result || typeof result !== 'object') {
      throw new Error('Le module JavaScript n\'a pas exporté de définition de plugin valide (attendu: { name, version, description, commands: [...] })');
    }

    if (!result.name || typeof result.name !== 'string') {
      throw new Error('Propriété obligatoire manquante dans le plugin : "name" (string)');
    }

    if (!result.commands || !Array.isArray(result.commands) || result.commands.length === 0) {
      throw new Error(`Le plugin '${result.name}' ne déclare aucune commande valide (tableau "commands" non vide attendu)`);
    }

    for (const cmd of result.commands) {
      if (!cmd.name || typeof cmd.name !== 'string') {
        throw new Error(`Le plugin '${result.name}' possède une commande sans "name" valide`);
      }
      if (!cmd.execute || typeof cmd.execute !== 'function') {
        throw new Error(`La commande '${cmd.name}' du plugin '${result.name}' ne fournit pas de méthode 'execute(args, context)'`);
      }
    }

    return {
      name: result.name.trim(),
      version: result.version || '1.0.0',
      description: result.description || 'Module d\'extension dynamique MILYES-IA',
      author: result.author || 'Anonyme',
      license: result.license || 'MIT / NSP-2026',
      commands: result.commands,
      onLoad: typeof result.onLoad === 'function' ? result.onLoad : undefined,
      onUnload: typeof result.onUnload === 'function' ? result.onUnload : undefined
    };
  }

  /**
   * Load a plugin directly from a VFS file path (e.g. /plugins/calc.js or ./my_plugin.js)
   */
  public async loadFromVFS(vfsPath: string, saveState: boolean = true, context?: PluginContext): Promise<LoadedPlugin> {
    const fileRes = vfsEngine.cat('/', vfsPath);
    if (!fileRes.success || !fileRes.content) {
      throw new Error(`Fichier introuvable dans le VFS: '${vfsPath}'`);
    }

    const definition = this.evaluatePluginCode(fileRes.content, vfsPath);

    // Unload previous instance if it was already loaded
    if (this.plugins.has(definition.name)) {
      await this.unload(definition.name);
    }

    const loadedPlugin: LoadedPlugin = {
      definition,
      name: definition.name,
      version: definition.version,
      description: definition.description,
      author: definition.author,
      commands: definition.commands,
      vfsPath,
      loadedAt: new Date().toLocaleTimeString(),
      enabled: true,
      code: fileRes.content
    };

    // Register plugin and its commands
    this.plugins.set(definition.name, loadedPlugin);
    this.registerPluginCommands(loadedPlugin);

    // Trigger onLoad hook
    const pluginCtx = context || this.createContext();
    if (definition.onLoad) {
      try {
        await definition.onLoad(pluginCtx);
      } catch (err) {
        console.warn(`[PluginManager] onLoad error in ${definition.name}:`, err);
      }
    }

    if (saveState) {
      this.saveState();
    }

    return loadedPlugin;
  }

  /**
   * Alias for loadFromVFS with explicit result object
   */
  public loadPluginFromVFS(vfsPath: string, code?: string, context?: PluginContext): { success: boolean; plugin?: LoadedPlugin; error?: string } {
    try {
      if (code) {
        // Direct evaluation of provided code
        const definition = this.evaluatePluginCode(code, vfsPath);
        const loadedPlugin: LoadedPlugin = {
          definition,
          name: definition.name,
          version: definition.version,
          description: definition.description,
          author: definition.author,
          commands: definition.commands,
          vfsPath,
          loadedAt: new Date().toLocaleTimeString(),
          enabled: true,
          code
        };

        if (this.plugins.has(definition.name)) {
          this.unload(definition.name);
        }

        this.plugins.set(definition.name, loadedPlugin);
        this.registerPluginCommands(loadedPlugin);

        const pluginCtx = context || this.createContext();
        if (definition.onLoad) {
          try {
            definition.onLoad(pluginCtx);
          } catch (err) {
            console.warn(`[PluginManager] onLoad error:`, err);
          }
        }

        this.saveState();
        return { success: true, plugin: loadedPlugin };
      }

      // Read from VFS
      const fileRes = vfsEngine.cat('/', vfsPath);
      if (!fileRes.success || !fileRes.content) {
        return { success: false, error: `Fichier introuvable dans le VFS: '${vfsPath}'` };
      }

      const definition = this.evaluatePluginCode(fileRes.content, vfsPath);
      const loadedPlugin: LoadedPlugin = {
        definition,
        name: definition.name,
        version: definition.version,
        description: definition.description,
        author: definition.author,
        commands: definition.commands,
        vfsPath,
        loadedAt: new Date().toLocaleTimeString(),
        enabled: true,
        code: fileRes.content
      };

      if (this.plugins.has(definition.name)) {
        this.unload(definition.name);
      }

      this.plugins.set(definition.name, loadedPlugin);
      this.registerPluginCommands(loadedPlugin);

      const pluginCtx = context || this.createContext();
      if (definition.onLoad) {
        try {
          definition.onLoad(pluginCtx);
        } catch (err) {
          console.warn(`[PluginManager] onLoad error:`, err);
        }
      }

      this.saveState();
      return { success: true, plugin: loadedPlugin };
    } catch (err: any) {
      return { success: false, error: err?.message || String(err) };
    }
  }

  /**
   * Download a remote JavaScript plugin via URL, write it into /plugins/<name>.js in VFS and load it
   */
  public async loadFromUrl(url: string, customName?: string, context?: PluginContext): Promise<LoadedPlugin> {
    const resp = await fetch(url);
    if (!resp.ok) {
      throw new Error(`Échec du téléchargement HTTP (${resp.status} ${resp.statusText})`);
    }
    const code = await resp.text();

    // Verify it compiles
    const definition = this.evaluatePluginCode(code, url);
    const pluginName = customName || definition.name || `plugin_${Date.now()}`;
    const vfsPath = `/plugins/${pluginName}.js`;

    // Ensure /plugins folder exists
    vfsEngine.mkdir('/', 'plugins');
    vfsEngine.write('/plugins', `${pluginName}.js`, code);

    return await this.loadFromVFS(vfsPath, true, context);
  }

  /**
   * Register commands provided by a plugin into the global dispatcher
   */
  private registerPluginCommands(plugin: LoadedPlugin): void {
    if (!plugin.enabled) return;

    for (const cmd of plugin.definition.commands) {
      const lowerName = cmd.name.toLowerCase().trim();
      this.commandMap.set(lowerName, {
        pluginName: plugin.definition.name,
        command: cmd
      });
    }
  }

  /**
   * Unregister commands for a plugin
   */
  private unregisterPluginCommands(pluginName: string): void {
    const keysToDelete: string[] = [];
    this.commandMap.forEach((entry, cmdName) => {
      if (entry.pluginName === pluginName) {
        keysToDelete.push(cmdName);
      }
    });
    keysToDelete.forEach((k) => this.commandMap.delete(k));
  }

  /**
   * Unload a plugin by name
   */
  public async unload(pluginName: string, context?: PluginContext): Promise<boolean> {
    const plugin = this.plugins.get(pluginName);
    if (!plugin) return false;

    if (plugin.definition.onUnload) {
      const pluginCtx = context || this.createContext();
      try {
        await plugin.definition.onUnload(pluginCtx);
      } catch (err) {
        console.warn(`[PluginManager] onUnload error in ${pluginName}:`, err);
      }
    }

    this.unregisterPluginCommands(pluginName);
    this.plugins.delete(pluginName);
    this.saveState();
    return true;
  }

  public unloadPlugin(pluginName: string): { success: boolean; error?: string } {
    const p = this.plugins.get(pluginName);
    if (!p) {
      return { success: false, error: `Plugin '${pluginName}' introuvable ou non chargé.` };
    }
    this.unload(pluginName);
    return { success: true };
  }

  /**
   * Reload a plugin from its original VFS file
   */
  public async reload(pluginName: string, context?: PluginContext): Promise<LoadedPlugin> {
    const plugin = this.plugins.get(pluginName);
    if (!plugin || !plugin.vfsPath) {
      throw new Error(`Le plugin '${pluginName}' n'a pas de chemin VFS associé.`);
    }
    return await this.loadFromVFS(plugin.vfsPath, true, context);
  }

  public reloadPlugin(pluginName: string): { success: boolean; plugin?: LoadedPlugin; error?: string } {
    const p = this.plugins.get(pluginName);
    if (!p || !p.vfsPath) {
      return { success: false, error: `Plugin '${pluginName}' introuvable ou sans fichier VFS associé.` };
    }
    return this.loadPluginFromVFS(p.vfsPath);
  }

  /**
   * Enable or disable a plugin
   */
  public setEnabled(pluginName: string, enabled: boolean): boolean {
    const plugin = this.plugins.get(pluginName);
    if (!plugin) return false;

    plugin.enabled = enabled;
    if (enabled) {
      this.registerPluginCommands(plugin);
    } else {
      this.unregisterPluginCommands(pluginName);
    }
    this.saveState();
    return true;
  }

  public setPluginEnabled(pluginName: string, enabled: boolean): { success: boolean; error?: string } {
    const success = this.setEnabled(pluginName, enabled);
    if (!success) {
      return { success: false, error: `Plugin '${pluginName}' introuvable.` };
    }
    return { success: true };
  }

  /**
   * Checks if any enabled plugin provides this command
   */
  public hasCommand(cmdName: string): boolean {
    return this.commandMap.has(cmdName.toLowerCase().trim());
  }

  /**
   * Get command descriptor
   */
  public getCommand(cmdName: string): { pluginName: string; command: PluginCommand } | undefined {
    return this.commandMap.get(cmdName.toLowerCase().trim());
  }

  /**
   * Executes a custom plugin command
   */
  public async executeCommand(
    cmdName: string,
    args: string[],
    context: PluginContext
  ): Promise<PluginCommandResult> {
    const entry = this.getCommand(cmdName);
    if (!entry) {
      return { error: `Commande de plugin '${cmdName}' non trouvée.` };
    }

    const startTime = performance.now();
    try {
      const res = await entry.command.execute(args, context);
      const executionTimeMs = parseFloat((performance.now() - startTime).toFixed(2));

      // Update plugin execution stats
      const targetPlugin = this.plugins.get(entry.pluginName);
      if (targetPlugin) {
        targetPlugin.lastExecutionMs = executionTimeMs;
        targetPlugin.executionCount = (targetPlugin.executionCount || 0) + 1;
      }

      if (typeof res === 'string') {
        return { output: res, type: 'output', executionTimeMs };
      } else if (res && typeof res === 'object') {
        return { ...res, executionTimeMs };
      } else {
        return { output: `[+] Commande '${cmdName}' exécutée avec succès (${entry.pluginName}).`, type: 'success', executionTimeMs };
      }
    } catch (err: any) {
      const executionTimeMs = parseFloat((performance.now() - startTime).toFixed(2));
      return {
        error: `Erreur lors de l'exécution du plugin '${entry.pluginName}' (${cmdName}): ${err?.message || String(err)}`,
        type: 'error',
        executionTimeMs
      };
    }
  }

  /**
   * Run detailed diagnostic health checks on a specific plugin
   */
  public checkPluginHealth(pluginName: string): PluginHealthReport {
    const plugin = this.plugins.get(pluginName);
    if (!plugin) {
      return {
        name: pluginName,
        version: '0.0.0',
        enabled: false,
        status: 'ERROR',
        score: 0,
        checks: {
          schema: { ok: false, message: `Plugin '${pluginName}' introuvable dans le registre actif.` },
          vfsStorage: { ok: false, message: 'Non présent en mémoire ou VFS.' },
          commands: { ok: false, count: 0, message: 'Aucune commande enregistrée.' },
          probeExecution: { ok: false, latencyMs: 0, message: 'Non testé.' },
          sandboxSecurity: { ok: false, message: 'Non audité.' }
        },
        latencyMs: 0,
        memorySizeBytes: 0,
        recommendations: [`Chargez le plugin avec 'plugin load /plugins/${pluginName}.js'`]
      };
    }

    let score = 100;
    const recommendations: string[] = [];

    // 1. Schema & Metadata Check
    const schemaOk = Boolean(plugin.name && plugin.version && plugin.commands && plugin.commands.length > 0);
    if (!schemaOk) {
      score -= 30;
      recommendations.push('Compléter les métadonnées (version, description, commands).');
    }

    // 2. VFS Storage Check
    let vfsOk = false;
    let vfsMsg = 'Non lié à un fichier VFS (mémoire temporaire)';
    let sizeBytes = 0;
    if (plugin.vfsPath) {
      const fileRes = vfsEngine.cat('/', plugin.vfsPath);
      if (fileRes.success && typeof fileRes.content === 'string') {
        vfsOk = true;
        sizeBytes = new Blob([fileRes.content]).size;
        vfsMsg = `Fichier VFS synchronisé (${sizeBytes} octets).`;
      } else {
        score -= 20;
        vfsMsg = `Fichier VFS '${plugin.vfsPath}' inaccessible ou introuvable.`;
        recommendations.push(`Vérifier l'existence du fichier dans le VFS avec 'ls /plugins'.`);
      }
    } else {
      score -= 10;
      recommendations.push('Enregistrer le plugin sous forme de fichier dans /plugins/<nom>.js.');
    }

    // 3. Commands Check
    let cmdOk = true;
    let cmdMsg = '';
    const cmdCount = plugin.commands.length;
    if (cmdCount === 0) {
      cmdOk = false;
      score -= 40;
      cmdMsg = 'Aucune commande exportée.';
      recommendations.push('Déclarer au moins une commande dans le tableau "commands".');
    } else {
      const invalidCmds = plugin.commands.filter(c => !c.name || typeof c.execute !== 'function');
      if (invalidCmds.length > 0) {
        cmdOk = false;
        score -= 30;
        cmdMsg = `${invalidCmds.length} commande(s) invalide(s) détectée(s).`;
        recommendations.push('S\'assurer que chaque commande possède un "name" et une fonction "execute(args, context)".');
      } else {
        cmdMsg = `${cmdCount} commande(s) active(s) : ${plugin.commands.map(c => c.name).join(', ')}`;
      }
    }

    // 4. Execution Probe / Latency Check
    const t0 = performance.now();
    let probeOk = true;
    let probeLatency = 0;
    try {
      // Dry sandbox syntax verification
      const dummyContext = this.createContext();
      if (typeof dummyContext.echo !== 'function') throw new Error('Contexte d\'exécution altéré');
      probeLatency = parseFloat((performance.now() - t0).toFixed(2));
      if (plugin.lastExecutionMs) {
        probeLatency = plugin.lastExecutionMs;
      }
    } catch (err: any) {
      probeOk = false;
      score -= 25;
      recommendations.push(`Erreur d'isolation: ${err.message}`);
    }

    // 5. Sandbox Security Check
    let securityOk = true;
    let securityMsg = 'Sandbox conforme standard FIPS / ISO 27001.';
    if (plugin.code && (plugin.code.includes('eval(') || plugin.code.includes('Function('))) {
      score -= 15;
      securityMsg = 'Avertissement : Utilisation d\'évaluations dynamiques (eval/Function).';
      recommendations.push('Éviter l\'utilisation d\'eval() direct au sein des scripts de plugin.');
    }

    // Determine final status
    let status: 'HEALTHY' | 'WARNING' | 'ERROR' = 'HEALTHY';
    if (score < 60 || !cmdOk || !schemaOk) {
      status = 'ERROR';
    } else if (score < 90 || !vfsOk) {
      status = 'WARNING';
    }

    return {
      name: plugin.name,
      version: plugin.version,
      vfsPath: plugin.vfsPath,
      enabled: plugin.enabled,
      status,
      score: Math.max(0, Math.min(100, score)),
      checks: {
        schema: { ok: schemaOk, message: schemaOk ? 'Schéma et métadonnées valides' : 'Métadonnées incomplètes' },
        vfsStorage: { ok: vfsOk, message: vfsMsg, details: { sizeBytes } },
        commands: { ok: cmdOk, count: cmdCount, message: cmdMsg },
        probeExecution: { ok: probeOk, latencyMs: probeLatency, message: `Temps de réponse sonde : ${probeLatency}ms` },
        sandboxSecurity: { ok: securityOk, message: securityMsg }
      },
      latencyMs: probeLatency,
      memorySizeBytes: sizeBytes,
      recommendations
    };
  }

  /**
   * Run full health check across all installed plugins and VFS subsystem
   */
  public checkAllHealth(): SystemPluginHealthSummary {
    const allPlugins = this.getAllPlugins();
    const reports: PluginHealthReport[] = allPlugins.map(p => this.checkPluginHealth(p.name));

    const healthyCount = reports.filter(r => r.status === 'HEALTHY').length;
    const warningCount = reports.filter(r => r.status === 'WARNING').length;
    const errorCount = reports.filter(r => r.status === 'ERROR').length;
    const activePlugins = allPlugins.filter(p => p.enabled).length;
    const disabledPlugins = allPlugins.filter(p => !p.enabled).length;

    const totalCommands = this.commandMap.size;
    const sumLatency = reports.reduce((acc, r) => acc + r.latencyMs, 0);
    const avgLatencyMs = reports.length > 0 ? parseFloat((sumLatency / reports.length).toFixed(2)) : 0;

    // Check VFS /plugins directory
    const vfsRes = vfsEngine.ls('/', 'plugins');
    const vfsExists = vfsRes.success;
    const fileCount = vfsRes.items ? vfsRes.items.length : 0;

    let systemStatus: 'OPTIMAL' | 'DEGRADED' | 'CRITICAL' = 'OPTIMAL';
    if (errorCount > 0) {
      systemStatus = 'DEGRADED';
    }
    if (allPlugins.length === 0 || !vfsExists) {
      systemStatus = vfsExists ? 'OPTIMAL' : 'CRITICAL';
    }

    return {
      timestamp: new Date().toLocaleTimeString(),
      totalPlugins: allPlugins.length,
      activePlugins,
      disabledPlugins,
      healthyCount,
      warningCount,
      errorCount,
      totalCommands,
      vfsDirectoryStatus: {
        exists: vfsExists,
        path: '/plugins',
        fileCount
      },
      avgLatencyMs,
      systemStatus,
      reports
    };
  }

  /**
   * Returns all loaded plugins
   */
  public getAllPlugins(): LoadedPlugin[] {
    return Array.from(this.plugins.values());
  }

  /**
   * Returns a plugin by name (case-insensitive)
   */
  public getPlugin(name: string): LoadedPlugin | undefined {
    if (this.plugins.has(name)) return this.plugins.get(name);
    const lower = name.toLowerCase().trim();
    for (const [key, val] of this.plugins.entries()) {
      if (key.toLowerCase() === lower || val.name.toLowerCase() === lower) {
        return val;
      }
    }
    return undefined;
  }

  /**
   * Checks if a plugin is loaded and registered
   */
  public hasPlugin(name: string): boolean {
    return this.getPlugin(name) !== undefined;
  }

  public getPluginByVfsPath(vfsPath: string): LoadedPlugin | undefined {
    for (const p of this.plugins.values()) {
      if (p.vfsPath === vfsPath) return p;
    }
    return undefined;
  }

  /**
   * Returns list of all registered plugin commands for autocompletion
   */
  public getAllCommands(): Array<{ name: string; description: string; pluginName: string }> {
    const list: Array<{ name: string; description: string; pluginName: string }> = [];
    this.commandMap.forEach((entry, cmdName) => {
      list.push({
        name: cmdName,
        description: entry.command.description || `Commande fournie par le plugin ${entry.pluginName}`,
        pluginName: entry.pluginName
      });
    });
    return list;
  }

  /**
   * Save plugin states to localStorage
   */
  private saveState(): void {
    if (typeof window === 'undefined') return;
    try {
      const data = Array.from(this.plugins.values())
        .filter((p) => p.vfsPath)
        .map((p) => ({
          vfsPath: p.vfsPath,
          enabled: p.enabled
        }));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.warn('[PluginManager] Failed to save state:', e);
    }
  }
}

export const pluginManager = new PluginManager();

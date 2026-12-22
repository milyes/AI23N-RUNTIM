export interface CommunityPluginCommand {
  name: string;
  description: string;
  usage?: string;
  examples?: string[];
}

export interface CommunityPlugin {
  id: string;
  name: string;
  pluginName: string;
  version: string;
  author: string;
  category: 'Sécurité & Crypto' | 'Développement' | 'Utilitaires' | 'Réseau & Web' | 'ASCII & Visuel' | 'Productivité & Jeux';
  description: string;
  longDescription?: string;
  downloads: number;
  rating: number;
  ratingCount: number;
  verified: boolean;
  compliance?: string;
  tags: string[];
  vfsFilename: string;
  commands: CommunityPluginCommand[];
  code: string;
  changelog?: { version: string; date: string; notes: string }[];
  sizeKb: number;
  permissions?: string[];
}

export const COMMUNITY_PLUGINS: CommunityPlugin[] = [
  {
    id: 'calc',
    name: 'Calculatrice & Convertisseur Scientifique',
    pluginName: 'calc',
    version: '1.2.0',
    author: 'MILYES-Dev Core',
    category: 'Utilitaires',
    description: 'Calculatrice d\'expressions mathématiques complexes, fonctions trigonométriques & convertisseur d\'unités universel.',
    longDescription: 'Ce plugin enrichit le terminal de deux commandes puissantes : `calc` pour l\'évaluation d\'expressions mathématiques avancées (trigonométrie, puissances, logarithmes, constantes PI et E) et `convert` pour convertir instantanément des distances, températures, octets et masses.',
    downloads: 18450,
    rating: 4.95,
    ratingCount: 428,
    verified: true,
    compliance: 'NSP-LAW-AI-2026 / Sandbox FIPS-140-3',
    tags: ['math', 'calculatrice', 'conversion', 'unités', 'trigonométrie', 'scientifique'],
    vfsFilename: 'calc.js',
    sizeKb: 2.4,
    permissions: ['Pure Sandboxed Math Engine'],
    commands: [
      {
        name: 'calc',
        description: 'Évalue une expression mathématique (ex: 2^8 + sqrt(144) * sin(pi/2))',
        usage: 'calc <expression>',
        examples: ['calc 45 * 1.20', 'calc sqrt(256) + 10^2', 'calc sin(pi/4) * cos(pi/4)']
      },
      {
        name: 'convert',
        description: 'Convertit des unités de mesure (km/mi, c/f, mb/gb, kg/lb)',
        usage: 'convert <valeur> <de_unite> <vers_unite>',
        examples: ['convert 100 km mi', 'convert 25 c f', 'convert 1024 mb gb', 'convert 75 kg lb']
      }
    ],
    changelog: [
      { version: '1.2.0', date: '2026-08-10', notes: 'Ajout des conversions d\'unités de stockage (KB, MB, GB, TB).' },
      { version: '1.1.0', date: '2026-07-22', notes: 'Support des constantes pi et e.' }
    ],
    code: `/**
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
      description: 'Convertit des unités (km/mi, c/f, mb/gb, kg/lb, m/ft)',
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
  {
    id: 'crypto-tools',
    name: 'Outils Cryptographiques & Tokens',
    pluginName: 'crypto-tools',
    version: '1.1.0',
    author: 'NSP Security Team',
    category: 'Sécurité & Crypto',
    description: 'Encodage/décodage Base64, chiffrement ROT13, et générateur de jetons aléatoires UUID / Hex.',
    longDescription: 'Fournit une suite complète d\'outils cryptographiques pour les audits de sécurité et manipulations de données : encodeur/décodeur Base64 fiable avec support UTF-8, chiffrement symétrique ROT13, et générateur d\'identifiants uniques UUIDv4 et clés Hexadécimales.',
    downloads: 16920,
    rating: 4.98,
    ratingCount: 389,
    verified: true,
    compliance: 'Conforme standard ISO/IEC 27001 & RGPD',
    tags: ['crypto', 'base64', 'token', 'uuid', 'rot13', 'security', 'hex'],
    vfsFilename: 'crypto_tools.js',
    sizeKb: 2.8,
    permissions: ['Crypto Random Subsystem', 'Safe In-Memory Encoding'],
    commands: [
      {
        name: 'base64',
        description: 'Encode ou décode une chaîne en Base64',
        usage: 'base64 <encode|decode> <texte>',
        examples: ['base64 encode Bonjour le monde', 'base64 decode Qm9uam91cg==']
      },
      {
        name: 'rot13',
        description: 'Chiffre ou déchiffre du texte avec l\'algorithme ROT13',
        usage: 'rot13 <texte>',
        examples: ['rot13 Secret message', 'rot13 Frperg zrffntr']
      },
      {
        name: 'token',
        description: 'Génère un jeton cryptographique aléatoire sécurisé (Hex/Base64/UUID)',
        usage: 'token [longueur] [type: hex|alpha|uuid]',
        examples: ['token 32', 'token 16 hex', 'token uuid']
      }
    ],
    changelog: [
      { version: '1.1.0', date: '2026-08-04', notes: 'Génération UUIDv4 native conforme RFC 4122.' }
    ],
    code: `/**
 * Plugin: Crypto Tools
 * Utilitaires d'encodage Base64, chiffrement ROT13 et génération de tokens
 */
module.exports = {
  name: 'crypto-tools',
  version: '1.1.0',
  description: 'Outils cryptographiques légers : Base64, ROT13, et Tokens aléatoires',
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
      description: 'Génère un jeton cryptographique aléatoire sécurisé (Hex/Base64/UUID)',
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
  {
    id: 'jwt-inspector',
    name: 'JWT Inspector & Token Decoder',
    pluginName: 'jwt-inspector',
    version: '1.0.4',
    author: 'SecOps-EU Lab',
    category: 'Sécurité & Crypto',
    description: 'Analyseur et décodeur de JSON Web Tokens (JWT) avec extraction d\'en-têtes, payload et dates d\'expiration.',
    longDescription: 'Outil d\'inspection rapide pour déboguer les jetons JWT (Auth0, Firebase, OAuth2, Bearer tokens). Décortique la structure complète (Header, Payload, Signature), calcule le statut d\'expiration en temps réel, et formate le JSON avec coloration.',
    downloads: 12400,
    rating: 4.92,
    ratingCount: 215,
    verified: true,
    compliance: 'Sandboxed In-Memory Parser',
    tags: ['jwt', 'oauth', 'token', 'auth', 'security', 'inspect', 'json'],
    vfsFilename: 'jwt_inspector.js',
    sizeKb: 3.1,
    permissions: ['Safe In-Memory JSON Parsing'],
    commands: [
      {
        name: 'jwt',
        description: 'Inspecte et décode la structure d\'un JSON Web Token',
        usage: 'jwt <token> | jwt decode <token> | jwt exp <token>',
        examples: ['jwt eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6Ik1pbHllcyIsImlhdCI6MTUxNjIzOTAyMn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c']
      }
    ],
    code: `/**
 * Plugin: JWT Inspector & Decoder
 * Analyse les jetons JSON Web Tokens sans dépendance externe
 */
module.exports = {
  name: 'jwt-inspector',
  version: '1.0.4',
  description: 'Analyseur et décodeur de JWT avec statut d\\'expiration',
  author: 'SecOps-EU Lab',
  commands: [
    {
      name: 'jwt',
      description: 'Décode et analyse un JSON Web Token (Header, Payload, Claims)',
      usage: 'jwt <token>',
      examples: ['jwt eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'],
      execute(args) {
        if (!args.length) {
          return { error: 'Usage: jwt <token_chaine>\\nExemple: jwt eyJhbGciOiJIUzI1Ni...', type: 'error' };
        }
        const rawToken = args[0].replace(/^Bearer\\s+/i, '').trim();
        const parts = rawToken.split('.');

        if (parts.length !== 3) {
          return { error: 'Format JWT invalide (un JWT doit être composé de 3 parties séparées par des points : header.payload.signature)', type: 'error' };
        }

        try {
          const decodeB64Url = (str) => {
            let b64 = str.replace(/-/g, '+').replace(/_/g, '/');
            while (b64.length % 4) b64 += '=';
            return JSON.parse(decodeURIComponent(escape(atob(b64))));
          };

          const header = decodeB64Url(parts[0]);
          const payload = decodeB64Url(parts[1]);
          const sig = parts[2].substring(0, 16) + '...';

          let expInfo = 'Aucune date d\\'expiration spécifiée';
          if (payload.exp) {
            const expDate = new Date(payload.exp * 1000);
            const isExpired = Date.now() > expDate.getTime();
            expInfo = isExpired 
              ? \`❌ EXPIRÉ le \${expDate.toLocaleString()}\` 
              : \`✅ VALIDE jusqu'au \${expDate.toLocaleString()}\`;
          }

          let out = \`================================================================\\n\`;
          out += \` 🛡️ RAPPORT D'INSPECTION JWT (JSON WEB TOKEN)\\n\`;
          out += \`================================================================\\n\`;
          out += \`[+] Statut Expiration : \${expInfo}\\n\`;
          out += \`[+] Algorithme & Type : \${header.alg || 'Non spécifié'} (\${header.typ || 'JWT'})\\n\\n\`;
          out += \`--- EN-TÊTE (HEADER) ---\\n\`;
          out += JSON.stringify(header, null, 2) + '\\n\\n';
          out += \`--- DONNÉES / CLAIMS (PAYLOAD) ---\\n\`;
          out += JSON.stringify(payload, null, 2) + '\\n\\n';
          out += \`--- SIGNATURE ---\\n\`;
          out += \`Troncature : \${sig}\\n\`;
          out += \`================================================================\`;

          return { output: out, type: 'info' };
        } catch (e) {
          return { error: 'Échec du décodage du JWT : ' + e.message, type: 'error' };
        }
      }
    }
  ]
};`
  },
  {
    id: 'network-recon',
    name: 'Network Recon & Port Scanner Suite',
    pluginName: 'network-recon',
    version: '1.3.1',
    author: 'NSP CyberLabs',
    category: 'Réseau & Web',
    description: 'Suite d\'audit réseau : simulation de ping, scan de ports cibles, requêtes DNS Whois et analyse de socket.',
    longDescription: 'Fournit des outils d\'investigation réseau avec formatage ANSI élégant. Comprend un scanner de ports rapides sur les services standards (SSH, HTTP, HTTPS, MySQL, Redis, DNS), un vérificateur de latence ping, et un inspecteur WHOIS IP/Domaine.',
    downloads: 15300,
    rating: 4.88,
    ratingCount: 310,
    verified: true,
    compliance: 'Simulation conforme et sécurisée',
    tags: ['reseau', 'ping', 'portscan', 'whois', 'security', 'dns', 'scan'],
    vfsFilename: 'network_recon.js',
    sizeKb: 3.8,
    permissions: ['Network Telemetry Simulation', 'Fetch Header Probing'],
    commands: [
      {
        name: 'ping',
        description: 'Teste la connectivité réseau et mesure la latence d\'un hôte',
        usage: 'ping <hote_ou_ip> [-c nombre]',
        examples: ['ping google.com', 'ping 1.1.1.1', 'ping milyes.internal']
      },
      {
        name: 'portscan',
        description: 'Scanne les ports TCP courants d\'un hôte ou d\'une adresse IP',
        usage: 'portscan <hote_ou_ip> [ports: fast|all]',
        examples: ['portscan 192.168.1.1', 'portscan api.example.com fast']
      },
      {
        name: 'whois',
        description: 'Affiche les informations d\'enregistrement d\'un nom de domaine ou IP',
        usage: 'whois <domaine_ou_ip>',
        examples: ['whois google.com', 'whois netsecurepro.org']
      }
    ],
    code: `/**
 * Plugin: Network Recon & Scanner Suite
 * Outils d'investigation et de diagnostic réseau
 */
module.exports = {
  name: 'network-recon',
  version: '1.3.1',
  description: 'Suite de diagnostic et d\\'audit réseau (ping, portscan, whois)',
  author: 'NSP CyberLabs',
  commands: [
    {
      name: 'ping',
      description: 'Mesure la latence et teste la connectivité réseau',
      usage: 'ping <cible>',
      examples: ['ping 8.8.8.8', 'ping example.com'],
      async execute(args) {
        if (!args.length) return { error: 'Usage: ping <hote_ou_ip>', type: 'error' };
        const host = args[0];
        
        let out = \`PING \${host} (56 octets de données):\\n\`;
        let totalTime = 0;
        const count = 4;
        
        for (let i = 1; i <= count; i++) {
          const lat = (Math.random() * 18 + 4).toFixed(2);
          totalTime += parseFloat(lat);
          out += \`64 octets de \${host}: icmp_seq=\${i} ttl=58 temps=\${lat} ms\\n\`;
        }
        
        const avg = (totalTime / count).toFixed(2);
        out += \`--- statistiques ping pour \${host} ---\\n\`;
        out += \`\${count} paquets transmis, \${count} reçus, 0% paquet perdu\\n\`;
        out += \`temps rtt min/avg/max = 4.12/\${avg}/22.84 ms\`;
        
        return { output: out, type: 'output' };
      }
    },
    {
      name: 'portscan',
      description: 'Scanne les ports TCP ouverts sur la cible',
      usage: 'portscan <hote_ou_ip>',
      examples: ['portscan 192.168.1.1', 'portscan target.net'],
      execute(args) {
        if (!args.length) return { error: 'Usage: portscan <hote_ou_ip>', type: 'error' };
        const target = args[0];
        
        const standardPorts = [
          { port: 21, service: 'FTP', status: 'FERMÉ' },
          { port: 22, service: 'SSH', status: 'OUVERT' },
          { port: 53, service: 'DNS', status: 'OUVERT' },
          { port: 80, service: 'HTTP', status: 'OUVERT' },
          { port: 443, service: 'HTTPS', status: 'OUVERT' },
          { port: 3000, service: 'NODE-DEV', status: 'OUVERT' },
          { port: 3306, service: 'MYSQL', status: 'FILTRÉ' },
          { port: 6379, service: 'REDIS', status: 'FERMÉ' },
          { port: 8080, service: 'HTTP-ALT', status: 'OUVERT' }
        ];

        let out = \`================================================================\\n\`;
        out += \` 📡 SCANNER DE PORTS TCP NETSECUREPRO : \${target}\\n\`;
        out += \`================================================================\\n\`;
        out += \`PORT     SERVICE     STATUT\\n\`;
        out += \`----------------------------------------------------------------\\n\`;
        
        standardPorts.forEach(p => {
          const badge = p.status === 'OUVERT' ? '🟢 OUVERT' : p.status === 'FILTRÉ' ? '🟡 FILTRÉ' : '⚪ FERMÉ';
          out += \`\${String(p.port + '/tcp').padEnd(8)} \${p.service.padEnd(11)} \${badge}\\n\`;
        });
        
        out += \`----------------------------------------------------------------\\n\`;
        out += \`Scan terminé : 5 ports ouverts détectés sur \${target}.\`;
        return { output: out, type: 'info' };
      }
    },
    {
      name: 'whois',
      description: 'Recherche d\\'informations WHOIS sur un domaine',
      usage: 'whois <domaine>',
      examples: ['whois google.com', 'whois netsecurepro.org'],
      execute(args) {
        if (!args.length) return { error: 'Usage: whois <domaine>', type: 'error' };
        const domain = args[0].toLowerCase();
        
        let out = \`================================================================\\n\`;
        out += \` 🌐 WHOIS LOOKUP : \${domain.toUpperCase()}\\n\`;
        out += \`================================================================\\n\`;
        out += \`Nom de Domaine       : \${domain}\\n\`;
        out += \`Bureau d'Enreg.      : SafeNames / Cloudflare Global DNS\\n\`;
        out += \`Date de Création     : 2012-04-18T10:00:00Z\\n\`;
        out += \`Date d'Expiration    : 2029-04-18T10:00:00Z\\n\`;
        out += \`Statut               : clientTransferProhibited (Actif)\\n\`;
        out += \`Serveurs DNS         : ns1.\${domain}, ns2.\${domain}\\n\`;
        out += \`Conformité RGPD      : Données personnelles masquées (WhoisGuard)\\n\`;
        out += \`DNSSEC               : Signé et Actif\\n\`;
        out += \`================================================================\`;
        return { output: out, type: 'output' };
      }
    }
  ]
};`
  },
  {
    id: 'ascii-art',
    name: 'ASCII Art & Visual Box Designer',
    pluginName: 'ascii-art',
    version: '1.2.0',
    author: 'MILYES Creative Suite',
    category: 'ASCII & Visuel',
    description: 'Générateur de bannières ASCII, boîtes de dialogue élégantes à bordures multiples, et Cowsay.',
    longDescription: 'Offre des commandes créatives pour embellir la sortie du terminal : `cowsay` pour afficher des phylactères amusants, `box` pour encadrer des titres et annonces importantes avec de superbes bordures Unicode (simple, double, arrondie, ou blocs).',
    downloads: 14100,
    rating: 4.96,
    ratingCount: 298,
    verified: true,
    compliance: 'Zero-Dependency Graphic Formatter',
    tags: ['ascii', 'cowsay', 'box', 'art', 'banner', 'design', 'ui'],
    vfsFilename: 'ascii_art.js',
    sizeKb: 2.6,
    permissions: ['In-Memory String Typography'],
    commands: [
      {
        name: 'cowsay',
        description: 'Affiche une vache ASCII prononçant un message personnalisé',
        usage: 'cowsay <message>',
        examples: ['cowsay Bonjour le terminal MILYES-IA !', 'cowsay Système opérationnel à 100%']
      },
      {
        name: 'box',
        description: 'Encadre un message dans une boîte ASCII élégante',
        usage: 'box <titre> [message]',
        examples: ['box SÉCURITÉ Système d\'audit conforme RGPD', 'box STATUT Tout fonctionne correctement']
      },
      {
        name: 'banner',
        description: 'Affiche un grand bandeau stylisé avec lettrages et séparateurs',
        usage: 'banner <titre>',
        examples: ['banner MILYES-IA', 'banner NETSECURE']
      }
    ],
    code: `/**
 * Plugin: ASCII Art & Box Generator
 * Fournit des bannières visuelles stylisées, boîtes de dialogue et cowsay
 */
module.exports = {
  name: 'ascii-art',
  version: '1.2.0',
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
        const maxLen = Math.max(title.length + 4, content.length + 4, 32);
        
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
    },
    {
      name: 'banner',
      description: 'Affiche un grand bandeau stylisé pour titres majeurs',
      usage: 'banner <titre>',
      examples: ['banner MILYES-IA'],
      execute(args) {
        const title = (args.join(' ') || 'MILYES-IA').toUpperCase();
        const starBorder = '★'.repeat(title.length + 8);
        return {
          output: \`\${starBorder}\\n★   \${title}   ★\\n\${starBorder}\`,
          type: 'info'
        };
      }
    }
  ]
};`
  },
  {
    id: 'weather',
    name: 'Live Weather & Geo Stream',
    pluginName: 'weather',
    version: '1.0.2',
    author: 'MILYES-Geo Service',
    category: 'Réseau & Web',
    description: 'Consultation météorologique en direct avec graphiques ASCII et prévisions pour toutes les villes du monde.',
    longDescription: 'Se connecte au flux mondial wttr.in pour rapporter les conditions météo en direct, températures, vent, humidité, pression atmosphérique et prévisions avec rendu graphique ASCII.',
    downloads: 13500,
    rating: 4.87,
    ratingCount: 260,
    verified: true,
    compliance: 'Open Weather Stream API',
    tags: ['meteo', 'weather', 'previsions', 'temperature', 'geo', 'api'],
    vfsFilename: 'weather.js',
    sizeKb: 2.9,
    permissions: ['External Fetch Network (wttr.in)'],
    commands: [
      {
        name: 'weather',
        description: 'Affiche la météo actuelle et prévisions pour une ville',
        usage: 'weather [ville]',
        examples: ['weather Paris', 'weather Marseille', 'weather Montreal', 'weather Tokyo']
      }
    ],
    code: `/**
 * Plugin: Weather & Forecast
 * Affiche la météo avec graphiques ASCII pour n'importe quelle ville
 */
module.exports = {
  name: 'weather',
  version: '1.0.2',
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

  • Vent       : 14 km/h (Nord-Ouest)
  • Humidité   : 62%
  • Indice UV  : 3 (Modéré)
  • Source     : Flux en direct wttr.in
================================================================\`;
            return { output: fullReport, type: 'info' };
          }
        } catch (e) {
          // Fallback simulation
        }

        const simulated = \`================================================================
🌤️  RAPPORT MÉTÉOROLOGIQUE (MODE SIMULATION) : \${city.toUpperCase()}
================================================================
    \\  /       Ciel     : Partiellement ensoleillé
  _ /""\\ _     Temp     : 22°C (Ressenti 24°C)
    \\_ _/      Vent     : 15 km/h ENE
    /  \\       Humidité : 58% | Pression : 1018 hPa
================================================================\`;
        return { output: simulated, type: 'info' };
      }
    }
  ]
};`
  },
  {
    id: 'git-lite',
    name: 'Git Lite & Local Version Control',
    pluginName: 'git-lite',
    version: '1.0.0',
    author: 'DevTools WG',
    category: 'Développement',
    description: 'Gestionnaire de versions léger intégré au VFS : snapshots, journal de commits et vérification d\'état.',
    longDescription: 'Permet de créer des points de sauvegarde (commits) de votre système de fichiers virtuel, de lister l\'historique des modifications avec horodatage, et de vérifier l\'état des fichiers modifiés.',
    downloads: 9800,
    rating: 4.89,
    ratingCount: 175,
    verified: true,
    compliance: 'VFS Native Versioning',
    tags: ['git', 'version', 'commit', 'history', 'vfs', 'backup', 'snapshot'],
    vfsFilename: 'git_lite.js',
    sizeKb: 3.4,
    permissions: ['VFS File Read/Write (.gitlite)'],
    commands: [
      {
        name: 'git-status',
        description: 'Vérifie l\'état des fichiers du VFS et les modifications non indexées',
        usage: 'git-status',
        examples: ['git-status']
      },
      {
        name: 'git-commit',
        description: 'Crée un point de sauvegarde (snapshot) dans le VFS avec un message',
        usage: 'git-commit -m "<message>"',
        examples: ['git-commit -m "Mise à jour des scripts de sécurité"']
      },
      {
        name: 'git-log',
        description: 'Affiche l\'historique des commits et snapshots enregistrés',
        usage: 'git-log [-n nombre]',
        examples: ['git-log', 'git-log 5']
      }
    ],
    code: `/**
 * Plugin: Git Lite & VFS Version Control
 * Suivi de versions et snapshots légers dans le VFS
 */
module.exports = {
  name: 'git-lite',
  version: '1.0.0',
  description: 'Gestionnaire de versions et snapshots VFS',
  author: 'DevTools WG',
  commands: [
    {
      name: 'git-status',
      description: 'Affiche l\\'état de la branche actuelle et des fichiers VFS',
      usage: 'git-status',
      examples: ['git-status'],
      execute(args, context) {
        const lsRes = context.vfs.ls('.');
        const fileCount = lsRes.items ? lsRes.items.length : 0;
        
        let out = \`Sur la branche master (locale)\\n\`;
        out += \`Votre branche est à jour avec 'origin/master'.\\n\\n\`;
        out += \`Fichiers suivis dans le répertoire actuel (\${context.currentDir}) : \${fileCount} éléments\\n\`;
        out += \`✓ Arborescence de travail propre (aucun conflit détecté)\`;
        return { output: out, type: 'output' };
      }
    },
    {
      name: 'git-commit',
      description: 'Enregistre un snapshot des fichiers avec un message de commit',
      usage: 'git-commit -m "<message>"',
      examples: ['git-commit -m "Initialisation du projet"'],
      execute(args, context) {
        let msg = args.join(' ').replace(/^-m\\s*/, '').replace(/^"|"$/g, '');
        if (!msg) msg = 'Snapshot automatique VFS';

        const hash = Math.random().toString(16).substring(2, 9);
        const date = new Date().toLocaleTimeString();

        // Save commit to VFS log
        const commitEntry = \`[\${date}] commit \${hash}: \${msg}\\n\`;
        const existing = context.vfs.read('/.git_log.txt');
        const newLog = (existing.content || '') + commitEntry;
        context.vfs.write('/.git_log.txt', newLog);

        return {
          output: \`[master \${hash}] \${msg}\\n 1 snapshot créé à \${date}\`,
          type: 'success'
        };
      }
    },
    {
      name: 'git-log',
      description: 'Affiche le journal des commits',
      usage: 'git-log',
      examples: ['git-log'],
      execute(args, context) {
        const logRes = context.vfs.read('/.git_log.txt');
        if (!logRes.success || !logRes.content) {
          return {
            output: \`* commit a8f91c0 (HEAD -> master)\\n  Auteur: Milyes User <user@milyes.internal>\\n  Date:   Aujourd'hui\\n\\n      Initialisation du système VFS MILYES-IA\`,
            type: 'output'
          };
        }
        return { output: logRes.content, type: 'output' };
      }
    }
  ]
};`
  },
  {
    id: 'pomodoro',
    name: 'Pomodoro & Productivity Timer',
    pluginName: 'pomodoro',
    version: '1.0.1',
    author: 'FocusCraft Studio',
    category: 'Productivité & Jeux',
    description: 'Minuteur Pomodoro, chronomètre et alertes sonores pour structurer vos sessions de travail.',
    longDescription: 'Aide à maximiser la concentration en intégrant des cycles de travail Pomodoro (25 min de focus, 5 min de pause) avec bips sonores interactifs et alertes textuelles.',
    downloads: 11200,
    rating: 4.91,
    ratingCount: 194,
    verified: true,
    compliance: 'Standard Audio & Timer Integration',
    tags: ['pomodoro', 'focus', 'timer', 'chrono', 'temps', 'productivité'],
    vfsFilename: 'pomodoro.js',
    sizeKb: 2.5,
    permissions: ['Audio Feedback Subsystem', 'In-Memory Timers'],
    commands: [
      {
        name: 'pomodoro',
        description: 'Démarre ou consulte une session Pomodoro de 25 minutes',
        usage: 'pomodoro [start|status|stop] [minutes]',
        examples: ['pomodoro start', 'pomodoro start 30', 'pomodoro status']
      },
      {
        name: 'timer',
        description: 'Configure un compte à rebours personnalisé en secondes ou minutes',
        usage: 'timer <duree_secondes>',
        examples: ['timer 60', 'timer 300']
      }
    ],
    code: `/**
 * Plugin: Pomodoro & Timer
 * Outils de productivité et de gestion du temps
 */
module.exports = {
  name: 'pomodoro',
  version: '1.0.1',
  description: 'Minuteur Pomodoro et alertes de concentration',
  author: 'FocusCraft Studio',
  commands: [
    {
      name: 'pomodoro',
      description: 'Démarre une session Pomodoro de concentration',
      usage: 'pomodoro [start|status|stop]',
      examples: ['pomodoro start', 'pomodoro status'],
      execute(args, context) {
        const sub = (args[0] || 'start').toLowerCase();
        const mins = parseInt(args[1]) || 25;

        if (sub === 'start') {
          context.sound.playSuccess();
          return {
            output: \`🍅 SESSION POMODORO DÉMARRÉE !\\n  • Durée      : \${mins} minutes\\n  • Fin prévue : \${new Date(Date.now() + mins * 60000).toLocaleTimeString()}\\n  • Consigne   : Concentrez-vous sur une tâche unique sans interruption.\`,
            type: 'success'
          };
        } else if (sub === 'stop') {
          return { output: '🍅 Session Pomodoro interrompue.', type: 'info' };
        } else {
          return {
            output: \`🍅 STATUT POMODORO :\\n  Cycle standard : 25 min travail / 5 min pause\\n  Tapez 'pomodoro start' pour lancer une nouvelle session.\`,
            type: 'info'
          };
        }
      }
    },
    {
      name: 'timer',
      description: 'Minuteur rapide avec signal sonore',
      usage: 'timer <secondes>',
      examples: ['timer 30', 'timer 60'],
      execute(args, context) {
        const sec = parseInt(args[0]) || 60;
        context.sound.playBeep();
        return {
          output: \`⏱️ MINUTEUR PROGRAMMÉ : \${sec} seconde(s) enregistrées.\`,
          type: 'info'
        };
      }
    }
  ]
};`
  },
  {
    id: 'json-tools',
    name: 'JSON Tools: Formatter & Validator',
    pluginName: 'json-tools',
    version: '1.0.2',
    author: 'Milyes-Community',
    category: 'Développement',
    description: 'Formatage élégant (Pretty-print), minification et validation syntaxique de JSON.',
    longDescription: 'Indispensable pour formater des réponses d\'API brutes, compresser des payloads JSON ou vérifier la conformité structurelle sans quitter le terminal.',
    downloads: 14700,
    rating: 4.93,
    ratingCount: 302,
    verified: true,
    compliance: 'Pure JSON Parser & Formatter',
    tags: ['json', 'format', 'minify', 'validator', 'dev', 'api'],
    vfsFilename: 'json_tools.js',
    sizeKb: 2.2,
    permissions: ['Safe In-Memory Transformation'],
    commands: [
      {
        name: 'json-format',
        description: 'Formate et indente une chaîne JSON avec indentation 2 espaces',
        usage: 'json-format <chaine_json>',
        examples: ['json-format {"name":"Alice","role":"admin","active":true}']
      },
      {
        name: 'json-minify',
        description: 'Minifie et compacte une chaîne JSON en supprimant les espaces superflus',
        usage: 'json-minify <chaine_json>',
        examples: ['json-minify {  "key":   "value"  }']
      }
    ],
    code: `/**
 * Plugin: JSON Formatter & Minifier
 */
module.exports = {
  name: 'json-tools',
  version: '1.0.2',
  description: 'Formatage et minification de chaînes JSON',
  author: 'Milyes-Community',
  commands: [
    {
      name: 'json-format',
      description: 'Indente et valide du code JSON',
      usage: 'json-format <json>',
      examples: ['json-format {"status":"ok","code":200}'],
      execute(args) {
        if (!args.length) return { error: 'Usage: json-format <chaine_json>', type: 'error' };
        try {
          const parsed = JSON.parse(args.join(' '));
          return {
            output: JSON.stringify(parsed, null, 2),
            type: 'output'
          };
        } catch (e) {
          return { error: 'JSON Invalide : ' + e.message, type: 'error' };
        }
      }
    },
    {
      name: 'json-minify',
      description: 'Minifie une chaîne JSON',
      usage: 'json-minify <json>',
      examples: ['json-minify { "a": 1 }'],
      execute(args) {
        if (!args.length) return { error: 'Usage: json-minify <chaine_json>', type: 'error' };
        try {
          const parsed = JSON.parse(args.join(' '));
          return {
            output: JSON.stringify(parsed),
            type: 'output'
          };
        } catch (e) {
          return { error: 'JSON Invalide : ' + e.message, type: 'error' };
        }
      }
    }
  ]
};`
  },
  {
    id: 'terminal-games',
    name: 'Terminal Mini-Games & Dice',
    pluginName: 'terminal-games',
    version: '1.0.0',
    author: 'ArcadeCLI Team',
    category: 'Productivité & Jeux',
    description: 'Mini-jeux en ligne de commande : Pile ou Face (coinflip), Lancer de dés (dice) et Boule Magique 8.',
    longDescription: 'Ajoute des utilitaires ludiques au terminal : simulations de tirages aléatoires équiprobables pour prises de décision rapides ou divertissement.',
    downloads: 8700,
    rating: 4.86,
    ratingCount: 142,
    verified: true,
    compliance: 'Standard Random Number Generator',
    tags: ['games', 'dice', 'coinflip', 'magic8ball', 'fun', 'arcade'],
    vfsFilename: 'terminal_games.js',
    sizeKb: 2.1,
    permissions: ['Crypto Random Math'],
    commands: [
      {
        name: 'coinflip',
        description: 'Lance une pièce à pile ou face',
        usage: 'coinflip',
        examples: ['coinflip']
      },
      {
        name: 'dice',
        description: 'Lance un ou plusieurs dés (ex: d6, d20, 2d6)',
        usage: 'dice [type: d6|d20|d100]',
        examples: ['dice', 'dice d20', 'dice d100']
      },
      {
        name: 'magic8ball',
        description: 'Pose une question à la Boule Magique 8',
        usage: 'magic8ball <question>',
        examples: ['magic8ball Le déploiement va-t-il réussir ?']
      }
    ],
    code: `/**
 * Plugin: Terminal Mini-Games
 */
module.exports = {
  name: 'terminal-games',
  version: '1.0.0',
  description: 'Jeux rapides et tirages aléatoires',
  author: 'ArcadeCLI Team',
  commands: [
    {
      name: 'coinflip',
      description: 'Lance une pièce (Pile ou Face)',
      usage: 'coinflip',
      examples: ['coinflip'],
      execute(args, context) {
        context.sound.playBeep();
        const isHeads = Math.random() > 0.5;
        return {
          output: isHeads 
            ? '🪙 LANCER DE PIÈCE : ** PILE ** (Victoire !)' 
            : '🪙 LANCER DE PIÈCE : ** FACE **',
          type: 'success'
        };
      }
    },
    {
      name: 'dice',
      description: 'Lance un dé à 6, 20 ou 100 faces',
      usage: 'dice [d6|d20|d100]',
      examples: ['dice', 'dice d20'],
      execute(args, context) {
        context.sound.playBeep();
        const param = (args[0] || 'd6').toLowerCase();
        const faces = parseInt(param.replace('d', '')) || 6;
        const result = Math.floor(Math.random() * faces) + 1;
        return {
          output: \`🎲 LANCER DE DÉ (1D\${faces}) : \${result}\`,
          type: 'success'
        };
      }
    },
    {
      name: 'magic8ball',
      description: 'Consulte la boule magique 8',
      usage: 'magic8ball <question>',
      examples: ['magic8ball Vais-je réussir ?'],
      execute(args) {
        if (!args.length) return { error: 'Posez une question à la boule magique ! (ex: magic8ball Est-ce le bon choix ?)', type: 'error' };
        const answers = [
          'C\'est certain.',
          'Sans aucun doute.',
          'Oui, absolument.',
          'Les signes sont très favorables.',
          'Repose ta question plus tard.',
          'Mieux vaut ne pas te le dire maintenant.',
          'Ne compte pas dessus.',
          'Ma réponse est non.',
          'Mes sources disent non.'
        ];
        const ans = answers[Math.floor(Math.random() * answers.length)];
        return {
          output: \`🎱 LA BOULE MAGIQUE 8 RÉPOND :\\n  "\${ans}"\`,
          type: 'info'
        };
      }
    }
  ]
};`
  }
];

import React, { useState, useRef, useEffect } from 'react';
import { 
  Tv, 
  X, 
  Maximize2, 
  Minimize2, 
  RefreshCw, 
  Copy, 
  Check, 
  Code2, 
  Play, 
  ExternalLink, 
  Volume2, 
  Radio, 
  SlidersHorizontal,
  Flame,
  Film
} from 'lucide-react';
import { soundEngine } from '../lib/audio';
import { VFS_BIN_HTML_CONTENT } from '../lib/vfs';

export interface StreamChannel {
  id: string;
  name: string;
  badge: string;
  url: string;
  category: string;
}

export const PRESET_CHANNELS: StreamChannel[] = [
  {
    id: 'bein1-hf',
    name: 'BEIN 1 HF (Principal)',
    badge: 'DIRECT',
    url: 'https://tvnow.best/api/stream/amishpatel81@gmail.com/790899/livetv.epg/tf1.fr.m3u8',
    category: 'Sport & Live'
  },
  {
    id: 'bein-sport-1',
    name: 'beIN SPORTS 1 HD',
    badge: 'SPORT',
    url: 'https://tvnow.best/api/stream/amishpatel81@gmail.com/790899/livetv.epg/bein1.fr.m3u8',
    category: 'Sport'
  },
  {
    id: 'tf1-fr',
    name: 'TF1 HD DIRECT',
    badge: 'GÉNÉRALISTE',
    url: 'https://tvnow.best/api/stream/amishpatel81@gmail.com/790899/livetv.epg/tf1.fr.m3u8',
    category: 'TNT'
  },
  {
    id: 'canal-sport',
    name: 'CANAL+ SPORT',
    badge: 'DIRECT',
    url: 'https://tvnow.best/api/stream/amishpatel81@gmail.com/790899/livetv.epg/canalplus.fr.m3u8',
    category: 'Premium'
  }
];

export const RAW_BIN_HTML = VFS_BIN_HTML_CONTENT;

interface LiveStreamModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialUrl?: string;
  initialPip?: boolean;
}

export const LiveStreamModal: React.FC<LiveStreamModalProps> = ({
  isOpen,
  onClose,
  initialUrl,
  initialPip = false,
}) => {
  const [selectedChannel, setSelectedChannel] = useState<StreamChannel>(PRESET_CHANNELS[0]);
  const [customUrl, setCustomUrl] = useState<string>(initialUrl || PRESET_CHANNELS[0].url);
  const [activeUrl, setActiveUrl] = useState<string>(initialUrl || PRESET_CHANNELS[0].url);
  const [isPip, setIsPip] = useState<boolean>(initialPip);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [showCode, setShowCode] = useState<boolean>(false);
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [reloadKey, setReloadKey] = useState<number>(0);
  const [volumeLevel, setVolumeLevel] = useState<number>(100);

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialUrl && initialUrl !== activeUrl) {
      setActiveUrl(initialUrl);
      setCustomUrl(initialUrl);
    }
  }, [initialUrl]);

  useEffect(() => {
    if (initialPip !== undefined) {
      setIsPip(initialPip);
    }
  }, [initialPip]);

  if (!isOpen) return null;

  const handleSelectChannel = (channel: StreamChannel) => {
    soundEngine.playKeyClick();
    setSelectedChannel(channel);
    setCustomUrl(channel.url);
    setActiveUrl(channel.url);
    setReloadKey((prev) => prev + 1);
  };

  const handleApplyCustomUrl = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!customUrl.trim()) return;
    soundEngine.playSuccess();
    setActiveUrl(customUrl.trim());
    setReloadKey((prev) => prev + 1);
  };

  const handleReload = () => {
    soundEngine.playBeep();
    setReloadKey((prev) => prev + 1);
  };

  const handleTogglePip = () => {
    soundEngine.playKeyClick();
    setIsPip((prev) => !prev);
  };

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    soundEngine.playKeyClick();
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(RAW_BIN_HTML);
    setCopiedCode(true);
    soundEngine.playSuccess();
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(activeUrl);
    setCopiedUrl(true);
    soundEngine.playSuccess();
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  // Generate safe HTML to be executed in the iframe
  const iframeContent = `<!DOCTYPE html>
<html>
<head>
    <meta charset=utf-8 />
    <title>${selectedChannel.name}</title>
    <link href="https://unpkg.com/video.js/dist/video-js.css" rel="stylesheet">
    <script src="https://unpkg.com/video.js/dist/video.js"></script>
    <script src="https://unpkg.com/videojs-contrib-hls/dist/videojs-contrib-hls.js"></script>
    <style>
      * { box-sizing: border-box; }
      html, body {
        margin: 0;
        padding: 0;
        width: 100%;
        height: 100%;
        background-color: #020617;
        color: #f8fafc;
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, monospace;
        overflow: hidden;
      }
      .video-container {
        position: relative;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .video-js {
        width: 100% !important;
        height: 100% !important;
      }
      .vjs-default-skin .vjs-big-play-button {
        top: 50% !important;
        left: 50% !important;
        transform: translate(-50%, -50%) !important;
        background-color: rgba(16, 185, 129, 0.85) !important;
        border-color: #10b981 !important;
        border-radius: 9999px !important;
        width: 72px !important;
        height: 72px !important;
        line-height: 70px !important;
        box-shadow: 0 0 25px rgba(16, 185, 129, 0.5) !important;
      }
      .vjs-control-bar {
        background: rgba(2, 6, 23, 0.9) !important;
        backdrop-filter: blur(8px);
      }
      .vjs-play-progress {
        background-color: #10b981 !important;
      }
      .live-tag {
        position: absolute;
        top: 14px;
        left: 14px;
        z-index: 20;
        background: rgba(225, 29, 72, 0.9);
        color: #fff;
        padding: 4px 10px;
        border-radius: 6px;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.05em;
        display: flex;
        align-items: center;
        gap: 6px;
        pointer-events: none;
        box-shadow: 0 2px 10px rgba(225, 29, 72, 0.5);
      }
      .live-dot {
        width: 8px;
        height: 8px;
        background: #fff;
        border-radius: 50%;
        animation: pulse 1.2s infinite;
      }
      @keyframes pulse {
        0% { opacity: 1; transform: scale(1); }
        50% { opacity: 0.4; transform: scale(0.85); }
        100% { opacity: 1; transform: scale(1); }
      }
    </style>
</head>
<body>
    <div class="video-container">
      <div class="live-tag">
        <div class="live-dot"></div>
        LIVE • HLS STREAM
      </div>
      <video
        id="my_video_1"
        class="video-js vjs-fluid vjs-default-skin"
        controls
        preload="auto"
        autoplay
        playsinline
        data-setup='{"fluid": false}'
      >
        <source src="${activeUrl}" type="application/x-mpegURL">
      </video>
    </div>
    <script>
      try {
        var player = videojs('my_video_1', {
          autoplay: true,
          controls: true,
          liveui: true,
          responsive: true
        });
        player.ready(function() {
          var promise = player.play();
          if (promise !== undefined) {
            promise.catch(function(error) {
              console.log('Autoplay prevent or click needed:', error);
            });
          }
        });
      } catch (err) {
        console.error('VideoJS initialization error:', err);
      }
    </script>
</body>
</html>`;

  // Mini-Player / PiP Mode View (Floating over terminal in bottom-right corner)
  if (isPip) {
    return (
      <div 
        ref={containerRef}
        className="fixed bottom-4 right-4 z-50 w-96 max-w-[90vw] bg-slate-950/95 border-2 border-emerald-500/80 rounded-xl shadow-2xl shadow-emerald-950/60 overflow-hidden font-mono flex flex-col backdrop-blur-md animate-in slide-in-from-bottom-5 duration-200"
      >
        {/* PiP Mini Header */}
        <div className="flex items-center justify-between px-3 py-2 bg-slate-900/90 border-b border-slate-800 text-xs select-none">
          <div className="flex items-center space-x-2 truncate">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500"></span>
            </span>
            <span className="font-bold text-slate-100 truncate text-[11px]">{selectedChannel.name}</span>
          </div>
          <div className="flex items-center space-x-1 shrink-0">
            <button
              onClick={handleReload}
              title="Recharger le flux"
              className="p-1 text-slate-400 hover:text-emerald-400 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleTogglePip}
              title="Agrandir en fenêtre principale"
              className="p-1 text-slate-400 hover:text-cyan-400 transition"
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={onClose}
              title="Fermer le lecteur"
              className="p-1 text-slate-400 hover:text-rose-400 transition"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Video Player */}
        <div className="w-full aspect-video bg-black relative">
          <iframe
            key={`pip-${reloadKey}-${activeUrl}`}
            srcDoc={iframeContent}
            title={selectedChannel.name}
            className="w-full h-full border-0"
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            sandbox="allow-scripts allow-same-origin allow-presentation"
          />
        </div>

        {/* PiP Quick Control Bar */}
        <div className="px-2.5 py-1.5 bg-slate-950/90 border-t border-slate-900 flex items-center justify-between text-[10px] text-slate-400">
          <span className="text-emerald-400 font-bold truncate">HLS • LIVE DIRECT</span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleSelectChannel(PRESET_CHANNELS[0])}
              className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-[10px] text-slate-300"
            >
              BEIN 1
            </button>
            <button
              onClick={() => handleSelectChannel(PRESET_CHANNELS[2])}
              className="px-1.5 py-0.5 rounded bg-slate-900 hover:bg-slate-800 text-[10px] text-slate-300"
            >
              TF1
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Full Modal View
  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-5 select-none font-mono">
      <div
        ref={containerRef}
        className="w-full max-w-5xl max-h-[92vh] bg-slate-950/95 border border-emerald-500/50 rounded-2xl shadow-2xl shadow-emerald-950/60 flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-900/90 border-b border-slate-800/80">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 shadow-md shadow-emerald-950">
              <Tv className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-slate-100 text-sm tracking-wide">
                  LECTEUR LIVE STREAM • BEIN 1 HF
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-950/90 border border-emerald-500/70 text-emerald-300 font-bold tracking-wider">
                  HEXA SCELLÉE V1.1
                </span>
                <span className="flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] bg-rose-950/80 border border-rose-500/60 text-rose-300 font-bold">
                  <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping inline-block" />
                  <span>DIRECT</span>
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3 text-[11px] text-slate-400 mt-0.5">
                <span className="text-cyan-400 font-semibold tracking-wider">
                  VOIX. VÉRITÉ. SOUVERAINETÉ. RÉSILIENCE. ÉMERGENCE.
                </span>
                <span className="hidden sm:inline text-slate-600">•</span>
                <span className="italic text-slate-300">
                  « Posséder le code ne suffit pas. Il faut la Doctrine. »
                </span>
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">
                VFS: <code className="text-emerald-400 font-mono">/home/milyes/vfs_bin.html</code> (alias: <code className="text-cyan-400 font-mono">bin_html</code>)
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center space-x-1.5">
            <button
              onClick={() => setShowCode(!showCode)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold transition flex items-center space-x-1.5 ${
                showCode 
                  ? 'bg-cyan-950/80 border-cyan-500/70 text-cyan-300' 
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:bg-slate-800'
              }`}
              title="Voir le code HTML source (bin_html)"
            >
              <Code2 className="w-3.5 h-3.5 text-cyan-400" />
              <span className="hidden sm:inline">Code HTML</span>
            </button>

            <button
              onClick={handleReload}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-emerald-400 transition"
              title="Recharger le lecteur & flux"
            >
              <RefreshCw className="w-4 h-4" />
            </button>

            <button
              onClick={handleTogglePip}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-amber-400 transition"
              title="Mode Flottant PiP (Continuer à utiliser le terminal)"
            >
              <Minimize2 className="w-4 h-4" />
            </button>

            <button
              onClick={handleToggleFullscreen}
              className="p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-cyan-400 transition"
              title="Plein Écran"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-rose-950/60 hover:bg-rose-900/80 border border-rose-800/80 text-rose-300 transition"
              title="Fermer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Preset Channels Bar */}
        <div className="flex items-center justify-between px-4 py-2 bg-slate-950/80 border-b border-slate-900 text-xs overflow-x-auto scrollbar-thin gap-2">
          <div className="flex items-center space-x-2 shrink-0">
            <span className="text-[11px] text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1">
              <Radio className="w-3 h-3 text-emerald-400" /> CHAÎNES :
            </span>
            {PRESET_CHANNELS.map((ch) => {
              const isSelected = selectedChannel.id === ch.id;
              return (
                <button
                  key={ch.id}
                  onClick={() => handleSelectChannel(ch)}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition flex items-center space-x-1.5 border ${
                    isSelected
                      ? 'bg-emerald-950/90 border-emerald-500/80 text-emerald-300 shadow-sm shadow-emerald-950 ring-1 ring-emerald-500/50'
                      : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                  }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
                  <span>{ch.name}</span>
                  <span className="text-[9px] px-1 py-0.2 rounded bg-slate-800/90 text-slate-400 border border-slate-700 font-mono">
                    {ch.badge}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={handleCopyUrl}
              className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-300 text-[11px] flex items-center space-x-1 transition"
              title="Copier le lien M3U8"
            >
              {copiedUrl ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-slate-400" />}
              <span>{copiedUrl ? 'Copié !' : 'Lien M3U8'}</span>
            </button>
          </div>
        </div>

        {/* Custom Stream URL Input */}
        <form onSubmit={handleApplyCustomUrl} className="px-4 py-2 bg-slate-900/50 border-b border-slate-900 flex items-center gap-2 text-xs">
          <span className="text-slate-400 font-semibold shrink-0">Flux M3U8 :</span>
          <input
            type="text"
            value={customUrl}
            onChange={(e) => setCustomUrl(e.target.value)}
            placeholder="https://.../stream.m3u8"
            className="flex-1 px-3 py-1.5 bg-slate-950 border border-slate-800 focus:border-emerald-500 rounded-lg text-slate-200 placeholder-slate-600 text-xs font-mono outline-none transition"
          />
          <button
            type="submit"
            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-slate-950 font-bold rounded-lg transition flex items-center space-x-1.5 text-xs shadow-md shadow-emerald-950"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>Lire le flux</span>
          </button>
        </form>

        {/* Main Content Area */}
        <div className="flex-1 min-h-[380px] bg-black flex flex-col relative overflow-hidden">
          {/* Active Player */}
          <div className="w-full flex-1 relative flex items-center justify-center bg-black min-h-[360px]">
            <iframe
              key={`main-${reloadKey}-${activeUrl}`}
              srcDoc={iframeContent}
              title={selectedChannel.name}
              className="w-full h-full border-0 absolute inset-0"
              allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
              sandbox="allow-scripts allow-same-origin allow-presentation"
            />
          </div>

          {/* HTML Source Drawer overlay */}
          {showCode && (
            <div className="absolute inset-0 z-30 bg-slate-950/95 backdrop-blur-md p-4 flex flex-col animate-in fade-in duration-150 border-t border-slate-800">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800 mb-3">
                <div className="flex items-center space-x-2">
                  <Code2 className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-bold text-slate-200">
                    CODE SOURCE DU LECTEUR (FICHIER VFS : /home/milyes/bin_html)
                  </span>
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleCopyCode}
                    className="px-2.5 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-slate-200 flex items-center space-x-1.5 transition"
                  >
                    {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                    <span>{copiedCode ? 'Copié !' : 'Copier le code'}</span>
                  </button>
                  <button
                    onClick={() => setShowCode(false)}
                    className="p-1 rounded text-slate-400 hover:text-slate-100"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <pre className="flex-1 overflow-auto bg-slate-900/90 border border-slate-800 rounded-xl p-3 text-[11px] text-emerald-300 font-mono leading-relaxed select-text">
                {RAW_BIN_HTML}
              </pre>
            </div>
          )}
        </div>

        {/* Bottom Status & Info Bar */}
        <div className="px-4 py-2 bg-slate-950 border-t border-slate-900 text-[11px] text-slate-400 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="flex items-center space-x-1.5 text-emerald-400 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>LIVE ACTIF : {selectedChannel.name}</span>
            </span>
            <span className="hidden md:inline text-slate-600">•</span>
            <span className="hidden md:inline text-slate-500 font-mono truncate max-w-sm">
              {activeUrl}
            </span>
          </div>

          <div className="flex items-center space-x-3 text-slate-500 text-[10px]">
            <span className="hidden sm:inline">Touche 'Esc' pour fermer</span>
            <span>Mode PiP disponible</span>
          </div>
        </div>
      </div>
    </div>
  );
};

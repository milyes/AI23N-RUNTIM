import React, { useState } from 'react';
import { ConversationEntry, AIAgentId } from '../types';
import { MessageSquareText, Search, Copy, Check, Code, Terminal, Trash2, Download, X, Sparkles, Cpu } from 'lucide-react';
import { soundEngine } from '../lib/audio';

interface ConversationHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  conversations: ConversationEntry[];
  onClearHistory: () => void;
  onDeleteEntry: (id: string) => void;
  onRerunPrompt: (prompt: string) => void;
}

export const ConversationHistoryModal: React.FC<ConversationHistoryModalProps> = ({
  isOpen,
  onClose,
  conversations,
  onClearHistory,
  onDeleteEntry,
  onRerunPrompt,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAgent, setSelectedAgent] = useState<string>('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedCodeId, setCopiedCodeId] = useState<string | null>(null);

  if (!isOpen) return null;

  const filteredConversations = conversations.filter((item) => {
    const matchesAgent = selectedAgent === 'ALL' || item.agent === selectedAgent;
    const matchesSearch =
      searchTerm.trim() === '' ||
      item.prompt.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.response.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.agent.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesAgent && matchesSearch;
  });

  const handleCopyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    soundEngine.playSuccess();
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleCopyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeId(id);
    soundEngine.playSuccess();
    setTimeout(() => setCopiedCodeId(null), 2000);
  };

  const extractCodeBlocks = (text: string): string[] => {
    const codeBlockRegex = /```(?:\w+)?\n([\s\S]*?)```/g;
    const blocks: string[] = [];
    let match;
    while ((match = codeBlockRegex.exec(text)) !== null) {
      if (match[1] && match[1].trim()) {
        blocks.push(match[1].trim());
      }
    }
    return blocks;
  };

  const handleExportJson = () => {
    soundEngine.playSuccess();
    const dataStr = JSON.stringify(conversations, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `milyes_ia_conversations_${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden font-mono text-xs">
        {/* Modal Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-lg bg-emerald-950/60 border border-emerald-800 text-emerald-400">
              <MessageSquareText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-100 flex items-center space-x-2">
                <span>HISTORIQUE DES CONVERSATIONS IA</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-950 text-emerald-400 border border-emerald-800">
                  {filteredConversations.length} {filteredConversations.length > 1 ? 'sessions' : 'session'}
                </span>
              </h2>
              <p className="text-[11px] text-slate-400">
                Consultez, recherchez et réutilisez l'ensemble des échanges générés avec les agents IA
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {conversations.length > 0 && (
              <>
                <button
                  onClick={handleExportJson}
                  className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition flex items-center space-x-1.5 text-xs"
                  title="Exporter les conversations au format JSON"
                >
                  <Download className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Exporter</span>
                </button>
                <button
                  onClick={() => {
                    if (confirm('Voulez-vous vraiment effacer tout l\'historique des conversations ?')) {
                      onClearHistory();
                    }
                  }}
                  className="px-2.5 py-1.5 rounded bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-800/80 transition flex items-center space-x-1.5 text-xs"
                  title="Vider l'historique"
                >
                  <Trash2 className="w-3.5 h-3.5 text-rose-400" />
                  <span>Vider Tout</span>
                </button>
              </>
            )}
            <button
              onClick={() => {
                soundEngine.playKeyClick();
                onClose();
              }}
              className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-100 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-4 border-b border-slate-800/80 bg-slate-950/50 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher une question ou réponse..."
              className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <div className="flex items-center space-x-1 overflow-x-auto w-full sm:w-auto">
            {['ALL', 'MILYES-CORE', 'CYBER-CYPHER', 'CODE-SMITH', 'MATRIX-ORACLE', 'KALI-GHOST', 'Z-CORE-MYTHOS'].map((agentId) => (
              <button
                key={agentId}
                onClick={() => {
                  soundEngine.playKeyClick();
                  setSelectedAgent(agentId);
                }}
                className={`px-2.5 py-1 rounded text-[11px] font-bold transition whitespace-nowrap ${
                  selectedAgent === agentId
                    ? 'bg-emerald-950 text-emerald-400 border border-emerald-700'
                    : 'bg-slate-900 text-slate-400 hover:text-slate-200 border border-slate-800'
                }`}
              >
                {agentId === 'ALL' ? 'Tous les Agents' : agentId}
              </button>
            ))}
          </div>
        </div>

        {/* Conversation List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
          {filteredConversations.length === 0 ? (
            <div className="py-16 text-center text-slate-500 space-y-3">
              <MessageSquareText className="w-12 h-12 text-slate-700 mx-auto" />
              <p className="text-sm font-semibold text-slate-400">Aucune conversation trouvée</p>
              <p className="text-xs text-slate-600 max-w-sm mx-auto">
                {searchTerm || selectedAgent !== 'ALL'
                  ? 'Aucun résultat ne correspond à vos filtres actuels.'
                  : 'Saisissez une commande IA (ex: ai explique-moi le protocole SSH) pour enrichir votre historique.'}
              </p>
            </div>
          ) : (
            filteredConversations.map((item) => {
              const codeBlocks = extractCodeBlocks(item.response);
              return (
                <div
                  key={item.id}
                  className="bg-slate-950/70 border border-slate-800/90 rounded-xl p-4 space-y-3 transition hover:border-slate-700 shadow-md"
                >
                  {/* Top Metadata Header */}
                  <div className="flex items-center justify-between border-b border-slate-800/80 pb-2 text-[11px]">
                    <div className="flex items-center space-x-2">
                      <Cpu className="w-4 h-4 text-emerald-400" />
                      <span className="font-bold text-emerald-400">{item.agent}</span>
                      <span className="text-[10px] text-slate-500">{item.timestamp}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          onRerunPrompt(item.prompt);
                          onClose();
                        }}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition flex items-center space-x-1"
                        title="Relancer ce prompt dans le terminal"
                      >
                        <Terminal className="w-3 h-3 text-cyan-400" />
                        <span>Relancer</span>
                      </button>

                      <button
                        onClick={() => handleCopyText(item.response, item.id)}
                        className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition flex items-center space-x-1"
                        title="Copier la réponse complète"
                      >
                        {copiedId === item.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400">Copié</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copier Réponse</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => onDeleteEntry(item.id)}
                        className="p-1 rounded bg-slate-800 hover:bg-rose-950 text-slate-400 hover:text-rose-300 transition"
                        title="Supprimer cette entrée"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Prompt Box */}
                  <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5 text-slate-200">
                    <span className="text-emerald-400 font-bold mr-2">Prompt:</span>
                    <span className="text-slate-100">{item.prompt}</span>
                  </div>

                  {/* Response Box */}
                  <div className="text-slate-300 whitespace-pre-wrap leading-relaxed text-xs">
                    {item.response}
                  </div>

                  {/* Code Blocks Extracted with Source Code Copy Buttons */}
                  {codeBlocks.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-slate-800/80">
                      <div className="flex items-center space-x-2 text-[11px] text-amber-400 font-bold">
                        <Code className="w-3.5 h-3.5" />
                        <span>Code Source Extrait ({codeBlocks.length})</span>
                      </div>
                      {codeBlocks.map((block, idx) => {
                        const blockId = `${item.id}-code-${idx}`;
                        return (
                          <div key={blockId} className="bg-slate-950 border border-slate-800 rounded-lg overflow-hidden">
                            <div className="bg-slate-900/80 px-3 py-1.5 border-b border-slate-800 flex items-center justify-between">
                              <span className="text-[10px] text-slate-400 font-mono">
                                Extrait #{idx + 1}
                              </span>
                              <button
                                onClick={() => handleCopyCode(block, blockId)}
                                className="px-2 py-0.5 rounded bg-emerald-950 hover:bg-emerald-900 border border-emerald-800 text-emerald-300 text-[10px] transition flex items-center space-x-1"
                              >
                                {copiedCodeId === blockId ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span>Code Copié !</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copier le Code Source</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <pre className="p-3 text-emerald-300 text-xs font-mono overflow-x-auto whitespace-pre">
                              {block}
                            </pre>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

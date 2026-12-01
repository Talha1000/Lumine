'use client';

import React, { useState, useRef, useEffect } from 'react';
import { api, getAuthToken } from '../../lib/api';
import {
  Send,
  Square,
  Sparkles,
  Paperclip,
  CheckCircle2,
  Clock,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  RotateCcw,
  Cpu,
  Search,
  Calculator,
  Database,
  FileText,
  Presentation,
  Table,
  GitBranch,
  BarChart3,
  Bot,
  User as UserIcon,
  Plus,
  History,
  X
} from 'lucide-react';

export interface ToolCallState {
  tool: string;
  status: 'executing' | 'complete' | 'failed';
  details?: any;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  thinking?: string;
  toolCalls?: ToolCallState[];
  artifactId?: string;
  artifactType?: string;
  artifactTitle?: string;
  suggestedFollowups?: string[];
  timestamp: string;
}

interface ConversationPaneProps {
  conversationId: string | null;
  projectId?: string | null;
  industryName?: string;
  pendingPrompt?: string | null;
  onPendingPromptConsumed?: () => void;
  onConversationCreated?: (id: string) => void;
  onArtifactCreated?: (artifact: any) => void;
  onSelectArtifact?: (artifactId: string) => void;
  activeArtifactId?: string | null;
}

const parseInline = (text: string): React.ReactNode => {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*.*?\*\*|`.*?`)/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.substring(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(<strong key={match.index} className="font-semibold text-neutral-900 dark:text-white">{token.slice(2, -2)}</strong>);
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(<code key={match.index} className="px-1 py-0.5 rounded bg-neutral-200/80 dark:bg-neutral-800 font-mono text-[11px] text-neutral-800 dark:text-neutral-200">{token.slice(1, -1)}</code>);
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(text.substring(lastIndex));
  }

  return parts.length > 0 ? parts : text;
};

const renderFormattedMessage = (content: string) => {
  if (!content) return null;
  const lines = content.split('\n');

  return (
    <div className="space-y-1.5 leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (!trimmed) {
          return <div key={idx} className="h-1" />;
        }

        if (trimmed.startsWith('#### ')) {
          return (
            <h5 key={idx} className="text-xs sm:text-sm font-semibold text-neutral-800 dark:text-neutral-200 mt-2 mb-0.5">
              {parseInline(trimmed.slice(5))}
            </h5>
          );
        }
        if (trimmed.startsWith('### ')) {
          return (
            <h4 key={idx} className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white mt-2 mb-0.5">
              {parseInline(trimmed.slice(4))}
            </h4>
          );
        }
        if (trimmed.startsWith('## ')) {
          return (
            <h3 key={idx} className="text-sm sm:text-base font-semibold text-neutral-900 dark:text-white mt-2.5 mb-1">
              {parseInline(trimmed.slice(3))}
            </h3>
          );
        }
        if (trimmed.startsWith('# ')) {
          return (
            <h2 key={idx} className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white mt-3 mb-1">
              {parseInline(trimmed.slice(2))}
            </h2>
          );
        }

        if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
          return (
            <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm pl-1">
              <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 dark:bg-neutral-500 mt-1.5 shrink-0" />
              <span>{parseInline(trimmed.slice(2))}</span>
            </div>
          );
        }

        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
        if (numMatch) {
          return (
            <div key={idx} className="flex items-start gap-2 text-xs sm:text-sm pl-1">
              <span className="font-mono text-neutral-400 text-xs shrink-0">{numMatch[1]}.</span>
              <span>{parseInline(numMatch[2])}</span>
            </div>
          );
        }

        return (
          <p key={idx} className="text-xs sm:text-sm">
            {parseInline(trimmed)}
          </p>
        );
      })}
    </div>
  );
};

export const ConversationPane: React.FC<ConversationPaneProps> = ({
  conversationId,
  projectId,
  industryName,
  pendingPrompt,
  onPendingPromptConsumed,
  onConversationCreated,
  onArtifactCreated,
  onSelectArtifact,
  activeArtifactId
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [thinkingText, setThinkingText] = useState<string | null>(null);
  const [activeToolCalls, setActiveToolCalls] = useState<ToolCallState[]>([]);
  const [expandedTools, setExpandedTools] = useState<Record<string, boolean>>({});
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [conversationList, setConversationList] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, thinkingText, activeToolCalls]);

  // Load conversation messages when conversationId changes
  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      return;
    }
    let isMounted = true;
    const fetchConversationMessages = async () => {
      const token = getAuthToken();
      if (!token) return;
      try {
        const conv = await api.get<any>(`/api/v1/conversations/${conversationId}`);
        if (isMounted && conv && Array.isArray(conv.messages)) {
          setMessages(conv.messages.map((m: any) => ({
            id: m.id,
            role: m.role,
            content: m.content,
            toolCalls: m.tool_calls || [],
            suggestedFollowups: m.suggested_followups || [],
            timestamp: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          })));
        }
      } catch (err: any) {
        if (err?.status !== 401) {
          console.error('Failed to load conversation history:', err);
        }
      }
    };
    fetchConversationMessages();
    return () => { isMounted = false; };
  }, [conversationId]);

  // Adjust textarea height automatically
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [inputValue]);

  // Execute external pendingPrompt launched from URL, Templates, or Spatial Canvas
  useEffect(() => {
    if (pendingPrompt && pendingPrompt.trim() && !isStreaming) {
      const promptToRun = pendingPrompt.trim();
      onPendingPromptConsumed?.();
      executeSend(promptToRun);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    setThinkingText(null);
  };

  const handleNewConversation = () => {
    handleStopGeneration();
    setMessages([]);
    setInputValue('');
    if (onConversationCreated) {
      onConversationCreated('');
    }
  };

  const handleOpenHistory = async () => {
    setShowHistoryModal(true);
    const token = getAuthToken();
    if (!token) {
      setConversationList([]);
      setIsLoadingHistory(false);
      return;
    }
    setIsLoadingHistory(true);
    try {
      const list = await api.get<any[]>('/api/v1/conversations');
      setConversationList(list || []);
    } catch (err: any) {
      if (err?.status !== 401) {
        console.error('Failed to load conversation list:', err);
      }
      setConversationList([]);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const executeSend = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isStreaming) return;

    const userMsgId = `msg-${Date.now()}`;
    const assistantMsgId = `asst-${Date.now() + 1}`;

    const newMessages: ChatMessage[] = [
      ...messages,
      {
        id: userMsgId,
        role: 'user',
        content: trimmed,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];

    setMessages(newMessages);
    setInputValue('');
    setIsStreaming(true);
    setThinkingText('Analyzing intent and activating business tools...');
    setActiveToolCalls([]);

    // Prepare placeholder assistant message
    let accumulatedContent = '';
    let currentThinking = '';
    let currentToolCalls: ToolCallState[] = [];
    let generatedArtifact: any = null;
    let followups: string[] = [];

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      await api.streamSse(
        '/api/v1/conversations/chat/stream',
        {
          message: trimmed,
          prompt: trimmed,
          conversation_id: conversationId || undefined,
          project_id: projectId || undefined,
          active_artifact_id: activeArtifactId || undefined,
          target_language: 'en'
        },
        (currentEvent, data) => {
          if (currentEvent === 'thinking') {
            const statusMsg = data.text || data.status;
            currentThinking = statusMsg;
            setThinkingText(statusMsg);
          } else if (currentEvent === 'tool_call') {
            const toolStatus = data.status || (data.success !== false ? 'completed' : 'failed');
            const toolDetails = data.output || data.details;
            const existingIdx = currentToolCalls.findIndex(t => t.tool === data.tool);
            if (existingIdx >= 0) {
              currentToolCalls[existingIdx] = {
                tool: data.tool,
                status: toolStatus,
                details: toolDetails
              };
            } else {
              currentToolCalls.push({
                tool: data.tool,
                status: toolStatus,
                details: toolDetails
              });
            }
            setActiveToolCalls([...currentToolCalls]);
          } else if (currentEvent === 'token') {
            accumulatedContent += data.text || '';
            setThinkingText(null);
            
            // Update live assistant message
            setMessages([
              ...newMessages,
              {
                id: assistantMsgId,
                role: 'assistant',
                content: accumulatedContent,
                thinking: currentThinking,
                toolCalls: [...currentToolCalls],
                artifactId: generatedArtifact?.id,
                artifactType: generatedArtifact?.artifact_type,
                artifactTitle: generatedArtifact?.title,
                suggestedFollowups: followups,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
              }
            ]);
          } else if (currentEvent === 'artifact') {
            generatedArtifact = data;
            if (onArtifactCreated) {
              onArtifactCreated(data);
            }
          } else if (currentEvent === 'done') {
            if (data.conversation_id && onConversationCreated) {
              onConversationCreated(data.conversation_id);
            }
            if (data.suggested_followups) {
              followups = data.suggested_followups;
            }
          } else if (currentEvent === 'complete') {
            if (data.conversation_id && onConversationCreated) {
              onConversationCreated(data.conversation_id);
            }
            if (data.artifact_id && generatedArtifact) {
              generatedArtifact.id = data.artifact_id;
              onArtifactCreated?.(generatedArtifact);
            }
          } else if (currentEvent === 'error') {
            accumulatedContent += `\n\n*[Notice: ${data.error || data.detail || 'Service unavailable'}]*`;
          }
        },
        controller.signal
      );

      // Final commit for assistant message
      setMessages([
        ...newMessages,
        {
          id: assistantMsgId,
          role: 'assistant',
          content: accumulatedContent || "I've processed your request. You can inspect the deliverable in the canvas.",
          thinking: currentThinking,
          toolCalls: [...currentToolCalls],
          artifactId: generatedArtifact?.id,
          artifactType: generatedArtifact?.artifact_type,
          artifactTitle: generatedArtifact?.title,
          suggestedFollowups: followups,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);

    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('Streaming error:', err);
        setMessages([
          ...newMessages,
          {
            id: assistantMsgId,
            role: 'assistant',
            content: `An error occurred while connecting to the intelligence engine: ${err.message}. Please try again.`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } finally {
      setIsStreaming(false);
      setThinkingText(null);
      setActiveToolCalls([]);
      abortControllerRef.current = null;
    }
  };

  const getToolIcon = (tool: string) => {
    switch (tool) {
      case 'calculate_metrics':
        return <Calculator className="w-3.5 h-3.5 text-blue-500" />;
      case 'analyze_dataset':
        return <Database className="w-3.5 h-3.5 text-emerald-500" />;
      case 'business_research':
        return <Search className="w-3.5 h-3.5 text-violet-500" />;
      default:
        return <Cpu className="w-3.5 h-3.5 text-neutral-500" />;
    }
  };

  const getArtifactIcon = (type?: string) => {
    switch (type) {
      case 'document':
      case 'research':
        return <FileText className="w-4 h-4 text-blue-500" />;
      case 'presentation':
        return <Presentation className="w-4 h-4 text-amber-500" />;
      case 'spreadsheet':
        return <Table className="w-4 h-4 text-emerald-500" />;
      case 'diagram':
        return <GitBranch className="w-4 h-4 text-purple-500" />;
      default:
        return <BarChart3 className="w-4 h-4 text-neutral-500" />;
    }
  };

  const suggestedStarters = [
    {
      title: "Series A Pitch Deck",
      desc: "10-slide deck with market sizing, unit economics, and traction.",
      prompt: "Create a 10-slide Series A pitch deck for an enterprise AI workflow platform with CAC, LTV, and revenue projections."
    },
    {
      title: "3-Year Pro-Forma Forecast",
      desc: "Financial spreadsheet model covering revenue, OpEx, and cash flow.",
      prompt: "Build a 3-year financial model spreadsheet with revenue assumptions, headcount OpEx, and quarterly net burn."
    },
    {
      title: "Cloud Architecture Diagram",
      desc: "Scalable microservices topology with API gateway and databases.",
      prompt: "Design a high-availability cloud microservices architecture diagram showing auth, API gateway, cache, and database layers."
    },
    {
      title: "Strategic Growth Proposal",
      desc: "Executive proposal for enterprise client expansion.",
      prompt: "Draft an executive strategic growth plan analyzing enterprise market expansion and competitive moat."
    }
  ];

  return (
    <div className="flex flex-col h-full bg-surface-white dark:bg-surface-dark border-r border-hairline-light dark:border-hairline-dark">
      
      {/* Conversation Header */}
      <div className="h-12 px-4 border-b border-hairline-light dark:border-hairline-dark flex items-center justify-between bg-canvas-light/60 dark:bg-canvas-dark/60 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-2 h-2 rounded-full bg-brand-forest animate-pulse shrink-0" />
          <span className="text-[11px] font-mono font-semibold tracking-wider text-ink-primary dark:text-ink-dark uppercase truncate">
            Intelligence Console
          </span>
          {industryName && (
            <span className="hidden lg:inline-block text-[10px] text-brand-clay font-medium px-2 py-0.5 rounded-full bg-brand-clay/10 truncate max-w-[140px]">
              {industryName}
            </span>
          )}
          {conversationId && (
            <span className="text-[10px] text-ink-muted font-mono px-1.5 py-0.5 rounded bg-canvas-light-subtle dark:bg-canvas-dark shrink-0">
              {conversationId.slice(0, 8)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleOpenHistory}
            className="text-xs text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white px-2 py-1 rounded-lg hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors flex items-center gap-1 font-medium"
            title="View past conversations"
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">History</span>
          </button>

          <button
            onClick={handleNewConversation}
            className="text-xs text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white px-2.5 py-1 rounded-lg hover:bg-neutral-200/60 dark:hover:bg-neutral-800 transition-colors flex items-center gap-1 font-medium"
            title="Start fresh conversation"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Chat</span>
          </button>
        </div>
      </div>

      {/* Conversation History Modal */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="w-full max-w-md bg-white dark:bg-neutral-900 rounded-2xl border border-neutral-200 dark:border-neutral-800 shadow-2xl overflow-hidden flex flex-col max-h-[80vh]">
            <div className="p-4 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between bg-neutral-50/50 dark:bg-neutral-950/40">
              <div className="flex items-center gap-2">
                <History className="w-4 h-4 text-neutral-500" />
                <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">Conversation History</h3>
              </div>
              <button
                onClick={() => setShowHistoryModal(false)}
                className="p-1 rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 overflow-y-auto space-y-1.5 flex-1">
              {isLoadingHistory ? (
                <div className="py-8 text-center text-xs text-neutral-400">Loading conversations...</div>
              ) : conversationList.length === 0 ? (
                <div className="py-8 text-center text-xs text-neutral-400">
                  No saved conversations found. Conversations are automatically persisted when you are signed in.
                </div>
              ) : (
                conversationList.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      onConversationCreated?.(c.id);
                      setShowHistoryModal(false);
                    }}
                    className={`w-full p-2.5 rounded-xl border text-left transition-all flex flex-col gap-1 ${
                      c.id === conversationId
                        ? 'border-blue-500/50 bg-blue-50/40 dark:bg-blue-950/20'
                        : 'border-neutral-200/70 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-neutral-900 dark:text-white truncate">
                        {c.title || 'Discussion'}
                      </span>
                      <span className="text-[10px] text-neutral-400 font-mono">
                        {new Date(c.updated_at).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    {c.last_message_preview && (
                      <p className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-1">
                        {c.last_message_preview}
                      </p>
                    )}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col justify-center max-w-xl mx-auto py-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-white mx-auto flex items-center justify-center shadow-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-medium text-neutral-900 dark:text-white">
                How can Lumine assist your business today?
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
                Ask questions, generate board-grade deliverables, run financial calculations, or explore verified market intelligence.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {suggestedStarters.map((starter, i) => (
                <button
                  key={i}
                  onClick={() => executeSend(starter.prompt)}
                  className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/40 hover:bg-neutral-100/70 dark:hover:bg-neutral-800/60 text-left transition-all group"
                >
                  <p className="text-xs font-semibold text-neutral-900 dark:text-neutral-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                    {starter.title}
                  </p>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-1 line-clamp-2">
                    {starter.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} space-y-1.5`}
            >
              {/* Role Header */}
              <div className="flex items-center gap-1.5 text-[11px] text-neutral-400 px-1">
                {msg.role === 'user' ? (
                  <>
                    <span>You</span>
                    <UserIcon className="w-3 h-3" />
                  </>
                ) : (
                  <>
                    <Bot className="w-3 h-3 text-neutral-700 dark:text-neutral-300" />
                    <span className="font-medium text-neutral-700 dark:text-neutral-300">Lumine Engine</span>
                  </>
                )}
                <span>•</span>
                <span>{msg.timestamp}</span>
              </div>

              {/* Message Content Container */}
              <div
                className={`max-w-[90%] sm:max-w-[85%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-950 rounded-tr-xs'
                    : 'bg-neutral-100/80 dark:bg-neutral-800/70 text-neutral-900 dark:text-neutral-100 border border-neutral-200/60 dark:border-neutral-700/60 rounded-tl-xs'
                }`}
              >
                {/* Executive Swarm Persona Indicator */}
                {msg.role === 'assistant' && (
                  <div className="flex flex-wrap items-center gap-1.5 mb-2 pb-1.5 border-b border-neutral-200/50 dark:border-neutral-700/50 text-[10px] text-neutral-500 dark:text-neutral-400 font-mono">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                    <span className="font-semibold text-neutral-800 dark:text-neutral-200">Executive Swarm</span>
                    <span>•</span>
                    <span className="text-neutral-600 dark:text-neutral-400">CSO</span>
                    <span>•</span>
                    <span className="text-neutral-600 dark:text-neutral-400">CFO</span>
                    <span>•</span>
                    <span className="text-neutral-600 dark:text-neutral-400">CTO</span>
                    <span>•</span>
                    <span className="text-neutral-600 dark:text-neutral-400">General Counsel</span>
                  </div>
                )}

                {/* Tool Calls Pill (if any were executed during this turn) */}
                {msg.toolCalls && msg.toolCalls.length > 0 && (
                  <div className="mb-3 space-y-1.5 border-b border-neutral-200/70 dark:border-neutral-700/70 pb-2">
                    {msg.toolCalls.map((t, idx) => {
                      const isExpanded = expandedTools[`${msg.id}-${idx}`];
                      return (
                        <div
                          key={idx}
                          className="rounded-lg bg-white/70 dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800 text-[11px] overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedTools(prev => ({
                                ...prev,
                                [`${msg.id}-${idx}`]: !isExpanded
                              }))
                            }
                            className="w-full px-2.5 py-1.5 flex items-center justify-between text-left text-neutral-700 dark:text-neutral-300 hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
                          >
                            <div className="flex items-center gap-1.5">
                              {getToolIcon(t.tool)}
                              <span className="font-mono font-medium">{t.tool}</span>
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-sans">
                                {t.status}
                              </span>
                            </div>
                            {isExpanded ? (
                              <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
                            ) : (
                              <ChevronRight className="w-3.5 h-3.5 text-neutral-400" />
                            )}
                          </button>

                          {isExpanded && t.details && (
                            <div className="px-3 py-2 bg-neutral-50 dark:bg-neutral-950 border-t border-neutral-200/60 dark:border-neutral-800 text-[10px] text-neutral-600 dark:text-neutral-400 space-y-2">
                              {t.tool === 'business_research' && t.details.citations ? (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <span className="font-semibold text-neutral-800 dark:text-neutral-200 text-[10px] uppercase tracking-wider">
                                      Public Verified Sources & Citations
                                    </span>
                                    <span className="font-mono text-emerald-600 dark:text-emerald-400">
                                      {t.details.citations.length} Verified
                                    </span>
                                  </div>
                                  <div className="space-y-1">
                                    {t.details.citations.map((c: any, cIdx: number) => (
                                      <div key={cIdx} className="p-1.5 rounded bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800">
                                        <a
                                          href={c.url}
                                          target="_blank"
                                          rel="noreferrer"
                                          className="font-medium text-neutral-900 dark:text-white hover:underline block truncate text-xs"
                                        >
                                          {c.title} ↗
                                        </a>
                                        <p className="text-[10px] text-neutral-500 dark:text-neutral-400 mt-0.5 line-clamp-2">
                                          {c.snippet}
                                        </p>
                                        <div className="mt-1 flex items-center gap-2 text-[9px] text-neutral-400">
                                          <span>{c.source}</span>
                                          <span>•</span>
                                          <span className="text-emerald-600 dark:text-emerald-400 font-mono">Verified Index</span>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              ) : t.tool === 'calculate_metrics' && t.details.result !== undefined ? (
                                <div className="flex items-center justify-between p-2 rounded bg-white dark:bg-neutral-900 border border-neutral-200/60 dark:border-neutral-800">
                                  <span className="font-mono text-neutral-600 dark:text-neutral-400">{t.details.expression}</span>
                                  <span className="font-mono font-bold text-neutral-900 dark:text-white text-xs">
                                    = {typeof t.details.result === 'number' ? Number(t.details.result).toLocaleString() : t.details.result}
                                  </span>
                                </div>
                              ) : (
                                <pre className="font-mono text-[10px] overflow-x-auto max-h-40">{JSON.stringify(t.details, null, 2)}</pre>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Formatted Text */}
                <div className="font-sans selection:bg-neutral-300 dark:selection:bg-neutral-700">
                  {renderFormattedMessage(msg.content)}
                </div>

                {/* Artifact Callout Card */}
                {msg.artifactId && (
                  <div className="mt-3 pt-3 border-t border-neutral-200/80 dark:border-neutral-700/80">
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-700/80 shadow-xs">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 shrink-0">
                          {getArtifactIcon(msg.artifactType)}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                            {msg.artifactTitle || 'Generated Deliverable'}
                          </p>
                          <p className="text-[10px] text-neutral-400 capitalize">
                            {msg.artifactType || 'Artifact'} • Ready for Canvas
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() => onSelectArtifact && onSelectArtifact(msg.artifactId!)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1 shrink-0 ${
                          activeArtifactId === msg.artifactId
                            ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                            : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200'
                        }`}
                      >
                        <span>Inspect</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Suggested Followups */}
              {msg.suggestedFollowups && msg.suggestedFollowups.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2 max-w-[85%]">
                  {msg.suggestedFollowups.map((followup, i) => (
                    <button
                      key={i}
                      disabled={isStreaming}
                      onClick={() => executeSend(followup)}
                      className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-neutral-100 dark:bg-neutral-800/80 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700/60 hover:border-neutral-400 dark:hover:border-neutral-500 transition-colors disabled:opacity-40 text-left"
                    >
                      {followup}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))
        )}

        {/* Live Streaming State: Thinking Indicator */}
        {isStreaming && thinkingText && (
          <div className="flex items-start gap-2 max-w-[85%]">
            <div className="w-6 h-6 rounded-full bg-neutral-200 dark:bg-neutral-800 flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-neutral-500 animate-spin" />
            </div>
            <div className="p-3 rounded-2xl bg-neutral-100/60 dark:bg-neutral-800/50 border border-neutral-200/50 dark:border-neutral-700/50 text-xs text-neutral-600 dark:text-neutral-400 flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-ping" />
              <span>{thinkingText}</span>
            </div>
          </div>
        )}

        {/* Active Tool Calls Indicator while Streaming */}
        {isStreaming && activeToolCalls.length > 0 && (
          <div className="space-y-1.5 max-w-[85%] pl-8">
            {activeToolCalls.map((t, i) => (
              <div
                key={i}
                className="flex items-center gap-2 text-[11px] text-neutral-500 dark:text-neutral-400 font-mono py-1 px-2.5 rounded-md bg-neutral-50 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800"
              >
                {getToolIcon(t.tool)}
                <span>Executing {t.tool}...</span>
                <span className="text-[10px] text-amber-500 uppercase font-sans">
                  {t.status}
                </span>
              </div>
            ))}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="p-3 sm:p-4 border-t border-neutral-200/80 dark:border-neutral-800/80 bg-neutral-50/50 dark:bg-neutral-950/40 shrink-0">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeSend(inputValue);
          }}
          className="relative rounded-2xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 focus-within:ring-2 focus-within:ring-neutral-900 dark:focus-within:ring-white/20 focus-within:border-transparent transition-all shadow-xs"
        >
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                executeSend(inputValue);
              }
            }}
            placeholder="Type your business directive (e.g. Build financial model, pitch deck, strategic memo)..."
            className="w-full p-3.5 pr-20 bg-transparent text-xs sm:text-sm text-neutral-900 dark:text-white placeholder-neutral-400 focus:outline-none resize-none leading-relaxed"
          />

          <div className="absolute right-2.5 bottom-2.5 flex items-center gap-1">
            {isStreaming ? (
              <button
                type="button"
                onClick={handleStopGeneration}
                className="p-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 transition-colors"
                title="Stop generation"
              >
                <Square className="w-3.5 h-3.5 fill-current" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={!inputValue.trim()}
                className="p-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 disabled:opacity-30 transition-colors"
                title="Send message (Enter)"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>

        <div className="mt-2 flex items-center justify-between text-[11px] text-neutral-400 px-1">
          <span>Shift+Enter for newline</span>
          <span className="font-mono">Gemini 2.5 Active</span>
        </div>
      </div>

    </div>
  );
};

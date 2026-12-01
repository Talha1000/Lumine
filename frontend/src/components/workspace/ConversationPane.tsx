'use client';

import React, { useState, useRef, useEffect } from 'react';
import { api, getAuthToken } from '../../lib/api';
import { MarkdownRenderer } from '../chat/MarkdownRenderer';
import {
  Send,
  Square,
  Paperclip,
  Check,
  Copy,
  RotateCcw,
  Edit3,
  GitFork,
  Search,
  Pin,
  Archive,
  Trash2,
  Plus,
  History,
  X,
  ExternalLink,
  Cpu,
  Calculator,
  Database,
  FileText,
  Presentation,
  Table,
  GitBranch,
  BarChart3,
  ChevronDown,
  ChevronRight,
  Mic,
  Volume2,
  Loader2,
  Image as ImageIcon,
} from 'lucide-react';

export interface ToolCallState {
  tool: string;
  status: string;
  details?: any;
  input?: any;
}

export interface CitationItem {
  title: string;
  url?: string;
  domain?: string;
  snippet?: string;
  provenance?: string;
  verified_live?: boolean;
}

export interface AttachmentItem {
  id?: string;
  file_id?: string;
  file_name: string;
  mime_type: string;
  file_type?: string;
  base64_data?: string;
  preview_text?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  statusText?: string;
  toolCalls?: ToolCallState[];
  citations?: CitationItem[];
  attachments?: AttachmentItem[];
  artifactId?: string;
  artifactType?: string;
  artifactTitle?: string;
  suggestedFollowups?: string[];
  modelId?: string;
  provider?: string;
  latencyMs?: number;
  hasError?: boolean;
  timestamp: string;
}

interface RuntimeModelOption {
  id: string;
  display_name: string;
  provider: string;
  tier: string;
  is_configured: boolean;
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
  onOpenCredentials?: () => void;
}

export const ConversationPane: React.FC<ConversationPaneProps> = ({
  conversationId,
  projectId,
  industryName,
  pendingPrompt,
  onPendingPromptConsumed,
  onConversationCreated,
  onArtifactCreated,
  onSelectArtifact,
  activeArtifactId,
  onOpenCredentials,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [expandedTools, setExpandedTools] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Edit & Resubmit state
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingContent, setEditingContent] = useState('');

  // Model selector state
  const [modelMode, setModelMode] = useState<'auto' | 'manual'>('auto');
  const [selectedModel, setSelectedModel] = useState<string>('');
  const [availableModels, setAvailableModels] = useState<RuntimeModelOption[]>([]);
  const [anyLlmConfigured, setAnyLlmConfigured] = useState<boolean>(false);
  const [activeRoutingLabel, setActiveRoutingLabel] = useState<string>('Auto routing');

  // Multimodal & File attachments
  const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Voice dictation state (client SpeechRecognition when supported)
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  // History Drawer
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [conversationList, setConversationList] = useState<any[]>([]);
  const [historySearch, setHistorySearch] = useState('');
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameText, setRenameText] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      setSpeechSupported(Boolean(SR));
    }
  }, []);

  // Load real model capabilities & configuration status from backend
  useEffect(() => {
    const refreshModels = () => {
      api
        .get<{ any_configured: boolean; models: RuntimeModelOption[] }>('/api/v1/runtime/models')
        .then((res) => {
          setAvailableModels(res.models || []);
          setAnyLlmConfigured(Boolean(res.any_configured));
          setActiveRoutingLabel(
            res.any_configured ? 'Auto · Multi-provider' : 'No AI Model Connected'
          );
        })
        .catch(() => {
          setActiveRoutingLabel('Runtime status unavailable');
        });
    };

    refreshModels();
    if (typeof window !== 'undefined') {
      window.addEventListener('lumine:credentials_updated', refreshModels);
      return () => window.removeEventListener('lumine:credentials_updated', refreshModels);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, statusNotice]);

  // Fetch conversation history when switching threads
  useEffect(() => {
    if (!conversationId) return;
    let isMounted = true;
    const loadConv = async () => {
      const token = getAuthToken();
      if (!token) return;
      try {
        const conv = await api.get<any>(`/api/v1/conversations/${conversationId}`);
        if (isMounted && conv && Array.isArray(conv.messages)) {
          setMessages(
            conv.messages.map((m: any) => ({
              id: m.id,
              role: m.role,
              content: m.content,
              toolCalls: (m.tool_calls || []).map((t: any) => ({
                tool: t.tool,
                status: t.status || (t.success === false ? 'failed' : 'complete'),
                details: t.output || t.details,
              })),
              citations: m.citations || [],
              attachments: m.attachments || [],
              suggestedFollowups: m.suggested_followups || [],
              modelId: m.model_id,
              provider: m.provider,
              latencyMs: m.latency_ms,
              timestamp: new Date(m.created_at).toLocaleTimeString([], {
                hour: '2-digit',
                minute: '2-digit',
              }),
            }))
          );
        }
      } catch (err: any) {
        if (err?.status !== 401) console.error('Failed to load conversation:', err);
      }
    };
    loadConv();
    return () => {
      isMounted = false;
    };
  }, [conversationId]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 180)}px`;
    }
  }, [inputValue]);

  useEffect(() => {
    if (pendingPrompt && pendingPrompt.trim() && !isStreaming) {
      const toRun = pendingPrompt.trim();
      onPendingPromptConsumed?.();
      executeSend(toRun);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPrompt]);

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsStreaming(false);
    setStatusNotice(null);
  };

  const handleNewConversation = () => {
    handleStopGeneration();
    setMessages([]);
    setInputValue('');
    setAttachments([]);
    onConversationCreated?.('');
  };

  const fetchHistory = async (searchVal = '') => {
    const token = getAuthToken();
    if (!token) {
      setConversationList([]);
      setIsLoadingHistory(false);
      return;
    }
    setIsLoadingHistory(true);
    try {
      const qs = searchVal.trim() ? `?search=${encodeURIComponent(searchVal.trim())}` : '';
      const list = await api.get<any[]>(`/api/v1/conversations${qs}`);
      setConversationList(list || []);
    } catch {
      setConversationList([]);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const handleOpenHistory = () => {
    setShowHistoryModal(true);
    fetchHistory(historySearch);
  };

  const handleTogglePin = async (conv: any, e: React.MouseEvent) => {
    e.stopPropagation();
    await api.patch(`/api/v1/conversations/${conv.id}`, { is_pinned: !conv.is_pinned });
    fetchHistory(historySearch);
  };

  const handleArchiveConv = async (conv: any, e: React.MouseEvent) => {
    e.stopPropagation();
    await api.patch(`/api/v1/conversations/${conv.id}`, { is_archived: true });
    if (conv.id === conversationId) handleNewConversation();
    fetchHistory(historySearch);
  };

  const handleDeleteConv = async (conv: any, e: React.MouseEvent) => {
    e.stopPropagation();
    await api.delete(`/api/v1/conversations/${conv.id}`);
    if (conv.id === conversationId) handleNewConversation();
    fetchHistory(historySearch);
  };

  const handleRenameSubmit = async (convId: string) => {
    if (!renameText.trim()) return;
    await api.patch(`/api/v1/conversations/${convId}`, { title: renameText.trim() });
    setRenamingId(null);
    fetchHistory(historySearch);
  };

  const handleAttachFiles = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;
    setIsUploading(true);
    const token = getAuthToken();

    try {
      const added: AttachmentItem[] = [];
      for (const file of selected) {
        if (token) {
          const fd = new FormData();
          fd.append('file', file);
          if (projectId) fd.append('project_id', projectId);
          if (conversationId) fd.append('conversation_id', conversationId);
          const uploaded = await api.postFormData<any>('/api/v1/files/upload', fd);
          added.push({
            id: uploaded.id,
            file_id: uploaded.id,
            file_name: uploaded.file_name,
            mime_type: uploaded.mime_type,
            file_type: uploaded.file_type,
          });
        } else if (file.type.startsWith('image/')) {
          const b64 = await new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              const res = String(reader.result || '');
              resolve(res.includes(',') ? res.split(',')[1] : '');
            };
            reader.readAsDataURL(file);
          });
          added.push({
            file_name: file.name,
            mime_type: file.type,
            file_type: 'image',
            base64_data: b64,
          });
        } else {
          const txt = await file.text();
          added.push({
            file_name: file.name,
            mime_type: file.type || 'text/plain',
            file_type: 'text',
            preview_text: txt.slice(0, 12000),
          });
        }
      }
      setAttachments((prev) => [...prev, ...added]);
    } catch (err: any) {
      setStatusNotice(err?.message || 'File upload failed');
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const toggleVoiceInput = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
      return;
    }
    const rec = new SR();
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.onresult = (event: any) => {
      const transcript = event.results?.[0]?.[0]?.transcript || '';
      if (transcript) setInputValue((prev) => (prev ? `${prev} ${transcript}` : transcript));
    };
    rec.onend = () => setIsListening(false);
    rec.onerror = () => setIsListening(false);
    recognitionRef.current = rec;
    setIsListening(true);
    rec.start();
  };

  const speakMessage = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text.replace(/[#`*]/g, '').slice(0, 2000));
    window.speechSynthesis.speak(utter);
  };

  const executeSend = async (
    textToSend: string,
    opts?: {
      baseMessages?: ChatMessage[];
      truncateAfterId?: string;
    }
  ) => {
    const trimmed = textToSend.trim();
    if (!trimmed || isStreaming) return;

    const currentHistory = opts?.baseMessages ?? messages;
    const inlineFileSnippets = attachments
      .filter((a) => a.preview_text)
      .map((a) => `\n\n[Attached File: ${a.file_name}]\n\`\`\`\n${a.preview_text}\n\`\`\``)
      .join('');
    const effectiveMessage = trimmed + inlineFileSnippets;

    const userMsgId = `msg-${Date.now()}`;
    const assistantMsgId = `asst-${Date.now() + 1}`;
    const sentAttachments = [...attachments];

    const newMessages: ChatMessage[] = [
      ...currentHistory,
      {
        id: userMsgId,
        role: 'user',
        content: trimmed,
        attachments: sentAttachments,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ];

    setMessages(newMessages);
    setInputValue('');
    setAttachments([]);
    setIsStreaming(true);
    setStatusNotice('Routing request...');

    let accumulatedContent = '';
    const currentToolCalls: ToolCallState[] = [];
    let citations: CitationItem[] = [];
    let generatedArtifact: any = null;
    let followups: string[] = [];
    let usedModel = '';
    let usedProvider = '';
    let usedLatency = 0;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      await api.streamSse(
        '/api/v1/conversations/chat/stream',
        {
          message: effectiveMessage,
          conversation_id: conversationId || undefined,
          project_id: projectId || undefined,
          active_artifact_id: activeArtifactId || undefined,
          file_ids: sentAttachments.map((a) => a.file_id).filter(Boolean),
          attachments: sentAttachments.map((a) => ({
            file_id: a.file_id,
            file_name: a.file_name,
            mime_type: a.mime_type,
            base64_data: a.base64_data,
          })),
          history: currentHistory.slice(-20).map((m) => ({ role: m.role, content: m.content })),
          model_mode: modelMode,
          requested_model: modelMode === 'manual' ? selectedModel : undefined,
          truncate_after_message_id: opts?.truncateAfterId,
          target_language: 'en',
        },
        (evName, data) => {
          if (evName === 'routing') {
            setActiveRoutingLabel(data.selected_display_name || 'No AI Model Connected');
            usedModel = data.selected_model || 'unavailable';
            usedProvider = data.provider || 'unconfigured';
            if (data.downgrade_notice) {
              setStatusNotice(data.downgrade_notice);
            } else {
              setStatusNotice(null);
            }
          } else if (evName === 'thinking') {
            setStatusNotice(data.status || data.text || null);
          } else if (evName === 'tool_call') {
            const entry: ToolCallState = {
              tool: data.tool,
              status: data.status || (data.success === false ? 'failed' : 'complete'),
              details: data.output || data.error || data.details,
              input: data.input,
            };
            const existingIdx = currentToolCalls.findIndex((t) => t.tool === data.tool);
            if (existingIdx >= 0) currentToolCalls[existingIdx] = entry;
            else currentToolCalls.push(entry);
          } else if (evName === 'citations') {
            citations = data.sources || [];
          } else if (evName === 'artifact') {
            generatedArtifact = data;
            onArtifactCreated?.(data);
          } else if (evName === 'usage') {
            usedModel = data.model_id || usedModel;
            usedProvider = data.provider || usedProvider;
            usedLatency = data.latency_ms || 0;
          } else if (evName === 'token') {
            accumulatedContent += data.text || '';
            setStatusNotice(null);
            setMessages([
              ...newMessages,
              {
                id: assistantMsgId,
                role: 'assistant',
                content: accumulatedContent,
                toolCalls: [...currentToolCalls],
                citations: [...citations],
                artifactId: generatedArtifact?.id,
                artifactType: generatedArtifact?.artifact_type,
                artifactTitle: generatedArtifact?.title,
                modelId: usedModel,
                provider: usedProvider,
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              },
            ]);
          } else if (evName === 'done') {
            if (data.conversation_id) onConversationCreated?.(data.conversation_id);
            if (data.suggested_followups) followups = data.suggested_followups;
          } else if (evName === 'complete') {
            if (data.conversation_id) onConversationCreated?.(data.conversation_id);
            if (data.artifact_id && generatedArtifact) {
              generatedArtifact.id = data.artifact_id;
              onArtifactCreated?.(generatedArtifact);
            }
          }
        },
        controller.signal
      );

      setMessages([
        ...newMessages,
        {
          id: assistantMsgId,
          role: 'assistant',
          content: accumulatedContent || 'Completed.',
          toolCalls: [...currentToolCalls],
          citations: [...citations],
          artifactId: generatedArtifact?.id,
          artifactType: generatedArtifact?.artifact_type,
          artifactTitle: generatedArtifact?.title,
          suggestedFollowups: followups,
          modelId: usedModel,
          provider: usedProvider,
          latencyMs: usedLatency,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err: any) {
      if (err?.name !== 'AbortError') {
        setMessages([
          ...newMessages,
          {
            id: assistantMsgId,
            role: 'assistant',
            content: `Request failed: ${err?.message || 'Connection error'}`,
            hasError: true,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
        ]);
      }
    } finally {
      setIsStreaming(false);
      setStatusNotice(null);
      abortControllerRef.current = null;
    }
  };

  const handleRegenerateFromIndex = (assistantIndex: number) => {
    // Find nearest preceding user message
    let uIdx = assistantIndex - 1;
    while (uIdx >= 0 && messages[uIdx].role !== 'user') uIdx--;
    if (uIdx < 0) return;
    const targetUser = messages[uIdx];
    const prior = messages.slice(0, uIdx);
    executeSend(targetUser.content, {
      baseMessages: prior,
      truncateAfterId: targetUser.id.startsWith('msg-') ? undefined : targetUser.id,
    });
  };

  const handleBranchFromMessage = async (msgId: string) => {
    const token = getAuthToken();
    if (!token || !conversationId) return;
    try {
      const branched = await api.post<any>(`/api/v1/conversations/${conversationId}/branch`, {
        up_to_message_id: msgId.startsWith('msg-') || msgId.startsWith('asst-') ? undefined : msgId,
      });
      if (branched?.id) onConversationCreated?.(branched.id);
    } catch (err) {
      console.error('Branch failed:', err);
    }
  };

  const copyMessage = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1600);
  };

  const getToolIcon = (tool: string) => {
    if (tool.includes('calculate')) return <Calculator className="w-3.5 h-3.5 text-brand-clay" />;
    if (tool.includes('dataset') || tool.includes('python')) return <Database className="w-3.5 h-3.5 text-brand-forest" />;
    if (tool.includes('search') || tool.includes('fetch')) return <Search className="w-3.5 h-3.5 text-ink-primary dark:text-ink-dark" />;
    return <Cpu className="w-3.5 h-3.5 text-ink-muted" />;
  };

  const getArtifactIcon = (type?: string) => {
    switch (type) {
      case 'presentation': return <Presentation className="w-4 h-4 text-brand-clay" />;
      case 'spreadsheet': return <Table className="w-4 h-4 text-brand-forest" />;
      case 'diagram': return <GitBranch className="w-4 h-4 text-brand-clay" />;
      case 'document':
      case 'research': return <FileText className="w-4 h-4 text-ink-primary dark:text-ink-dark" />;
      default: return <BarChart3 className="w-4 h-4 text-ink-muted" />;
    }
  };

  const suggestedStarters = [
    {
      title: 'Run Python data analysis',
      desc: 'Execute Pandas or matplotlib calculations inside the isolated sandbox.',
      prompt: 'Run this Python snippet:\n```python\nimport statistics\nsales = [120, 145, 162, 198, 240]\nprint("Mean:", statistics.mean(sales), "Growth %:", round((sales[-1]-sales[0])/sales[0]*100, 1))\n```',
    },
    {
      title: 'Evaluate a strategic decision',
      desc: 'Compare trade-offs, assumptions, and downside risks step-by-step.',
      prompt: 'Compare building vs buying an internal RAG document pipeline for a 40-person advisory firm, covering latency, cost, and data privacy trade-offs.',
    },
    {
      title: 'Search current documentation',
      desc: 'Retrieve real live sources and summarize key changes cleanly.',
      prompt: 'Search the web for Python 3.13 release highlights and summarize the key changes with sources.',
    },
    {
      title: 'Create an editable board deck',
      desc: 'Generate structured 16:9 slides ready for inline edits and .pptx export.',
      prompt: 'Create a 6-slide presentation summarizing our Q4 Nordic retail expansion plan and unit economics.',
    },
  ];

  return (
    <div className="flex flex-col h-full bg-surface-white dark:bg-surface-dark border-r border-hairline-light dark:border-hairline-dark">
      {/* Clean Header Bar with Real Model Picker & History */}
      <div className="h-12 px-4 border-b border-hairline-light dark:border-hairline-dark flex items-center justify-between bg-canvas-light/85 dark:bg-canvas-dark/85 shrink-0 gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <select
            aria-label="Model selection"
            value={modelMode === 'auto' ? 'auto' : selectedModel}
            onChange={(e) => {
              const val = e.target.value;
              if (val === 'auto') {
                setModelMode('auto');
                setSelectedModel('');
              } else {
                setModelMode('manual');
                setSelectedModel(val);
              }
            }}
            className="text-xs font-medium bg-surface-white dark:bg-surface-dark-elevated border border-hairline-light-strong dark:border-hairline-dark-strong rounded-lg px-2.5 py-1 text-ink-primary dark:text-ink-dark focus:outline-none max-w-[200px] truncate"
          >
            <option value="auto">
              Auto {anyLlmConfigured ? '(Smart Routing)' : '(No Model Connected)'}
            </option>
            {availableModels.map((m) => (
              <option key={m.id} value={m.id} disabled={!m.is_configured}>
                {m.display_name} {!m.is_configured ? '(Unconfigured)' : ''}
              </option>
            ))}
          </select>

          {!anyLlmConfigured && onOpenCredentials && (
            <button
              type="button"
              onClick={onOpenCredentials}
              className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-brand-clay/10 text-brand-clay border border-brand-clay/25 hover:bg-brand-clay/15 transition-colors shrink-0"
            >
              Configure API key...
            </button>
          )}

          {industryName && (
            <span className="hidden xl:inline-block text-[10.5px] text-ink-secondary dark:text-ink-secondary-dark px-2 py-0.5 rounded-full bg-canvas-light-subtle dark:bg-surface-dark-elevated truncate max-w-[130px]">
              {industryName}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={handleOpenHistory}
            className="text-xs text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark px-2 py-1 rounded-lg hover:bg-canvas-light-subtle dark:hover:bg-surface-dark-elevated transition-colors flex items-center gap-1 font-medium"
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">History</span>
          </button>

          <button
            type="button"
            onClick={handleNewConversation}
            className="text-xs text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark px-2.5 py-1 rounded-lg hover:bg-canvas-light-subtle dark:hover:bg-surface-dark-elevated transition-colors flex items-center gap-1 font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New</span>
          </button>
        </div>
      </div>

      {/* History Modal with Search, Pin, Rename, Archive, Delete */}
      {showHistoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm" onClick={() => setShowHistoryModal(false)}>
          <div
            className="w-full max-w-md bg-surface-white dark:bg-surface-dark rounded-2xl border border-hairline-light dark:border-hairline-dark shadow-float overflow-hidden flex flex-col max-h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-hairline-light dark:border-hairline-dark flex items-center justify-between">
              <h3 className="text-sm font-semibold text-ink-primary dark:text-ink-dark">Conversations</h3>
              <button
                type="button"
                onClick={() => setShowHistoryModal(false)}
                className="p-1 rounded-lg text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 border-b border-hairline-light dark:border-hairline-dark">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
                <input
                  type="text"
                  value={historySearch}
                  onChange={(e) => {
                    setHistorySearch(e.target.value);
                    fetchHistory(e.target.value);
                  }}
                  placeholder="Search conversations..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg border border-hairline-light-strong dark:border-hairline-dark-strong bg-canvas-light dark:bg-canvas-dark focus:outline-none"
                />
              </div>
            </div>

            <div className="p-3 overflow-y-auto space-y-1.5 flex-1">
              {isLoadingHistory ? (
                <div className="py-8 text-center text-xs text-ink-muted">Loading...</div>
              ) : conversationList.length === 0 ? (
                <div className="py-8 text-center text-xs text-ink-muted">
                  No saved conversations found. Sign in to save and search conversation history.
                </div>
              ) : (
                conversationList.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => {
                      onConversationCreated?.(c.id);
                      setShowHistoryModal(false);
                    }}
                    className={`p-2.5 rounded-xl border cursor-pointer transition-colors ${
                      c.id === conversationId
                        ? 'border-ink-primary dark:border-ink-dark bg-canvas-light-subtle dark:bg-surface-dark-elevated'
                        : 'border-hairline-light dark:border-hairline-dark hover:bg-canvas-light-subtle/60 dark:hover:bg-surface-dark-elevated/60'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      {renamingId === c.id ? (
                        <div className="flex items-center gap-1 flex-1" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="text"
                            value={renameText}
                            onChange={(e) => setRenameText(e.target.value)}
                            className="flex-1 px-2 py-0.5 text-xs rounded border border-hairline-light-strong dark:border-hairline-dark-strong bg-surface-white dark:bg-surface-dark"
                          />
                          <button
                            type="button"
                            onClick={() => handleRenameSubmit(c.id)}
                            className="p-1 text-brand-forest"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <span className="text-xs font-medium text-ink-primary dark:text-ink-dark truncate">
                          {c.is_pinned ? '★ ' : ''}{c.title || 'Conversation'}
                        </span>
                      )}

                      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={(e) => handleTogglePin(c, e)}
                          title={c.is_pinned ? 'Unpin' : 'Pin'}
                          className={`p-1 rounded hover:bg-canvas-light dark:hover:bg-canvas-dark ${
                            c.is_pinned ? 'text-brand-clay' : 'text-ink-muted'
                          }`}
                        >
                          <Pin className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setRenamingId(c.id);
                            setRenameText(c.title || '');
                          }}
                          title="Rename"
                          className="p-1 rounded text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark"
                        >
                          <Edit3 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleArchiveConv(c, e)}
                          title="Archive"
                          className="p-1 rounded text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark"
                        >
                          <Archive className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleDeleteConv(c, e)}
                          title="Delete"
                          className="p-1 rounded text-ink-muted hover:text-rose-500"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    {c.last_message_preview && (
                      <p className="text-[11px] text-ink-secondary dark:text-ink-secondary-dark line-clamp-1 mt-1">
                        {c.last_message_preview.replace(/[`*_#]/g, '')}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-3xl mx-auto space-y-6 h-full">
          {messages.length === 0 ? (
            <div className="min-h-full flex flex-col justify-center py-8 space-y-6">
              <div className="text-center space-y-2">
                <h2 className="font-display text-2xl font-medium tracking-tight text-ink-primary dark:text-ink-dark">
                  What would you like to work on?
                </h2>
                <p className="text-xs sm:text-[13px] text-ink-secondary dark:text-ink-secondary-dark max-w-md mx-auto leading-relaxed">
                  Ask anything—reason through problems, run Python on datasets, search the web, analyze uploaded documents, or create editable deliverables.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {suggestedStarters.map((starter) => (
                  <button
                    key={starter.title}
                    type="button"
                    onClick={() => executeSend(starter.prompt)}
                    className="p-4 rounded-2xl border border-hairline-light dark:border-hairline-dark bg-canvas-light/65 dark:bg-canvas-dark/60 hover:bg-canvas-light-subtle dark:hover:bg-surface-dark-elevated text-left transition-colors group"
                  >
                    <p className="text-xs font-semibold text-ink-primary dark:text-ink-dark group-hover:text-brand-clay transition-colors">
                      {starter.title}
                    </p>
                    <p className="text-[11.5px] text-ink-secondary dark:text-ink-secondary-dark mt-1 line-clamp-2">
                      {starter.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((msg, idx) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} space-y-1.5 group`}
              >
                <div className="flex items-center gap-2 text-[11px] text-ink-muted px-1">
                  <span>{msg.role === 'user' ? 'You' : 'Lumine'}</span>
                  <span>{msg.timestamp}</span>
                  {msg.modelId && msg.role === 'assistant' && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-canvas-light-subtle dark:bg-surface-dark-elevated">
                      {msg.modelId}
                    </span>
                  )}
                </div>

                {/* User Bubble or Assistant Prose */}
                <div
                  className={`max-w-[92%] sm:max-w-[86%] rounded-2xl px-4 py-3 ${
                    msg.role === 'user'
                      ? 'bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary'
                      : 'bg-canvas-light-subtle/75 dark:bg-surface-dark-elevated/70 border border-hairline-light dark:border-hairline-dark w-full'
                  }`}
                >
                  {/* Attachments Preview */}
                  {msg.attachments && msg.attachments.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-2">
                      {msg.attachments.map((att, aIdx) => (
                        <div key={aIdx} className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-lg bg-black/15 dark:bg-white/10">
                          {att.base64_data && att.mime_type.startsWith('image/') ? (
                            <img
                              src={`data:${att.mime_type};base64,${att.base64_data}`}
                              alt={att.file_name}
                              className="w-8 h-8 rounded object-cover"
                            />
                          ) : (
                            <FileText className="w-3 h-3" />
                          )}
                          <span className="truncate max-w-[160px]">{att.file_name}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Tool Execution Disclosure */}
                  {msg.toolCalls && msg.toolCalls.length > 0 && (
                    <div className="mb-3 space-y-1.5">
                      {msg.toolCalls.map((t, tIdx) => {
                        const tKey = `${msg.id}-${tIdx}`;
                        const isOpen = expandedTools[tKey];
                        return (
                          <div
                            key={tKey}
                            className="rounded-xl border border-hairline-light dark:border-hairline-dark bg-surface-white dark:bg-surface-dark text-xs overflow-hidden"
                          >
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedTools((prev) => ({ ...prev, [tKey]: !prev[tKey] }))
                              }
                              className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-canvas-light-subtle/50 dark:hover:bg-surface-dark-elevated/50"
                            >
                              <span className="inline-flex items-center gap-2 font-medium text-ink-primary dark:text-ink-dark">
                                {getToolIcon(t.tool)}
                                <span>{t.tool}</span>
                                <span className="text-[10.5px] text-ink-muted">· {t.status}</span>
                              </span>
                              {isOpen ? <ChevronDown className="w-3.5 h-3.5 text-ink-muted" /> : <ChevronRight className="w-3.5 h-3.5 text-ink-muted" />}
                            </button>

                            {isOpen && t.details && (
                              <div className="px-3 py-2 border-t border-hairline-light dark:border-hairline-dark bg-canvas-light/60 dark:bg-canvas-dark/60 text-[11px] font-mono overflow-x-auto max-h-56">
                                <pre className="whitespace-pre-wrap">{typeof t.details === 'string' ? t.details : JSON.stringify(t.details, null, 2)}</pre>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Editable User Message vs Rendered Content */}
                  {editingMsgId === msg.id ? (
                    <div className="space-y-2 min-w-[260px]">
                      <textarea
                        value={editingContent}
                        onChange={(e) => setEditingContent(e.target.value)}
                        rows={3}
                        className="w-full p-2 rounded-lg text-xs bg-white text-ink-primary focus:outline-none"
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingMsgId(null)}
                          className="px-2.5 py-1 rounded text-[11px] bg-white/20"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const base = messages.slice(0, idx);
                            const editedTxt = editingContent;
                            setEditingMsgId(null);
                            executeSend(editedTxt, {
                              baseMessages: base,
                              truncateAfterId: msg.id.startsWith('msg-') ? undefined : msg.id,
                            });
                          }}
                          className="px-2.5 py-1 rounded text-[11px] bg-brand-clay text-white font-medium"
                        >
                          Save &amp; resubmit
                        </button>
                      </div>
                    </div>
                  ) : msg.role === 'user' ? (
                    <div className="text-[13.5px] whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                  ) : (
                    <MarkdownRenderer content={msg.content} />
                  )}

                  {/* Verified Citations */}
                  {msg.citations && msg.citations.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-hairline-light dark:border-hairline-dark space-y-1.5">
                      <div className="text-[10.5px] font-semibold text-ink-muted">Sources</div>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.citations.map((c, cIdx) =>
                          c.url ? (
                            <a
                              key={cIdx}
                              href={c.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark text-[11px] text-ink-primary dark:text-ink-dark hover:border-brand-clay transition-colors"
                            >
                              <span className="truncate max-w-[180px]">{c.domain || c.title}</span>
                              <ExternalLink className="w-2.5 h-2.5 text-ink-muted shrink-0" />
                            </a>
                          ) : (
                            <span
                              key={cIdx}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark text-[11px] text-ink-secondary dark:text-ink-secondary-dark"
                            >
                              {c.provenance || c.title}
                            </span>
                          )
                        )}
                      </div>
                    </div>
                  )}

                  {/* Linked Deliverable Card */}
                  {msg.artifactId && (
                    <div className="mt-3 pt-2.5 border-t border-hairline-light dark:border-hairline-dark flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        {getArtifactIcon(msg.artifactType)}
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-ink-primary dark:text-ink-dark truncate">
                            {msg.artifactTitle || 'Workspace Deliverable'}
                          </div>
                          <div className="text-[10.5px] text-ink-muted capitalize">
                            {msg.artifactType || 'Artifact'}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectArtifact?.(msg.artifactId!)}
                        className="px-3 py-1 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-[11px] font-medium inline-flex items-center gap-1 shrink-0"
                      >
                        <span>Open canvas</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Action Toolbar under each message */}
                <div className="flex items-center gap-1.5 px-1 text-[11px] text-ink-muted opacity-85 group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => copyMessage(msg.id, msg.content)}
                    className="p-1 rounded hover:text-ink-primary dark:hover:text-ink-dark inline-flex items-center gap-1"
                    title="Copy"
                  >
                    {copiedId === msg.id ? <Check className="w-3 h-3 text-brand-forest" /> : <Copy className="w-3 h-3" />}
                  </button>

                  {msg.role === 'user' && !isStreaming && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingMsgId(msg.id);
                        setEditingContent(msg.content);
                      }}
                      className="p-1 rounded hover:text-ink-primary dark:hover:text-ink-dark inline-flex items-center gap-1"
                      title="Edit message"
                    >
                      <Edit3 className="w-3 h-3" />
                    </button>
                  )}

                  {msg.role === 'assistant' && !isStreaming && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleRegenerateFromIndex(idx)}
                        className="p-1 rounded hover:text-ink-primary dark:hover:text-ink-dark inline-flex items-center gap-1"
                        title={msg.hasError ? 'Retry' : 'Regenerate'}
                      >
                        <RotateCcw className="w-3 h-3" />
                        {msg.hasError && <span>Retry</span>}
                      </button>
                      <button
                        type="button"
                        onClick={() => speakMessage(msg.content)}
                        className="p-1 rounded hover:text-ink-primary dark:hover:text-ink-dark"
                        title="Read aloud"
                      >
                        <Volume2 className="w-3 h-3" />
                      </button>
                      {conversationId && getAuthToken() && (
                        <button
                          type="button"
                          onClick={() => handleBranchFromMessage(msg.id)}
                          className="p-1 rounded hover:text-ink-primary dark:hover:text-ink-dark"
                          title="Branch conversation here"
                        >
                          <GitFork className="w-3 h-3" />
                        </button>
                      )}
                    </>
                  )}
                </div>

                {/* Follow-up Suggestion Chips */}
                {msg.suggestedFollowups && msg.suggestedFollowups.length > 0 && idx === messages.length - 1 && (
                  <div className="flex flex-wrap gap-1.5 pt-1 max-w-[90%]">
                    {msg.suggestedFollowups.map((followup) => (
                      <button
                        key={followup}
                        type="button"
                        disabled={isStreaming}
                        onClick={() => executeSend(followup)}
                        className="px-3 py-1 rounded-full text-[11px] bg-canvas-light-subtle dark:bg-surface-dark-elevated text-ink-secondary dark:text-ink-secondary-dark border border-hairline-light dark:border-hairline-dark hover:text-ink-primary dark:hover:text-ink-dark transition-colors"
                      >
                        {followup}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}

          {isStreaming && statusNotice && (
            <div className="flex items-center gap-2 text-xs text-ink-secondary dark:text-ink-secondary-dark px-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-brand-clay" />
              <span>{statusNotice}</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Composer Bar with File Upload, Image Preview & Voice Dictation */}
      <div className="p-3 sm:p-4 border-t border-hairline-light dark:border-hairline-dark bg-canvas-light/60 dark:bg-canvas-dark/60 shrink-0">
        <div className="max-w-3xl mx-auto">
          {attachments.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2.5">
              {attachments.map((att, idx) => (
                <div
                  key={`${att.file_name}-${idx}`}
                  className="inline-flex items-center gap-2 px-2.5 py-1 rounded-xl bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong text-xs"
                >
                  {att.base64_data && att.mime_type.startsWith('image/') ? (
                    <ImageIcon className="w-3.5 h-3.5 text-brand-clay" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 text-brand-forest" />
                  )}
                  <span className="truncate max-w-[160px]">{att.file_name}</span>
                  <button
                    type="button"
                    onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                    className="text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              executeSend(inputValue);
            }}
            className="relative rounded-2xl border border-hairline-light-strong dark:border-hairline-dark-strong bg-surface-white dark:bg-surface-dark shadow-card focus-within:border-ink-primary dark:focus-within:border-ink-dark transition-colors"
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
              placeholder="Ask anything, paste code, attach a file, or request a deliverable..."
              className="w-full p-3.5 pr-28 bg-transparent text-xs sm:text-sm text-ink-primary dark:text-ink-dark placeholder-ink-muted focus:outline-none resize-none leading-relaxed overflow-y-hidden"
            />

            <div className="absolute right-2.5 bottom-2.5 flex items-center gap-1">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.docx,.xlsx,.xls,.pptx,.csv,.txt,.md,.json,.py,.ts,.tsx,.js,.sql,image/*,audio/*"
                onChange={handleAttachFiles}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                title="Attach file or image"
                className="p-1.5 rounded-xl text-ink-secondary hover:text-ink-primary dark:hover:text-ink-dark hover:bg-canvas-light-subtle dark:hover:bg-surface-dark-elevated transition-colors"
              >
                {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Paperclip className="w-4 h-4" />}
              </button>

              {speechSupported && (
                <button
                  type="button"
                  onClick={toggleVoiceInput}
                  title={isListening ? 'Stop voice input' : 'Voice dictation'}
                  className={`p-1.5 rounded-xl transition-colors ${
                    isListening
                      ? 'bg-brand-clay text-white'
                      : 'text-ink-secondary hover:text-ink-primary dark:hover:text-ink-dark hover:bg-canvas-light-subtle dark:hover:bg-surface-dark-elevated'
                  }`}
                >
                  <Mic className="w-4 h-4" />
                </button>
              )}

              {isStreaming ? (
                <button
                  type="button"
                  onClick={handleStopGeneration}
                  title="Stop generation"
                  className="p-1.5 rounded-xl bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary transition-colors"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!inputValue.trim()}
                  title="Send message"
                  className="p-1.5 rounded-xl bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary disabled:opacity-30 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </form>

          <div className="mt-2 flex items-center justify-between text-[11px] text-ink-muted px-1">
            <span>Shift+Enter for newline</span>
            {onOpenCredentials ? (
              <button
                type="button"
                onClick={onOpenCredentials}
                className="font-mono truncate max-w-[260px] hover:text-brand-clay transition-colors underline-offset-2 hover:underline"
                title="Manage external model provider credentials"
              >
                {activeRoutingLabel}
              </button>
            ) : (
              <span className="font-mono truncate max-w-[260px]">{activeRoutingLabel}</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

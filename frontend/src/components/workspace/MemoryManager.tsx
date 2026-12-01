'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAuth } from '../../context/AuthContext';
import {
  Brain,
  FileText,
  Trash2,
  Plus,
  Search,
  Upload,
  Check,
  Edit3,
  Mic,
  Loader2,
} from 'lucide-react';

interface MemoryItem {
  id: string;
  category: string;
  content: string;
  project_id?: string | null;
  source: string;
  updated_at: string;
}

interface KnowledgeFileItem {
  id: string;
  file_name: string;
  file_type: string;
  mime_type: string;
  file_size: number;
  status: string;
  extracted_summary: string;
  created_at: string;
}

export const MemoryManager: React.FC<{ projectId?: string | null }> = ({ projectId }) => {
  const { token } = useAuth();
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [files, setFiles] = useState<KnowledgeFileItem[]>([]);
  const [newMemContent, setNewMemContent] = useState('');
  const [newMemCategory, setNewMemCategory] = useState('preference');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHits, setSearchHits] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const loadData = async () => {
    if (!token) return;
    try {
      const [mems, kfiles] = await Promise.all([
        api.get<MemoryItem[]>(`/api/v1/memory${projectId ? `?project_id=${projectId}` : ''}`),
        api.get<KnowledgeFileItem[]>(`/api/v1/files${projectId ? `?project_id=${projectId}` : ''}`),
      ]);
      setMemories(mems || []);
      setFiles(kfiles || []);
    } catch (err) {
      console.error('Failed to load memory/knowledge:', err);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, projectId]);

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemContent.trim() || !token) return;
    try {
      await api.post('/api/v1/memory', {
        content: newMemContent.trim(),
        category: newMemCategory,
        project_id: projectId || null,
      });
      setNewMemContent('');
      loadData();
    } catch (err: any) {
      setStatusNotice(err?.message || 'Could not save memory');
    }
  };

  const handleSaveEdit = async (id: string) => {
    if (!editingText.trim()) return;
    await api.patch(`/api/v1/memory/${id}`, { content: editingText.trim() });
    setEditingId(null);
    loadData();
  };

  const handleDeleteMemory = async (id: string) => {
    await api.delete(`/api/v1/memory/${id}`);
    loadData();
  };

  const handleUploadFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;
    setIsUploading(true);
    setStatusNotice(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      if (projectId) fd.append('project_id', projectId);
      await api.postFormData('/api/v1/files/upload', fd);
      setStatusNotice(`Indexed ${file.name} for retrieval.`);
      await loadData();
    } catch (err: any) {
      setStatusNotice(err?.message || 'Upload failed.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSearchFiles = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim() || !token) return;
    const res = await api.post<{ hits: any[] }>('/api/v1/files/search', {
      query: searchQuery,
      project_id: projectId || null,
    });
    setSearchHits(res.hits || []);
  };

  const handleDeleteFile = async (id: string) => {
    await api.delete(`/api/v1/files/${id}`);
    loadData();
  };

  const handleTranscribe = async (id: string) => {
    setStatusNotice('Running transcription...');
    const res = await api.post<any>(`/api/v1/files/${id}/transcribe`);
    setStatusNotice(res.success ? 'Audio transcribed cleanly.' : res.error || 'Transcription unavailable.');
    await loadData();
  };

  if (!token) {
    return (
      <div className="p-8 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark text-center space-y-2">
        <h2 className="font-display text-lg font-medium text-ink-primary dark:text-ink-dark">
          Sign in to manage persistent Memory &amp; Knowledge
        </h2>
        <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark max-w-md mx-auto">
          Memories, preferences, and uploaded files remain strictly isolated per user account and workspace.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {statusNotice && (
        <div className="px-4 py-2.5 rounded-xl bg-canvas-light-subtle dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark text-xs text-ink-primary dark:text-ink-dark">
          {statusNotice}
        </div>
      )}

      {/* Persistent User & Project Memory */}
      <section className="p-6 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-card space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary dark:text-ink-dark flex items-center gap-2">
              <Brain className="w-4 h-4 text-brand-clay" />
              <span>Memory &amp; Preferences</span>
            </h2>
            <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark mt-0.5">
              Saved facts and formatting preferences retrieved across conversations when relevant.
            </p>
          </div>
          <span className="text-xs text-ink-muted font-tabular">{memories.length} items</span>
        </div>

        <form onSubmit={handleAddMemory} className="flex flex-col sm:flex-row gap-2">
          <select
            value={newMemCategory}
            onChange={(e) => setNewMemCategory(e.target.value)}
            className="px-3 py-2 rounded-xl border border-hairline-light-strong dark:border-hairline-dark-strong bg-canvas-light dark:bg-canvas-dark text-xs"
          >
            <option value="preference">Preference</option>
            <option value="instruction">Instruction</option>
            <option value="project_context">Project Context</option>
            <option value="fact">Fact</option>
          </select>
          <input
            type="text"
            value={newMemContent}
            onChange={(e) => setNewMemContent(e.target.value)}
            placeholder="e.g. Always explain financial metrics alongside assumptions..."
            className="flex-1 px-3.5 py-2 rounded-xl border border-hairline-light-strong dark:border-hairline-dark-strong bg-canvas-light dark:bg-canvas-dark text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs font-medium inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </form>

        <div className="divide-y divide-hairline-light dark:divide-hairline-dark">
          {memories.length === 0 ? (
            <p className="py-4 text-xs text-ink-muted">No saved memories yet. Say &ldquo;Remember that...&rdquo; in chat or add one above.</p>
          ) : (
            memories.map((mem) => (
              <div key={mem.id} className="py-3 flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <span className="text-[10.5px] uppercase tracking-wide font-medium text-brand-clay">
                    {mem.category} · {mem.source}
                  </span>
                  {editingId === mem.id ? (
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="text"
                        value={editingText}
                        onChange={(e) => setEditingText(e.target.value)}
                        className="flex-1 px-2.5 py-1 rounded-lg border border-hairline-light-strong dark:border-hairline-dark-strong bg-canvas-light dark:bg-canvas-dark text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(mem.id)}
                        className="p-1.5 rounded-lg bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-ink-primary dark:text-ink-dark mt-0.5">{mem.content}</p>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(mem.id);
                      setEditingText(mem.content);
                    }}
                    className="p-1.5 text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark"
                    title="Edit memory"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteMemory(mem.id)}
                    className="p-1.5 text-ink-muted hover:text-rose-500"
                    title="Delete memory"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Indexed Knowledge Files & Hybrid Search */}
      <section className="p-6 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-card space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary dark:text-ink-dark flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-forest" />
              <span>Knowledge Files &amp; Hybrid Search</span>
            </h2>
            <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark mt-0.5">
              Upload PDF, DOCX, XLSX, PPTX, CSV, Markdown, code, images, or audio for indexed retrieval.
            </p>
          </div>

          <label className="px-4 py-2 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer btn-tactile">
            {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            <span>{isUploading ? 'Indexing...' : 'Upload file'}</span>
            <input type="file" onChange={handleUploadFile} className="hidden" />
          </label>
        </div>

        <form onSubmit={handleSearchFiles} className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search across your uploaded files..."
            className="flex-1 px-3.5 py-2 rounded-xl border border-hairline-light-strong dark:border-hairline-dark-strong bg-canvas-light dark:bg-canvas-dark text-xs"
          />
          <button
            type="submit"
            className="px-4 py-2 rounded-xl border border-hairline-light-strong dark:border-hairline-dark-strong text-xs font-medium inline-flex items-center gap-1.5"
          >
            <Search className="w-3.5 h-3.5" />
            <span>Search</span>
          </button>
        </form>

        {searchHits.length > 0 && (
          <div className="p-4 rounded-xl bg-canvas-light-subtle dark:bg-canvas-dark space-y-2.5">
            <div className="text-[11px] font-semibold text-ink-muted">Top retrieved matches</div>
            {searchHits.map((h, i) => (
              <div key={i} className="text-xs border-l-2 border-brand-forest pl-3">
                <div className="font-medium text-ink-primary dark:text-ink-dark">
                  {h.provenance} <span className="text-ink-muted">({h.score})</span>
                </div>
                <p className="text-ink-secondary dark:text-ink-secondary-dark mt-0.5 line-clamp-3">{h.content}</p>
              </div>
            ))}
          </div>
        )}

        <div className="divide-y divide-hairline-light dark:divide-hairline-dark">
          {files.length === 0 ? (
            <p className="py-4 text-xs text-ink-muted">No files indexed yet.</p>
          ) : (
            files.map((f) => (
              <div key={f.id} className="py-3 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="text-xs font-medium text-ink-primary dark:text-ink-dark truncate">
                    {f.file_name}{' '}
                    <span className="text-[10.5px] text-ink-muted font-normal">
                      · {f.file_type.toUpperCase()} · {(f.file_size / 1024).toFixed(1)} KB · {f.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-ink-secondary dark:text-ink-secondary-dark truncate mt-0.5">
                    {f.extracted_summary}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {f.file_type === 'audio' && (
                    <button
                      type="button"
                      onClick={() => handleTranscribe(f.id)}
                      className="px-2.5 py-1 rounded-lg border border-hairline-light-strong dark:border-hairline-dark-strong text-[11px] inline-flex items-center gap-1"
                    >
                      <Mic className="w-3 h-3" />
                      <span>Transcribe</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteFile(f.id)}
                    className="p-1.5 text-ink-muted hover:text-rose-500"
                    title="Delete file"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};

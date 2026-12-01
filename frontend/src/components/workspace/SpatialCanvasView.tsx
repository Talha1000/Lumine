'use client';

import React, { useState, useEffect } from 'react';
import { api, getAuthToken } from '../../lib/api';
import {
  FileText,
  Presentation,
  Table,
  GitBranch,
  Plus,
  Trash2,
  Check,
  Circle,
  ArrowUpRight,
  MessageSquare,
} from 'lucide-react';

interface SpatialCanvasViewProps {
  industryId: string;
  onOpenStudio?: (tabId: string) => void;
  onSendToConversation?: (prompt: string) => void;
  onSelectArtifact?: (artifactId: string) => void;
}

interface CanvasNote {
  id: string;
  text: string;
}

interface CanvasTask {
  id: string;
  text: string;
  done: boolean;
}

export const SpatialCanvasView: React.FC<SpatialCanvasViewProps> = ({
  onOpenStudio,
  onSendToConversation,
  onSelectArtifact,
}) => {
  const [artifacts, setArtifacts] = useState<any[]>([]);
  const [files, setFiles] = useState<any[]>([]);
  const [notes, setNotes] = useState<CanvasNote[]>([
    { id: 'n1', text: 'Pin key assumptions, documents, and next actions on this board as you work with Lumine.' },
  ]);
  const [newNoteText, setNewNoteText] = useState('');
  const [tasks, setTasks] = useState<CanvasTask[]>([
    { id: 't1', text: 'Upload source documents or CSVs to ground responses', done: false },
    { id: 't2', text: 'Draft deliverable or run Python analysis in Assistant', done: false },
  ]);
  const [newTaskText, setNewTaskText] = useState('');

  useEffect(() => {
    try {
      const savedNotes = localStorage.getItem('lumine_canvas_notes');
      const savedTasks = localStorage.getItem('lumine_canvas_tasks');
      if (savedNotes) setNotes(JSON.parse(savedNotes));
      if (savedTasks) setTasks(JSON.parse(savedTasks));
    } catch {}

    const token = getAuthToken();
    if (token) {
      api.get<any[]>('/api/v1/artifacts').then((d) => setArtifacts(d || [])).catch(() => {});
      api.get<any[]>('/api/v1/files').then((d) => setFiles(d || [])).catch(() => {});
    }
  }, []);

  const persistNotes = (next: CanvasNote[]) => {
    setNotes(next);
    try { localStorage.setItem('lumine_canvas_notes', JSON.stringify(next)); } catch {}
  };

  const persistTasks = (next: CanvasTask[]) => {
    setTasks(next);
    try { localStorage.setItem('lumine_canvas_tasks', JSON.stringify(next)); } catch {}
  };

  const addNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    persistNotes([{ id: `n-${Date.now()}`, text: newNoteText.trim() }, ...notes]);
    setNewNoteText('');
  };

  const addTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    persistTasks([...tasks, { id: `t-${Date.now()}`, text: newTaskText.trim(), done: false }]);
    setNewTaskText('');
  };

  const getArtifactIcon = (type: string) => {
    if (type === 'presentation') return <Presentation className="w-4 h-4 text-brand-clay" />;
    if (type === 'spreadsheet') return <Table className="w-4 h-4 text-brand-forest" />;
    if (type === 'diagram') return <GitBranch className="w-4 h-4 text-brand-clay" />;
    return <FileText className="w-4 h-4 text-ink-primary dark:text-ink-dark" />;
  };

  return (
    <div className="flex-1 bg-canvas-light dark:bg-canvas-dark bg-spatial-grid overflow-y-auto p-5 sm:p-8 lg:p-10">
      <div className="max-w-[1180px] mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-hairline-light dark:border-hairline-dark">
          <div>
            <h2 className="font-display text-xl sm:text-2xl font-medium tracking-tight text-ink-primary dark:text-ink-dark">
              Spatial work board
            </h2>
            <p className="text-xs sm:text-[13px] text-ink-secondary dark:text-ink-secondary-dark mt-1">
              Organize your working notes, tasks, uploaded files, and generated deliverables in one view.
            </p>
          </div>

          {onSendToConversation && (
            <button
              type="button"
              onClick={() => onSendToConversation('')}
              className="px-4 py-2 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs font-medium inline-flex items-center gap-1.5 btn-tactile self-start"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Return to Assistant</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Scratchpad Notes & Task Plan (5 cols) */}
          <div className="lg:col-span-5 space-y-6">
            {/* Scratchpad Notes */}
            <div className="p-5 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-card space-y-4">
              <h3 className="text-xs font-semibold text-ink-primary dark:text-ink-dark">Workspace notes</h3>

              <form onSubmit={addNote} className="flex gap-2">
                <input
                  type="text"
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  placeholder="Jot down a note, assumption, or question..."
                  className="flex-1 px-3 py-1.5 rounded-xl border border-hairline-light-strong dark:border-hairline-dark-strong bg-canvas-light dark:bg-canvas-dark text-xs"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>

              <div className="space-y-2.5">
                {notes.map((n) => (
                  <div
                    key={n.id}
                    className="p-3.5 rounded-xl bg-canvas-light-subtle/80 dark:bg-surface-dark-elevated border-l-2 border-l-brand-clay text-xs text-ink-primary dark:text-ink-dark flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1.5">
                      <p className="leading-relaxed">{n.text}</p>
                      {onSendToConversation && (
                        <button
                          type="button"
                          onClick={() => onSendToConversation(n.text)}
                          className="text-[11px] text-brand-clay hover:underline inline-flex items-center gap-1"
                        >
                          <span>Ask assistant</span>
                          <ArrowUpRight className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => persistNotes(notes.filter((x) => x.id !== n.id))}
                      className="text-ink-muted hover:text-rose-500 shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Plan Checklist */}
            <div className="p-5 rounded-2xl bg-[#181A1E] text-[#F4F4F2] shadow-float space-y-4">
              <h3 className="text-xs font-medium text-[#A1A5AC]">Action plan</h3>
              <form onSubmit={addTask} className="flex gap-2">
                <input
                  type="text"
                  value={newTaskText}
                  onChange={(e) => setNewTaskText(e.target.value)}
                  placeholder="Add task..."
                  className="flex-1 px-3 py-1.5 rounded-xl bg-white/10 text-xs text-white placeholder-white/40 focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-xl bg-white text-[#121315] text-xs font-medium"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </form>
              <div className="space-y-2 text-xs">
                {tasks.map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => persistTasks(tasks.map((x) => (x.id === t.id ? { ...x, done: !x.done } : x)))}
                      className="flex items-center gap-2 text-left flex-1 min-w-0"
                    >
                      {t.done ? (
                        <span className="w-4 h-4 rounded-full bg-white text-[#121315] inline-flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5 stroke-[3]" />
                        </span>
                      ) : (
                        <Circle className="w-4 h-4 text-[#6F737B] shrink-0" />
                      )}
                      <span className={`truncate ${t.done ? 'line-through text-[#8D9199]' : ''}`}>{t.text}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => persistTasks(tasks.filter((x) => x.id !== t.id))}
                      className="text-[#6F737B] hover:text-rose-400 shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Live Artifacts, Indexed Files & Deliverable Studios (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Real Generated Artifacts */}
            <div className="p-6 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-card space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-ink-primary dark:text-ink-dark">Saved deliverables &amp; artifacts</h3>
                <span className="text-[11px] text-ink-muted font-tabular">{artifacts.length} items</span>
              </div>

              {artifacts.length === 0 ? (
                <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark py-3">
                  No saved artifacts yet. Ask the assistant to build a document, spreadsheet, deck, or diagram—or open a dedicated studio below.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {artifacts.slice(0, 6).map((a) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => onSelectArtifact?.(a.id)}
                      className="p-3.5 rounded-xl border border-hairline-light dark:border-hairline-dark bg-canvas-light/60 dark:bg-canvas-dark/60 hover:border-brand-clay text-left transition-colors flex items-start gap-2.5"
                    >
                      <div className="mt-0.5 shrink-0">{getArtifactIcon(a.artifact_type)}</div>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-ink-primary dark:text-ink-dark truncate">{a.title}</div>
                        <div className="text-[10.5px] text-ink-muted capitalize mt-0.5">
                          {a.artifact_type} · v{a.version}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {onOpenStudio && (
                <div className="pt-3 border-t border-hairline-light dark:border-hairline-dark flex flex-wrap gap-2">
                  {[
                    { id: 'docs', label: 'Document Studio' },
                    { id: 'decks', label: 'Presentations' },
                    { id: 'sheets', label: 'Financial Models' },
                    { id: 'diagrams', label: 'Diagrams' },
                    { id: 'analyzer', label: 'CSV Analyzer' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => onOpenStudio(s.id)}
                      className="px-3 py-1.5 rounded-full border border-hairline-light-strong dark:border-hairline-dark-strong text-[11px] font-medium hover:bg-canvas-light-subtle dark:hover:bg-surface-dark-elevated transition-colors"
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Uploaded Files Quick Shelf */}
            <div className="p-6 rounded-2xl bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark shadow-card space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-ink-primary dark:text-ink-dark">Indexed workspace files</h3>
                {onOpenStudio && (
                  <button
                    type="button"
                    onClick={() => onOpenStudio('memory')}
                    className="text-[11px] font-medium text-brand-clay hover:underline"
                  >
                    Manage files &amp; memory →
                  </button>
                )}
              </div>

              {files.length === 0 ? (
                <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark">
                  Attach PDFs, spreadsheets, Word docs, code, or images directly in the Assistant composer or in Memory &amp; Knowledge.
                </p>
              ) : (
                <div className="space-y-2">
                  {files.slice(0, 5).map((f) => (
                    <div
                      key={f.id}
                      className="px-3.5 py-2.5 rounded-xl bg-canvas-light-subtle/70 dark:bg-surface-dark-elevated flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-ink-primary dark:text-ink-dark truncate">{f.file_name}</div>
                        <div className="text-[10.5px] text-ink-muted truncate">{f.extracted_summary}</div>
                      </div>
                      {onSendToConversation && (
                        <button
                          type="button"
                          onClick={() => onSendToConversation(`Summarize the key findings in "${f.file_name}"`)}
                          className="text-[11px] font-medium text-ink-primary dark:text-ink-dark hover:text-brand-clay shrink-0"
                        >
                          Query →
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

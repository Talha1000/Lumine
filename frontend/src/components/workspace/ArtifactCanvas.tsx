'use client';

import React, { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { MermaidViewer } from '../ui/MermaidViewer';
import {
  FileText,
  Presentation,
  Table,
  GitBranch,
  BarChart3,
  Download,
  History,
  Maximize2,
  Minimize2,
  X,
  Edit3,
  Check,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  ZoomIn,
  ZoomOut,
  ExternalLink,
  Layers,
  Sparkles,
  Info,
  Loader2,
  Save
} from 'lucide-react';

export interface ArtifactData {
  id: string;
  title: string;
  artifact_type: 'document' | 'presentation' | 'spreadsheet' | 'diagram' | 'chart' | 'research';
  version: number;
  structured_content: any;
  content_markdown: string;
  source_references?: any[];
  meta_info?: any;
  created_at?: string;
  updated_at?: string;
}

export interface ArtifactVersionItem {
  id: string;
  version_number: number;
  title: string;
  change_summary?: string;
  created_at: string;
}

interface ArtifactCanvasProps {
  artifact: ArtifactData | null;
  onClose?: () => void;
  onUpdateArtifact?: (updated: ArtifactData) => void;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

export const ArtifactCanvas: React.FC<ArtifactCanvasProps> = ({
  artifact,
  onClose,
  onUpdateArtifact,
  isFullscreen = false,
  onToggleFullscreen
}) => {
  const [currentArtifact, setCurrentArtifact] = useState<ArtifactData | null>(artifact);
  const [isEditing, setIsEditing] = useState(false);
  const [editedMarkdown, setEditedMarkdown] = useState('');
  const [editedTitle, setEditedTitle] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Version History Drawer
  const [showHistory, setShowHistory] = useState(false);
  const [versions, setVersions] = useState<ArtifactVersionItem[]>([]);
  const [isLoadingVersions, setIsLoadingVersions] = useState(false);

  // Presentation Active Slide
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  // Diagram Zoom
  const [zoomLevel, setZoomLevel] = useState(1);

  // Export Loading States
  const [isExporting, setIsExporting] = useState<string | null>(null);

  useEffect(() => {
    setCurrentArtifact(artifact);
    if (artifact) {
      setEditedMarkdown(artifact.content_markdown || '');
      setEditedTitle(artifact.title || '');
      setCurrentSlideIndex(0);
      setZoomLevel(1);
    }
  }, [artifact]);

  if (!currentArtifact) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-canvas-light dark:bg-canvas-dark bg-spatial-grid">
        <div className="max-w-xs space-y-3 bg-surface-white/90 dark:bg-surface-dark/90 backdrop-blur-md p-6 rounded-2xl border border-hairline-light dark:border-hairline-dark shadow-card">
          <div className="w-10 h-10 rounded-xl bg-canvas-light-subtle dark:bg-surface-dark-elevated flex items-center justify-center mx-auto text-ink-secondary dark:text-ink-secondary-dark">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-medium text-ink-primary dark:text-ink-dark">
            Artifact canvas
          </h3>
          <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
            Generated documents, presentations, financial models, and diagrams appear here for inline editing and export.
          </p>
        </div>
      </div>
    );
  }

  const handleFetchVersions = async () => {
    if (!currentArtifact?.id) return;
    setIsLoadingVersions(true);
    try {
      const data = await api.get<ArtifactVersionItem[]>(`/api/v1/artifacts/${currentArtifact.id}/versions`);
      setVersions(data);
    } catch (err) {
      console.error('Failed to fetch versions:', err);
    } finally {
      setIsLoadingVersions(false);
    }
  };

  const handleRevertVersion = async (targetVersion: number) => {
    if (!currentArtifact?.id) return;
    setIsLoadingVersions(true);
    try {
      const updated = await api.post<ArtifactData>(`/api/v1/artifacts/${currentArtifact.id}/revert/${targetVersion}`);
      setCurrentArtifact(updated);
      setEditedMarkdown(updated.content_markdown || '');
      setEditedTitle(updated.title || '');
      setShowHistory(false);
      if (onUpdateArtifact) onUpdateArtifact(updated);
    } catch (err) {
      console.error('Revert failed:', err);
    } finally {
      setIsLoadingVersions(false);
    }
  };

  const handleSaveEdits = async () => {
    if (!currentArtifact?.id) return;
    setIsSaving(true);
    try {
      const updatedStructuredContent = { ...(currentArtifact.structured_content || {}) };
      if (currentArtifact.artifact_type === 'diagram') {
        updatedStructuredContent.mermaid_code = editedMarkdown;
      } else if (currentArtifact.artifact_type === 'document' || currentArtifact.artifact_type === 'research') {
        const sections = editedMarkdown.split(/^##\s+/m).filter(Boolean).map((block, idx) => {
          const lines = block.trim().split('\n');
          const heading = lines[0] || `Section ${idx + 1}`;
          const content = lines.slice(1).join('\n').trim();
          return { heading, content, key_points: [] };
        });
        if (sections.length > 0) {
          updatedStructuredContent.sections = sections;
        }
      }

      const updated = await api.put<ArtifactData>(`/api/v1/artifacts/${currentArtifact.id}`, {
        title: editedTitle,
        content_markdown: editedMarkdown,
        structured_content: updatedStructuredContent,
        change_summary: `Direct user edit in canvas`
      });

      setCurrentArtifact(updated);
      setIsEditing(false);
      if (onUpdateArtifact) onUpdateArtifact(updated);
    } catch (err) {
      console.error('Failed to save edits:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const triggerDownload = (url: string, filename: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExport = async (format: 'docx' | 'pptx' | 'xlsx' | 'pdf' | 'svg') => {
    if (!currentArtifact) return;

    if (format === 'svg') {
      const svgElem = document.querySelector('#artifact-diagram-canvas svg') || document.querySelector('.mermaid-container svg');
      if (svgElem) {
        const svgData = new XMLSerializer().serializeToString(svgElem);
        const blob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        triggerDownload(url, `${currentArtifact.title.toLowerCase().replace(/\s+/g, '_')}.svg`);
        return;
      }
      const svgCode = currentArtifact.structured_content?.svg_code;
      if (svgCode) {
        const blob = new Blob([svgCode], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        triggerDownload(url, `${currentArtifact.title.toLowerCase().replace(/\s+/g, '_')}.svg`);
        return;
      }
      return;
    }

    setIsExporting(format);
    try {
      let endpoint = `/api/v1/export/${format}`;
      let body: any = {};

      if (format === 'docx' || format === 'pdf') {
        const sections = currentArtifact.structured_content?.sections || [
          {
            heading: 'Summary',
            content: currentArtifact.content_markdown || 'No content',
            key_points: []
          }
        ];
        body = {
          title: currentArtifact.title,
          sections,
          disclaimer: currentArtifact.structured_content?.assumptions_and_disclaimers || ''
        };
      } else if (format === 'pptx') {
        const slides = currentArtifact.structured_content?.slides || [
          {
            slide_number: 1,
            title: currentArtifact.title,
            bullet_points: ['Key strategic initiative'],
            visual_idea: 'High impact cover image',
            speaker_notes: 'Welcome stakeholders'
          }
        ];
        body = {
          topic: currentArtifact.title,
          slides,
          deck_type: 'pitch_deck'
        };
      } else if (format === 'xlsx') {
        const rawSheets = currentArtifact.structured_content?.sheets || [
          {
            sheet_name: 'Data',
            headers: currentArtifact.structured_content?.headers || currentArtifact.structured_content?.columns || ['Metric', 'Value'],
            rows: currentArtifact.structured_content?.rows || [['Generated', new Date().toISOString()]]
          }
        ];
        const sheets = rawSheets.map((s: any, i: number) => ({
          sheet_name: s.sheet_name || s.name || `Sheet ${i + 1}`,
          headers: s.headers || s.columns || [],
          rows: s.rows || []
        }));
        body = {
          title: currentArtifact.title,
          sheets
        };
      }

      const data = await api.post<any>(endpoint, body);
      if (data && data.download_url) {
        triggerDownload(data.download_url, data.file_name);
      }
    } catch (err) {
      console.error(`Export ${format} error:`, err);
    } finally {
      setIsExporting(null);
    }
  };

  const getArtifactIcon = (type: string) => {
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

  // Polymorphic Renderers
  const renderDocument = () => {
    const sc = currentArtifact.structured_content;
    const sections = sc?.sections;

    return (
      <div className="max-w-3xl mx-auto py-6 sm:py-8 px-4 sm:px-6 space-y-6">
        {/* Document Header */}
        <div className="border-b border-neutral-200 dark:border-neutral-800 pb-4">
          <div className="text-[11px] font-mono tracking-wider uppercase text-blue-600 dark:text-blue-400">
            {sc?.document_type ? sc.document_type.replace(/_/g, ' ') : 'Executive Brief'}
          </div>
          <h1
            contentEditable={true}
            suppressContentEditableWarning={true}
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-neutral-900 dark:text-white mt-1 outline-none focus:ring-1 focus:ring-blue-500/50 rounded-sm"
          >
            {currentArtifact.title}
          </h1>
          {sc?.executive_summary && (
            <div
              contentEditable={true}
              suppressContentEditableWarning={true}
              className="mt-4 p-4 rounded-xl bg-blue-50/60 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/30 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed outline-none focus:ring-1 focus:ring-blue-500/50 rounded-sm"
            >
              <span className="font-semibold block mb-1 text-blue-900 dark:text-blue-300">Executive Summary</span>
              {sc.executive_summary}
            </div>
          )}
        </div>

        {/* Structured Sections */}
        {sections && sections.length > 0 ? (
          <div className="space-y-6">
            {sections.map((sec: any, idx: number) => (
              <div key={idx} className="space-y-2">
                <h2
                  contentEditable={true}
                  suppressContentEditableWarning={true}
                  className="text-base sm:text-lg font-medium text-neutral-900 dark:text-neutral-100 outline-none focus:ring-1 focus:ring-blue-500/50 rounded-sm"
                >
                  {sec.heading}
                </h2>
                <p
                  contentEditable={true}
                  suppressContentEditableWarning={true}
                  className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-wrap outline-none focus:ring-1 focus:ring-blue-500/50 rounded-sm"
                >
                  {sec.content}
                </p>
                {sec.key_points && sec.key_points.length > 0 && (
                  <ul className="list-disc list-inside space-y-1 pl-1 text-xs sm:text-sm text-neutral-600 dark:text-neutral-400">
                    {sec.key_points.map((pt: string, pIdx: number) => (
                      <li
                        key={pIdx}
                        contentEditable={true}
                        suppressContentEditableWarning={true}
                        className="outline-none focus:ring-1 focus:ring-blue-500/50 rounded-sm"
                      >
                        {pt}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div
            contentEditable={true}
            suppressContentEditableWarning={true}
            className="prose dark:prose-invert max-w-none text-xs sm:text-sm whitespace-pre-wrap leading-relaxed text-neutral-800 dark:text-neutral-200 outline-none focus:ring-1 focus:ring-blue-500/50 rounded-sm"
          >
            {currentArtifact.content_markdown}
          </div>
        )}

        {/* Source References */}
        {currentArtifact.source_references && currentArtifact.source_references.length > 0 && (
          <div className="mt-8 pt-6 border-t border-neutral-200 dark:border-neutral-800">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-2">
              Verified Source References
            </h3>
            <div className="space-y-2">
              {currentArtifact.source_references.map((ref: any, rIdx: number) => (
                <div
                  key={rIdx}
                  className="p-3 rounded-lg bg-neutral-50 dark:bg-neutral-900 border border-neutral-200/70 dark:border-neutral-800 text-xs flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-neutral-900 dark:text-white">{ref.title}</p>
                    <p className="text-[11px] text-neutral-500">{ref.source} • Verified {ref.date || '2026'}</p>
                  </div>
                  {ref.url && (
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 hover:text-blue-600 flex items-center gap-1 text-[11px]"
                    >
                      <span>Source</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderPresentation = () => {
    const slides = currentArtifact.structured_content?.slides || [];
    if (slides.length === 0) {
      return (
        <div className="p-8 text-center text-xs text-neutral-400">
          No slides found in this presentation artifact.
        </div>
      );
    }

    const activeSlide = slides[currentSlideIndex] || slides[0];

    return (
      <div className="h-full flex flex-col p-4 sm:p-6 space-y-4">
        {/* Slide Stage Canvas */}
        <div className="flex-1 min-h-[360px] bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-xs relative overflow-hidden">
          
          <div className="flex items-center justify-between text-xs text-neutral-400">
            <span className="font-mono uppercase font-semibold text-amber-500 tracking-wider">
              Slide {currentSlideIndex + 1} of {slides.length}
            </span>
            <span className="text-[11px] text-neutral-400 font-mono">16:9 Presentation Format</span>
          </div>

          <div className="my-auto max-w-2xl space-y-4">
            <h2 className="text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white tracking-tight">
              {activeSlide.title}
            </h2>

            {activeSlide.bullet_points && activeSlide.bullet_points.length > 0 && (
              <ul className="space-y-2.5">
                {activeSlide.bullet_points.map((bullet: string, bIdx: number) => (
                  <li key={bIdx} className="flex items-start gap-2.5 text-sm sm:text-base text-neutral-700 dark:text-neutral-300">
                    <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-2 shrink-0" />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Visual Idea & Speaker Notes Bar */}
          <div className="pt-4 border-t border-neutral-100 dark:border-neutral-800/80 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {activeSlide.visual_idea && (
              <div className="p-2.5 rounded-xl bg-neutral-50 dark:bg-neutral-950/60 border border-neutral-200/60 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400">
                <span className="font-semibold block text-[10px] uppercase text-neutral-400 mb-0.5">Visual Layout</span>
                {activeSlide.visual_idea}
              </div>
            )}
            {activeSlide.speaker_notes && (
              <div className="p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/30 text-neutral-700 dark:text-neutral-300">
                <span className="font-semibold block text-[10px] uppercase text-amber-600 dark:text-amber-400 mb-0.5">Speaker Notes</span>
                {activeSlide.speaker_notes}
              </div>
            )}
          </div>
        </div>

        {/* Slide Carousel Thumbnails & Navigation */}
        <div className="flex items-center justify-between gap-3 bg-neutral-50 dark:bg-neutral-950/60 p-2.5 rounded-xl border border-neutral-200/60 dark:border-neutral-800">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setCurrentSlideIndex(Math.max(0, currentSlideIndex - 1))}
              disabled={currentSlideIndex === 0}
              className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-30 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentSlideIndex(Math.min(slides.length - 1, currentSlideIndex + 1))}
              disabled={currentSlideIndex === slides.length - 1}
              className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 disabled:opacity-30 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Slide Pill Thumbnails */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-1">
            {slides.map((s: any, idx: number) => (
              <button
                key={idx}
                onClick={() => setCurrentSlideIndex(idx)}
                className={`px-3 py-1 rounded-lg text-xs font-mono font-medium transition-all ${
                  currentSlideIndex === idx
                    ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950 shadow-xs'
                    : 'bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="text-xs text-neutral-500 font-mono">
            {currentSlideIndex + 1} / {slides.length}
          </div>
        </div>
      </div>
    );
  };

  const renderSpreadsheet = () => {
    const sc = currentArtifact.structured_content;
    const sheets = sc?.sheets || [];
    const activeSheet = sheets[0] || sc || {};
    const columns: string[] = activeSheet.columns || activeSheet.headers || sc?.headers || sc?.columns || [];
    const rows: any[][] = activeSheet.rows || sc?.rows || [];
    const summaryMetrics = sc?.summary_metrics || sc?.metrics || sc?.key_metrics || {};

    return (
      <div className="p-4 sm:p-6 space-y-4">
        {/* Metric Highlights */}
        {Object.keys(summaryMetrics).length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {Object.entries(summaryMetrics).map(([key, val], idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs"
              >
                <p className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400 truncate">
                  {key.replace(/_/g, ' ')}
                </p>
                <p className="text-base sm:text-lg font-bold font-mono text-neutral-900 dark:text-white mt-0.5">
                  {String(val)}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* Data Grid Table */}
        <div className="bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl overflow-hidden shadow-xs">
          <div className="px-4 py-3 border-b border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between bg-neutral-50/50 dark:bg-neutral-950/40">
            <span className="text-xs font-semibold text-neutral-800 dark:text-neutral-200 uppercase tracking-wider">
              {activeSheet.name || 'Financial Projection Model'}
            </span>
            <span className="text-[11px] text-neutral-400 font-mono">
              {rows.length} rows × {columns.length} columns
            </span>
          </div>

          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full min-w-[720px] text-left border-collapse text-xs">
              <thead className="bg-neutral-100/70 dark:bg-neutral-800/60 sticky top-0 border-b border-neutral-200 dark:border-neutral-700">
                <tr>
                  {columns.map((col: string, cIdx: number) => (
                    <th
                      key={cIdx}
                      className="px-4 py-2.5 font-semibold text-neutral-700 dark:text-neutral-300 font-mono tracking-wide border-r border-neutral-200/50 dark:border-neutral-700/50 last:border-r-0 min-w-[130px]"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200/60 dark:divide-neutral-800">
                {rows.map((row: any[], rIdx: number) => (
                  <tr
                    key={rIdx}
                    className="hover:bg-neutral-50 dark:hover:bg-neutral-800/40 transition-colors"
                  >
                    {row.map((cell: any, cIdx: number) => (
                      <td
                        key={cIdx}
                        className="px-4 py-2 font-mono text-neutral-800 dark:text-neutral-200 border-r border-neutral-200/40 dark:border-neutral-800/60 last:border-r-0 whitespace-nowrap min-w-[130px]"
                      >
                        {String(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  const renderDiagram = () => {
    const sc = currentArtifact.structured_content;
    const mermaidCode = sc?.mermaid_code || (
      currentArtifact.content_markdown && 
      (currentArtifact.content_markdown.includes('graph') || 
       currentArtifact.content_markdown.includes('flowchart') || 
       currentArtifact.content_markdown.includes('sequenceDiagram') ||
       currentArtifact.content_markdown.includes('stateDiagram') ||
       currentArtifact.content_markdown.includes('classDiagram'))
        ? currentArtifact.content_markdown
        : null
    );
    const svgCode = sc?.svg_code;

    return (
      <div className="h-full flex flex-col p-4 sm:p-6 space-y-3">
        {/* Diagram Zoom & Canvas Controls */}
        <div className="flex items-center justify-between bg-neutral-50 dark:bg-neutral-950 p-2 rounded-xl border border-neutral-200 dark:border-neutral-800">
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.15))}
              className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs"
              title="Zoom out"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-xs font-mono text-neutral-500 px-1">
              {Math.round(zoomLevel * 100)}%
            </span>
            <button
              onClick={() => setZoomLevel(Math.min(2.5, zoomLevel + 0.15))}
              className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs"
              title="Zoom in"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setZoomLevel(1)}
              className="px-2 py-1 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-[11px] text-neutral-600 dark:text-neutral-400"
            >
              Reset
            </button>
          </div>

          <span className="text-xs text-neutral-400 font-mono capitalize">
            {sc?.diagram_type || 'Architecture Map'}
          </span>
        </div>

        {/* Diagram Stage */}
        <div 
          id="artifact-diagram-canvas"
          className="flex-1 min-h-[400px] bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 rounded-2xl p-6 flex items-center justify-center overflow-auto shadow-xs"
        >
          {mermaidCode ? (
            <div
              style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center' }}
              className="transition-transform duration-150 w-full flex justify-center"
            >
              <MermaidViewer code={mermaidCode} className="w-full max-w-3xl" />
            </div>
          ) : svgCode ? (
            <div
              style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center' }}
              className="transition-transform duration-150"
              dangerouslySetInnerHTML={{ __html: svgCode }}
            />
          ) : (
            <div className="text-xs text-neutral-400">
              No diagram definition available.
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-canvas-light/40 dark:bg-canvas-dark/40 border-l border-hairline-light dark:border-hairline-dark relative">
      
      {/* Canvas Top Bar */}
      <div className="h-12 px-4 border-b border-hairline-light dark:border-hairline-dark flex items-center justify-between bg-surface-white/80 dark:bg-surface-dark/80 backdrop-blur-xs shrink-0">
        
        {/* Title and Type Badge */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 shrink-0">
            {getArtifactIcon(currentArtifact.artifact_type)}
          </div>
          
          <div className="min-w-0">
            <h2 className="text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white truncate">
              {currentArtifact.title}
            </h2>
            <div className="flex items-center gap-2 text-[10px] text-neutral-400">
              <span className="capitalize">{currentArtifact.artifact_type}</span>
              <span>•</span>
              <button
                onClick={() => {
                  setShowHistory(!showHistory);
                  if (!showHistory) handleFetchVersions();
                }}
                className="hover:underline flex items-center gap-0.5 text-neutral-600 dark:text-neutral-300 font-medium"
              >
                <span>v{currentArtifact.version || 1}</span>
                <History className="w-2.5 h-2.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-1.5">
          
          {/* Edit / Preview Toggle */}
          <button
            onClick={() => setIsEditing(!isEditing)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center gap-1.5 ${
              isEditing
                ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-950'
                : 'bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-300'
            }`}
          >
            {isEditing ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Editing</span>
              </>
            ) : (
              <>
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit</span>
              </>
            )}
          </button>

          {/* Genuine Office Export Dropdown */}
          <div className="relative group">
            <button
              className="px-2.5 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5"
            >
              {isExporting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span>Export</span>
            </button>

            {/* Dropdown Menu */}
            <div className="absolute right-0 top-full mt-1 w-44 rounded-xl bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 shadow-lg p-1.5 hidden group-hover:block z-40">
              {currentArtifact.artifact_type === 'document' || currentArtifact.artifact_type === 'research' ? (
                <>
                  <button
                    onClick={() => handleExport('docx')}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-between text-neutral-800 dark:text-neutral-200"
                  >
                    <span>Word (.docx)</span>
                    <span className="text-[10px] text-neutral-400">Word</span>
                  </button>
                  <button
                    onClick={() => handleExport('pdf')}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-between text-neutral-800 dark:text-neutral-200"
                  >
                    <span>PDF Document (.pdf)</span>
                    <span className="text-[10px] text-neutral-400">PDF</span>
                  </button>
                </>
              ) : currentArtifact.artifact_type === 'presentation' ? (
                <>
                  <button
                    onClick={() => handleExport('pptx')}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-between text-neutral-800 dark:text-neutral-200"
                  >
                    <span>PowerPoint (.pptx)</span>
                    <span className="text-[10px] text-neutral-400">Office</span>
                  </button>
                  <button
                    onClick={() => handleExport('pdf')}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-between text-neutral-800 dark:text-neutral-200"
                  >
                    <span>PDF Slides (.pdf)</span>
                    <span className="text-[10px] text-neutral-400">PDF</span>
                  </button>
                </>
              ) : currentArtifact.artifact_type === 'spreadsheet' ? (
                <button
                  onClick={() => handleExport('xlsx')}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-between text-neutral-800 dark:text-neutral-200"
                >
                  <span>Excel Workbook (.xlsx)</span>
                  <span className="text-[10px] text-neutral-400">Excel</span>
                </button>
              ) : (
                <button
                  onClick={() => handleExport('svg')}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center justify-between text-neutral-800 dark:text-neutral-200"
                >
                  <span>Vector Graphics (.svg)</span>
                  <span className="text-[10px] text-neutral-400">SVG</span>
                </button>
              )}
            </div>
          </div>

          {/* Fullscreen Toggle */}
          {onToggleFullscreen && (
            <button
              onClick={onToggleFullscreen}
              className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-800 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Canvas'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}

          {/* Close Canvas */}
          {onClose && (
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-500 hover:text-neutral-800 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors"
              title="Close Canvas"
            >
              <X className="w-4 h-4" />
            </button>
          )}

        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto relative">
        {isEditing ? (
          <div className="h-full flex flex-col p-4 sm:p-6 space-y-4">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                Deliverable Title
              </label>
              <input
                type="text"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-sm font-semibold text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex-1 flex flex-col space-y-1 min-h-[300px]">
              <label className="text-[11px] font-semibold text-neutral-400 uppercase tracking-wider">
                Markdown / Content Editor
              </label>
              <textarea
                value={editedMarkdown}
                onChange={(e) => setEditedMarkdown(e.target.value)}
                className="flex-1 w-full p-3.5 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-xs sm:text-sm font-mono leading-relaxed text-neutral-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 rounded-xl border border-neutral-200 dark:border-neutral-700 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdits}
                disabled={isSaving}
                className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium flex items-center gap-1.5 disabled:opacity-40"
              >
                {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Save as Version {Number(currentArtifact.version || 1) + 1}</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {currentArtifact.artifact_type === 'presentation' && renderPresentation()}
            {currentArtifact.artifact_type === 'spreadsheet' && renderSpreadsheet()}
            {currentArtifact.artifact_type === 'diagram' && renderDiagram()}
            {(currentArtifact.artifact_type === 'document' || currentArtifact.artifact_type === 'research') && renderDocument()}
          </>
        )}

        {/* Version History Drawer Modal */}
        {showHistory && (
          <div className="absolute right-0 top-0 bottom-0 w-72 bg-white dark:bg-neutral-900 border-l border-neutral-200 dark:border-neutral-800 p-4 shadow-xl z-30 flex flex-col">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-200 dark:border-neutral-800">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-900 dark:text-white">
                <History className="w-4 h-4 text-blue-500" />
                <span>Version History</span>
              </div>
              <button
                onClick={() => setShowHistory(false)}
                className="p-1 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 space-y-2">
              {isLoadingVersions ? (
                <div className="p-4 text-center text-xs text-neutral-400">Loading versions...</div>
              ) : versions.length === 0 ? (
                <div className="p-4 text-center text-xs text-neutral-400">No previous versions found.</div>
              ) : (
                versions.map((ver) => (
                  <div
                    key={ver.id}
                    className={`p-2.5 rounded-xl border text-xs transition-colors ${
                      ver.version_number === currentArtifact.version
                        ? 'border-blue-500 bg-blue-50/40 dark:bg-blue-950/20'
                        : 'border-neutral-200 dark:border-neutral-800 hover:bg-neutral-50 dark:hover:bg-neutral-800/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold font-mono text-neutral-900 dark:text-white">
                        Version {ver.version_number}
                      </span>
                      {ver.version_number !== currentArtifact.version && (
                        <button
                          onClick={() => handleRevertVersion(ver.version_number)}
                          className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5"
                        >
                          <RotateCcw className="w-2.5 h-2.5" />
                          <span>Revert</span>
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-neutral-500 mt-1 line-clamp-2">
                      {ver.change_summary || 'Iterative refinement'}
                    </p>
                    <p className="text-[9px] text-neutral-400 mt-1">
                      {new Date(ver.created_at).toLocaleString()}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

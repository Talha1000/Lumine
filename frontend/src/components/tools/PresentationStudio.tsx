'use client';

import React, { useState } from 'react';
import { api } from '../../lib/api';
import {
  Presentation,
  Download,
  ChevronLeft,
  ChevronRight,
  LayoutTemplate,
  Edit3,
  Check,
  Sun,
  Moon,
  ArrowRight,
  Loader2
} from 'lucide-react';

interface SlideContent {
  slide_number: number;
  title: string;
  subtitle?: string;
  bullet_points: string[];
  visual_suggestion?: string;
  speaker_notes?: string;
}

interface DeckData {
  topic: string;
  deck_type: string;
  slides: SlideContent[];
  theme_accent: string;
  is_demo_output: boolean;
}

export const PresentationStudio: React.FC<{ projectId?: string }> = ({ projectId }) => {
  const [topic, setTopic] = useState('Series A Strategic Pitch Deck');
  const [deckType, setDeckType] = useState('pitch_deck');
  const [slideCount, setSlideCount] = useState(6);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DeckData | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isExportingPptx, setIsExportingPptx] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [slideTheme, setSlideTheme] = useState<'dark' | 'light'>('dark');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerate = async () => {
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const data = await api.post<DeckData>('/api/v1/ai/generate/presentation', {
        project_id: projectId,
        topic,
        deck_type: deckType,
        slide_count: slideCount,
        target_language: 'en',
      });
      setResult(data);
      setActiveSlideIndex(0);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'Failed to generate presentation deck.');
    } finally {
      setIsLoading(false);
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

  const handleExportPptx = async () => {
    if (!result) return;
    setIsExportingPptx(true);
    setErrorMsg(null);
    try {
      const data = await api.post<any>('/api/v1/export/pptx', {
        project_id: projectId,
        topic: result.topic,
        slides: result.slides,
        deck_type: result.deck_type || deckType,
      });
      triggerDownload(data.download_url, data.file_name);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err?.message || 'Failed to export PowerPoint (.pptx) file.');
    } finally {
      setIsExportingPptx(false);
    }
  };

  const activeSlide = result?.slides[activeSlideIndex];

  const updateActiveSlideTitle = (newTitle: string) => {
    if (!result) return;
    const updated = [...result.slides];
    updated[activeSlideIndex].title = newTitle;
    setResult({ ...result, slides: updated });
  };

  const updateActiveSlideSubtitle = (newSub: string) => {
    if (!result) return;
    const updated = [...result.slides];
    updated[activeSlideIndex].subtitle = newSub;
    setResult({ ...result, slides: updated });
  };

  const updateBulletPoint = (bIdx: number, val: string) => {
    if (!result) return;
    const updated = [...result.slides];
    updated[activeSlideIndex].bullet_points[bIdx] = val;
    setResult({ ...result, slides: updated });
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto py-2">
      
      {/* Parameter Box */}
      <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80 shadow-sm">
        <div className="flex items-center justify-between pb-4 border-b border-neutral-100 dark:border-neutral-800 mb-5">
          <div className="flex items-center gap-2">
            <Presentation className="w-5 h-5 text-neutral-800 dark:text-neutral-200" />
            <span className="font-medium text-sm text-neutral-900 dark:text-neutral-100">
              Presentation Deck Blueprint
            </span>
          </div>
          <span className="text-xs text-neutral-500">
            PowerPoint (.pptx) Vector Export
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          <div className="md:col-span-2">
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
              Deck Topic & Objective
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white/20"
              placeholder="e.g. Series A Pitch Deck for Fintech SaaS"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-neutral-700 dark:text-neutral-300 block mb-1.5">
              Slide Count
            </label>
            <select
              value={slideCount}
              onChange={(e) => setSlideCount(Number(e.target.value))}
              className="w-full px-3.5 py-2 text-xs sm:text-sm bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 rounded-xl text-neutral-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white/20"
            >
              <option value={4}>4 Slides (Executive Brief)</option>
              <option value={6}>6 Slides (Standard Pitch)</option>
              <option value={8}>8 Slides (Detailed Review)</option>
              <option value={10}>10 Slides (Comprehensive Deck)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-neutral-100 dark:border-neutral-800">
          <span className="text-xs text-neutral-500">
            Creates 16:9 widescreen slides with speaker notes
          </span>
          <button
            onClick={handleGenerate}
            disabled={isLoading}
            className="px-4 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-40 whitespace-nowrap shrink-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Designing Deck...</span>
              </>
            ) : (
              <>
                <span>Generate Presentation</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </>
            )}
          </button>
        </div>

        {errorMsg && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/40 text-xs text-rose-700 dark:text-rose-300">
            {errorMsg}
          </div>
        )}
      </div>

      {/* Rendered Live Slide Deck Stage */}
      {result && activeSlide && (
        <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800/80 shadow-sm transition-all space-y-6">
          
          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-100 dark:border-neutral-800">
            <div>
              <span className="text-xs text-neutral-400 font-medium">PRESENTATION PREVIEW</span>
              <h2 className="text-xl font-medium tracking-tight text-neutral-900 dark:text-white mt-0.5">
                {result.topic}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {/* Slide Stage Theme Toggle */}
              <div className="flex items-center p-0.5 bg-neutral-100 dark:bg-neutral-800 rounded-lg">
                <button
                  onClick={() => setSlideTheme('dark')}
                  className={`p-1.5 rounded-md transition-all ${slideTheme === 'dark' ? 'bg-neutral-900 text-white shadow-sm' : 'text-neutral-500'}`}
                  title="Dark slide preview"
                >
                  <Moon className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setSlideTheme('light')}
                  className={`p-1.5 rounded-md transition-all ${slideTheme === 'light' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-500'}`}
                  title="Light slide preview"
                >
                  <Sun className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                onClick={() => setIsEditing(!isEditing)}
                className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-xs font-medium text-neutral-700 dark:text-neutral-300 transition-colors flex items-center gap-1.5"
              >
                {isEditing ? <Check className="w-3.5 h-3.5" /> : <Edit3 className="w-3.5 h-3.5" />}
                <span>{isEditing ? "Done" : "Edit Slide"}</span>
              </button>

              <button
                onClick={handleExportPptx}
                disabled={isExportingPptx}
                className="px-3 py-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs font-medium transition-colors flex items-center gap-1.5 disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isExportingPptx ? "Exporting..." : "Download PowerPoint"}</span>
              </button>
            </div>
          </div>

          {/* Slide Stage Display (16:9 Aspect Ratio) */}
          <div
            className={`aspect-[16/9] w-full rounded-2xl border p-8 sm:p-12 shadow-sm flex flex-col justify-between overflow-hidden text-start transition-colors duration-200 ${
              slideTheme === 'dark'
                ? 'bg-neutral-950 text-white border-neutral-800'
                : 'bg-neutral-50 text-neutral-900 border-neutral-200'
            }`}
          >
            {/* Header: Slide Counter */}
            <div className="flex items-center justify-between text-xs opacity-60">
              <span className="font-medium tracking-wide">
                Slide {activeSlide.slide_number} of {result.slides.length}
              </span>
              <span className="capitalize">{result.deck_type.replace('_', ' ')}</span>
            </div>

            {/* Slide Title */}
            <div className="my-auto space-y-2 max-w-xl">
              {isEditing ? (
                <>
                  <input
                    value={activeSlide.title}
                    onChange={(e) => updateActiveSlideTitle(e.target.value)}
                    className="text-2xl font-medium w-full bg-white/10 dark:bg-black/20 border border-neutral-500/30 rounded px-2.5 py-1 text-inherit"
                  />
                  <input
                    value={activeSlide.subtitle || ''}
                    onChange={(e) => updateActiveSlideSubtitle(e.target.value)}
                    placeholder="Subtitle..."
                    className="text-sm w-full bg-white/10 dark:bg-black/20 border border-neutral-500/30 rounded px-2.5 py-1 text-inherit opacity-75"
                  />
                </>
              ) : (
                <>
                  <h3 className="text-2xl sm:text-3xl font-medium tracking-tight">
                    {activeSlide.title}
                  </h3>
                  {activeSlide.subtitle && (
                    <p className="text-sm sm:text-base opacity-75 leading-relaxed font-normal">
                      {activeSlide.subtitle}
                    </p>
                  )}
                </>
              )}
            </div>

            {/* Bullet Points */}
            <div className={`rounded-xl p-5 border ${
              slideTheme === 'dark' ? 'bg-neutral-900/60 border-neutral-800/80' : 'bg-white border-neutral-200/80'
            }`}>
              <ul className="space-y-2.5">
                {activeSlide.bullet_points.map((bp, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5 text-xs sm:text-sm leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 mt-2 shrink-0" />
                    {isEditing ? (
                      <input
                        value={bp}
                        onChange={(e) => updateBulletPoint(bIdx, e.target.value)}
                        className="w-full bg-white/10 dark:bg-black/20 border border-neutral-500/30 rounded px-2 py-0.5 text-inherit"
                      />
                    ) : (
                      <span>{bp}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Speaker Notes */}
            {activeSlide.speaker_notes && (
              <div className="text-[11px] opacity-50 pt-2 truncate">
                <span className="font-medium">Note:</span> {activeSlide.speaker_notes}
              </div>
            )}
          </div>

          {/* Slide Navigation Pagination */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2 overflow-x-auto py-1">
              {result.slides.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveSlideIndex(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    activeSlideIndex === idx
                      ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-sm'
                      : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                  }`}
                >
                  Slide {s.slide_number}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setActiveSlideIndex((prev) => Math.max(0, prev - 1))}
                disabled={activeSlideIndex === 0}
                className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 disabled:opacity-30"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveSlideIndex((prev) => Math.min(result.slides.length - 1, prev + 1))}
                disabled={activeSlideIndex === result.slides.length - 1}
                className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-300 disabled:opacity-30"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};

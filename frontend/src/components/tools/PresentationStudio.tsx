'use client';

import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { useI18n } from '../../context/I18nContext';
import { Presentation, Download, Sparkles, ChevronLeft, ChevronRight, LayoutTemplate, MessageSquare } from 'lucide-react';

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
  const { t, locale } = useI18n();

  const [topic, setTopic] = useState('Series A Strategic Pitch Deck');
  const [deckType, setDeckType] = useState('pitch_deck');
  const [slideCount, setSlideCount] = useState(6);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<DeckData | null>(null);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isExportingPptx, setIsExportingPptx] = useState(false);

  const handleGenerate = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/ai/generate/presentation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          topic,
          deck_type: deckType,
          slide_count: slideCount,
          target_language: locale,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setResult(data);
        setActiveSlideIndex(0);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleExportPptx = async () => {
    if (!result) return;
    setIsExportingPptx(true);
    try {
      const res = await fetch('/api/v1/export/pptx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_id: projectId,
          topic: result.topic,
          slides: result.slides,
          deck_type: result.deck_type,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        window.open(data.download_url, '_blank');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsExportingPptx(false);
    }
  };

  const activeSlide = result ? result.slides[activeSlideIndex] : null;

  return (
    <div className="space-y-6">
      {/* Deck Controls */}
      <Card className="p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <Input
            label="Presentation Topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Next-Gen Enterprise AI Workflow Platform"
          />
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
              Deck Archetype
            </label>
            <select
              value={deckType}
              onChange={(e) => setDeckType(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="pitch_deck">Investor Pitch Deck (Series Seed - B)</option>
              <option value="board_meeting">Board of Directors Review</option>
              <option value="sales_deck">Enterprise Solution Sales Deck</option>
              <option value="project_overview">Cross-Functional Product Roadmap</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
              Slide Depth
            </label>
            <select
              value={slideCount}
              onChange={(e) => setSlideCount(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-md text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={4}>4 Slides (Executive Teaser)</option>
              <option value={6}>6 Slides (Standard Executive Deck)</option>
              <option value={10}>10 Slides (Comprehensive Deep Dive)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <Sparkles className="w-4 h-4 text-blue-500" />
            <span>Generates fully editable vector shapes and text in genuine PowerPoint (.pptx) format</span>
          </div>
          <Button
            onClick={handleGenerate}
            isLoading={isLoading}
            icon={<Presentation className="w-4 h-4" />}
          >
            {isLoading ? "Generating Deck..." : "Synthesize Slide Deck"}
          </Button>
        </div>
      </Card>

      {/* Rendered Slide Deck Carousel & Studio */}
      {result && activeSlide && (
        <Card className="p-6 md:p-8 animate-in fade-in duration-200">
          {/* Header Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="flex items-center gap-2.5">
                <Badge variant="purple">VECTOR PPTX ENGINE</Badge>
                {result.is_demo_output && <Badge variant="warning">DEMO SPECIFICATION</Badge>}
              </div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-slate-50 mt-1">
                {result.topic}
              </h2>
            </div>

            <Button
              variant="primary"
              onClick={handleExportPptx}
              isLoading={isExportingPptx}
              icon={<Download className="w-4 h-4" />}
            >
              Download Editable .PPTX
            </Button>
          </div>

          {/* Slide Stage Display (16:9 Aspect Ratio) */}
          <div className="my-6 relative bg-slate-950 text-white rounded-xl border border-slate-800 p-8 sm:p-12 shadow-2xl min-h-[380px] flex flex-col justify-between overflow-hidden">
            {/* Top decorative accent stroke */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 via-indigo-500 to-amber-500" />

            {/* Slide Metadata Header */}
            <div className="flex items-center justify-between text-xs font-mono text-slate-400 mb-6">
              <span className="uppercase tracking-widest text-blue-400">
                LUMINE INTELLIGENCE // SLIDE {String(activeSlide.slide_number).padStart(2, '0')} OF {String(result.slides.length).padStart(2, '0')}
              </span>
              <span>{result.deck_type.toUpperCase()}</span>
            </div>

            {/* Slide Title & Subtitle */}
            <div className="mb-6">
              <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-100">
                {activeSlide.title}
              </h3>
              {activeSlide.subtitle && (
                <p className="text-base text-slate-400 mt-1 font-sans">
                  {activeSlide.subtitle}
                </p>
              )}
            </div>

            {/* Bullet Points Surface */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-6 mb-6">
              <ul className="space-y-3.5">
                {activeSlide.bullet_points.map((bp, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-3 text-slate-200 text-sm sm:text-base leading-relaxed">
                    <span className="w-2 h-2 rounded-full bg-blue-500 mt-2 shrink-0" />
                    <span>{bp}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Slide Footer / Visual Direction & Speaker Notes */}
            <div className="pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-400">
              {activeSlide.visual_suggestion && (
                <div className="flex items-center gap-2">
                  <LayoutTemplate className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                  <span className="italic">{activeSlide.visual_suggestion}</span>
                </div>
              )}
            </div>
          </div>

          {/* Slide Navigation Pagination */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-1.5 overflow-x-auto py-1">
              {result.slides.map((s, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveSlideIndex(idx)}
                  className={`px-3 py-1.5 text-xs font-mono rounded-md border transition-all ${
                    activeSlideIndex === idx
                      ? 'bg-blue-600 text-white border-blue-600 font-bold shadow-subtle'
                      : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  Slide {s.slide_number}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={activeSlideIndex === 0}
                onClick={() => setActiveSlideIndex(Math.max(0, activeSlideIndex - 1))}
                icon={<ChevronLeft className="w-4 h-4 rtl:rotate-180" />}
              >
                Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={activeSlideIndex === result.slides.length - 1}
                onClick={() => setActiveSlideIndex(Math.min(result.slides.length - 1, activeSlideIndex + 1))}
                icon={<ChevronRight className="w-4 h-4 rtl:rotate-180" />}
              >
                Next
              </Button>
            </div>
          </div>

          {/* Speaker Notes Drawer */}
          {activeSlide.speaker_notes && (
            <div className="mt-6 p-4 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                <MessageSquare className="w-3.5 h-3.5 text-amber-500" />
                <span>Executive Speaker Notes</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed font-sans">
                {activeSlide.speaker_notes}
              </p>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles, Layers, Sliders, FileText, CheckCircle2 } from 'lucide-react';
import { InteractiveSpatialDemo } from './InteractiveSpatialDemo';

export const HeroSection: React.FC = () => {
  const router = useRouter();
  const [promptInput, setPromptInput] = useState('');

  const handleLaunchWithPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (promptInput.trim()) {
      router.push(`/workspace?prompt=${encodeURIComponent(promptInput.trim())}`);
    } else {
      router.push('/workspace');
    }
  };

  const samplePrompts = [
    "3-year SaaS ARR forecast with hiring capacity",
    "Series A investment memo and board deck",
    "Hospital operational capacity & staffing model",
    "M&A valuation model with debt covenants",
  ];

  return (
    <section className="relative pt-16 pb-20 md:pt-24 md:pb-32 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
        
        {/* Subtle Category Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-canvas-light-subtle dark:bg-canvas-dark-subtle border border-hairline-light-strong dark:border-hairline-dark-strong text-ink-secondary-light dark:text-ink-secondary-dark mb-6">
          <span className="w-1.5 h-1.5 rounded-full bg-brand-clay" />
          <span>Spatial AI Operating Environment for Business</span>
        </div>

        {/* Main Positioning Headline */}
        <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[4rem] font-medium tracking-[-0.04em] text-ink-primary-light dark:text-ink-primary-dark leading-[1.08] max-w-4xl mx-auto">
          Where business conversation turns into living, spatial models and deliverables.
        </h1>

        {/* Subtitle */}
        <p className="mt-5 text-base sm:text-lg md:text-xl text-ink-secondary-light dark:text-ink-secondary-dark max-w-2xl mx-auto font-normal leading-relaxed">
          Talk through high-stakes decisions, build natural-language financial models, test interactive what-if scenarios, and produce board-ready slide decks and documents—all inside one connected workspace.
        </p>

        {/* Natural Language Prompt Box */}
        <form onSubmit={handleLaunchWithPrompt} className="mt-10 max-w-2xl mx-auto">
          <div className="relative flex items-center bg-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong rounded-2xl shadow-spatial hover:border-neutral-400 dark:hover:border-neutral-600 transition-all p-2 focus-within:ring-2 focus-within:ring-neutral-900 dark:focus-within:ring-white/20">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="What business problem or model do you want to build today?"
              className="flex-1 bg-transparent px-3.5 py-2.5 text-xs sm:text-sm md:text-base text-ink-primary-light dark:text-ink-primary-dark placeholder-ink-muted-light dark:placeholder-ink-muted-dark focus:outline-none"
            />
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950 text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 shrink-0 btn-tactile"
            >
              <span>Launch</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Quick Start Chips */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-ink-muted-light dark:text-ink-muted-dark font-medium">Examples:</span>
            {samplePrompts.map((prompt, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPromptInput(prompt)}
                className="px-2.5 py-1 rounded-full bg-neutral-100 dark:bg-neutral-800/60 hover:bg-neutral-200 dark:hover:bg-neutral-800 text-ink-secondary-light dark:text-ink-secondary-dark hover:text-ink-primary-light dark:hover:text-ink-primary-dark transition-colors text-[11px]"
              >
                {prompt}
              </button>
            ))}
          </div>
        </form>

        {/* Interactive Spatial Product Demonstration */}
        <div className="mt-14 sm:mt-18">
          <InteractiveSpatialDemo />
        </div>

      </div>
    </section>
  );
};

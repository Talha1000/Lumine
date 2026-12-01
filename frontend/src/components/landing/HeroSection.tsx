'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { HeroChoreography } from './HeroChoreography';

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

  const quickExamples = [
    '3-year SaaS ARR forecast with hiring capacity',
    'Series B investment memo and 16:9 board deck',
    'SOC 2 zero-trust infrastructure diagram',
  ];

  return (
    <section className="relative pt-14 pb-20 md:pt-20 md:pb-28">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Asymmetric Editorial Top Composition */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end mb-12 md:mb-14"
        >
          {/* Sculptural Headline (Left 7 cols) */}
          <div className="lg:col-span-7 text-left">
            <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.12em] text-brand-clay font-semibold mb-4">
              <span className="w-2 h-2 rounded-full bg-brand-clay" />
              <span>AI Business Operating Environment</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-medium tracking-[-0.038em] text-ink-primary dark:text-ink-dark leading-[1.03]">
              One instruction.{' '}
              <span className="font-serif italic font-normal text-brand-clay">
                Living
              </span>{' '}
              models, research, and board-ready work.
            </h1>
          </div>

          {/* Concise Positioning & Working Launcher (Right 5 cols) */}
          <div className="lg:col-span-5 text-left space-y-5">
            <p className="text-[15px] sm:text-base text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
              Think through strategy, analyze real data, build plain-English financial models, and export native presentations and briefs—connected inside one quiet workspace.
            </p>

            <form onSubmit={handleLaunchWithPrompt} className="space-y-2.5">
              <div className="flex items-center bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong rounded-full p-1.5 pl-4 shadow-card focus-within:border-brand-clay transition-colors">
                <input
                  type="text"
                  value={promptInput}
                  onChange={(e) => setPromptInput(e.target.value)}
                  placeholder="Describe a model, memo, or deck..."
                  className="flex-1 bg-transparent text-xs sm:text-[13px] text-ink-primary dark:text-ink-dark placeholder-ink-muted focus:outline-none min-w-0"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs font-medium inline-flex items-center gap-1.5 shrink-0 btn-tactile"
                >
                  <span>Start</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-muted pl-1">
                <span>Try:</span>
                {quickExamples.map((ex, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setPromptInput(ex)}
                    className="hover:text-brand-clay transition-colors underline decoration-hairline-light-strong dark:decoration-hairline-dark-strong underline-offset-4 text-left"
                  >
                    {ex}
                  </button>
                ))}
              </div>
            </form>
          </div>
        </motion.div>

        {/* Choreographed Spatial Product Demonstration */}
        <HeroChoreography />
      </div>
    </section>
  );
};

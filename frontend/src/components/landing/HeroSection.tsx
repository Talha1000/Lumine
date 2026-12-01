'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { HeroChoreography } from './HeroChoreography';

export const HeroSection: React.FC = () => {
  const router = useRouter();
  const [promptInput, setPromptInput] = useState('');

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    if (promptInput.trim()) {
      router.push(`/workspace?prompt=${encodeURIComponent(promptInput.trim())}`);
    } else {
      router.push('/workspace');
    }
  };

  const quickExamples = [
    'Nordic expansion model',
    'Series A board deck',
    'Clinical operations workflow',
  ];

  return (
    <section className="relative pt-14 pb-12 md:pt-20 md:pb-20">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        {/* Quiet, Centered Editorial Opening */}
        <motion.div
          initial={{ opacity: 0.92, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-[40rem] mx-auto text-center mb-12 md:mb-16"
        >
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-medium tracking-[-0.04em] text-ink-primary dark:text-ink-dark leading-[1.05]">
            An intelligent canvas{' '}
            <span className="text-ink-secondary dark:text-ink-secondary-dark">
              for real business work.
            </span>
          </h1>

          <p className="mt-5 text-[15px] sm:text-[17px] text-ink-secondary dark:text-ink-secondary-dark leading-relaxed max-w-[36rem] mx-auto">
            Research markets, model scenarios in plain English, and export finished documents, decks, and workbooks in one workspace.
          </p>

          {/* Clean Directive Launcher */}
          <form onSubmit={handleLaunch} className="mt-8 max-w-lg mx-auto">
            <div className="flex items-center bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong rounded-full p-1.5 pl-4 sm:pl-5 shadow-card focus-within:border-ink-primary dark:focus-within:border-ink-dark transition-colors">
              <input
                type="text"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                placeholder="Ask Lumine to model, research, or draft..."
                aria-label="Describe a business task to open in Lumine Workspace"
                className="flex-1 bg-transparent text-xs sm:text-[13px] text-ink-primary dark:text-ink-dark placeholder-ink-muted focus:outline-none min-w-0 pr-2"
              />
              <button
                type="submit"
                className="px-3.5 sm:px-4 py-2 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs font-medium inline-flex items-center gap-1.5 shrink-0 btn-tactile"
              >
                <span className="sm:hidden">Start</span>
                <span className="hidden sm:inline">Open workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-[11px] text-ink-secondary dark:text-ink-secondary-dark">
              {quickExamples.map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setPromptInput(example)}
                  className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors underline decoration-hairline-light-strong dark:decoration-hairline-dark-strong underline-offset-4"
                >
                  {example}
                </button>
              ))}
            </div>
          </form>
        </motion.div>

        {/* Atmospheric Floating Spatial Showcase */}
        <HeroChoreography />
      </div>
    </section>
  );
};

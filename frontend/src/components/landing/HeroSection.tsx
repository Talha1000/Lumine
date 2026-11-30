'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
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

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 16 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
    }
  };

  return (
    <section className="relative pt-16 pb-20 md:pt-24 md:pb-32 overflow-hidden">
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="show"
        className="max-w-6xl mx-auto px-4 sm:px-6 text-center"
      >
        
        {/* Subtle Category Pill */}
        <motion.div variants={itemVariants} className="inline-block mb-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark text-ink-secondary dark:text-neutral-300 shadow-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-clay animate-pulse" />
            <span>Spatial AI Operating Environment for Business</span>
          </div>
        </motion.div>

        {/* Main Positioning Headline */}
        <motion.h1
          variants={itemVariants}
          className="text-4xl sm:text-5xl md:text-6xl lg:text-[4.2rem] font-medium tracking-[-0.04em] text-ink-primary dark:text-ink-dark leading-[1.08] max-w-4xl mx-auto"
        >
          Where business conversation turns into living, spatial models and deliverables.
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          variants={itemVariants}
          className="mt-5 text-base sm:text-lg md:text-xl text-ink-secondary dark:text-neutral-400 max-w-2xl mx-auto font-normal leading-relaxed"
        >
          Talk through high-stakes decisions, build natural-language financial models, test interactive what-if scenarios, and produce board-ready slide decks and documents—all inside one connected workspace.
        </motion.p>

        {/* Natural Language Prompt Box */}
        <motion.form
          variants={itemVariants}
          onSubmit={handleLaunchWithPrompt}
          className="mt-10 max-w-2xl mx-auto"
        >
          <div className="relative flex items-center bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark rounded-2xl shadow-spatial hover:border-brand-clay/40 transition-all p-2 focus-within:ring-2 focus-within:ring-brand-clay/20 focus-within:border-brand-clay">
            <input
              type="text"
              value={promptInput}
              onChange={(e) => setPromptInput(e.target.value)}
              placeholder="What business problem or model do you want to build today?"
              className="flex-1 bg-transparent px-3.5 py-2.5 text-xs sm:text-sm md:text-base text-ink-primary dark:text-ink-dark placeholder-ink-muted focus:outline-hidden"
            />
            <motion.button
              type="submit"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-4 py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-neutral-100 dark:hover:bg-neutral-200 dark:text-neutral-900 text-xs sm:text-sm font-medium transition-colors flex items-center gap-1.5 shrink-0 btn-tactile"
            >
              <span>Launch</span>
              <ArrowRight className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Quick Start Chips */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-ink-muted font-medium">Examples:</span>
            {samplePrompts.map((prompt, idx) => (
              <motion.button
                key={idx}
                type="button"
                whileHover={{ y: -1, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setPromptInput(prompt)}
                className="px-2.5 py-1 rounded-full bg-surface-white dark:bg-neutral-800/60 hover:bg-canvas-warm dark:hover:bg-neutral-800 text-ink-secondary dark:text-neutral-300 border border-hairline-light dark:border-hairline-dark transition-colors text-[11px]"
              >
                {prompt}
              </motion.button>
            ))}
          </div>
        </motion.form>

        {/* Interactive Spatial Product Demonstration */}
        <motion.div variants={itemVariants} className="mt-14 sm:mt-18">
          <InteractiveSpatialDemo />
        </motion.div>

      </motion.div>
    </section>
  );
};

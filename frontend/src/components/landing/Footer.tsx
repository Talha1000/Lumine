'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { LumineLogo } from '../brand/LumineLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-hairline-light dark:border-hairline-dark bg-canvas-light dark:bg-canvas-dark text-ink-secondary dark:text-ink-secondary-dark transition-colors overflow-hidden">
      {/* Spacious Closing Invitation */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-20 pb-14">
        <div className="rounded-[28px] bg-stage-glow p-8 sm:p-12 lg:p-16 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="max-w-xl text-left">
            <h2 className="font-display text-3xl sm:text-4xl font-medium tracking-[-0.035em] text-ink-primary dark:text-ink-dark leading-[1.08]">
              Bring strategy, models, and{' '}
              <span className="text-ink-secondary dark:text-ink-secondary-dark">
                deliverables onto one canvas.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/workspace"
              className="px-5 py-3 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 btn-tactile"
            >
              <span>Open workspace</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register"
              className="px-5 py-3 rounded-full bg-surface-white/80 dark:bg-surface-dark/80 border border-hairline-light-strong dark:border-hairline-dark-strong text-xs sm:text-sm font-medium text-ink-primary dark:text-ink-dark hover:bg-surface-white dark:hover:bg-surface-dark transition-colors"
            >
              Create account
            </Link>
          </div>
        </div>
      </div>

      {/* Minimal 4-Column Navigation */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 pb-12 border-b border-hairline-light dark:border-hairline-dark text-left">
          <div className="space-y-3 sm:col-span-2 md:col-span-1">
            <LumineLogo size={22} />
            <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark leading-relaxed max-w-xs">
              An intelligent business operating workspace connecting natural-language reasoning to models, decks, briefs, and diagrams.
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark block mb-3.5">
              Studios
            </span>
            <ul className="space-y-2.5">
              <li>
                <Link href="/workspace?tab=sheets" className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors">
                  Financial Modeler (.xlsx)
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=decks" className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors">
                  Presentation Creator (.pptx)
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=docs" className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors">
                  Document Studio (.docx / .pdf)
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=diagrams" className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors">
                  Diagram Architect (.svg)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark block mb-3.5">
              Workspace
            </span>
            <ul className="space-y-2.5">
              <li>
                <Link href="/workspace" className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors">
                  AI Workspace
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=analyzer" className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors">
                  Dataset Analyzer
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=projects" className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors">
                  Projects &amp; Files
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=billing" className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors">
                  Plans &amp; Usage
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark block mb-3.5">
              Account
            </span>
            <ul className="space-y-2.5">
              <li>
                <Link href="/login" className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors">
                  Sign in
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors">
                  Create account
                </Link>
              </li>
              <li>
                <a href="#pricing" className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors">
                  Commercial pricing
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-[11px] text-ink-muted">
          <div>&copy; {new Date().getFullYear()} Lumine. All rights reserved.</div>
          <div>Workspace data remains private to your authenticated tenant.</div>
        </div>
      </div>

      {/* Subtle Cropped Baseline Architectural Wordmark */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 select-none pointer-events-none" aria-hidden="true">
        <div className="font-display text-[20vw] sm:text-[13rem] leading-[0.78] font-semibold tracking-[-0.06em] text-ink-primary/[0.04] dark:text-white/[0.035] translate-y-4">
          Lumine
        </div>
      </div>
    </footer>
  );
};

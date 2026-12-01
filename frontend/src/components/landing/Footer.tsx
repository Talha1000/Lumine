'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { LumineLogo } from '../brand/LumineLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-hairline-light dark:border-hairline-dark bg-canvas-light dark:bg-canvas-dark text-ink-secondary dark:text-ink-secondary-dark transition-colors overflow-hidden">
      {/* Architectural Closing Call-to-Action Band */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-16 pb-12">
        <div className="rounded-[28px] bg-canvas-light-subtle dark:bg-canvas-dark-subtle border border-hairline-light dark:border-hairline-dark p-8 sm:p-12 lg:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 bg-architectural-grain">
          <div className="max-w-xl text-left">
            <span className="text-[11px] font-mono uppercase tracking-[0.14em] text-brand-clay font-semibold block mb-3">
              Enter the Workspace
            </span>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-medium tracking-[-0.03em] text-ink-primary dark:text-ink-dark leading-[1.08]">
              Bring strategy, models, and{' '}
              <span className="font-serif italic font-normal text-ink-secondary dark:text-ink-secondary-dark">
                deliverables onto one canvas.
              </span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              href="/workspace"
              className="px-5 py-3 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 btn-tactile"
            >
              <span>Open Lumine Workspace</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
            <Link
              href="/register"
              className="px-5 py-3 rounded-full border border-hairline-light-strong dark:border-hairline-dark-strong text-xs sm:text-sm font-medium text-ink-primary dark:text-ink-dark hover:bg-surface-white dark:hover:bg-surface-dark transition-colors"
            >
              Create Account
            </Link>
          </div>
        </div>
      </div>

      {/* Editorial Footer Columns */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-12 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 pb-12 border-b border-hairline-light dark:border-hairline-dark text-left">
          <div className="space-y-3 sm:col-span-2 md:col-span-1">
            <LumineLogo size={24} />
            <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark leading-relaxed max-w-xs">
              An intelligent business operating workspace connecting natural-language reasoning to genuine models, decks, briefs, and diagrams.
            </p>
          </div>

          <div>
            <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark block mb-3.5">
              Deliverable Studios
            </span>
            <ul className="space-y-2.5">
              <li>
                <Link href="/workspace?tab=sheets" className="hover:text-brand-clay transition-colors">
                  Financial Modeler (.xlsx)
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=decks" className="hover:text-brand-clay transition-colors">
                  Presentation Creator (.pptx)
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=docs" className="hover:text-brand-clay transition-colors">
                  Document Studio (.docx / .pdf)
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=diagrams" className="hover:text-brand-clay transition-colors">
                  Visual Architect (.svg)
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark block mb-3.5">
              Platform
            </span>
            <ul className="space-y-2.5">
              <li>
                <Link href="/workspace" className="hover:text-brand-clay transition-colors">
                  Spatial Workspace
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=analyzer" className="hover:text-brand-clay transition-colors">
                  Spreadsheet Analyzer
                </Link>
              </li>
              <li>
                <Link href="/workspace?tab=projects" className="hover:text-brand-clay transition-colors">
                  Projects & Files
                </Link>
              </li>
              <li>
                <Link href="/#pricing" className="hover:text-brand-clay transition-colors">
                  Commercial Pricing
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <span className="text-xs font-semibold text-ink-primary dark:text-ink-dark block mb-3.5">
              Standards
            </span>
            <ul className="space-y-2.5 text-ink-muted">
              <li>Cell-Free Natural Formulas</li>
              <li>Native OpenXML Integrity</li>
              <li>Isolated Workspace Storage</li>
              <li>SEC EDGAR & FRED Citations</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-ink-muted">
          <span>© 2026 LUMINE INTELLIGENCE SYSTEMS</span>
          <span>ENGLISH · LIGHT & DARK THEMES</span>
        </div>
      </div>

      {/* Signature Architectural Cropped Watermark */}
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 select-none pointer-events-none overflow-hidden">
        <div className="font-display font-semibold tracking-[-0.055em] text-[20vw] sm:text-[13rem] leading-[0.76] text-ink-primary/[0.045] dark:text-ink-dark/[0.05] text-center translate-y-4">
          Lumine
        </div>
      </div>
    </footer>
  );
};

'use client';

import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Bold, Italic, Underline } from 'lucide-react';

interface DeliverableTile {
  id: string;
  title: string;
  subtitle: string;
  renderPreview: () => React.ReactNode;
}

export const DeliverablesShowcase: React.FC = () => {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const items: DeliverableTile[] = [
    {
      id: 'documents',
      title: 'Executive documents.',
      subtitle: 'Turn notes and prompts into structured briefs ready for Word or PDF.',
      renderPreview: () => (
        <div className="relative h-full bg-surface-white dark:bg-surface-dark p-6 text-left overflow-hidden flex flex-col justify-between">
          <div className="space-y-3">
            <div className="text-base font-display font-semibold text-ink-primary dark:text-ink-dark tracking-tight">
              Retail Margin Architecture
            </div>
            <p className="text-xs text-ink-secondary dark:text-ink-secondary-dark leading-relaxed">
              Prioritizing direct storefront leases means{' '}
              <span className="bg-[#DCE8FE] dark:bg-[#233B5E] text-ink-primary dark:text-white px-1 rounded">
                capital payback drops below ten months
              </span>{' '}
              while preserving full assortment pricing across Nordic tiers.
            </p>
            <div className="pt-1 space-y-1.5 text-[11px] text-ink-secondary dark:text-ink-secondary-dark">
              <div className="font-semibold text-ink-primary dark:text-ink-dark">Immediate priorities</div>
              <div>• Lock Copenhagen primary lease ahead of Q3 window</div>
              <div>• Unify supplier pricing inside one workbook</div>
            </div>
          </div>

          {/* Floating Formatting Popover (Echoing natural editorial editing) */}
          <div className="self-end bg-surface-white dark:bg-surface-dark-elevated border border-hairline-light dark:border-hairline-dark shadow-float rounded-xl px-3 py-2 flex items-center gap-3 text-xs text-ink-primary dark:text-ink-dark">
            <span className="text-[11px] text-ink-secondary dark:text-ink-secondary-dark">Heading 2</span>
            <span className="h-3.5 w-px bg-hairline-light dark:bg-hairline-dark" />
            <Bold className="w-3.5 h-3.5" />
            <Italic className="w-3.5 h-3.5" />
            <Underline className="w-3.5 h-3.5" />
          </div>
        </div>
      ),
    },
    {
      id: 'spreadsheets',
      title: 'Financial models.',
      subtitle: 'Reason through assumptions in plain English and export live Excel workbooks.',
      renderPreview: () => (
        <div className="h-full bg-canvas-light-subtle dark:bg-surface-dark-elevated p-5 flex flex-col justify-between text-left">
          <div className="bg-surface-white dark:bg-surface-dark rounded-xl border border-hairline-light dark:border-hairline-dark overflow-hidden shadow-card">
            <div className="grid grid-cols-[1.55fr_1fr_1fr_1fr] text-[10px] font-medium text-ink-muted bg-canvas-light/70 dark:bg-canvas-dark/50 px-3.5 py-2 border-b border-hairline-light dark:border-hairline-dark">
              <span>Line item</span>
              <span className="text-right">Year 1</span>
              <span className="text-right">Year 2</span>
              <span className="text-right">Year 3</span>
            </div>
            <div className="divide-y divide-hairline-light dark:divide-hairline-dark text-[11.5px] font-tabular">
              {[
                { label: 'Net revenue', y1: '$5.4M', y2: '$7.9M', y3: '$11.0M', highlight: false },
                { label: 'Gross profit', y1: '$3.7M', y2: '$5.4M', y3: '$7.6M', highlight: true },
                { label: 'Store OpEx', y1: '$2.1M', y2: '$2.8M', y3: '$3.5M', highlight: false },
                { label: 'Operating cash', y1: '$1.6M', y2: '$2.6M', y3: '$4.1M', highlight: true },
              ].map((row) => (
                <div key={row.label} className="grid grid-cols-[1.55fr_1fr_1fr_1fr] px-3.5 py-2.5 items-center">
                  <span className="text-ink-primary dark:text-ink-dark font-medium truncate pr-2">{row.label}</span>
                  <span className="text-right text-ink-secondary dark:text-ink-secondary-dark">{row.y1}</span>
                  <span className="text-right text-ink-secondary dark:text-ink-secondary-dark">{row.y2}</span>
                  <span className={`text-right font-semibold ${row.highlight ? 'text-brand-forest' : 'text-ink-primary dark:text-ink-dark'}`}>
                    {row.y3}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between text-[11px] text-ink-secondary dark:text-ink-secondary-dark px-1 pt-2">
            <span>4 linked schedules</span>
            <span className="px-2 py-0.5 rounded-md bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark font-medium text-ink-primary dark:text-ink-dark">
              .xlsx workbook
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 'presentations',
      title: 'Presentations.',
      subtitle: 'Compile cohesive 16:9 board narratives directly from your research and models.',
      renderPreview: () => (
        <div className="h-full bg-[#ECE8DF] dark:bg-[#191B20] p-5 flex flex-col justify-center gap-3 text-left">
          {/* Primary Slide Frame */}
          <div className="rounded-xl bg-[#1E2B26] text-white p-5 shadow-float space-y-4">
            <div className="flex items-center justify-between text-[10px] text-white/60">
              <span>Board Strategy Deck · Slide 04</span>
              <span>16:9</span>
            </div>
            <div className="text-base font-display font-medium leading-snug">
              Nordic rollout reaches self-funded cash positive in Month 14
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="bg-white/10 rounded-lg p-2.5">
                <div className="text-[10px] text-white/65">Doors</div>
                <div className="text-sm font-semibold font-tabular mt-0.5">12</div>
              </div>
              <div className="bg-white/10 rounded-lg p-2.5">
                <div className="text-[10px] text-white/65">Gross Margin</div>
                <div className="text-sm font-semibold font-tabular mt-0.5">68%</div>
              </div>
              <div className="bg-white/10 rounded-lg p-2.5">
                <div className="text-[10px] text-white/65">Payback</div>
                <div className="text-sm font-semibold font-tabular mt-0.5">9 mo</div>
              </div>
            </div>
          </div>

          {/* Slim Companion Filmstrip */}
          <div className="flex items-center justify-between text-[11px] text-ink-secondary dark:text-ink-secondary-dark px-1">
            <span>Includes speaker notes &amp; charts</span>
            <span className="font-medium text-ink-primary dark:text-ink-dark">.pptx</span>
          </div>
        </div>
      ),
    },
    {
      id: 'diagrams',
      title: 'System diagrams.',
      subtitle: 'Map team structures, operational flows, and technical architectures.',
      renderPreview: () => (
        <div className="h-full bg-surface-white dark:bg-surface-dark bg-spatial-grid p-5 flex flex-col justify-between text-left">
          <svg viewBox="0 0 280 175" className="w-full h-44 overflow-visible" aria-hidden="true">
            <path d="M 140 36 L 140 68" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
            <path d="M 140 68 L 62 104" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.5" />
            <path d="M 140 68 L 218 104" stroke="#C2592B" strokeWidth="1.75" />
            <path d="M 218 134 L 218 156" stroke="#C2592B" strokeWidth="1.5" strokeDasharray="3 3" />

            {/* Top Node */}
            <rect x="85" y="10" width="110" height="28" rx="8" className="fill-canvas-light-subtle dark:fill-surface-dark-elevated stroke-hairline-light-strong dark:stroke-hairline-dark-strong" />
            <text x="140" y="28" textAnchor="middle" fontSize="10.5" className="fill-ink-primary dark:fill-ink-dark font-medium">Unified Workspace</text>

            {/* Left Node */}
            <rect x="12" y="104" width="100" height="30" rx="8" className="fill-surface-white dark:fill-surface-dark-elevated stroke-hairline-light-strong dark:stroke-hairline-dark-strong" />
            <text x="62" y="123" textAnchor="middle" fontSize="10" className="fill-ink-secondary dark:fill-ink-secondary-dark">Source Data</text>

            {/* Right Active Node */}
            <rect x="164" y="104" width="108" height="30" rx="8" className="fill-[#C2592B]" />
            <text x="218" y="123" textAnchor="middle" fontSize="10" fill="#FFFFFF" fontWeight="500">Reasoning Engine</text>

            {/* Bottom Output */}
            <rect x="158" y="150" width="120" height="24" rx="12" className="fill-canvas-light-subtle dark:fill-surface-dark-elevated stroke-hairline-light-strong dark:stroke-hairline-dark-strong" />
            <text x="218" y="166" textAnchor="middle" fontSize="9.5" className="fill-ink-primary dark:fill-ink-dark">Live Artifact Sync</text>
          </svg>

          <div className="flex items-center justify-between text-[11px] text-ink-muted pt-1">
            <span>Editable Mermaid source</span>
            <span className="font-medium text-ink-primary dark:text-ink-dark">.svg</span>
          </div>
        </div>
      ),
    },
    {
      id: 'analysis',
      title: 'Dataset analysis.',
      subtitle: 'Upload spreadsheets to surface trends, margin drivers, and outliers automatically.',
      renderPreview: () => (
        <div className="h-full bg-canvas-light-subtle dark:bg-surface-dark-elevated p-6 flex flex-col justify-between text-left">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[11px] text-ink-muted">Regional cohort variance</div>
              <div className="text-lg font-display font-semibold text-ink-primary dark:text-ink-dark font-tabular mt-0.5">
                +38.4% peak lift
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-brand-clay-soft text-brand-clay text-[11px] font-medium">
              Outlier flagged
            </span>
          </div>

          {/* Crisp Minimal Vertical Bar Profile */}
          <div className="flex items-end gap-2.5 h-28 pt-4">
            {[36, 48, 42, 61, 54, 92, 68, 74].map((h, i) => (
              <div key={i} className="flex-1 h-full flex flex-col justify-end items-center gap-1.5">
                <div
                  style={{ height: `${h}%` }}
                  className={`w-full rounded-t-md transition-colors ${
                    i === 5
                      ? 'bg-brand-clay'
                      : 'bg-ink-primary/15 dark:bg-white/15'
                  }`}
                />
                <span className="text-[9.5px] text-ink-muted font-tabular">Q{i + 1}</span>
              </div>
            ))}
          </div>

          <div className="text-[11px] text-ink-secondary dark:text-ink-secondary-dark">
            Structured CSV profiling &amp; summary insights
          </div>
        </div>
      ),
    },
  ];

  const scrollByCard = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const next = Math.max(0, Math.min(items.length - 1, activeIndex + dir));
    setActiveIndex(next);
    el.scrollBy({ left: dir * 380, behavior: 'smooth' });
  };

  return (
    <section id="deliverables" className="py-20 md:py-28">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
        <div className="max-w-lg text-left">
          <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-medium tracking-[-0.035em] text-ink-primary dark:text-ink-dark leading-[1.08]">
            Create deliverables of every form.
          </h2>
        </div>

        {/* Manual Scroller Controls (Zero unsolicited auto-carousel churn) */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center gap-1.5 mr-2">
            {items.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`View ${item.title}`}
                onClick={() => {
                  setActiveIndex(idx);
                  scrollerRef.current?.scrollTo({ left: idx * 360, behavior: 'smooth' });
                }}
                className={`h-1.5 rounded-full transition-all ${
                  activeIndex === idx
                    ? 'w-5 bg-ink-primary dark:bg-ink-dark'
                    : 'w-1.5 bg-ink-subtle dark:bg-ink-subtle-dark'
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Scroll deliverables left"
            className="p-2.5 rounded-full border border-hairline-light-strong dark:border-hairline-dark-strong text-ink-primary dark:text-ink-dark hover:bg-canvas-light-subtle dark:hover:bg-surface-dark transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Scroll deliverables right"
            className="p-2.5 rounded-full border border-hairline-light-strong dark:border-hairline-dark-strong text-ink-primary dark:text-ink-dark hover:bg-canvas-light-subtle dark:hover:bg-surface-dark transition-colors"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Edge-bleeding Horizontal Gallery */}
      <div
        ref={scrollerRef}
        onScroll={() => {
          if (!scrollerRef.current) return;
          const idx = Math.round(scrollerRef.current.scrollLeft / 380);
          setActiveIndex(Math.min(items.length - 1, Math.max(0, idx)));
        }}
        className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 px-5 sm:px-8 lg:pl-[max(2rem,calc((100vw-1200px)/2+2rem))] lg:pr-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="snap-start shrink-0 w-[85vw] sm:w-[350px] md:w-[370px] flex flex-col text-left group"
          >
            <div className="h-[290px] rounded-[22px] overflow-hidden border border-hairline-light dark:border-hairline-dark shadow-card transition-transform duration-300 ease-out group-hover:-translate-y-1">
              {item.renderPreview()}
            </div>
            <p className="mt-4 text-[13.5px] leading-relaxed">
              <span className="font-semibold text-ink-primary dark:text-ink-dark">{item.title} </span>
              <span className="text-ink-secondary dark:text-ink-secondary-dark">{item.subtitle}</span>
            </p>
          </div>
        ))}
      </div>
    </section>
  );
};

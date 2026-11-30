'use client';

import React, { useEffect, useState, useRef } from 'react';
import { AlertTriangle, Loader2 } from 'lucide-react';

interface MermaidViewerProps {
  code: string;
  zoomLevel?: number;
  className?: string;
  onSvgRendered?: (svg: string) => void;
}

export const MermaidViewer: React.FC<MermaidViewerProps> = ({
  code,
  zoomLevel = 1,
  className = '',
  onSvgRendered
}) => {
  const [svgHtml, setSvgHtml] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;
    const renderDiagram = async () => {
      const cleanCode = code ? code.trim() : '';
      if (!cleanCode) {
        setSvgHtml(null);
        setError(null);
        setIsLoading(false);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const mermaid = (await import('mermaid')).default;
        const isDark = document.documentElement.classList.contains('dark');

        mermaid.initialize({
          startOnLoad: false,
          theme: isDark ? 'dark' : 'neutral',
          securityLevel: 'loose',
          fontFamily: 'inherit',
          themeVariables: {
            fontSize: '12px',
          }
        });

        const id = `mermaid-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
        const { svg } = await mermaid.render(id, cleanCode);

        if (isMounted) {
          setSvgHtml(svg);
          setError(null);
          if (onSvgRendered) {
            onSvgRendered(svg);
          }
        }
      } catch (err: any) {
        if (isMounted) {
          console.error('Mermaid render error:', err);
          setError(err.message || 'Syntax error in Mermaid diagram source.');
          setSvgHtml(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    renderDiagram();
    return () => {
      isMounted = false;
    };
  }, [code]);

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-amber-900 dark:text-amber-300 space-y-2 text-xs">
        <div className="flex items-center gap-2 font-semibold">
          <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
          <span>Diagram Syntax Warning</span>
        </div>
        <p className="font-mono text-[11px] leading-relaxed break-words">{error}</p>
        <p className="text-[10px] text-neutral-500 dark:text-neutral-400">
          Switch to the Code view above to inspect and edit the diagram syntax directly.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12 text-xs text-neutral-400 gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-neutral-500" />
        <span>Synthesizing vector diagram...</span>
      </div>
    );
  }

  if (!svgHtml) {
    return (
      <div className="text-xs text-neutral-400 text-center py-12">
        No diagram source provided.
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`overflow-auto transition-transform duration-150 flex items-center justify-center ${className}`}
      style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'top center' }}
      dangerouslySetInnerHTML={{ __html: svgHtml }}
    />
  );
};

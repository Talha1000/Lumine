import React from 'react';

interface LumineLogoProps {
  className?: string;
  size?: number;
  showWordmark?: boolean;
}

export const LumineLogo: React.FC<LumineLogoProps> = ({
  className = '',
  size = 32,
  showWordmark = true,
}) => {
  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* The Lumine Prismatic Monolith: Pure geometric isometric prism */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-transform duration-300 hover:scale-105 shrink-0"
      >
        <g transform="translate(0, 1)">
          {/* Top Facet: Synthesis & Value (Warm Imperial Amber) */}
          <polygon
            points="20,4 33,11.5 20,19 7,11.5"
            className="fill-amber-500 dark:fill-amber-400 transition-colors"
          />

          {/* Left Facet: Foundation & Structure (Architectural Slate/Navy) */}
          <polygon
            points="7,11.5 20,19 20,34 7,26.5"
            className="fill-slate-700 dark:fill-slate-600 transition-colors"
          />

          {/* Right Facet: Intelligence & Refraction (Electric Sapphire) */}
          <polygon
            points="20,19 33,11.5 33,26.5 20,34"
            className="fill-blue-600 dark:fill-blue-500 transition-colors"
          />

          {/* Precision Inset 'L' Monogram Cutaway */}
          <path
            d="M15 15L15 28L25 28"
            stroke="white"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-95"
          />
        </g>
      </svg>

      {showWordmark && (
        <div className="flex flex-col text-start">
          <span className="font-extrabold text-lg tracking-tight text-slate-950 dark:text-white font-sans leading-none">
            LUMINE
          </span>
          <span className="text-[9px] uppercase font-mono tracking-widest text-slate-500 dark:text-slate-400 mt-0.5">
            Business Workspace
          </span>
        </div>
      )}
    </div>
  );
};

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
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Original SVG Monogram: The Lumine Prism Quadrant */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="transition-transform duration-300 hover:scale-105"
      >
        {/* Isometric Pillar */}
        <rect
          x="6"
          y="6"
          width="12"
          height="28"
          rx="2"
          className="fill-blue-600 dark:fill-blue-500 transition-colors"
        />
        {/* Upper Refraction Wing */}
        <path
          d="M20 6H32C33.1046 6 34 6.89543 34 8V18C34 19.1046 33.1046 20 32 20H20V6Z"
          className="fill-slate-900 dark:fill-slate-100 transition-colors"
        />
        {/* Lower Geometric Focus Block */}
        <path
          d="M20 24H30C31.1046 24 32 24.8954 32 26V32C32 33.1046 31.1046 34 30 34H20V24Z"
          className="fill-amber-600 dark:fill-amber-500 transition-colors"
        />
        {/* Subtle Precision Aperture Dot */}
        <circle cx="12" cy="12" r="2" fill="white" />
      </svg>

      {showWordmark && (
        <div className="flex flex-col">
          <span className="font-semibold text-lg tracking-tight text-slate-950 dark:text-slate-50 font-sans leading-none">
            Lumine
          </span>
          <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 dark:text-slate-400 mt-0.5">
            Systems
          </span>
        </div>
      )}
    </div>
  );
};

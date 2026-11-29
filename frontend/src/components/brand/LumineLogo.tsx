import React from 'react';

interface LumineLogoProps {
  className?: string;
  size?: number;
  showWordmark?: boolean;
}

export const LumineLogo: React.FC<LumineLogoProps> = ({
  className = '',
  size = 28,
  showWordmark = true,
}) => {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Lumine Minimal Aperture Emblem: Pure, refined geometry */}
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-opacity duration-200 hover:opacity-85"
      >
        {/* Soft rounded container with subtle border */}
        <rect
          x="1"
          y="1"
          width="30"
          height="30"
          rx="8"
          className="fill-neutral-900 dark:fill-white stroke-neutral-800 dark:stroke-neutral-200"
          strokeWidth="1"
        />
        {/* The Lumine Focal Beam: An elegant geometric aperture */}
        <circle
          cx="16"
          cy="16"
          r="6.5"
          className="stroke-white dark:stroke-neutral-900"
          strokeWidth="2"
        />
        <path
          d="M16 9.5V6.5M16 25.5V22.5M9.5 16H6.5M25.5 16H22.5"
          className="stroke-white/70 dark:stroke-neutral-900/70"
          strokeWidth="1.75"
          strokeLinecap="round"
        />
        <circle
          cx="16"
          cy="16"
          r="2.2"
          className="fill-white dark:fill-neutral-900"
        />
      </svg>

      {showWordmark && (
        <span className="font-semibold text-lg tracking-[-0.03em] text-neutral-900 dark:text-neutral-100 font-sans leading-none">
          Lumine
        </span>
      )}
    </div>
  );
};

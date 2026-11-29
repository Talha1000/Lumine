import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  helperText,
  className,
  id,
  rows = 3,
  ...props
}) => {
  const textareaId = id || props.name;

  return (
    <div className="flex flex-col gap-1.5 w-full text-start">
      {label && (
        <label htmlFor={textareaId} className="text-xs font-semibold text-slate-700 dark:text-slate-300">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={twMerge(
          clsx(
            "w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white dark:bg-slate-900 border rounded-md transition-colors leading-relaxed",
            "text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 font-sans",
            "focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:border-transparent",
            error
              ? "border-red-500 dark:border-red-500 focus-visible:ring-red-500"
              : "border-slate-300 dark:border-slate-700/80 hover:border-slate-400 dark:hover:border-slate-600",
            className
          )
        )}
        {...props}
      />
      {error && <span className="text-xs text-red-500 font-medium">{error}</span>}
      {helperText && !error && <span className="text-xs text-slate-500 dark:text-slate-400">{helperText}</span>}
    </div>
  );
};

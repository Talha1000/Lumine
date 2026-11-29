import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'amber';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'start' | 'end';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  icon,
  iconPosition = 'start',
  disabled,
  ...props
}) => {
  const baseStyles = "inline-flex items-center justify-center font-medium rounded-md transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.985] btn-tactile cursor-pointer";

  const variants = {
    primary: "bg-blue-600 hover:bg-blue-700 text-white border border-blue-700/60 shadow-subtle focus-visible:ring-blue-500 dark:bg-blue-600 dark:hover:bg-blue-500 dark:border-blue-500/50",
    secondary: "bg-white hover:bg-slate-50 text-slate-800 border border-slate-300/80 shadow-subtle focus-visible:ring-slate-400 dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 dark:border-slate-700",
    outline: "bg-transparent hover:bg-slate-100/70 text-slate-800 border border-slate-300 focus-visible:ring-blue-500 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-slate-800/80",
    ghost: "bg-transparent hover:bg-slate-100 text-slate-700 focus-visible:ring-slate-400 dark:text-slate-300 dark:hover:bg-slate-800/70",
    danger: "bg-red-600 hover:bg-red-700 text-white border border-red-700/60 shadow-subtle focus-visible:ring-red-500",
    amber: "bg-amber-600 hover:bg-amber-700 text-white border border-amber-700/60 shadow-subtle focus-visible:ring-amber-500",
  };

  const sizes = {
    xs: "text-[11px] px-2 py-1 gap-1 font-mono",
    sm: "text-xs px-2.5 py-1.5 gap-1.5",
    md: "text-sm px-3.5 py-2 gap-2",
    lg: "text-base px-5 py-2.5 gap-2.5 font-semibold",
  };

  return (
    <button
      className={twMerge(clsx(baseStyles, variants[variant], sizes[size], className))}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <svg className="animate-spin h-3.5 w-3.5 text-current shrink-0" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
      ) : icon && iconPosition === 'start' ? (
        <span className="shrink-0">{icon}</span>
      ) : null}

      <span>{children}</span>

      {!isLoading && icon && iconPosition === 'end' && (
        <span className="shrink-0">{icon}</span>
      )}
    </button>
  );
};

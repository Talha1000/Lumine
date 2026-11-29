import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  elevated = false,
  ...props
}) => {
  return (
    <div
      className={twMerge(
        clsx(
          "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg transition-colors",
          elevated ? "shadow-elevated" : "shadow-subtle",
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
};

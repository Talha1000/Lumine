'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import {
  Sun,
  Moon,
  Laptop,
  Menu,
  LogOut,
  Layers,
  Columns,
  BookOpen
} from 'lucide-react';
import { IndustrySelector, IndustryContext } from '../workspace/IndustrySelector';

interface WorkspaceHeaderProps {
  currentStudioName: string;
  onMobileMenuToggle: () => void;
  selectedIndustryId?: string;
  onSelectIndustry?: (industry: IndustryContext) => void;
  activeTab?: string;
  viewMode?: 'split' | 'canvas';
  onToggleViewMode?: (mode: 'split' | 'canvas') => void;
  onOpenTemplates?: () => void;
}

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({
  currentStudioName,
  onMobileMenuToggle,
  selectedIndustryId = 'tech_saas',
  onSelectIndustry,
  activeTab = 'launcher',
  viewMode = 'split',
  onToggleViewMode,
  onOpenTemplates
}) => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { user, logout } = useAuth();

  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const themeRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (themeRef.current && !themeRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
      if (userRef.current && !userRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-14 w-full border-b border-hairline-light dark:border-hairline-dark bg-surface-white/90 dark:bg-surface-dark/90 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between z-40 relative transition-colors">
      {/* Left: Mobile Drawer Trigger, Breadcrumb & Industry Selector */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMobileMenuToggle}
          className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark sm:hidden"
          aria-label="Open sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-xs">
          <Link
            href="/"
            className="text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark transition-colors font-medium"
          >
            Lumine
          </Link>
          <span className="text-hairline-light dark:text-hairline-dark">/</span>
          <span className="font-semibold text-ink-primary dark:text-ink-dark truncate">
            {currentStudioName}
          </span>
        </div>

        {/* Industry Domain Selector */}
        {onSelectIndustry && (
          <div className="hidden sm:block ml-2 pl-3 border-l border-hairline-light dark:border-hairline-dark">
            <IndustrySelector
              selectedIndustryId={selectedIndustryId}
              onSelectIndustry={onSelectIndustry}
            />
          </div>
        )}
      </div>

      {/* Center: View Switcher with Sliding Pill (for AI Workspace tab) */}
      {activeTab === 'launcher' && onToggleViewMode && (
        <div className="hidden md:flex items-center p-0.5 rounded-xl border border-hairline-light dark:border-hairline-dark bg-canvas-warm/60 dark:bg-canvas-dark text-xs font-medium relative">
          <button
            onClick={() => onToggleViewMode('split')}
            className={`relative flex items-center gap-1.5 px-3 py-1 rounded-lg transition-colors z-10 ${
              viewMode === 'split'
                ? 'text-ink-primary dark:text-ink-dark font-semibold'
                : 'text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark'
            }`}
            title="Split Engine View: Conversation + Live Artifact"
          >
            {viewMode === 'split' && (
              <motion.div
                layoutId="viewModeHeaderPill"
                className="absolute inset-0 bg-surface-white dark:bg-neutral-800 rounded-lg shadow-xs -z-10"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <Columns className="w-3.5 h-3.5" />
            <span>Split Engine</span>
          </button>

          <button
            onClick={() => onToggleViewMode('canvas')}
            className={`relative flex items-center gap-1.5 px-3 py-1 rounded-lg transition-colors z-10 ${
              viewMode === 'canvas'
                ? 'text-brand-clay dark:text-brand-ochre font-semibold'
                : 'text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark'
            }`}
            title="Spatial Canvas View: Interconnected Objectives, Assumptions & Models"
          >
            {viewMode === 'canvas' && (
              <motion.div
                layoutId="viewModeHeaderPill"
                className="absolute inset-0 bg-surface-white dark:bg-neutral-800 rounded-lg shadow-xs -z-10"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}
            <Layers className="w-3.5 h-3.5 text-brand-clay" />
            <span>Spatial Canvas</span>
          </button>
        </div>
      )}

      {/* Right: Templates Button, Theme & Account */}
      <div className="flex items-center gap-2">
        {/* Templates Trigger */}
        {onOpenTemplates && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onOpenTemplates}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-hairline-light dark:border-hairline-dark hover:border-brand-clay/30 hover:bg-canvas-warm dark:hover:bg-neutral-800 text-xs font-medium text-ink-secondary dark:text-neutral-300 transition-colors shadow-xs"
            title="Explore Pre-Configured Templates"
          >
            <BookOpen className="w-3.5 h-3.5 text-brand-clay" />
            <span className="hidden sm:inline">Templates</span>
          </motion.button>
        )}

        {/* Theme Toggle */}
        <div className="relative" ref={themeRef}>
          <button
            onClick={() => setThemeMenuOpen(!themeMenuOpen)}
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark hover:bg-canvas-warm dark:hover:bg-neutral-800 transition-colors"
            title="Toggle theme"
            aria-label="Toggle theme"
          >
            {resolvedTheme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          </button>

          <AnimatePresence>
            {themeMenuOpen && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -4 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-1.5 w-32 bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark rounded-xl shadow-floating py-1 z-50 text-xs"
              >
                <button
                  onClick={() => { setTheme('light'); setThemeMenuOpen(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 transition-colors ${
                    theme === 'light' ? 'font-medium text-ink-primary dark:text-ink-dark bg-canvas-warm dark:bg-neutral-800' : 'text-ink-muted hover:bg-canvas-warm/50'
                  }`}
                >
                  <Sun className="w-3.5 h-3.5" />
                  <span>Light</span>
                </button>
                <button
                  onClick={() => { setTheme('dark'); setThemeMenuOpen(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 transition-colors ${
                    theme === 'dark' ? 'font-medium text-ink-primary dark:text-ink-dark bg-canvas-warm dark:bg-neutral-800' : 'text-ink-muted hover:bg-canvas-warm/50'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" />
                  <span>Dark</span>
                </button>
                <button
                  onClick={() => { setTheme('system'); setThemeMenuOpen(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 transition-colors ${
                    theme === 'system' ? 'font-medium text-ink-primary dark:text-ink-dark bg-canvas-warm dark:bg-neutral-800' : 'text-ink-muted hover:bg-canvas-warm/50'
                  }`}
                >
                  <Laptop className="w-3.5 h-3.5" />
                  <span>System</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User / Account Button */}
        {user ? (
          <div className="relative" ref={userRef}>
            <button
              onClick={() => setUserMenuOpen(!userMenuOpen)}
              className="flex items-center gap-2 pl-2 pr-1 py-1 rounded-lg hover:bg-canvas-warm dark:hover:bg-neutral-800 transition-colors text-xs text-ink-primary dark:text-ink-dark"
            >
              <div className="w-6 h-6 rounded-full bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 flex items-center justify-center font-medium text-[11px]">
                {user.email ? user.email[0].toUpperCase() : 'U'}
              </div>
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: -4 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: -4 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-1.5 w-48 bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark rounded-xl shadow-floating py-1.5 z-50 text-xs"
                >
                  <div className="px-3 py-2 border-b border-hairline-light dark:border-hairline-dark">
                    <div className="font-semibold text-ink-primary dark:text-ink-dark truncate">{user.full_name || 'Account'}</div>
                    <div className="text-[11px] text-ink-muted truncate">{user.email}</div>
                  </div>
                  <button
                    onClick={() => { logout(); setUserMenuOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-rose-600 dark:text-rose-400 hover:bg-canvas-warm dark:hover:bg-neutral-800 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign out</span>
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : (
          <Link
            href="/login"
            className="px-3 py-1.5 text-xs font-medium rounded-lg bg-neutral-900 text-white dark:bg-neutral-100 dark:text-neutral-900 hover:opacity-90 transition-opacity"
          >
            Sign in
          </Link>
        )}
      </div>
    </header>
  );
};

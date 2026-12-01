'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { LumineLogo } from '../brand/LumineLogo';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Sun, Moon, Laptop, Menu, X } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { user, logout } = useAuth();
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const themeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (themeRef.current && !themeRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navLinks = [
    { label: 'Workspace', href: '#workspace' },
    { label: 'Deliverables', href: '#deliverables' },
    { label: 'Templates', href: '#templates' },
    { label: 'Pricing', href: '#pricing' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 ${
        scrolled
          ? 'bg-canvas-light/95 dark:bg-canvas-dark/95 backdrop-blur-xl border-b border-hairline-light dark:border-hairline-dark'
          : 'bg-canvas-light/85 dark:bg-canvas-dark/85 backdrop-blur-md border-b border-transparent'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="shrink-0 focus:outline-none">
          <LumineLogo size={22} />
        </Link>

        {/* Quiet Center Navigation */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-7 text-[13px] font-medium text-ink-secondary dark:text-ink-secondary-dark">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Minimal Theme Switcher */}
          <div className="relative" ref={themeRef}>
            <button
              type="button"
              onClick={() => setThemeMenuOpen(!themeMenuOpen)}
              className="p-2 rounded-full text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark hover:bg-canvas-light-subtle dark:hover:bg-surface-dark transition-colors"
              aria-label="Theme preference"
              aria-expanded={themeMenuOpen}
            >
              {resolvedTheme === 'dark' ? (
                <Moon className="w-4 h-4" />
              ) : (
                <Sun className="w-4 h-4" />
              )}
            </button>

            <AnimatePresence>
              {themeMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.14 }}
                  className="absolute right-0 mt-2 w-32 bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark rounded-xl shadow-float p-1 z-50 text-xs"
                >
                  {[
                    { id: 'light' as const, label: 'Light', icon: <Sun className="w-3.5 h-3.5" /> },
                    { id: 'dark' as const, label: 'Dark', icon: <Moon className="w-3.5 h-3.5" /> },
                    { id: 'system' as const, label: 'System', icon: <Laptop className="w-3.5 h-3.5" /> },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setTheme(opt.id);
                        setThemeMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-left transition-colors ${
                        theme === opt.id
                          ? 'bg-canvas-light-subtle dark:bg-surface-dark-elevated text-ink-primary dark:text-ink-dark font-medium'
                          : 'text-ink-secondary dark:text-ink-secondary-dark hover:bg-canvas-light-subtle/60 dark:hover:bg-surface-dark-elevated/60'
                      }`}
                    >
                      {opt.icon}
                      <span>{opt.label}</span>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {user ? (
            <div className="hidden sm:flex items-center gap-2.5">
              <button
                type="button"
                onClick={logout}
                className="text-[13px] font-medium text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark px-2.5 py-1.5 transition-colors"
              >
                Sign out
              </button>
              <Link
                href="/workspace"
                className="px-4 py-2 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-[13px] font-medium btn-tactile"
              >
                Open workspace
              </Link>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="text-[13px] font-medium text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark px-3 py-1.5 transition-colors"
              >
                Sign in
              </Link>
              <Link
                href="/workspace"
                className="px-4 py-2 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-[13px] font-medium btn-tactile"
              >
                Start for free
              </Link>
            </div>
          )}

          {/* Mobile Drawer Button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-full text-ink-secondary hover:text-ink-primary dark:hover:text-ink-dark md:hidden"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden border-t border-hairline-light dark:border-hairline-dark bg-canvas-light dark:bg-canvas-dark px-5 py-4 space-y-3"
          >
            <div className="flex flex-col space-y-2.5 text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark">
              {navLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-1 hover:text-ink-primary dark:hover:text-ink-dark"
                >
                  {item.label}
                </a>
              ))}
            </div>
            <div className="pt-3 border-t border-hairline-light dark:border-hairline-dark flex items-center gap-3">
              {!user && (
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-2 rounded-full border border-hairline-light-strong dark:border-hairline-dark-strong text-xs font-medium text-ink-primary dark:text-ink-dark"
                >
                  Sign in
                </Link>
              )}
              <Link
                href="/workspace"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center px-4 py-2 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs font-medium"
              >
                {user ? 'Open workspace' : 'Start for free'}
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

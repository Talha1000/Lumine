'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LumineLogo } from '../brand/LumineLogo';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Sun, Moon, Laptop, Menu, X, ArrowUpRight } from 'lucide-react';

export const Navbar: React.FC = () => {
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { user } = useAuth();
  const pathname = usePathname();

  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const themeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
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

  const isWorkspace = pathname?.startsWith('/workspace');

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-200 ${
        scrolled
          ? 'bg-canvas-light/95 dark:bg-canvas-dark/95 backdrop-blur-md border-b border-hairline-light dark:border-hairline-dark shadow-subtle'
          : 'bg-canvas-light/85 dark:bg-canvas-dark/85 backdrop-blur-xs border-b border-transparent'
      }`}
    >
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="flex items-center transition-opacity hover:opacity-80 shrink-0">
          <LumineLogo size={26} />
        </Link>

        {/* Centered Editorial Nav */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-8 text-[13px] font-medium tracking-tight text-ink-secondary dark:text-ink-secondary-dark">
          <Link
            href="/#workspace"
            className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors"
          >
            Workspace
          </Link>
          <Link
            href="/#deliverables"
            className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors"
          >
            Deliverables
          </Link>
          <Link
            href="/#industries"
            className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors"
          >
            Industries
          </Link>
          <Link
            href="/#pricing"
            className="hover:text-ink-primary dark:hover:text-ink-dark transition-colors"
          >
            Pricing
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          {/* Theme Selector */}
          <div className="relative" ref={themeRef}>
            <button
              onClick={() => setThemeMenuOpen(!themeMenuOpen)}
              className="p-2 rounded-full text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark hover:bg-canvas-light-subtle dark:hover:bg-surface-dark transition-colors"
              title="Switch appearance"
              aria-label="Switch appearance"
            >
              {resolvedTheme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            </button>

            {themeMenuOpen && (
              <div className="absolute right-0 mt-2 w-36 bg-surface-white dark:bg-surface-dark border border-hairline-light dark:border-hairline-dark rounded-xl shadow-floating py-1 z-50 text-xs">
                {[
                  { id: 'light', label: 'Light', Icon: Sun },
                  { id: 'dark', label: 'Dark', Icon: Moon },
                  { id: 'system', label: 'System', Icon: Laptop },
                ].map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    onClick={() => {
                      setTheme(id as 'light' | 'dark' | 'system');
                      setThemeMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-2.5 px-3 py-1.5 transition-colors ${
                      theme === id
                        ? 'font-medium text-ink-primary dark:text-ink-dark bg-canvas-light-subtle dark:bg-surface-dark-hover'
                        : 'text-ink-secondary dark:text-ink-secondary-dark hover:bg-canvas-light-subtle/60 dark:hover:bg-surface-dark-hover/60'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {!user && (
            <Link
              href="/login"
              className="hidden sm:inline-flex px-3 py-1.5 text-[13px] font-medium text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark transition-colors"
            >
              Sign in
            </Link>
          )}

          <Link
            href="/workspace"
            className={`px-4 py-2 text-[13px] font-medium rounded-full transition-all flex items-center gap-1.5 btn-tactile ${
              isWorkspace
                ? 'bg-brand-clay text-white'
                : 'bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary'
            }`}
          >
            <span>{user ? 'Open Workspace' : 'Try Workspace'}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark md:hidden"
            aria-label="Open navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-hairline-light dark:border-hairline-dark bg-canvas-light dark:bg-canvas-dark px-5 py-5 space-y-3">
          {[
            { href: '/#workspace', label: 'Workspace' },
            { href: '/#deliverables', label: 'Deliverables' },
            { href: '/#industries', label: 'Industries' },
            { href: '/#pricing', label: 'Pricing' },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-ink-primary dark:text-ink-dark py-1.5"
            >
              {item.label}
            </Link>
          ))}
          {!user && (
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-sm font-medium text-ink-secondary dark:text-ink-secondary-dark py-1.5"
            >
              Sign in
            </Link>
          )}
        </div>
      )}
    </header>
  );
};

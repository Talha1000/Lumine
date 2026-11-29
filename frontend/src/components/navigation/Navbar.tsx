'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LumineLogo } from '../brand/LumineLogo';
import { Button } from '../ui/Button';
import { useI18n } from '../../context/I18nContext';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { SupportedLocale } from '../../i18n/translations';
import { Globe, Sun, Moon, Laptop, ChevronDown, User, LogOut, ArrowRight, Menu, X } from 'lucide-react';

const LANGUAGE_LABELS: Record<SupportedLocale, { label: string; native: string }> = {
  en: { label: "English", native: "English" },
  zh: { label: "Chinese", native: "简体中文" },
  es: { label: "Spanish", native: "Español" },
  hi: { label: "Hindi", native: "हिन्दी" },
  ar: { label: "Arabic", native: "العربية" },
  fr: { label: "French", native: "Français" },
  pt: { label: "Portuguese", native: "Português" },
  bn: { label: "Bengali", native: "বাংলা" },
  ja: { label: "Japanese", native: "日本語" },
  de: { label: "German", native: "Deutsch" },
};

export const Navbar: React.FC = () => {
  const { locale, setLocale, t } = useI18n();
  const { theme, setTheme, resolvedTheme } = useTheme();
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const langRef = useRef<HTMLDivElement>(null);
  const themeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
      if (themeRef.current && !themeRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200/80 dark:border-slate-800/80 bg-white/95 dark:bg-slate-950/95 backdrop-blur-md transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Monogram & Name */}
        <Link href="/" className="flex items-center gap-3">
          <LumineLogo size={32} />
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-7">
          <Link
            href="/#solutions"
            className="text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white transition-colors"
          >
            {t.navSolutions}
          </Link>
          <Link
            href="/#workflows"
            className="text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white transition-colors"
          >
            {t.navWorkflows}
          </Link>
          <Link
            href="/#pricing"
            className="text-xs font-semibold uppercase tracking-wider text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white transition-colors"
          >
            {t.navPricing}
          </Link>
          <Link
            href="/workspace"
            className={`text-xs font-semibold uppercase tracking-wider transition-colors ${
              pathname?.startsWith('/workspace')
                ? 'text-blue-600 dark:text-blue-400 font-bold'
                : 'text-slate-600 hover:text-slate-950 dark:text-slate-300 dark:hover:text-white'
            }`}
          >
            {t.navWorkspace}
          </Link>
        </nav>

        {/* Action Controls & Selectors */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Language Selector Dropdown */}
          <div className="relative" ref={langRef}>
            <button
              onClick={() => setLangMenuOpen(!langMenuOpen)}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 transition-colors"
              title="Change Language"
              aria-label="Language Selector"
            >
              <Globe className="w-3.5 h-3.5 text-slate-500" />
              <span className="font-mono uppercase">{locale}</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-elevated py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                {(Object.keys(LANGUAGE_LABELS) as SupportedLocale[]).map((loc) => (
                  <button
                    key={loc}
                    onClick={() => {
                      setLocale(loc);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 text-xs text-start transition-colors ${
                      locale === loc
                        ? 'bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 font-medium'
                        : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span>{LANGUAGE_LABELS[loc].native}</span>
                    <span className="font-mono text-[10px] text-slate-400 uppercase">{loc}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Theme Selector Toggle */}
          <div className="relative" ref={themeRef}>
            <button
              onClick={() => setThemeMenuOpen(!themeMenuOpen)}
              className="p-2 text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white rounded-md border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
              title="Theme Toggle"
              aria-label="Theme Selector"
            >
              {resolvedTheme === 'dark' ? <Moon className="w-4 h-4 text-blue-400" /> : <Sun className="w-4 h-4 text-amber-500" />}
            </button>

            {themeMenuOpen && (
              <div className="absolute right-0 mt-2 w-36 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg shadow-elevated py-1 z-50">
                <button
                  onClick={() => { setTheme('light'); setThemeMenuOpen(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs text-start ${theme === 'light' ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  <Sun className="w-3.5 h-3.5 text-amber-500" />
                  <span>{t.themeLight}</span>
                </button>
                <button
                  onClick={() => { setTheme('dark'); setThemeMenuOpen(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs text-start ${theme === 'dark' ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  <Moon className="w-3.5 h-3.5 text-blue-400" />
                  <span>{t.themeDark}</span>
                </button>
                <button
                  onClick={() => { setTheme('system'); setThemeMenuOpen(false); }}
                  className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs text-start ${theme === 'system' ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                >
                  <Laptop className="w-3.5 h-3.5 opacity-60" />
                  <span>{t.themeSystem}</span>
                </button>
              </div>
            )}
          </div>

          {/* User Auth Controls */}
          {user ? (
            <div className="flex items-center gap-2">
              <Link href="/workspace">
                <Button size="sm" variant="secondary" icon={<User className="w-3.5 h-3.5 text-blue-500" />}>
                  <span className="hidden sm:inline">{user.full_name.split(' ')[0]}</span>
                </Button>
              </Link>
              <button
                onClick={logout}
                className="p-2 text-slate-500 hover:text-red-600 dark:hover:text-red-400 rounded-md transition-colors"
                title={t.navLogout}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="hidden sm:inline-block">
                <Button size="sm" variant="ghost">
                  {t.navLogin}
                </Button>
              </Link>
              <Link href="/workspace">
                <Button size="sm" variant="primary" icon={<ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />}>
                  Open Workspace
                </Button>
              </Link>
            </div>
          )}

          {/* Mobile hamburger toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-4 py-3 space-y-2">
          <Link
            href="/#solutions"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            {t.navSolutions}
          </Link>
          <Link
            href="/#workflows"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            {t.navWorkflows}
          </Link>
          <Link
            href="/#pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-slate-700 dark:text-slate-300"
          >
            {t.navPricing}
          </Link>
          <Link
            href="/workspace"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm font-medium text-blue-600 dark:text-blue-400"
          >
            {t.navWorkspace}
          </Link>
        </div>
      )}
    </header>
  );
};

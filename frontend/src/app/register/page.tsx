'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LumineLogo } from '../../components/brand/LumineLogo';
import { useAuth } from '../../context/AuthContext';
import { ArrowRight, Loader2 } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/v1/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: name,
          email,
          password,
          preferred_language: 'en',
        }),
      });
      if (res.ok) {
        // Auto login on registration
        const loginRes = await fetch('/api/v1/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        if (loginRes.ok) {
          const data = await loginRes.json();
          await login(data.access_token);
          router.push('/workspace');
          return;
        }
        router.push('/login');
      } else {
        const err = await res.json();
        setErrorMsg(err.detail || 'Registration failed.');
      }
    } catch {
      setErrorMsg('Network error. Ensure the Lumine backend is running.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas-light dark:bg-canvas-dark bg-architectural-grain flex flex-col justify-center py-12 sm:px-6 lg:px-8 transition-colors">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-block mb-5">
          <LumineLogo size={30} />
        </Link>
        <h1 className="font-display text-3xl font-medium tracking-[-0.03em] text-ink-primary dark:text-ink-dark">
          Create your{' '}
          <span className="font-serif italic font-normal text-brand-clay">workspace</span>
        </h1>
        <p className="mt-1.5 text-xs text-ink-secondary dark:text-ink-secondary-dark">
          Start generating models, decks, and business briefs for free.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        <div className="p-8 rounded-[24px] bg-surface-white dark:bg-surface-dark border border-hairline-light-strong dark:border-hairline-dark-strong shadow-spatial space-y-6">
          
          {errorMsg && (
            <div className="p-3 text-xs bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/40 text-rose-700 dark:text-rose-300 rounded-xl">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-medium text-ink-secondary dark:text-ink-secondary-dark block mb-1.5">
                Full Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-canvas-light dark:bg-canvas-dark border border-hairline-light-strong dark:border-hairline-dark-strong rounded-xl text-ink-primary dark:text-ink-dark focus:outline-none focus:border-brand-clay transition-colors"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-ink-secondary dark:text-ink-secondary-dark block mb-1.5">
                Work Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-canvas-light dark:bg-canvas-dark border border-hairline-light-strong dark:border-hairline-dark-strong rounded-xl text-ink-primary dark:text-ink-dark focus:outline-none focus:border-brand-clay transition-colors"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-ink-secondary dark:text-ink-secondary-dark block mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-canvas-light dark:bg-canvas-dark border border-hairline-light-strong dark:border-hairline-dark-strong rounded-xl text-ink-primary dark:text-ink-dark focus:outline-none focus:border-brand-clay transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-full bg-ink-primary text-white dark:bg-ink-dark dark:text-ink-primary text-xs font-medium transition-all flex items-center justify-center gap-1.5 disabled:opacity-50 btn-tactile"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Creating Account...</span>
                </>
              ) : (
                <>
                  <span>Create Account</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>

          <div className="pt-4 border-t border-hairline-light dark:border-hairline-dark text-center text-xs text-ink-secondary dark:text-ink-secondary-dark">
            Already have an account?{' '}
            <Link href="/login" className="font-medium text-ink-primary dark:text-ink-dark hover:text-brand-clay transition-colors underline underline-offset-4">
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

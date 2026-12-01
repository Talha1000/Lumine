'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Server,
  Trash2,
  X,
  Search,
} from 'lucide-react';
import {
  api,
  getSessionCredentials,
  setSessionCredentials,
  SessionProviderCredentials,
} from '../../lib/api';

interface CredentialsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCredentialsUpdated?: () => void;
}

interface SavedCredSummary {
  provider: string;
  key_hint: string;
  base_url: string;
  model_name: string;
  is_verified: boolean;
  last_error?: string | null;
  updated_at?: string | null;
}

interface CredentialsStatusResponse {
  authenticated: boolean;
  env_configured: Record<string, boolean>;
  session_providers: string[];
  saved_credentials: Record<string, SavedCredSummary>;
}

interface TestResult {
  valid: boolean;
  provider: string;
  status_code?: number | null;
  message: string;
  detected_models?: string[];
}

type ProviderKey =
  | 'google'
  | 'openai'
  | 'anthropic'
  | 'xai'
  | 'compatible'
  | 'tavily'
  | 'serper'
  | 'brave';

interface ProviderMeta {
  id: ProviderKey;
  label: string;
  envVar: string;
  placeholder: string;
  description: string;
  category: 'llm' | 'search';
}

const PROVIDERS: ProviderMeta[] = [
  {
    id: 'google',
    label: 'Google Gemini',
    envVar: 'GEMINI_API_KEY',
    placeholder: 'AIza...',
    description: 'Gemini 2.5 Pro & Flash with vision, search & long context',
    category: 'llm',
  },
  {
    id: 'openai',
    label: 'OpenAI',
    envVar: 'OPENAI_API_KEY',
    placeholder: 'sk-...',
    description: 'GPT-4o, o3-mini, DALL-E / image & Whisper audio',
    category: 'llm',
  },
  {
    id: 'anthropic',
    label: 'Anthropic Claude',
    envVar: 'ANTHROPIC_API_KEY',
    placeholder: 'sk-ant-...',
    description: 'Claude Sonnet & Haiku reasoning and coding models',
    category: 'llm',
  },
  {
    id: 'xai',
    label: 'xAI Grok',
    envVar: 'XAI_API_KEY',
    placeholder: 'xai-...',
    description: 'Grok 3 reasoning and analysis models',
    category: 'llm',
  },
  {
    id: 'compatible',
    label: 'OpenAI-Compatible / Ollama',
    envVar: 'COMPATIBLE_BASE_URL',
    placeholder: 'Optional bearer token',
    description: 'Local Ollama (http://localhost:11434/v1), vLLM, LM Studio, or Together',
    category: 'llm',
  },
  {
    id: 'tavily',
    label: 'Tavily Search',
    envVar: 'TAVILY_API_KEY',
    placeholder: 'tvly-...',
    description: 'Enhanced AI web research search backend',
    category: 'search',
  },
  {
    id: 'serper',
    label: 'Serper Google Search',
    envVar: 'SERPER_API_KEY',
    placeholder: 'serper key...',
    description: 'Real-time Google SERP JSON search results',
    category: 'search',
  },
  {
    id: 'brave',
    label: 'Brave Search API',
    envVar: 'BRAVE_API_KEY',
    placeholder: 'BSA...',
    description: 'Independent web search index API',
    category: 'search',
  },
];

export const CredentialsModal: React.FC<CredentialsModalProps> = ({
  isOpen,
  onClose,
  onCredentialsUpdated,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const [status, setStatus] = useState<CredentialsStatusResponse | null>(null);
  const [sessionCreds, setSessionCredsState] = useState<SessionProviderCredentials>({});
  const [draftKeys, setDraftKeys] = useState<Record<string, string>>({});
  const [compatBaseUrl, setCompatBaseUrl] = useState('http://localhost:11434/v1');
  const [compatModel, setCompatModel] = useState('llama3.2');
  const [visibleKeys, setVisibleKeys] = useState<Record<string, boolean>>({});
  const [testingProvider, setTestingProvider] = useState<string | null>(null);
  const [savingProvider, setSavingProvider] = useState<string | null>(null);
  const [testResults, setTestResults] = useState<Record<string, TestResult>>({});
  const [showSearchSection, setShowSearchSection] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadStatus = async () => {
    const currentSession = getSessionCredentials();
    setSessionCredsState(currentSession);
    if (currentSession.compatible_base_url) {
      setCompatBaseUrl(currentSession.compatible_base_url);
    }
    if (currentSession.compatible_model) {
      setCompatModel(currentSession.compatible_model);
    }
    try {
      const res = await api.get<CredentialsStatusResponse>('/api/v1/runtime/credentials');
      setStatus(res);
      const savedCompat = res.saved_credentials?.compatible;
      if (!currentSession.compatible_base_url && savedCompat?.base_url) {
        setCompatBaseUrl(savedCompat.base_url);
      }
      if (!currentSession.compatible_model && savedCompat?.model_name) {
        setCompatModel(savedCompat.model_name);
      }
    } catch {
      setStatus(null);
    }
  };

  // Sync open/close state with native <dialog>.showModal()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    dialog.setAttribute('closedby', 'any');

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      loadStatus();
      setNotice(null);
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Progressive fallback for browsers lacking <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close('backdrop');
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  const notifyUpdated = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('lumine:credentials_updated'));
    }
    onCredentialsUpdated?.();
  };

  const getCurrentDraftKey = (prov: ProviderKey): string => {
    if (draftKeys[prov] !== undefined) return draftKeys[prov];
    if (prov === 'compatible') return sessionCreds.compatible_api_key || '';
    return (sessionCreds[prov as keyof SessionProviderCredentials] as string) || '';
  };

  const handleTest = async (prov: ProviderKey) => {
    setTestingProvider(prov);
    setNotice(null);
    try {
      const apiKey = getCurrentDraftKey(prov);
      const payload =
        prov === 'compatible'
          ? {
              provider: prov,
              api_key: apiKey,
              base_url: compatBaseUrl.trim(),
              model_name: compatModel.trim(),
            }
          : {
              provider: prov,
              api_key: apiKey,
            };

      const res = await api.post<TestResult>('/api/v1/runtime/credentials/test', payload);
      setTestResults((prev) => ({ ...prev, [prov]: res }));
      if (prov === 'compatible' && res.valid && res.detected_models?.length) {
        if (!compatModel.trim() || compatModel.trim() === 'llama3.2') {
          setCompatModel(res.detected_models[0]);
        }
      }
    } catch (err: any) {
      setTestResults((prev) => ({
        ...prev,
        [prov]: {
          valid: false,
          provider: prov,
          message: err?.message || 'Verification request failed',
        },
      }));
    } finally {
      setTestingProvider(null);
    }
  };

  const handleSave = async (prov: ProviderKey) => {
    setSavingProvider(prov);
    setNotice(null);
    const apiKey = getCurrentDraftKey(prov).trim();

    try {
      if (status?.authenticated) {
        const body =
          prov === 'compatible'
            ? {
                provider: prov,
                api_key: apiKey,
                base_url: compatBaseUrl.trim(),
                model_name: compatModel.trim() || 'llama3.2',
                verify_before_save: true,
              }
            : {
                provider: prov,
                api_key: apiKey,
                verify_before_save: true,
              };
        const saved = await api.put<SavedCredSummary>('/api/v1/runtime/credentials', body);
        setTestResults((prev) => ({
          ...prev,
          [prov]: {
            valid: saved.is_verified,
            provider: prov,
            message: saved.is_verified
              ? 'Verified & encrypted in your account'
              : saved.last_error || 'Saved encrypted (unverified)',
          },
        }));
        // Remove stale session override so DB stays canonical when signed in
        const nextSess = { ...getSessionCredentials() };
        if (prov === 'compatible') {
          delete nextSess.compatible_base_url;
          delete nextSess.compatible_api_key;
          delete nextSess.compatible_model;
        } else {
          delete nextSess[prov as keyof SessionProviderCredentials];
        }
        setSessionCredentials(nextSess);
        setDraftKeys((prev) => ({ ...prev, [prov]: '' }));
        setNotice(`${prov.toUpperCase()} credential encrypted and saved to your account.`);
      } else {
        // Guest session mode via X-Lumine-Provider-Credentials header
        const nextSess: SessionProviderCredentials = { ...getSessionCredentials() };
        if (prov === 'compatible') {
          if (!compatBaseUrl.trim().startsWith('http')) {
            setNotice('Enter a valid http:// or https:// base URL.');
            setSavingProvider(null);
            return;
          }
          nextSess.compatible_base_url = compatBaseUrl.trim();
          nextSess.compatible_model = compatModel.trim() || 'llama3.2';
          if (apiKey) nextSess.compatible_api_key = apiKey;
          else delete nextSess.compatible_api_key;
        } else {
          if (!apiKey) {
            setNotice('Enter an API key before saving.');
            setSavingProvider(null);
            return;
          }
          nextSess[prov as keyof SessionProviderCredentials] = apiKey;
        }
        setSessionCredentials(nextSess);
        setNotice(
          'Saved for this browser session. Sign in if you want keys encrypted in your account.'
        );
      }

      await loadStatus();
      notifyUpdated();
    } catch (err: any) {
      setNotice(err?.message || 'Could not save credential.');
    } finally {
      setSavingProvider(null);
    }
  };

  const handleDelete = async (prov: ProviderKey) => {
    setSavingProvider(prov);
    setNotice(null);
    try {
      if (status?.authenticated && status.saved_credentials?.[prov]) {
        await api.delete(`/api/v1/runtime/credentials/${prov}`);
      }
      const nextSess: SessionProviderCredentials = { ...getSessionCredentials() };
      if (prov === 'compatible') {
        delete nextSess.compatible_base_url;
        delete nextSess.compatible_api_key;
        delete nextSess.compatible_model;
      } else {
        delete nextSess[prov as keyof SessionProviderCredentials];
      }
      setSessionCredentials(nextSess);
      setDraftKeys((prev) => ({ ...prev, [prov]: '' }));
      setTestResults((prev) => {
        const copy = { ...prev };
        delete copy[prov];
        return copy;
      });
      await loadStatus();
      notifyUpdated();
      setNotice(`Removed ${prov} credential.`);
    } catch (err: any) {
      setNotice(err?.message || 'Failed to remove credential.');
    } finally {
      setSavingProvider(null);
    }
  };

  const renderProviderRow = (meta: ProviderMeta, index: number) => {
    const prov = meta.id;
    const saved = status?.saved_credentials?.[prov];
    const inEnv = Boolean(status?.env_configured?.[prov]);
    const inSession = Boolean(
      prov === 'compatible'
        ? sessionCreds.compatible_base_url
        : sessionCreds[prov as keyof SessionProviderCredentials]
    );
    const result = testResults[prov];
    const isTesting = testingProvider === prov;
    const isSaving = savingProvider === prov;
    const showSecret = Boolean(visibleKeys[prov]);
    const currentKey = getCurrentDraftKey(prov);

    return (
      <div
        key={meta.id}
        className="rounded-xl border border-hairline-light dark:border-hairline-dark bg-canvas-light/60 dark:bg-surface-dark-elevated/60 p-4 space-y-3"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-ink-primary dark:text-ink-dark">
                {meta.label}
              </span>
              <code className="text-[10px] px-1.5 py-0.5 rounded bg-surface-white dark:bg-neutral-800 border border-hairline-light dark:border-hairline-dark text-ink-muted">
                {meta.envVar}
              </code>
            </div>
            <p className="text-xs text-ink-muted mt-0.5">{meta.description}</p>
          </div>

          <div className="flex items-center gap-1.5">
            {saved && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                <CheckCircle2 className="w-3 h-3" />
                Account ({saved.key_hint || 'Saved'})
              </span>
            )}
            {inSession && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-brand-clay/10 text-brand-clay border border-brand-clay/20">
                Session Active
              </span>
            )}
            {inEnv && !saved && !inSession && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-sky-500/10 text-sky-700 dark:text-sky-300 border border-sky-500/20">
                Server Env
              </span>
            )}
            {!saved && !inSession && !inEnv && (
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] text-ink-muted bg-surface-white dark:bg-neutral-800 border border-hairline-light dark:border-hairline-dark">
                Not configured
              </span>
            )}
          </div>
        </div>

        {prov === 'compatible' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-ink-secondary dark:text-ink-secondary-dark">
                Base URL
              </span>
              <input
                type="url"
                value={compatBaseUrl}
                onChange={(e) => setCompatBaseUrl(e.target.value)}
                placeholder="http://localhost:11434/v1"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-hairline-light-strong dark:border-hairline-dark-strong bg-surface-white dark:bg-surface-dark text-ink-primary dark:text-ink-dark focus:outline-none focus:ring-2 focus:ring-brand-clay/30"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-ink-secondary dark:text-ink-secondary-dark">
                Model ID
              </span>
              <input
                type="text"
                value={compatModel}
                onChange={(e) => setCompatModel(e.target.value)}
                placeholder="llama3.2"
                className="w-full px-3 py-1.5 text-xs rounded-lg border border-hairline-light-strong dark:border-hairline-dark-strong bg-surface-white dark:bg-surface-dark text-ink-primary dark:text-ink-dark focus:outline-none focus:ring-2 focus:ring-brand-clay/30"
              />
            </label>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <input
              type={showSecret ? 'text' : 'password'}
              autoFocus={index === 0}
              autoComplete="off"
              spellCheck={false}
              aria-label={`${meta.label} API key`}
              value={currentKey}
              onChange={(e) =>
                setDraftKeys((prev) => ({ ...prev, [prov]: e.target.value }))
              }
              placeholder={
                saved && !currentKey
                  ? `Saved (${saved.key_hint}) — enter new key to replace`
                  : meta.placeholder
              }
              className="w-full pl-3 pr-9 py-1.5 text-xs font-mono rounded-lg border border-hairline-light-strong dark:border-hairline-dark-strong bg-surface-white dark:bg-surface-dark text-ink-primary dark:text-ink-dark focus:outline-none focus:ring-2 focus:ring-brand-clay/30"
            />
            <button
              type="button"
              onClick={() =>
                setVisibleKeys((prev) => ({ ...prev, [prov]: !prev[prov] }))
              }
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark"
              aria-label={showSecret ? `Hide ${meta.label} key` : `Show ${meta.label} key`}
            >
              {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={isTesting || isSaving}
              onClick={() => handleTest(prov)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-hairline-light-strong dark:border-hairline-dark-strong bg-surface-white dark:bg-surface-dark text-ink-primary dark:text-ink-dark hover:bg-canvas-warm dark:hover:bg-neutral-800 disabled:opacity-50 transition-colors inline-flex items-center gap-1.5"
            >
              {isTesting && <Loader2 className="w-3 h-3 animate-spin" />}
              <span>Test Connection</span>
            </button>

            <button
              type="button"
              disabled={
                isTesting ||
                isSaving ||
                (prov !== 'compatible' && !currentKey.trim())
              }
              onClick={() => handleSave(prov)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg bg-ink-primary dark:bg-white text-white dark:text-ink-primary hover:opacity-90 disabled:opacity-40 transition-opacity inline-flex items-center gap-1.5"
            >
              {isSaving && <Loader2 className="w-3 h-3 animate-spin" />}
              <span>{status?.authenticated ? 'Save' : 'Use in Session'}</span>
            </button>

            {(saved || inSession) && (
              <button
                type="button"
                disabled={isTesting || isSaving}
                onClick={() => handleDelete(prov)}
                aria-label={`Remove ${meta.label} credential`}
                title={`Remove ${meta.label} credential`}
                className="p-1.5 rounded-lg border border-hairline-light-strong dark:border-hairline-dark-strong text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 disabled:opacity-40 transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {result && (
          <div
            className={`text-xs rounded-lg px-3 py-2 flex flex-col gap-1.5 ${
              result.valid
                ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20'
                : 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border border-rose-500/20'
            }`}
          >
            <div className="flex items-center gap-1.5 font-medium">
              {result.valid ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{result.message}</span>
            </div>
            {result.detected_models && result.detected_models.length > 0 && (
              <div className="flex flex-wrap gap-1">
                {result.detected_models.slice(0, 6).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      if (prov === 'compatible') setCompatModel(m);
                    }}
                    className="px-1.5 py-0.5 rounded bg-surface-white/80 dark:bg-black/30 text-[10px] font-mono border border-current/20 hover:opacity-80"
                  >
                    {m}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="credentials-dialog-title"
      onClose={() => {
        if (dialogRef.current) {
          dialogRef.current.returnValue = '';
        }
        onClose();
      }}
      className="w-[min(94vw,760px)] max-h-[88vh] m-auto rounded-2xl border border-hairline-light-strong dark:border-hairline-dark-strong bg-surface-white dark:bg-surface-dark text-ink-primary dark:text-ink-dark shadow-2xl p-0 overflow-hidden"
    >
      <div className="flex flex-col max-h-[88vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-hairline-light dark:border-hairline-dark flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-brand-clay/10 text-brand-clay flex items-center justify-center shrink-0">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <h1
                id="credentials-dialog-title"
                className="text-base font-semibold tracking-tight text-ink-primary dark:text-ink-dark"
              >
                Model Providers & API Keys
              </h1>
              <p className="text-xs text-ink-muted">
                {status?.authenticated
                  ? 'Keys saved here are Fernet-encrypted at rest in your account.'
                  : 'Test live providers or save keys for your current browser session.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dialogRef.current?.close('close')}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink-primary dark:hover:text-ink-dark hover:bg-canvas-warm dark:hover:bg-neutral-800 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="px-6 py-5 overflow-y-auto space-y-4">
          {notice && (
            <div className="px-3.5 py-2.5 rounded-xl text-xs bg-brand-clay/10 text-ink-primary dark:text-ink-dark border border-brand-clay/25 flex items-center gap-2">
              <Server className="w-3.5 h-3.5 text-brand-clay shrink-0" />
              <span>{notice}</span>
            </div>
          )}

          <div className="space-y-3">
            {PROVIDERS.filter((p) => p.category === 'llm').map((meta, idx) =>
              renderProviderRow(meta, idx)
            )}
          </div>

          <div className="pt-2 border-t border-hairline-light dark:border-hairline-dark">
            <button
              type="button"
              onClick={() => setShowSearchSection((v) => !v)}
              className="flex items-center gap-2 text-xs font-medium text-ink-secondary dark:text-ink-secondary-dark hover:text-ink-primary dark:hover:text-ink-dark transition-colors"
            >
              <Search className="w-3.5 h-3.5 text-brand-clay" />
              <span>
                {showSearchSection ? 'Hide' : 'Show'} Optional Web Search API Keys (Tavily, Serper, Brave)
              </span>
            </button>

            {showSearchSection && (
              <div className="mt-3 space-y-3">
                {PROVIDERS.filter((p) => p.category === 'search').map((meta, idx) =>
                  renderProviderRow(meta, idx + 10)
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-hairline-light dark:border-hairline-dark bg-canvas-light/70 dark:bg-surface-dark-elevated/50 flex items-center justify-between gap-3 shrink-0">
          <span className="text-[11px] text-ink-muted">
            Server env variables remain supported via <code className="font-mono">.env</code>
          </span>
          <button
            type="button"
            onClick={() => dialogRef.current?.close('done')}
            className="px-4 py-1.5 rounded-lg text-xs font-medium bg-ink-primary dark:bg-white text-white dark:text-ink-primary hover:opacity-90 transition-opacity"
          >
            Done
          </button>
        </div>
      </div>
    </dialog>
  );
};

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../lib/api';
import { Check, Zap, ShieldCheck, AlertCircle, ArrowRight } from 'lucide-react';

interface PlanInfo {
  id: string;
  name: string;
  monthly_price_usd: number;
  monthly_credits: number;
  max_projects: number;
  max_file_size_mb: number;
  allowed_export_formats: string[];
  features: string[];
}

export const BillingDashboard: React.FC = () => {
  const { subscription, token, refreshSubscription } = useAuth();

  const [plans, setPlans] = useState<PlanInfo[]>([]);
  const [loadingPlanId, setLoadingPlanId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    api.get<PlanInfo[]>('/api/v1/billing/plans')
      .then((data) => setPlans(data))
      .catch((err) => console.error(err));
  }, []);

  const handleUpgrade = async (planId: string) => {
    if (!token) {
      setSuccessMsg(null);
      setErrorMsg("Please sign in or create an account to activate or upgrade your subscription.");
      return;
    }
    setLoadingPlanId(planId);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const data = await api.post<any>('/api/v1/billing/checkout', {
        plan_id: planId,
        payment_method: 'mock_card',
      });
      setSuccessMsg(data.message);
      await refreshSubscription();
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Failed to complete checkout.');
    } finally {
      setLoadingPlanId(null);
    }
  };

  const currentPlanId = subscription?.plan_id || 'free';

  return (
    <div className="space-y-8 max-w-6xl mx-auto py-2">
      {/* Current Subscription Meter Bar */}
      <div className="p-6 rounded-2xl bg-white dark:bg-neutral-900 border border-neutral-200/80 dark:border-neutral-800 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <span className="text-[11px] font-medium tracking-wide uppercase text-neutral-400 dark:text-neutral-500">
              Subscription Status
            </span>
            <h2 className="text-xl sm:text-2xl font-semibold text-neutral-900 dark:text-white mt-1 flex items-center gap-2.5">
              <span>{subscription?.plan?.name || "Free Starter"}</span>
              <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200/50 dark:border-emerald-800/40">
                Active
              </span>
            </h2>
            <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-1">
              Reset cycle: {subscription?.current_period_end ? new Date(subscription.current_period_end).toLocaleDateString() : "Monthly"}
            </p>
          </div>

          <div className="flex items-center gap-5">
            <div className="text-end">
              <span className="text-xs text-neutral-400 dark:text-neutral-500 block">
                Available AI Credits
              </span>
              <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white font-mono">
                {subscription?.credits_remaining ?? 25}
              </span>
            </div>
            <div className="p-2.5 bg-neutral-100 dark:bg-neutral-800 rounded-xl text-neutral-600 dark:text-neutral-300">
              <Zap className="w-5 h-5 text-amber-500" />
            </div>
          </div>
        </div>

        {successMsg && (
          <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mt-4 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl text-xs text-red-700 dark:text-red-400 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0" />
              <span>{errorMsg}</span>
            </div>
            <Link
              href="/login"
              className="font-medium underline hover:text-red-800 dark:hover:text-red-300 shrink-0 flex items-center gap-1"
            >
              <span>Sign in</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        )}
      </div>

      {/* Subscription Plans Matrix */}
      <div>
        <div className="mb-5">
          <h3 className="text-base sm:text-lg font-semibold text-neutral-900 dark:text-white">
            Subscription Tiers & Entitlements
          </h3>
          <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5">
            Scalable commercial access backed by strict server-side entitlement enforcement.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((p) => {
            const isCurrent = p.id === currentPlanId;
            return (
              <div
                key={p.id}
                className={`p-5 rounded-2xl bg-white dark:bg-neutral-900 border flex flex-col justify-between transition-all ${
                  isCurrent
                    ? 'border-neutral-900 dark:border-white shadow-xs ring-1 ring-neutral-900/10 dark:ring-white/10'
                    : 'border-neutral-200/80 dark:border-neutral-800 hover:border-neutral-300 dark:hover:border-neutral-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-sm text-neutral-900 dark:text-white">
                      {p.name}
                    </h4>
                    {isCurrent && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300">
                        Current
                      </span>
                    )}
                  </div>

                  <div className="my-3">
                    <span className="text-2xl sm:text-3xl font-semibold text-neutral-900 dark:text-white">
                      ${p.monthly_price_usd}
                    </span>
                    <span className="text-xs text-neutral-400 ms-1">
                      / month
                    </span>
                  </div>

                  <div className="py-2 border-t border-b border-neutral-100 dark:border-neutral-800 text-[11px] text-neutral-500 space-y-1 mb-4">
                    <div>• {p.monthly_credits.toLocaleString()} Credits / mo</div>
                    <div>• Max {p.max_projects} Projects</div>
                    <div>• Exports: {p.allowed_export_formats.join(', ').toUpperCase()}</div>
                  </div>

                  <ul className="space-y-2 mb-6">
                    {p.features.map((feat, fIdx) => (
                      <li key={fIdx} className="text-xs text-neutral-600 dark:text-neutral-400 flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-neutral-900 dark:text-neutral-100 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  disabled={isCurrent || loadingPlanId === p.id}
                  onClick={() => handleUpgrade(p.id)}
                  className={`w-full py-2.5 px-3 rounded-xl text-xs font-medium transition-colors ${
                    isCurrent
                      ? 'bg-neutral-100 dark:bg-neutral-800 text-neutral-400 dark:text-neutral-500 cursor-default'
                      : 'bg-neutral-900 hover:bg-neutral-800 text-white dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-950'
                  }`}
                >
                  {loadingPlanId === p.id
                    ? 'Processing...'
                    : isCurrent
                    ? 'Current Plan'
                    : `Upgrade to ${p.name.split(' ')[0]}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

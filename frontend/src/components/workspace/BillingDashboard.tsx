'use client';

import React, { useState, useEffect } from 'react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { useI18n } from '../../context/I18nContext';
import { Check, Zap, CreditCard, ShieldCheck, ArrowUpRight } from 'lucide-react';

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
  const { t } = useI18n();

  const [plans, setPlans] = useState<PlanInfo[]>([]);
  const [loadingPlanId, setLoadingPlanId] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/v1/billing/plans')
      .then((res) => res.json())
      .then((data) => setPlans(data))
      .catch((err) => console.error(err));
  }, []);

  const handleUpgrade = async (planId: string) => {
    if (!token) return;
    setLoadingPlanId(planId);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/v1/billing/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          plan_id: planId,
          payment_method: 'mock_card',
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setSuccessMsg(data.message);
        await refreshSubscription();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPlanId(null);
    }
  };

  const currentPlanId = subscription?.plan_id || 'free';

  return (
    <div className="space-y-8">
      {/* Current Subscription Meter Bar */}
      <Card className="p-6 bg-gradient-to-r from-blue-900/10 via-slate-900/5 to-amber-900/10 dark:from-blue-950/30 dark:via-slate-900/40 dark:to-amber-950/20 border-blue-200/50 dark:border-blue-900/40">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <span className="text-xs font-mono uppercase tracking-widest text-blue-600 dark:text-blue-400 font-semibold">
              Current Subscription Status
            </span>
            <h2 className="text-2xl font-bold text-slate-950 dark:text-white mt-1 flex items-center gap-2.5">
              <span>{subscription?.plan?.name || "Free Starter"}</span>
              <Badge variant="success">Active</Badge>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Next billing cycle reset: {subscription?.current_period_end ? new Date(subscription.current_period_end).toLocaleDateString() : "Monthly"}
            </p>
          </div>

          <div className="flex items-center gap-6">
            <div className="text-end">
              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 block">
                Available AI Credits
              </span>
              <span className="text-3xl font-extrabold text-blue-600 dark:text-blue-400 font-mono">
                {subscription?.credits_remaining ?? 25}
              </span>
            </div>
            <div className="p-3 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-sm">
              <Zap className="w-6 h-6 text-amber-500" />
            </div>
          </div>
        </div>

        {successMsg && (
          <div className="mt-4 p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-md text-xs text-emerald-800 dark:text-emerald-300 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}
      </Card>

      {/* Subscription Plans Matrix */}
      <div>
        <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
          Subscription Tiers & Entitlements
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-6">
          Scalable access backed by strict server-side entitlement enforcement.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {plans.map((p) => {
            const isCurrent = p.id === currentPlanId;
            return (
              <Card
                key={p.id}
                className={`p-5 flex flex-col justify-between transition-all ${
                  isCurrent
                    ? 'border-blue-600 dark:border-blue-500 ring-2 ring-blue-500/20'
                    : 'hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-base text-slate-900 dark:text-white">
                      {p.name}
                    </h4>
                    {isCurrent && <Badge variant="info">Active</Badge>}
                  </div>

                  <div className="my-4">
                    <span className="text-3xl font-extrabold text-slate-900 dark:text-white font-sans">
                      ${p.monthly_price_usd}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400 ms-1 font-mono">
                      / month
                    </span>
                  </div>

                  <div className="py-2 border-t border-b border-slate-100 dark:border-slate-800 text-xs font-mono text-slate-600 dark:text-slate-400 space-y-1 mb-4">
                    <div>• {p.monthly_credits.toLocaleString()} Credits / mo</div>
                    <div>• Max {p.max_projects} Projects</div>
                    <div>• Exports: {p.allowed_export_formats.join(', ').toUpperCase()}</div>
                  </div>

                  <ul className="space-y-2 mb-6">
                    {p.features.map((feat, fIdx) => (
                      <li key={fIdx} className="text-xs text-slate-700 dark:text-slate-300 flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  variant={isCurrent ? "outline" : "primary"}
                  disabled={isCurrent}
                  isLoading={loadingPlanId === p.id}
                  onClick={() => handleUpgrade(p.id)}
                  className="w-full"
                >
                  {isCurrent ? "Current Plan" : `Upgrade to ${p.name.split(' ')[0]}`}
                </Button>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
};

'use client';

import React, { useState } from 'react';
import { CheckCircle2, Sparkles } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import type { PlanTier } from '@/lib/types';
import { TiltCard } from '@/components/effects/TiltCard';
import { MagneticButton } from '@/components/effects/MagneticButton';

const PLANS: Array<{
  id: PlanTier;
  name: string;
  price: string;
  desc: string;
  features: string[];
  highlighted?: boolean;
}> = [
  {
    id: 'FREE',
    name: 'Essential',
    price: '$0',
    desc: 'Smart cross-brand sizing for everyday shopping.',
    features: [
      'Cross-brand size converter (10+ brands)',
      'Full body profile & shape analysis',
      '2 AI body scans / month',
      'Virtual wardrobe (up to 15 items)',
    ],
  },
  {
    id: 'PRO',
    name: 'FitMatch Pro',
    price: '$12',
    desc: 'Unlimited precision scans and wardrobe calibration.',
    highlighted: true,
    features: [
      'Unlimited AI body scans & 3D modeling',
      'Unlimited virtual wardrobe & barcode scan',
      'Image search brand & style detection',
      'Stretch & shrink fabric simulation',
      'Priority AI chatbot responses',
    ],
  },
  {
    id: 'STYLIST',
    name: 'AI Stylist+',
    price: '$29',
    desc: 'Your personal AI stylist & shopping concierge.',
    features: [
      'Everything in FitMatch Pro',
      'AI Stylist & outfit recommendations',
      'Automated shopping assistant alerts',
      'Multi-brand pro measurement comparator',
      'Email & push size-drop notifications',
    ],
  },
];

export default function PricingPage() {
  const { user, upgradePlan } = useAuth();
  const [message, setMessage] = useState('');

  const handleSelect = (id: PlanTier) => {
    upgradePlan(id);
    setMessage(`Subscription updated to ${id} via Stripe-ready billing flow.`);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
      <div className="mx-auto mb-12 max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-primary">Stripe-Powered Billing</p>
        <h1 className="mt-2 font-serif text-5xl tracking-tight text-ink">Upgrade Your Fit Intelligence.</h1>
        <p className="mt-3 text-sm text-muted">Cancel anytime. Instant access to unlimited scans, virtual wardrobe, and AI stylist.</p>
      </div>

      {message && (
        <div className="mx-auto mb-8 max-w-xl rounded-2xl border border-sage/30 bg-sage/12 px-4 py-3 text-center text-xs font-semibold text-sage">
          {message}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const active = user?.plan === plan.id;
          return (
            <TiltCard
              key={plan.id}
              className={`flex flex-col rounded-[28px] p-7 ${
                plan.highlighted ? 'ring-1 ring-primary/45 shadow-terracottaGlow' : ''
              }`}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-ink">{plan.name}</h2>
                {plan.highlighted && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-1 text-[10px] font-semibold text-primary">
                    <Sparkles className="h-3 w-3" /> Popular
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs text-muted">{plan.desc}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="font-serif text-5xl tracking-tight text-ink">{plan.price}</span>
                <span className="text-xs text-muted">/ month</span>
              </div>

              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-xs text-ink/85">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <MagneticButton className="w-full">
                  <button
                    type="button"
                    onClick={() => handleSelect(plan.id)}
                    className={`${plan.highlighted ? 'btn-primary' : 'btn-ghost'} w-full`}
                  >
                    {active ? 'Current Plan' : `Choose ${plan.name}`}
                  </button>
                </MagneticButton>
              </div>
            </TiltCard>
          );
        })}
      </div>
    </div>
  );
}

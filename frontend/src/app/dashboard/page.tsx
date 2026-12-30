'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowRight, Bot, ScanLine, Shirt, ShieldCheck, Ruler, Sparkles } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { analyzeBodyLocal, CATALOG_PRODUCTS, recommendForProductLocal } from '@/lib/sizing-local';
import { ConfidenceRing } from '@/components/ui/ConfidenceRing';
import { ReturnRiskBadge, SmartFitBadge } from '@/components/ui/FitBadge';
import { TiltCard } from '@/components/effects/TiltCard';
import { MagneticButton } from '@/components/effects/MagneticButton';

export default function DashboardPage() {
  const { user, profile, wardrobe } = useAuth();
  const analysis = analyzeBodyLocal(profile);

  const featuredProducts = CATALOG_PRODUCTS.slice(0, 6).map((p) => ({
    product: p,
    rec: recommendForProductLocal(p, profile, wardrobe),
  }));

  const avgConfidence = Math.round(
    featuredProducts.reduce((sum, x) => sum + x.rec.confidence, 0) / featuredProducts.length
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Personal Fit Command</p>
          <h1 className="mt-1 font-serif text-4xl tracking-tight text-ink">
            Welcome back{user ? `, ${user.name.split(' ')[0]}` : ''}.
          </h1>
          <p className="mt-1 text-sm text-muted">
            Active baseline: {profile.heightCm} cm · {profile.weightKg} kg · Chest {profile.chestCm} cm · {analysis.bodyShape}
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <MagneticButton>
            <Link href="/scan" className="btn-primary !py-2.5 !text-xs">
              <ScanLine className="h-3.5 w-3.5" /> New 3D Scan
            </Link>
          </MagneticButton>
          <Link href="/profile" className="btn-ghost !py-2.5 !text-xs">
            <Ruler className="h-3.5 w-3.5" /> Edit Measurements
          </Link>
        </div>
      </div>

      {/* Top KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
          <TiltCard className="flex items-center justify-between rounded-3xl p-5">
            <div>
              <p className="text-xs text-muted">AI Fit Confidence</p>
              <p className="mt-1 text-2xl font-bold text-ink">{avgConfidence}%</p>
              <p className="mt-1 text-[11px] font-medium text-sage">Low return risk across tops</p>
            </div>
            <ConfidenceRing value={avgConfidence} size={74} label="Avg" />
          </TiltCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <TiltCard className="rounded-3xl p-5">
            <p className="text-xs text-muted">Body Shape</p>
            <p className="mt-2 font-serif text-3xl text-ink">{analysis.bodyShape}</p>
            <p className="mt-1 text-xs text-muted">Shoulder: {analysis.shoulderWidthRating}</p>
          </TiltCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <TiltCard className="rounded-3xl p-5">
            <p className="text-xs text-muted">BMI / Proportion Ratio</p>
            <p className="mt-2 text-2xl font-bold text-ink">{analysis.bmi}</p>
            <p className="mt-1 text-xs text-muted">{analysis.bmiCategory} · C/W {analysis.chestToWaist}</p>
          </TiltCard>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <TiltCard className="rounded-3xl p-5">
            <p className="text-xs text-muted">Virtual Wardrobe</p>
            <p className="mt-2 text-2xl font-bold text-ink">{wardrobe.length} items</p>
            <p className="mt-1 text-xs font-medium text-primary">Actively calibrating AI sizing</p>
          </TiltCard>
        </motion.div>
      </div>

      {/* Personalized Recommendations Grid */}
      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-serif text-2xl text-ink">Recommended Across Brands</h2>
            <Link href="/catalog" className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline">
              Browse all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {featuredProducts.map(({ product, rec }) => (
              <Link key={product.slug} href={`/products/${product.slug}`} className="block">
                <TiltCard className="flex h-full flex-col rounded-3xl p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">{product.brand}</p>
                      <h3 className="mt-0.5 text-sm font-semibold text-ink">{product.model}</h3>
                    </div>
                    <span className="rounded-2xl bg-primary/12 px-3 py-1 text-lg font-bold text-primary ring-1 ring-primary/25">
                      {rec.recommendedSize}
                    </span>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <SmartFitBadge fit={rec.smartFit} />
                    <ReturnRiskBadge risk={rec.returnRisk} />
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-muted">{rec.reasons[0]}</p>
                  <div className="mt-4 flex items-center justify-between border-t border-ink/[0.07] pt-3 text-[11px] text-muted">
                    <span>Confidence {rec.confidence}%</span>
                    <span>{product.fitType} · {product.stretchPct}% stretch</span>
                  </div>
                </TiltCard>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-5 lg:col-span-4">
          <div className="glass-panel rounded-3xl p-6">
            <div className="mb-3 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold text-ink">Suggested Brands for You</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              {analysis.suggestedBrands.map((b) => (
                <span key={b} className="rounded-full border border-ink/12 bg-ivory px-3 py-1.5 text-xs font-medium text-ink">
                  {b}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-muted">
              Matched to your {analysis.bodyShape.toLowerCase()} frame and {analysis.shoulderWidthRating.toLowerCase()} shoulders.
            </p>
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <h3 className="mb-3 text-sm font-semibold text-ink">Quick Tools</h3>
            <div className="space-y-2.5">
              <Link href="/wardrobe" className="flex items-center justify-between rounded-2xl bg-surface/65 px-4 py-3 text-xs font-medium text-ink hover:bg-surface">
                <span className="flex items-center gap-2.5"><Shirt className="h-4 w-4 text-primary" /> Barcode &amp; Wardrobe</span>
                <ArrowRight className="h-3.5 w-3.5 text-muted" />
              </Link>
              <Link href="/assistant" className="flex items-center justify-between rounded-2xl bg-surface/65 px-4 py-3 text-xs font-medium text-ink hover:bg-surface">
                <span className="flex items-center gap-2.5"><Bot className="h-4 w-4 text-primary" /> Ask AI Stylist</span>
                <ArrowRight className="h-3.5 w-3.5 text-muted" />
              </Link>
              <Link href="/compare" className="flex items-center justify-between rounded-2xl bg-surface/65 px-4 py-3 text-xs font-medium text-ink hover:bg-surface">
                <span className="flex items-center gap-2.5"><ShieldCheck className="h-4 w-4 text-primary" /> Compare Brands</span>
                <ArrowRight className="h-3.5 w-3.5 text-muted" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

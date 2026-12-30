'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ScanLine,
  Shirt,
  Sparkles,
  Scale,
  Bot,
  ShieldCheck,
} from 'lucide-react';
import { BRAND_PROFILES, convertFromSourceBrand } from '@/lib/sizing-local';
import type { FitType } from '@/lib/types';
import { SmartFitBadge } from '@/components/ui/FitBadge';
import { TiltCard } from '@/components/effects/TiltCard';
import { MagneticButton } from '@/components/effects/MagneticButton';
import { FitSimulator } from '@/components/features/FitSimulator';

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const FITS: FitType[] = ['SLIM', 'REGULAR', 'RELAXED', 'OVERSIZED'];

export default function HomePage() {
  const [sourceBrand, setSourceBrand] = useState('H&M');
  const [sourceSize, setSourceSize] = useState('L');
  const [preferredFit, setPreferredFit] = useState<FitType>('REGULAR');

  const matches = useMemo(
    () => convertFromSourceBrand(sourceBrand, sourceSize, preferredFit),
    [sourceBrand, sourceSize, preferredFit]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      {/* Editorial Hero */}
      <section className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="lg:col-span-6"
        >
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-primary">
            Tailoring Intelligence · Studio Edition
          </p>
          <h1 className="font-serif text-5xl leading-[1.03] tracking-tight text-ink sm:text-6xl lg:text-[68px]">
            Find Your <span className="italic text-primary">Perfect</span> Fit.
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            Wear Large at H&amp;M? FitMatch AI translates your exact measurements across Nike, Uniqlo, Zara, Adidas, and Levi’s using stretch physics, 3D biometric contours, and your personal wardrobe.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <MagneticButton>
              <Link href="/scan" className="btn-primary">
                <ScanLine className="h-4 w-4" />
                Start 3D Body Scan
              </Link>
            </MagneticButton>
            <MagneticButton strength={0.18}>
              <Link href="/dashboard" className="btn-ghost">
                Open Dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </MagneticButton>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-6 border-t border-ink/10 pt-6">
            <div>
              <p className="font-serif text-3xl font-normal tracking-tight text-ink">97%</p>
              <p className="mt-0.5 text-xs text-muted">Average fit confidence</p>
            </div>
            <div>
              <p className="font-serif text-3xl font-normal tracking-tight text-ink">17</p>
              <p className="mt-0.5 text-xs text-muted">Clothing categories</p>
            </div>
            <div>
              <p className="font-serif text-3xl font-normal tracking-tight text-primary">-42%</p>
              <p className="mt-0.5 text-xs text-muted">Estimated return risk</p>
            </div>
          </div>
        </motion.div>

        {/* Live 3D Tilt Cross-Brand Converter */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="lg:col-span-6"
        >
          <TiltCard maxTilt={4.5} className="rounded-[30px] p-6 sm:p-7">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="text-base font-semibold text-ink">Instant Cross-Brand Match</h2>
                <p className="text-xs text-muted">Pick a garment that already fits you well</p>
              </div>
              <span className="rounded-full bg-primary/12 px-3 py-1 text-[11px] font-semibold text-primary">
                Live AI
              </span>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-muted">Brand</label>
                <select
                  value={sourceBrand}
                  onChange={(e) => setSourceBrand(e.target.value)}
                  className="input-glass !py-2.5"
                >
                  {BRAND_PROFILES.map((b) => (
                    <option key={b.slug} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-muted">Your Size</label>
                <select
                  value={sourceSize}
                  onChange={(e) => setSourceSize(e.target.value)}
                  className="input-glass !py-2.5"
                >
                  {SIZES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1.5 block text-[11px] font-medium text-muted">Preferred Fit</label>
                <select
                  value={preferredFit}
                  onChange={(e) => setPreferredFit(e.target.value as FitType)}
                  className="input-glass !py-2.5"
                >
                  {FITS.map((f) => (
                    <option key={f} value={f}>
                      {f.charAt(0) + f.slice(1).toLowerCase()}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {matches.map((m, idx) => (
                <motion.div
                  key={m.brand}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.04 }}
                  className="flex items-center justify-between rounded-2xl border border-ink/[0.08] bg-ivory/80 px-4 py-3"
                >
                  <div>
                    <p className="text-sm font-semibold text-ink">{m.brand}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{m.note}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xl font-bold tracking-tight text-primary">{m.size}</p>
                    <p className="text-[10px] font-medium text-muted">{m.confidence}% conf.</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-sage/10 px-4 py-3 ring-1 ring-sage/20">
              <div className="flex items-center gap-2 text-xs text-ink">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-sage" />
                <span>Shoulders aligned · Chest slightly relaxed · Low return risk</span>
              </div>
              <SmartFitBadge fit="PERFECT" />
            </div>
          </TiltCard>
        </motion.div>
      </section>

      {/* Interactive Fit Simulator */}
      <section className="mt-20">
        <FitSimulator />
      </section>

      {/* Core Platform Capabilities */}
      <section className="mt-24">
        <div className="mb-10 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Precision Fit Studio</p>
          <h2 className="mt-2 font-serif text-4xl tracking-tight text-ink sm:text-5xl">
            Every signal that decides how clothes drape.
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              icon: ScanLine,
              title: '3-View AI Body Scan',
              desc: 'Upload front, side, and back photos to extract 14 measurements and generate an interactive 3D biometric mesh.',
              href: '/scan',
            },
            {
              icon: Sparkles,
              title: 'Smart Fit & Fabric Physics',
              desc: 'Accounts for brand bias, elastane stretch %, wash shrink %, and returns Very Tight to Oversized predictions.',
              href: '/catalog',
            },
            {
              icon: Shirt,
              title: 'Wardrobe, Barcode & Image Search',
              desc: 'Scan clothing barcodes, upload garment photos to detect brand/style, and calibrate future matches.',
              href: '/wardrobe',
            },
            {
              icon: Scale,
              title: 'Side-by-Side Brand Compare',
              desc: 'Compare Nike vs Adidas vs H&M down to exact shoulder, chest, waist, and sleeve differences in cm.',
              href: '/compare',
            },
            {
              icon: Bot,
              title: 'AI Stylist Chatbot',
              desc: 'Ask “Why XL?”, “Can I wear Slim Fit?”, or request full outfits matched to your exact body shape.',
              href: '/assistant',
            },
            {
              icon: ShieldCheck,
              title: 'Enterprise-Grade Security',
              desc: 'JWT rotation, OTP verification, Google OAuth, CSRF protection, Helmet headers, and rate limiting.',
              href: '/auth',
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Link key={item.title} href={item.href} className="group block">
                <TiltCard className="flex h-full flex-col rounded-3xl p-6">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/25 transition group-hover:bg-primary group-hover:text-ivory">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{item.desc}</p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
                    Explore <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-1" />
                  </span>
                </TiltCard>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}

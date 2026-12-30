'use client';

import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { BRAND_PROFILES, convertFromSourceBrand } from '@/lib/sizing-local';
import type { FitType } from '@/lib/types';
import { TiltCard } from '@/components/effects/TiltCard';

const SNAP_STOPS = [
  { val: 8, label: 'Very Tight', fitType: 'COMPRESSION' as FitType, desc: 'Second-skin compression tension across shoulders and chest.', color: '#B84434', risk: 'HIGH', riskBg: 'bg-[#B84434]/12 text-[#9B3224]' },
  { val: 28, label: 'Tight', fitType: 'SLIM' as FitType, desc: 'Sculpted slim drape with crisp seam alignment.', color: '#C85A32', risk: 'MEDIUM', riskBg: 'bg-primary/12 text-primaryHover' },
  { val: 50, label: 'Perfect', fitType: 'REGULAR' as FitType, desc: 'Balanced studio ease — ideal shoulder drop and chest room.', color: '#2F6F55', risk: 'LOW', riskBg: 'bg-[#2F6F55]/12 text-[#235440]' },
  { val: 75, label: 'Loose', fitType: 'RELAXED' as FitType, desc: 'Breezy relaxed drape for layering and effortless movement.', color: '#4E687B', risk: 'LOW', riskBg: 'bg-[#4E687B]/12 text-[#3B5161]' },
  { val: 96, label: 'Oversized', fitType: 'OVERSIZED' as FitType, desc: 'Boxy editorial silhouette with dropped shoulder seam.', color: '#4A453F', risk: 'MEDIUM', riskBg: 'bg-ink/10 text-ink' },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export function FitSimulator() {
  const [sourceBrand, setSourceBrand] = useState('H&M');
  const [sourceSize, setSourceSize] = useState('L');
  const [feel, setFeel] = useState(50);

  const stage = useMemo(() => {
    if (feel < 18) return SNAP_STOPS[0];
    if (feel < 39) return SNAP_STOPS[1];
    if (feel < 63) return SNAP_STOPS[2];
    if (feel < 85) return SNAP_STOPS[3];
    return SNAP_STOPS[4];
  }, [feel]);

  // Continuous ease physics derived from slider 0..100
  const chestEase = Number((-4.5 + (feel / 100) * 18.5).toFixed(1));
  const shoulderDelta = Number((-2.0 + (feel / 100) * 7.6).toFixed(1));
  const sleeveDrop = Number((-0.8 + (feel / 100) * 4.6).toFixed(1));
  const confidence = useMemo(() => {
    const dist = Math.abs(feel - 50);
    return Math.max(76, Math.min(98, Math.round(98 - dist * 0.34)));
  }, [feel]);

  const matches = useMemo(
    () => convertFromSourceBrand(sourceBrand, sourceSize, stage.fitType),
    [sourceBrand, sourceSize, stage.fitType]
  );

  // Garment SVG expansion around fixed body outline
  const expand = ((feel - 50) / 50) * 18;
  const shoulderX = 56 + expand * 0.72;
  const chestX = 45 + expand;
  const waistX = 41 + expand * 1.05;
  const sleeveDropY = 82 + Math.max(-4, expand * 0.5);
  const hemY = 196 + Math.max(-6, expand * 0.55);

  return (
    <TiltCard maxTilt={3.5} className="rounded-[32px] p-6 sm:p-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-primary">
            Interactive Fit Simulator
          </p>
          <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">
            Feel every fit before you buy.
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Reference brand"
            value={sourceBrand}
            onChange={(e) => setSourceBrand(e.target.value)}
            className="input-glass !w-auto !rounded-full !py-2 !pl-4 !pr-8 text-xs font-medium"
          >
            {BRAND_PROFILES.map((b) => (
              <option key={b.slug} value={b.name}>{b.name}</option>
            ))}
          </select>
          <select
            aria-label="Reference size"
            value={sourceSize}
            onChange={(e) => setSourceSize(e.target.value)}
            className="input-glass !w-auto !rounded-full !py-2 !pl-4 !pr-8 text-xs font-medium"
          >
            {SIZES.map((s) => (
              <option key={s} value={s}>Size {s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid items-center gap-8 lg:grid-cols-12">
        {/* Live Garment-vs-Body Silhouette */}
        <div className="relative flex flex-col items-center rounded-3xl border border-ink/[0.08] bg-surface/60 px-4 py-6 lg:col-span-5">
          <div className="mb-2 flex w-full items-center justify-between px-2">
            <span className="text-[11px] font-medium text-muted">Garment vs Body Overlay</span>
            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold text-ivory transition-colors duration-300"
              style={{ backgroundColor: stage.color }}
            >
              {stage.label}
            </span>
          </div>

          <svg viewBox="0 0 240 235" className="h-56 w-full max-w-[260px]">
            {/* Fixed Body Reference Silhouette (dashed obsidian) */}
            <g fill="none" stroke="rgba(20,19,17,0.28)" strokeWidth="1.5" strokeDasharray="4 4">
              <circle cx="120" cy="30" r="16" />
              <path d="M 108 46 L 108 58 L 68 72 L 54 118 L 69 124 L 78 96 L 78 190 L 162 190 L 162 96 L 171 124 L 186 118 L 172 72 L 132 58 L 132 46 Z" />
            </g>

            {/* Animated Garment Silhouette morphing live */}
            <motion.path
              animate={{
                d: `M 102 52 Q 120 62 138 52 L ${120 + shoulderX} 68 L ${120 + shoulderX + 26} ${sleeveDropY + 38} L ${120 + shoulderX + 7} ${sleeveDropY + 46} L ${120 + chestX} 96 L ${120 + waistX} ${hemY} L ${120 - waistX} ${hemY} L ${120 - chestX} 96 L ${120 - shoulderX - 7} ${sleeveDropY + 46} L ${120 - shoulderX - 26} ${sleeveDropY + 38} L ${120 - shoulderX} 68 Z`,
                fill: `${stage.color}22`,
                stroke: stage.color,
              }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
              strokeWidth="2.4"
              strokeLinejoin="round"
            />

            {/* Chest tension/ease caliper line */}
            <motion.line
              x1={120 - chestX}
              x2={120 + chestX}
              y1={116}
              y2={116}
              animate={{ stroke: stage.color }}
              strokeWidth="1.2"
              strokeDasharray="3 2"
            />
            <circle cx="120" cy="116" r="2.6" fill={stage.color} />

            {/* Live label */}
            <text x="120" y="218" textAnchor="middle" fill="#645D53" fontSize="10" fontWeight="600">
              CHEST EASE: {chestEase >= 0 ? `+${chestEase}` : chestEase} CM · SHOULDER: {shoulderDelta >= 0 ? `+${shoulderDelta}` : shoulderDelta} CM
            </text>
          </svg>

          <div className="mt-2 grid w-full grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-ivory/80 py-2">
              <p className="text-[10px] text-muted">Chest Ease</p>
              <p className="text-sm font-bold text-ink">{chestEase >= 0 ? `+${chestEase}` : chestEase} cm</p>
            </div>
            <div className="rounded-2xl bg-ivory/80 py-2">
              <p className="text-[10px] text-muted">Sleeve Drop</p>
              <p className="text-sm font-bold text-ink">{sleeveDrop >= 0 ? `+${sleeveDrop}` : sleeveDrop} cm</p>
            </div>
            <div className="rounded-2xl bg-ivory/80 py-2">
              <p className="text-[10px] text-muted">Confidence</p>
              <p className="text-sm font-bold text-primary">{confidence}%</p>
            </div>
          </div>
        </div>

        {/* Right: Slider + Snap Pills + Live Brand Sizes */}
        <div className="space-y-6 lg:col-span-7">
          <div>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink">{stage.desc}</p>
              <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${stage.riskBg}`}>
                Return Risk: {stage.risk}
              </span>
            </div>

            <input
              type="range"
              min={0}
              max={100}
              value={feel}
              onChange={(e) => setFeel(Number(e.target.value))}
              aria-label="Fit feel simulator slider"
              className="fit-slider w-full"
            />

            <div className="mt-3 flex flex-wrap gap-1.5">
              {SNAP_STOPS.map((stop) => {
                const active = stop.label === stage.label;
                return (
                  <button
                    key={stop.label}
                    type="button"
                    onClick={() => setFeel(stop.val)}
                    className={`rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                      active
                        ? 'bg-ink text-ivory shadow-sm'
                        : 'border border-ink/10 bg-ivory/60 text-muted hover:border-ink/25 hover:text-ink'
                    }`}
                  >
                    {stop.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {matches.map((m) => (
              <motion.div
                key={m.brand}
                layout
                className="flex items-center justify-between rounded-2xl border border-ink/[0.08] bg-ivory/80 px-4 py-3 transition hover:border-primary/40"
              >
                <div>
                  <p className="text-xs font-semibold text-ink">{m.brand}</p>
                  <p className="text-[10px] text-muted">{m.confidence}% conf.</p>
                </div>
                <motion.span
                  key={`${m.brand}-${m.size}`}
                  initial={{ scale: 0.78, opacity: 0.5 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="text-xl font-bold tracking-tight text-primary"
                >
                  {m.size}
                </motion.span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </TiltCard>
  );
}

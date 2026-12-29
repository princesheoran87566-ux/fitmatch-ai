'use client';

import React, { useState } from 'react';
import { Scale } from 'lucide-react';
import { BRAND_PROFILES } from '@/lib/sizing-local';

const BASE_SIZES: Record<string, { shoulder: number; chest: number; waist: number; length: number; sleeve: number }> = {
  S: { shoulder: 44, chest: 94, waist: 80, length: 69, sleeve: 21 },
  M: { shoulder: 46, chest: 100, waist: 86, length: 72, sleeve: 22 },
  L: { shoulder: 48, chest: 106, waist: 92, length: 74, sleeve: 23.5 },
  XL: { shoulder: 50.5, chest: 113, waist: 99, length: 77, sleeve: 25 },
};

export default function ComparePage() {
  const [size, setSize] = useState('L');
  const [selected, setSelected] = useState<string[]>(['nike', 'adidas', 'hm']);

  const base = BASE_SIZES[size];
  const rows = selected.map((slug) => {
    const b = BRAND_PROFILES.find((x) => x.slug === slug)!;
    return {
      ...b,
      shoulder: Number((base.shoulder + b.bias * 0.25).toFixed(1)),
      chest: Number((base.chest + b.bias).toFixed(1)),
      waist: Number((base.waist + b.bias * 0.8).toFixed(1)),
      length: base.length,
      sleeve: base.sleeve,
    };
  });

  const baseline = rows[rows.length - 1] ?? rows[0];

  const updateSlot = (idx: number, slug: string) => {
    setSelected((prev) => prev.map((v, i) => (i === idx ? slug : v)));
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Measurement Comparator</p>
        <h1 className="mt-1 flex items-center gap-3 text-3xl font-semibold tracking-tight text-white">
          <Scale className="h-7 w-7 text-primary" /> Compare Brands Side-by-Side
        </h1>
        <p className="mt-1 text-sm text-white/55">Spot exact shoulder, chest, and waist deltas before you buy.</p>
      </div>

      <div className="glass-panel mb-6 grid gap-4 rounded-3xl p-5 sm:grid-cols-4">
        {[0, 1, 2].map((idx) => (
          <div key={idx}>
            <label className="mb-1.5 block text-[11px] text-white/50">Brand {idx + 1}</label>
            <select value={selected[idx]} onChange={(e) => updateSlot(idx, e.target.value)} className="input-glass">
              {BRAND_PROFILES.map((b) => (
                <option key={b.slug} value={b.slug} className="bg-surface">{b.name}</option>
              ))}
            </select>
          </div>
        ))}
        <div>
          <label className="mb-1.5 block text-[11px] text-white/50">Reference Size</label>
          <select value={size} onChange={(e) => setSize(e.target.value)} className="input-glass">
            {['S', 'M', 'L', 'XL'].map((s) => (
              <option key={s} value={s} className="bg-surface">Size {s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="glass-panel overflow-x-auto rounded-3xl p-6">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-white/50">
              <th className="py-3 pr-4">Dimension (cm)</th>
              {rows.map((r) => (
                <th key={r.slug + r.name} className="px-4 py-3 text-white">{r.name} ({size})</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06]">
            {([
              ['Shoulder', 'shoulder'],
              ['Chest', 'chest'],
              ['Waist', 'waist'],
              ['Length', 'length'],
              ['Sleeve', 'sleeve'],
            ] as const).map(([label, key]) => (
              <tr key={key}>
                <td className="py-4 pr-4 font-medium text-white/75">{label}</td>
                {rows.map((r) => {
                  const delta = Number((r[key] - baseline[key]).toFixed(1));
                  return (
                    <td key={r.slug + key} className="px-4 py-4">
                      <span className="font-semibold text-white">{r[key]} cm</span>
                      {r.slug !== baseline.slug && (
                        <span className={`ml-2 text-xs font-medium ${delta < 0 ? 'text-rose-300' : delta > 0 ? 'text-emerald-300' : 'text-white/40'}`}>
                          {delta > 0 ? `+${delta}` : delta} vs {baseline.name}
                        </span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
            <tr>
              <td className="py-4 pr-4 font-medium text-white/75">Fit Profile</td>
              {rows.map((r) => (
                <td key={r.slug + 'note'} className="px-4 py-4 text-xs text-white/60">{r.note}</td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

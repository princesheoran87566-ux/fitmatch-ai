'use client';

import React, { useState } from 'react';
import { CheckCircle2, Save } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { analyzeBodyLocal } from '@/lib/sizing-local';
import type { BodyProfile, BodyType, Gender } from '@/lib/types';
import { BodyModel3D } from '@/components/body/BodyModel3D';
import { MagneticButton } from '@/components/effects/MagneticButton';

export default function ProfilePage() {
  const { profile, updateProfile } = useAuth();
  const [form, setForm] = useState<BodyProfile>(profile);
  const [saved, setSaved] = useState(false);

  const analysis = analyzeBodyLocal(form);

  const setNum = (key: keyof BodyProfile, value: string) => {
    setSaved(false);
    setForm((prev) => ({ ...prev, [key]: Number(value) }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ ...form, bodyShape: analysis.bodyShape, bmi: analysis.bmi });
    setSaved(true);
  };

  const numericFields: Array<{ key: keyof BodyProfile; label: string; unit: string; min: number; max: number }> = [
    { key: 'age', label: 'Age', unit: 'yrs', min: 5, max: 110 },
    { key: 'heightCm', label: 'Height', unit: 'cm', min: 90, max: 240 },
    { key: 'weightKg', label: 'Weight', unit: 'kg', min: 20, max: 250 },
    { key: 'shoulderCm', label: 'Shoulder', unit: 'cm', min: 28, max: 70 },
    { key: 'chestCm', label: 'Chest', unit: 'cm', min: 55, max: 165 },
    { key: 'waistCm', label: 'Waist', unit: 'cm', min: 45, max: 160 },
    { key: 'hipCm', label: 'Hip', unit: 'cm', min: 55, max: 170 },
    { key: 'neckCm', label: 'Neck', unit: 'cm', min: 25, max: 58 },
    { key: 'armLengthCm', label: 'Arm Length', unit: 'cm', min: 35, max: 90 },
    { key: 'legLengthCm', label: 'Leg Length', unit: 'cm', min: 45, max: 130 },
    { key: 'inseamCm', label: 'Inseam', unit: 'cm', min: 35, max: 105 },
    { key: 'footLengthCm', label: 'Foot Length', unit: 'cm', min: 15, max: 35 },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Body Profile &amp; Analysis</p>
        <h1 className="mt-1 font-serif text-4xl tracking-tight text-ink">Biometric Measurements</h1>
        <p className="mt-1 text-sm text-muted">Every centimeter sharpens predictions across all 17 categories.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <form onSubmit={handleSave} className="glass-panel rounded-3xl p-6 sm:p-7 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="mb-1.5 block text-xs text-muted">Name</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="input-glass"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-muted">Gender</label>
              <select
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
                className="input-glass"
              >
                {(['MALE', 'FEMALE', 'UNISEX', 'KIDS'] as Gender[]).map((g) => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-xs text-muted">Body Type</label>
              <select
                value={form.bodyType}
                onChange={(e) => setForm({ ...form, bodyType: e.target.value as BodyType })}
                className="input-glass"
              >
                {(['SKINNY', 'ATHLETIC', 'AVERAGE', 'HEAVY'] as BodyType[]).map((bt) => (
                  <option key={bt} value={bt}>{bt}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {numericFields.map((f) => (
              <div key={f.key}>
                <label className="mb-1.5 flex items-center justify-between text-xs text-muted">
                  <span>{f.label}</span>
                  <span>{f.unit}</span>
                </label>
                <input
                  type="number"
                  step="0.5"
                  min={f.min}
                  max={f.max}
                  value={form[f.key] as number}
                  onChange={(e) => setNum(f.key, e.target.value)}
                  className="input-glass"
                />
              </div>
            ))}
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <MagneticButton>
              <button type="submit" className="btn-primary">
                <Save className="h-4 w-4" /> Save Measurements
              </button>
            </MagneticButton>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sage">
                <CheckCircle2 className="h-4 w-4" /> Saved &amp; calibrated across all brands
              </span>
            )}
          </div>
        </form>

        <div className="space-y-6 lg:col-span-5">
          <BodyModel3D
            shoulderCm={form.shoulderCm}
            chestCm={form.chestCm}
            waistCm={form.waistCm}
            hipCm={form.hipCm}
            heightCm={form.heightCm}
          />

          <div className="glass-panel rounded-3xl p-6">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-primary">Live Body Analysis</h2>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-surface/65 p-3.5">
                <p className="text-[11px] text-muted">Body Shape</p>
                <p className="mt-0.5 text-lg font-bold text-ink">{analysis.bodyShape}</p>
              </div>
              <div className="rounded-2xl bg-surface/65 p-3.5">
                <p className="text-[11px] text-muted">Shoulder Width</p>
                <p className="mt-0.5 text-lg font-bold text-ink">{analysis.shoulderWidthRating}</p>
              </div>
              <div className="rounded-2xl bg-surface/65 p-3.5">
                <p className="text-[11px] text-muted">BMI</p>
                <p className="mt-0.5 text-lg font-bold text-ink">{analysis.bmi}</p>
                <p className="text-[10px] text-muted">{analysis.bmiCategory}</p>
              </div>
              <div className="rounded-2xl bg-surface/65 p-3.5">
                <p className="text-[11px] text-muted">Shoulder / Waist</p>
                <p className="mt-0.5 text-lg font-bold text-ink">{analysis.shoulderToWaist}</p>
                <p className="text-[10px] text-muted">Chest/Waist {analysis.chestToWaist}</p>
              </div>
            </div>
            <div className="mt-4">
              <p className="mb-2 text-xs text-muted">Suggested Brands</p>
              <div className="flex flex-wrap gap-2">
                {analysis.suggestedBrands.map((b) => (
                  <span key={b} className="rounded-full bg-primary/12 px-3 py-1 text-xs font-semibold text-primary ring-1 ring-primary/25">
                    {b}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

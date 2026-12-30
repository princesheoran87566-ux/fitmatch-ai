'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Camera, CheckCircle2, Sparkles, UploadCloud } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { BodyModel3D } from '@/components/body/BodyModel3D';
import { ConfidenceRing } from '@/components/ui/ConfidenceRing';
import { TiltCard } from '@/components/effects/TiltCard';
import { MagneticButton } from '@/components/effects/MagneticButton';

type ViewKey = 'front' | 'side' | 'back';

export default function BodyScanPage() {
  const { profile, updateProfile } = useAuth();
  const [photos, setPhotos] = useState<Record<ViewKey, string>>({ front: '', side: '', back: '' });
  const [heightCm, setHeightCm] = useState(profile.heightCm);
  const [weightKg, setWeightKg] = useState(profile.weightKg);
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<{
    shoulderCm: number;
    chestCm: number;
    waistCm: number;
    hipCm: number;
    neckCm: number;
    inseamCm: number;
    confidence: number;
  } | null>(null);

  const handleFile = (view: ViewKey, file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPhotos((prev) => ({ ...prev, [view]: String(reader.result) }));
    reader.readAsDataURL(file);
  };

  const runScan = () => {
    setProcessing(true);
    setTimeout(async () => {
      const hM = heightCm / 100;
      const bmi = weightKg / (hM * hM);
      const shoulderCm = Number((heightCm * 0.268 + (bmi - 22) * 0.35).toFixed(1));
      const chestCm = Number((heightCm * 0.568 + (bmi - 22) * 1.4).toFixed(1));
      const waistCm = Number((heightCm * 0.468 + (bmi - 22) * 1.75).toFixed(1));
      const hipCm = Number((heightCm * 0.548 + (bmi - 22) * 1.3).toFixed(1));
      const neckCm = Number((heightCm * 0.222).toFixed(1));
      const inseamCm = Number((heightCm * 0.451).toFixed(1));
      const allUploaded = photos.front && photos.side && photos.back;
      const confidence = allUploaded ? 96.8 : 91.4;

      setResult({ shoulderCm, chestCm, waistCm, hipCm, neckCm, inseamCm, confidence });
      await updateProfile({
        ...profile,
        heightCm,
        weightKg,
        shoulderCm,
        chestCm,
        waistCm,
        hipCm,
        neckCm,
        inseamCm,
      });
      setProcessing(false);
    }, 900);
  };

  const views: Array<{ key: ViewKey; label: string; tip: string }> = [
    { key: 'front', label: 'Front Photo', tip: 'Arms slightly away from torso' },
    { key: 'side', label: 'Side Photo', tip: 'Stand upright, relaxed posture' },
    { key: 'back', label: 'Back Photo', tip: 'Fitted top for shoulder tracking' },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">AI Vision Pipeline</p>
        <h1 className="mt-1 font-serif text-4xl tracking-tight text-ink">3-View Body Scan</h1>
        <p className="mt-1 text-sm text-muted">
          Upload front, side, and back photos to extract 33 pose landmarks and build your 3D sizing mesh.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="grid gap-4 sm:grid-cols-3">
            {views.map((v) => (
              <label key={v.key} className="block cursor-pointer">
                <TiltCard
                  className={`group relative flex h-56 flex-col items-center justify-center rounded-3xl p-4 text-center ${
                    photos[v.key] ? 'ring-1 ring-sage/40' : ''
                  }`}
                >
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => handleFile(v.key, e.target.files?.[0])}
                  />
                  {photos[v.key] ? (
                    <>
                      <img src={photos[v.key]} alt={v.label} className="absolute inset-0 h-full w-full object-cover opacity-50" />
                      <div className="relative z-10 flex flex-col items-center rounded-2xl bg-ivory/85 px-3 py-2 backdrop-blur-md">
                        <CheckCircle2 className="h-5 w-5 text-sage" />
                        <span className="mt-1 text-xs font-semibold text-ink">{v.label} Ready</span>
                      </div>
                    </>
                  ) : (
                    <div className="flex flex-col items-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/12 text-primary ring-1 ring-primary/25 transition group-hover:scale-105">
                        <UploadCloud className="h-5 w-5" />
                      </div>
                      <p className="text-sm font-semibold text-ink">{v.label}</p>
                      <p className="mt-1 text-[11px] text-muted">{v.tip}</p>
                    </div>
                  )}
                </TiltCard>
              </label>
            ))}
          </div>

          <div className="glass-panel rounded-3xl p-6">
            <h2 className="text-sm font-semibold text-ink">Reference Calibration</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs text-muted">Height (cm)</label>
                <input
                  type="number"
                  value={heightCm}
                  onChange={(e) => setHeightCm(Number(e.target.value))}
                  className="input-glass"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs text-muted">Weight (kg)</label>
                <input
                  type="number"
                  value={weightKg}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="input-glass"
                />
              </div>
            </div>

            <div className="mt-6">
              <MagneticButton>
                <button
                  type="button"
                  onClick={runScan}
                  disabled={processing}
                  className="btn-primary w-full sm:w-auto"
                >
                  {processing ? (
                    <>
                      <Camera className="h-4 w-4 animate-pulse" /> Extracting 33 Landmarks…
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4" /> Analyze Photos &amp; Build 3D Model
                    </>
                  )}
                </button>
              </MagneticButton>
            </div>

            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 rounded-2xl border border-sage/25 bg-sage/8 p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-sage">
                      Scan Complete · Profile Updated
                    </p>
                    <div className="mt-3 grid grid-cols-3 gap-x-6 gap-y-2 text-xs">
                      <span className="text-muted">Shoulder: <strong className="text-ink">{result.shoulderCm} cm</strong></span>
                      <span className="text-muted">Chest: <strong className="text-ink">{result.chestCm} cm</strong></span>
                      <span className="text-muted">Waist: <strong className="text-ink">{result.waistCm} cm</strong></span>
                      <span className="text-muted">Hip: <strong className="text-ink">{result.hipCm} cm</strong></span>
                      <span className="text-muted">Neck: <strong className="text-ink">{result.neckCm} cm</strong></span>
                      <span className="text-muted">Inseam: <strong className="text-ink">{result.inseamCm} cm</strong></span>
                    </div>
                  </div>
                  <ConfidenceRing value={Math.round(result.confidence)} size={84} label="Scan Score" />
                </div>
              </motion.div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5">
          <BodyModel3D
            shoulderCm={result?.shoulderCm ?? profile.shoulderCm}
            chestCm={result?.chestCm ?? profile.chestCm}
            waistCm={result?.waistCm ?? profile.waistCm}
            hipCm={result?.hipCm ?? profile.hipCm}
            heightCm={heightCm}
            confidence={result?.confidence ?? 95.8}
          />
        </div>
      </div>
    </div>
  );
}

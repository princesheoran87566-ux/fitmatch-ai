'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Droplets, Expand, ShieldCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { CATALOG_PRODUCTS, recommendForProductLocal } from '@/lib/sizing-local';
import { ConfidenceRing } from '@/components/ui/ConfidenceRing';
import { ReturnRiskBadge, SmartFitBadge } from '@/components/ui/FitBadge';

export default function ProductDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { profile, wardrobe, addWardrobeItem } = useAuth();
  const product = CATALOG_PRODUCTS.find((p) => p.slug === slug) ?? CATALOG_PRODUCTS[0];
  const rec = recommendForProductLocal(product, profile, wardrobe);
  const similar = CATALOG_PRODUCTS.filter((p) => p.slug !== product.slug && (p.categorySlug === product.categorySlug || p.style === product.style)).slice(0, 3);

  const [savedNotice, setSavedNotice] = React.useState(false);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <Link href="/catalog" className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-white/55 hover:text-white">
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Catalog
      </Link>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Product Info & Size Chart */}
        <div className="space-y-6 lg:col-span-7">
          <div className="glass-panel rounded-3xl p-7">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{product.brand} · {product.category}</p>
                <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">{product.model}</h1>
                <p className="mt-2 text-sm text-white/60">{product.description}</p>
              </div>
              <p className="text-2xl font-semibold text-white">${product.priceUsd}</p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-xs sm:grid-cols-4">
              <div className="rounded-2xl bg-white/[0.04] p-3">
                <p className="text-white/45">Fit Type</p>
                <p className="mt-0.5 font-semibold text-white">{product.fitType}</p>
              </div>
              <div className="rounded-2xl bg-white/[0.04] p-3">
                <p className="text-white/45">Fabric</p>
                <p className="mt-0.5 font-semibold text-white">{product.fabric.split('(')[0]}</p>
              </div>
              <div className="rounded-2xl bg-white/[0.04] p-3">
                <p className="text-white/45">Stretch / Shrink</p>
                <p className="mt-0.5 font-semibold text-white">{product.stretchPct}% / {product.shrinkPct}%</p>
              </div>
              <div className="rounded-2xl bg-white/[0.04] p-3">
                <p className="text-white/45">Barcode</p>
                <p className="mt-0.5 font-mono text-[11px] font-semibold text-white">{product.barcode}</p>
              </div>
            </div>
          </div>

          {/* Official Size Chart */}
          <div className="glass-panel overflow-hidden rounded-3xl p-6">
            <h2 className="mb-4 text-base font-semibold text-white">Official Size Chart (cm)</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-white/50">
                    <th className="py-2.5 pr-4">Size</th>
                    {product.sizeChart[0]?.shoulderCm && <th className="px-3 py-2.5">Shoulder</th>}
                    {product.sizeChart[0]?.chestCm && <th className="px-3 py-2.5">Chest</th>}
                    {product.sizeChart[0]?.waistCm && <th className="px-3 py-2.5">Waist</th>}
                    {product.sizeChart[0]?.hipCm && <th className="px-3 py-2.5">Hip</th>}
                    {product.sizeChart[0]?.inseamCm && <th className="px-3 py-2.5">Inseam</th>}
                    {product.sizeChart[0]?.lengthCm && <th className="px-3 py-2.5">Length</th>}
                    {product.sizeChart[0]?.footLengthCm && <th className="px-3 py-2.5">Foot Length</th>}
                  </tr>
                </thead>
                <tbody>
                  {product.sizeChart.map((row) => {
                    const isRec = row.sizeLabel === rec.recommendedSize;
                    return (
                      <tr
                        key={row.sizeLabel}
                        className={`border-b border-white/[0.05] ${isRec ? 'bg-primary/15 text-white' : 'text-white/75'}`}
                      >
                        <td className="py-2.5 pr-4 font-semibold">
                          {row.sizeLabel} {isRec && <span className="ml-1.5 rounded-full bg-primary px-2 py-0.5 text-[9px] text-white">AI Pick</span>}
                        </td>
                        {row.shoulderCm !== undefined && <td className="px-3 py-2.5">{row.shoulderCm}</td>}
                        {row.chestCm !== undefined && <td className="px-3 py-2.5">{row.chestCm}</td>}
                        {row.waistCm !== undefined && <td className="px-3 py-2.5">{row.waistCm}</td>}
                        {row.hipCm !== undefined && <td className="px-3 py-2.5">{row.hipCm}</td>}
                        {row.inseamCm !== undefined && <td className="px-3 py-2.5">{row.inseamCm}</td>}
                        {row.lengthCm !== undefined && <td className="px-3 py-2.5">{row.lengthCm}</td>}
                        {row.footLengthCm !== undefined && <td className="px-3 py-2.5">{row.footLengthCm}</td>}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right: AI Recommendation Card */}
        <div className="space-y-6 lg:col-span-5">
          <div className="glass-panel rounded-3xl p-7 ring-1 ring-primary/25">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Recommended Size</p>
                <p className="mt-1 text-5xl font-bold tracking-tight text-white">{rec.recommendedSize}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <SmartFitBadge fit={rec.smartFit} />
                  <ReturnRiskBadge risk={rec.returnRisk} />
                </div>
              </div>
              <ConfidenceRing value={rec.confidence} size={98} label="Confidence" />
            </div>

            <div className="mt-6 space-y-2">
              {rec.reasons.map((r) => (
                <div key={r} className="flex items-center gap-2 text-xs text-white/85">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" />
                  <span>{r}</span>
                </div>
              ))}
            </div>

            {/* Part Breakdown */}
            <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
              {rec.partBreakdown.map((pt) => (
                <div key={pt.part} className="flex items-center justify-between text-xs">
                  <span className="text-white/60">{pt.part}</span>
                  <span className="text-white/45">You {pt.userCm} → Garment {pt.garmentCm} cm</span>
                  <span className="font-semibold text-primary">{pt.status}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={async () => {
                await addWardrobeItem({
                  brandName: product.brand,
                  productName: product.model,
                  category: product.category,
                  sizeLabel: rec.recommendedSize,
                  fitFeedback: 'PERFECT',
                  color: product.color,
                  barcode: product.barcode,
                });
                setSavedNotice(true);
              }}
              className="btn-primary mt-6 w-full"
            >
              {savedNotice ? 'Saved to Virtual Wardrobe!' : `Save ${rec.recommendedSize} to My Wardrobe`}
            </button>
          </div>

          {/* Stretch, Shrink & Return Risk */}
          <div className="glass-panel space-y-4 rounded-3xl p-6">
            <div className="flex items-start gap-3">
              <Expand className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div>
                <p className="text-xs font-semibold text-white">Stretch Prediction</p>
                <p className="mt-0.5 text-xs text-white/55">{rec.stretchPrediction}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Droplets className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" />
              <div>
                <p className="text-xs font-semibold text-white">Shrink Prediction</p>
                <p className="mt-0.5 text-xs text-white/55">{rec.shrinkPrediction}</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              <div>
                <p className="text-xs font-semibold text-white">Return Risk Estimation</p>
                <p className="mt-0.5 text-xs text-white/55">
                  Rated <strong>{rec.returnRisk}</strong> based on your {profile.bodyShape ?? 'Athletic'} profile and wardrobe calibration.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Similar Brands */}
      {similar.length > 0 && (
        <section className="mt-14">
          <h2 className="mb-4 text-lg font-semibold text-white">Similar Alternatives Across Brands</h2>
          <div className="grid gap-4 sm:grid-cols-3">
            {similar.map((s) => {
              const sRec = recommendForProductLocal(s, profile, wardrobe);
              return (
                <Link key={s.slug} href={`/products/${s.slug}`} className="glass-panel glass-panel-hover rounded-2xl p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-primary">{s.brand}</p>
                      <p className="text-sm font-semibold text-white">{s.model}</p>
                    </div>
                    <span className="text-xl font-bold text-primary">{sRec.recommendedSize}</span>
                  </div>
                  <p className="mt-2 text-xs text-white/50">{sRec.confidence}% confidence · ${s.priceUsd}</p>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, SlidersHorizontal } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { BRAND_PROFILES, CATALOG_PRODUCTS, CATEGORIES_LIST, recommendForProductLocal } from '@/lib/sizing-local';
import { SmartFitBadge } from '@/components/ui/FitBadge';

export default function CatalogPage() {
  const { profile, wardrobe } = useAuth();
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [gender, setGender] = useState('');
  const [season, setSeason] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CATALOG_PRODUCTS.filter((p) => {
      if (q && !`${p.brand} ${p.model} ${p.category} ${p.style} ${p.fabric}`.toLowerCase().includes(q)) return false;
      if (brand && p.brand !== brand) return false;
      if (category && p.category !== category) return false;
      if (gender && p.gender !== gender) return false;
      if (season && p.season !== season) return false;
      return true;
    });
  }, [query, brand, category, gender, season]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Smart Size Database</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">Explore Brands &amp; Garments</h1>
        <p className="mt-1 text-sm text-white/55">Every product displays your personalized AI size and fit confidence.</p>
      </div>

      {/* Filters */}
      <div className="glass-panel mb-8 rounded-3xl p-5">
        <div className="grid gap-3 md:grid-cols-6">
          <div className="relative md:col-span-2">
            <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-white/40" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search brand, product, style, fabric…"
              className="input-glass pl-10"
            />
          </div>
          <select value={brand} onChange={(e) => setBrand(e.target.value)} className="input-glass">
            <option value="" className="bg-surface">All Brands</option>
            {BRAND_PROFILES.map((b) => (
              <option key={b.slug} value={b.name} className="bg-surface">{b.name}</option>
            ))}
          </select>
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-glass">
            <option value="" className="bg-surface">All Categories (17)</option>
            {CATEGORIES_LIST.map((c) => (
              <option key={c} value={c} className="bg-surface">{c}</option>
            ))}
          </select>
          <select value={gender} onChange={(e) => setGender(e.target.value)} className="input-glass">
            <option value="" className="bg-surface">All Genders</option>
            {['MALE', 'FEMALE', 'UNISEX', 'KIDS'].map((g) => (
              <option key={g} value={g} className="bg-surface">{g}</option>
            ))}
          </select>
          <select value={season} onChange={(e) => setSeason(e.target.value)} className="input-glass">
            <option value="" className="bg-surface">All Seasons</option>
            {['All Season', 'Summer', 'Winter', 'Spring', 'Fall'].map((s) => (
              <option key={s} value={s} className="bg-surface">{s}</option>
            ))}
          </select>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-white/45">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
            Showing {filtered.length} products
          </span>
          {(query || brand || category || gender || season) && (
            <button
              type="button"
              onClick={() => { setQuery(''); setBrand(''); setCategory(''); setGender(''); setSeason(''); }}
              className="text-primary hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Product Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((product) => {
          const rec = recommendForProductLocal(product, profile, wardrobe);
          return (
            <Link
              key={product.slug}
              href={`/products/${product.slug}`}
              className="glass-panel glass-panel-hover flex flex-col justify-between rounded-3xl p-6"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">{product.brand}</span>
                    <h2 className="mt-0.5 text-base font-semibold text-white">{product.model}</h2>
                  </div>
                  <div className="rounded-2xl bg-white/[0.06] px-3 py-1.5 text-center ring-1 ring-white/10">
                    <p className="text-[9px] uppercase tracking-wider text-white/45">Your Fit</p>
                    <p className="text-lg font-bold text-primary">{rec.recommendedSize}</p>
                  </div>
                </div>
                <p className="mt-2.5 text-xs leading-relaxed text-white/55">{product.description}</p>
                <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
                  <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-white/70">{product.category}</span>
                  <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-white/70">{product.fitType}</span>
                  <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-white/70">{product.stretchPct}% Stretch</span>
                </div>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-white/[0.07] pt-3.5">
                <SmartFitBadge fit={rec.smartFit} />
                <div className="text-right">
                  <p className="text-sm font-semibold text-white">${product.priceUsd}</p>
                  <p className="text-[10px] text-white/45">{rec.confidence}% conf.</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

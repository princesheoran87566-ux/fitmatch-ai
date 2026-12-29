'use client';

import React, { useState } from 'react';
import { Barcode, Camera, Plus, Shirt, Trash2, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { BRAND_PROFILES, CATALOG_PRODUCTS, CATEGORIES_LIST } from '@/lib/sizing-local';
import type { WardrobeFitFeedback } from '@/lib/types';

export default function WardrobePage() {
  const { wardrobe, addWardrobeItem, removeWardrobeItem } = useAuth();
  const [brandName, setBrandName] = useState('H&M');
  const [productName, setProductName] = useState('');
  const [category, setCategory] = useState('T-shirts');
  const [sizeLabel, setSizeLabel] = useState('L');
  const [fitFeedback, setFitFeedback] = useState<WardrobeFitFeedback>('PERFECT');

  const [barcode, setBarcode] = useState('8901234560028');
  const [barcodeMatch, setBarcodeMatch] = useState<(typeof CATALOG_PRODUCTS)[number] | null>(null);
  const [barcodeErr, setBarcodeErr] = useState('');

  const [imageHint, setImageHint] = useState('');
  const [imageResult, setImageResult] = useState<{ brand: string; type: string; color: string; style: string; size: string } | null>(null);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim()) return;
    await addWardrobeItem({ brandName, productName, category, sizeLabel, fitFeedback });
    setProductName('');
  };

  const handleBarcodeLookup = () => {
    setBarcodeErr('');
    const found = CATALOG_PRODUCTS.find((p) => p.barcode === barcode.trim());
    if (!found) {
      setBarcodeMatch(null);
      setBarcodeErr('Not found. Try 8901234560011 (H&M), 8901234560028 (Nike), or 8901234560066 (Levi’s).');
      return;
    }
    setBarcodeMatch(found);
  };

  const handleImageDetect = (fileName = '') => {
    const h = `${fileName} ${imageHint}`.toLowerCase();
    const brand = h.includes('zara') ? 'Zara' : h.includes('adidas') ? 'Adidas' : h.includes('uniqlo') ? 'Uniqlo' : 'Nike';
    const type = h.includes('hoodie') ? 'Hoodies' : h.includes('jean') ? 'Jeans' : h.includes('jacket') ? 'Jackets' : 'T-shirts';
    const color = h.includes('white') ? 'Crisp White' : h.includes('orange') ? 'Signal Orange' : 'Obsidian Black';
    const style = type === 'Hoodies' ? 'Athleisure' : 'Streetwear';
    setImageResult({ brand, type, color, style, size: brand === 'Nike' || brand === 'Zara' ? 'XL' : 'L' });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">AI Calibration Engine</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-white">Virtual Wardrobe &amp; Scanners</h1>
        <p className="mt-1 text-sm text-white/55">Save existing fits, scan barcodes, or search by garment photo to continuously sharpen recommendations.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Add Existing Garment */}
        <form onSubmit={handleAdd} className="glass-panel rounded-3xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <Plus className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-white">Add Existing Garment</h2>
          </div>
          <div className="space-y-3">
            <select value={brandName} onChange={(e) => setBrandName(e.target.value)} className="input-glass">
              {BRAND_PROFILES.map((b) => <option key={b.slug} value={b.name} className="bg-surface">{b.name}</option>)}
            </select>
            <input type="text" required placeholder="Product name (e.g. Cotton Tee)" value={productName} onChange={(e) => setProductName(e.target.value)} className="input-glass" />
            <div className="grid grid-cols-2 gap-3">
              <select value={category} onChange={(e) => setCategory(e.target.value)} className="input-glass">
                {CATEGORIES_LIST.map((c) => <option key={c} value={c} className="bg-surface">{c}</option>)}
              </select>
              <input type="text" value={sizeLabel} onChange={(e) => setSizeLabel(e.target.value)} placeholder="Size (L, 34)" className="input-glass" />
            </div>
            <select value={fitFeedback} onChange={(e) => setFitFeedback(e.target.value as WardrobeFitFeedback)} className="input-glass">
              <option value="TOO_TIGHT" className="bg-surface">Too Tight</option>
              <option value="PERFECT" className="bg-surface">Perfect Fit</option>
              <option value="LOOSE" className="bg-surface">Loose</option>
            </select>
            <button type="submit" className="btn-primary w-full !rounded-xl">Save to Wardrobe</button>
          </div>
        </form>

        {/* Barcode Scanner */}
        <div className="glass-panel rounded-3xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <Barcode className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-white">Barcode Scanner</h2>
          </div>
          <p className="mb-3 text-xs text-white/50">Enter or scan a clothing barcode to identify brand, product, and size.</p>
          <div className="flex gap-2">
            <input type="text" value={barcode} onChange={(e) => setBarcode(e.target.value)} placeholder="8901234560028" className="input-glass font-mono text-xs" />
            <button type="button" onClick={handleBarcodeLookup} className="btn-primary shrink-0 !rounded-xl !px-4">Scan</button>
          </div>
          {barcodeErr && <p className="mt-3 text-xs text-rose-300">{barcodeErr}</p>}
          {barcodeMatch && (
            <div className="mt-4 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs">
              <p className="flex items-center gap-1.5 font-semibold text-emerald-300"><CheckCircle2 className="h-4 w-4" /> Match Found</p>
              <p className="mt-2 font-semibold text-white">{barcodeMatch.brand} — {barcodeMatch.model}</p>
              <p className="text-white/60">{barcodeMatch.category} · {barcodeMatch.color}</p>
              <button
                type="button"
                onClick={() => addWardrobeItem({
                  brandName: barcodeMatch.brand,
                  productName: barcodeMatch.model,
                  category: barcodeMatch.category,
                  sizeLabel: 'L',
                  fitFeedback: 'PERFECT',
                  barcode: barcodeMatch.barcode,
                })}
                className="btn-ghost mt-3 w-full !py-2 !text-xs"
              >
                Store in Wardrobe
              </button>
            </div>
          )}
        </div>

        {/* Image Search */}
        <div className="glass-panel rounded-3xl p-6">
          <div className="mb-4 flex items-center gap-2">
            <Camera className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold text-white">Image Search</h2>
          </div>
          <p className="mb-3 text-xs text-white/50">Upload a garment photo to detect brand, type, color, style &amp; size.</p>
          <input
            type="text"
            value={imageHint}
            onChange={(e) => setImageHint(e.target.value)}
            placeholder="Optional tag (e.g. Nike black hoodie)"
            className="input-glass mb-3"
          />
          <label className="btn-ghost flex w-full cursor-pointer justify-center !rounded-xl">
            <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageDetect(e.target.files?.[0]?.name)} />
            Upload Clothing Image
          </label>
          <button type="button" onClick={() => handleImageDetect('nike-black-hoodie.jpg')} className="mt-2 w-full text-[11px] text-primary hover:underline">
            Run Demo Detection
          </button>
          {imageResult && (
            <div className="mt-4 rounded-2xl border border-primary/30 bg-primary/10 p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">{imageResult.brand} {imageResult.type}</span>
                <span className="text-base font-bold text-primary">{imageResult.size}</span>
              </div>
              <p className="mt-1 text-white/65">Color: {imageResult.color} · Style: {imageResult.style}</p>
            </div>
          )}
        </div>
      </div>

      {/* Saved Wardrobe List */}
      <div className="mt-10">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-white">
          <Shirt className="h-5 w-5 text-primary" /> Saved Clothes ({wardrobe.length})
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {wardrobe.map((item) => (
            <div key={item.id} className="glass-panel flex items-start justify-between rounded-2xl p-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-primary">{item.brandName}</p>
                <p className="mt-0.5 text-sm font-semibold text-white">{item.productName}</p>
                <p className="mt-1 text-xs text-white/50">{item.category} · Size <strong className="text-white">{item.sizeLabel}</strong></p>
                <span
                  className={`mt-2.5 inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                    item.fitFeedback === 'PERFECT'
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : item.fitFeedback === 'TOO_TIGHT'
                      ? 'bg-rose-500/15 text-rose-300'
                      : 'bg-sky-500/15 text-sky-300'
                  }`}
                >
                  {item.fitFeedback.replace('_', ' ')}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removeWardrobeItem(item.id)}
                aria-label="Remove item"
                className="rounded-lg p-2 text-white/35 transition hover:bg-white/5 hover:text-rose-400"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

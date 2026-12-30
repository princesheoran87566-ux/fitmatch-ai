'use client';

import React, { useState } from 'react';
import { BarChart3, Building2, FileWarning, MessageSquare, Package, Ruler, Users } from 'lucide-react';
import { BRAND_PROFILES, CATALOG_PRODUCTS } from '@/lib/sizing-local';
import { TiltCard } from '@/components/effects/TiltCard';

type Tab = 'analytics' | 'users' | 'brands' | 'products' | 'measurements' | 'reviews' | 'reports';

const DEMO_USERS = [
  { name: 'Alex Rivera', email: 'alex@fitmatch.ai', plan: 'PRO', role: 'USER', scans: 4 },
  { name: 'Priya Nair', email: 'priya.nair@example.com', plan: 'STYLIST', role: 'USER', scans: 12 },
  { name: 'Marcus Chen', email: 'marcus.chen@example.com', plan: 'FREE', role: 'USER', scans: 2 },
  { name: 'FitMatch Admin', email: 'admin@fitmatch.ai', plan: 'STYLIST', role: 'ADMIN', scans: 9 },
];

const DEMO_REVIEWS = [
  { user: 'Alex Rivera', product: 'Nike Dri-FIT Legend', rating: 5, size: 'XL', fit: 'True to Size', note: 'Shoulders match dead-on.' },
  { user: 'Priya Nair', product: 'Lululemon Align Top', rating: 5, size: 'M', fit: 'True to Size', note: 'High stretch kept chest comfortable.' },
];

const DEMO_REPORTS = [
  { id: 'RPT-104', type: 'SIZING_INACCURACY', title: 'Zara FW26 Slim Blazer shoulder delta', status: 'OPEN' },
  { id: 'RPT-103', type: 'BARCODE_ISSUE', title: 'Add missing EU barcode for Uniqlo U Tee', status: 'REVIEWED' },
];

export default function AdminPage() {
  const [tab, setTab] = useState<Tab>('analytics');

  const tabs: Array<{ id: Tab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'users', label: 'Users', icon: Users },
    { id: 'brands', label: 'Brands', icon: Building2 },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'measurements', label: 'Measurements', icon: Ruler },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare },
    { id: 'reports', label: 'Reports', icon: FileWarning },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-6 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Operations Console</p>
        <h1 className="mt-1 font-serif text-4xl tracking-tight text-ink">FitMatch AI Admin Panel</h1>
        <p className="mt-1 text-sm text-muted">Manage users, brands, products, measurement charts, analytics, reviews, and reports.</p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-ink text-ivory'
                  : 'border border-ink/12 bg-ivory/75 text-muted hover:text-ink'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'analytics' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: 'Active Users', value: '14,820', delta: '+18.4% mo/mo' },
            { label: 'Predictions Run', value: '192,400', delta: '96.4% avg confidence' },
            { label: 'Body Scans', value: '28,910', delta: '33 landmarks tracked' },
            { label: 'Returns Prevented', value: '$1.4M', delta: '-42% sizing returns' },
          ].map((k) => (
            <TiltCard key={k.label} className="rounded-3xl p-6">
              <p className="text-xs text-muted">{k.label}</p>
              <p className="mt-2 font-serif text-4xl text-ink">{k.value}</p>
              <p className="mt-1 text-xs font-semibold text-primary">{k.delta}</p>
            </TiltCard>
          ))}
        </div>
      )}

      {tab === 'users' && (
        <div className="glass-panel overflow-x-auto rounded-3xl p-6">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-ink/10 text-muted">
                <th className="py-3">Name</th>
                <th className="py-3">Email</th>
                <th className="py-3">Role</th>
                <th className="py-3">Plan</th>
                <th className="py-3">Scans</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/[0.06]">
              {DEMO_USERS.map((u) => (
                <tr key={u.email}>
                  <td className="py-3.5 font-semibold text-ink">{u.name}</td>
                  <td className="py-3.5 text-muted">{u.email}</td>
                  <td className="py-3.5 text-ink/75">{u.role}</td>
                  <td className="py-3.5"><span className="rounded-full bg-primary/12 px-2.5 py-0.5 font-semibold text-primary">{u.plan}</span></td>
                  <td className="py-3.5 text-ink/75">{u.scans}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'brands' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BRAND_PROFILES.map((b) => (
            <TiltCard key={b.slug} className="rounded-2xl p-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-ink">{b.name}</h3>
                <span className="text-[11px] text-muted">{b.country}</span>
              </div>
              <p className="mt-1 text-xs font-semibold text-primary">Sizing Bias: {b.bias > 0 ? `+${b.bias}` : b.bias} cm</p>
              <p className="mt-1.5 text-xs text-muted">{b.note}</p>
            </TiltCard>
          ))}
        </div>
      )}

      {(tab === 'products' || tab === 'measurements') && (
        <div className="glass-panel overflow-x-auto rounded-3xl p-6">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-ink/10 text-muted">
                <th className="py-3">Brand</th>
                <th className="py-3">Model</th>
                <th className="py-3">Category</th>
                <th className="py-3">Fit</th>
                <th className="py-3">Stretch / Shrink</th>
                <th className="py-3">Sizes Loaded</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/[0.06]">
              {CATALOG_PRODUCTS.map((p) => (
                <tr key={p.slug}>
                  <td className="py-3 font-semibold text-primary">{p.brand}</td>
                  <td className="py-3 text-ink">{p.model}</td>
                  <td className="py-3 text-muted">{p.category}</td>
                  <td className="py-3 text-muted">{p.fitType}</td>
                  <td className="py-3 text-muted">{p.stretchPct}% / {p.shrinkPct}%</td>
                  <td className="py-3 text-ink/75">{p.sizeChart.length} rows</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'reviews' && (
        <div className="grid gap-4 md:grid-cols-2">
          {DEMO_REVIEWS.map((r) => (
            <div key={r.product} className="glass-panel rounded-2xl p-5">
              <p className="text-xs font-semibold text-primary">{r.product} · Size {r.size}</p>
              <p className="mt-1 text-sm font-semibold text-ink">{r.user} — {r.rating}/5 ({r.fit})</p>
              <p className="mt-1.5 text-xs text-muted">{r.note}</p>
            </div>
          ))}
        </div>
      )}

      {tab === 'reports' && (
        <div className="space-y-3">
          {DEMO_REPORTS.map((r) => (
            <div key={r.id} className="glass-panel flex items-center justify-between rounded-2xl p-5">
              <div>
                <p className="text-xs font-mono text-muted">{r.id} · {r.type}</p>
                <p className="mt-1 text-sm font-semibold text-ink">{r.title}</p>
              </div>
              <span className="rounded-full bg-primary/12 px-3 py-1 text-[11px] font-semibold text-primary">{r.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

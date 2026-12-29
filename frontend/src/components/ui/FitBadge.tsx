import type { ReturnRisk, SmartFitLabel } from '@/lib/types';

const FIT_STYLES: Record<SmartFitLabel, { label: string; cls: string }> = {
  VERY_TIGHT: { label: 'Very Tight', cls: 'bg-rose-500/15 text-rose-300 ring-rose-500/30' },
  TIGHT: { label: 'Tight', cls: 'bg-amber-500/15 text-amber-300 ring-amber-500/30' },
  PERFECT: { label: 'Perfect Fit', cls: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30' },
  LOOSE: { label: 'Loose', cls: 'bg-sky-500/15 text-sky-300 ring-sky-500/30' },
  OVERSIZED: { label: 'Oversized', cls: 'bg-orange-500/15 text-orange-300 ring-orange-500/30' },
  VERY_LOOSE: { label: 'Very Loose', cls: 'bg-slate-500/20 text-slate-300 ring-slate-400/30' },
};

export function SmartFitBadge({ fit }: { fit: SmartFitLabel }) {
  const s = FIT_STYLES[fit] ?? FIT_STYLES.PERFECT;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${s.cls}`}>
      {s.label}
    </span>
  );
}

export function ReturnRiskBadge({ risk }: { risk: ReturnRisk }) {
  const map: Record<ReturnRisk, string> = {
    LOW: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
    MEDIUM: 'bg-amber-500/15 text-amber-300 ring-amber-500/30',
    HIGH: 'bg-rose-500/15 text-rose-300 ring-rose-500/30',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${map[risk]}`}>
      Return Risk: {risk}
    </span>
  );
}

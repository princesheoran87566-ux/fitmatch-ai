import type { ReturnRisk, SmartFitLabel } from '@/lib/types';

const FIT_STYLES: Record<SmartFitLabel, { label: string; cls: string }> = {
  VERY_TIGHT: { label: 'Very Tight', cls: 'bg-[#B84434]/12 text-[#9B3224] ring-[#B84434]/25' },
  TIGHT: { label: 'Tight', cls: 'bg-primary/12 text-primaryHover ring-primary/25' },
  PERFECT: { label: 'Perfect Fit', cls: 'bg-[#2F6F55]/12 text-[#235440] ring-[#2F6F55]/25' },
  LOOSE: { label: 'Loose', cls: 'bg-[#4E687B]/12 text-[#3B5161] ring-[#4E687B]/25' },
  OVERSIZED: { label: 'Oversized', cls: 'bg-ink/10 text-ink ring-ink/20' },
  VERY_LOOSE: { label: 'Very Loose', cls: 'bg-surface text-muted ring-ink/15' },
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
    LOW: 'bg-[#2F6F55]/12 text-[#235440] ring-[#2F6F55]/25',
    MEDIUM: 'bg-primary/12 text-primaryHover ring-primary/25',
    HIGH: 'bg-[#B84434]/12 text-[#9B3224] ring-[#B84434]/25',
  };
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${map[risk]}`}>
      Return Risk: {risk}
    </span>
  );
}

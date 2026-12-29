import { FitType, ReturnRisk, SmartFitLabel, WardrobeFitFeedback } from '@prisma/client';

export interface UserBodyMeasurements {
  shoulderCm: number;
  chestCm: number;
  waistCm: number;
  hipCm: number;
  neckCm?: number;
  armLengthCm?: number;
  inseamCm?: number;
  footLengthCm?: number;
  preferredFit?: FitType;
}

export interface ChartRow {
  sizeLabel: string;
  sortOrder: number;
  shoulderCm?: number | null;
  chestCm?: number | null;
  waistCm?: number | null;
  hipCm?: number | null;
  lengthCm?: number | null;
  sleeveCm?: number | null;
  inseamCm?: number | null;
  neckCm?: number | null;
  footLengthCm?: number | null;
}

export interface ProductSpec {
  id: string;
  model: string;
  brandName: string;
  brandSizingBias: number;
  categorySlug: string;
  fitType: FitType;
  stretchPct: number;
  shrinkPct: number;
}

export interface WardrobeFeedbackRecord {
  brandName: string;
  category: string;
  sizeLabel: string;
  fitFeedback: WardrobeFitFeedback;
}

export interface ReturnRecord {
  productId: string;
  reason: string;
}

export interface PartAssessment {
  part: string;
  userCm: number;
  garmentCm: number;
  deltaCm: number;
  status: 'Tight' | 'Ideal' | 'Relaxed' | 'Loose';
}

export interface SizeScoreCandidate {
  sizeLabel: string;
  fitScore: number;
  smartFit: SmartFitLabel;
  partBreakdown: PartAssessment[];
}

export interface RecommendationOutput {
  recommendedSize: string;
  alternativeSizes: string[];
  fitScore: number;
  confidence: number;
  smartFit: SmartFitLabel;
  returnRisk: ReturnRisk;
  stretchPrediction: string;
  shrinkPrediction: string;
  reasons: string[];
  partBreakdown: PartAssessment[];
  candidates: SizeScoreCandidate[];
}

const FIT_EASE_BONUS: Record<FitType, number> = {
  COMPRESSION: -3,
  SLIM: 0,
  REGULAR: 2.5,
  RELAXED: 5.5,
  OVERSIZED: 9,
};

function classifyDelta(deltaCm: number, stretchPct: number): PartAssessment['status'] {
  const effectiveDelta = deltaCm + stretchPct * 0.18;
  if (effectiveDelta < -1.5) return 'Tight';
  if (effectiveDelta <= 3.5) return 'Ideal';
  if (effectiveDelta <= 8.5) return 'Relaxed';
  return 'Loose';
}

function classifySmartFit(avgDelta: number): SmartFitLabel {
  if (avgDelta < -5) return SmartFitLabel.VERY_TIGHT;
  if (avgDelta < -1.2) return SmartFitLabel.TIGHT;
  if (avgDelta <= 4.0) return SmartFitLabel.PERFECT;
  if (avgDelta <= 8.5) return SmartFitLabel.LOOSE;
  if (avgDelta <= 13.5) return SmartFitLabel.OVERSIZED;
  return SmartFitLabel.VERY_LOOSE;
}

/**
 * Computes wardrobe-based personal ease adjustment (in cm).
 * Example: if user reports "Nike Hoodie L = TOO_TIGHT", nudges future Nike/tops recommendations slightly larger.
 */
function computeWardrobeAdjustment(
  brandName: string,
  categorySlug: string,
  wardrobe: WardrobeFeedbackRecord[]
): number {
  let adjustment = 0;
  for (const item of wardrobe) {
    const brandMatch = item.brandName.toLowerCase() === brandName.toLowerCase();
    const catMatch = item.category.toLowerCase().includes(categorySlug.replace('-', ' ').toLowerCase());
    const weight = brandMatch ? 1.8 : catMatch ? 0.9 : 0.3;
    if (item.fitFeedback === WardrobeFitFeedback.TOO_TIGHT) adjustment += weight;
    else if (item.fitFeedback === WardrobeFitFeedback.LOOSE) adjustment -= weight;
  }
  return Math.max(-4, Math.min(4, adjustment));
}

function buildReasons(parts: PartAssessment[], smartFit: SmartFitLabel, stretchPct: number, shrinkPct: number): string[] {
  const reasons: string[] = [];
  for (const p of parts) {
    if (p.status === 'Ideal') {
      reasons.push(`${p.part} fits perfectly (${p.deltaCm >= 0 ? '+' : ''}${p.deltaCm.toFixed(1)} cm ease)`);
    } else if (p.status === 'Relaxed') {
      reasons.push(`${p.part} slightly relaxed (+${p.deltaCm.toFixed(1)} cm)`);
    } else if (p.status === 'Tight') {
      reasons.push(`${p.part} snug (${p.deltaCm.toFixed(1)} cm) — relies on fabric stretch`);
    } else {
      reasons.push(`${p.part} roomy / oversized (+${p.deltaCm.toFixed(1)} cm)`);
    }
  }

  if (stretchPct >= 10) {
    reasons.push(`High stretch fabric (${stretchPct}%) adapts smoothly across movement zones`);
  }
  if (shrinkPct >= 2.5) {
    reasons.push(`Accounted for ~${shrinkPct}% expected wash shrinkage`);
  }
  if (smartFit === SmartFitLabel.PERFECT && reasons.length < 4) {
    reasons.push('Sleeves and overall silhouette drape stay balanced');
  }
  return reasons.slice(0, 5);
}

/**
 * Core FitMatch AI Recommendation Engine.
 * Evaluates every size row in the product's chart and ranks using asymmetric ease scoring.
 */
export function computeRecommendation(
  body: UserBodyMeasurements,
  product: ProductSpec,
  chart: ChartRow[],
  wardrobe: WardrobeFeedbackRecord[] = [],
  returns: ReturnRecord[] = []
): RecommendationOutput {
  if (!chart.length) {
    throw new Error(`No size chart available for ${product.model}`);
  }

  const preferredFit = body.preferredFit ?? FitType.REGULAR;
  const targetEase = FIT_EASE_BONUS[preferredFit] - FIT_EASE_BONUS[product.fitType] * 0.4;
  const wardrobeOffset = computeWardrobeAdjustment(product.brandName, product.categorySlug, wardrobe);
  const shrinkFactor = 1 - Math.min(product.shrinkPct, 8) / 100;

  let returnBias = 0;
  for (const ret of returns) {
    if (ret.reason === 'TOO_SMALL') returnBias += 1.5;
    if (ret.reason === 'TOO_LARGE') returnBias -= 1.5;
  }

  const isShoe = product.categorySlug === 'shoes';
  const candidates: SizeScoreCandidate[] = chart.map((row) => {
    const parts: PartAssessment[] = [];
    const weightedErrors: Array<{ error: number; weight: number; rawDelta: number }> = [];

    const checkAxis = (part: string, userVal: number | undefined, garmentVal: number | null | undefined, weight: number, easeTarget: number) => {
      if (userVal === undefined || garmentVal === null || garmentVal === undefined) return;
      const adjustedGarment = garmentVal * shrinkFactor + product.brandSizingBias * 0.25;
      const rawDelta = Number((adjustedGarment - userVal - wardrobeOffset - returnBias).toFixed(1));
      const idealDelta = easeTarget;
      const diff = rawDelta - idealDelta;
      // Asymmetric penalty: too tight hurts more than slightly relaxed unless user prefers compression
      const stretchGrace = product.stretchPct * 0.2;
      const penalty =
        diff < 0
          ? Math.abs(diff + stretchGrace) * (preferredFit === FitType.COMPRESSION ? 1.0 : 1.55)
          : diff * 0.72;

      weightedErrors.push({ error: penalty, weight, rawDelta });
      parts.push({
        part,
        userCm: Number(userVal.toFixed(1)),
        garmentCm: Number(adjustedGarment.toFixed(1)),
        deltaCm: rawDelta,
        status: classifyDelta(rawDelta, product.stretchPct),
      });
    };

    if (isShoe) {
      checkAxis('Foot Length', body.footLengthCm ?? 27.5, row.footLengthCm, 5, 0.5);
    } else {
      checkAxis('Shoulders', body.shoulderCm, row.shoulderCm, 3.4, targetEase * 0.35);
      checkAxis('Chest', body.chestCm, row.chestCm, 3.6, targetEase + 1.5);
      checkAxis('Waist', body.waistCm, row.waistCm, 1.8, targetEase + 2.5);
      checkAxis('Hip', body.hipCm, row.hipCm, 1.4, targetEase + 2.0);
      if (body.inseamCm && row.inseamCm) {
        checkAxis('Inseam', body.inseamCm, row.inseamCm, 1.5, 0);
      }
      if (body.neckCm && row.neckCm) {
        checkAxis('Neck', body.neckCm, row.neckCm, 1.2, 0.8);
      }
    }

    const totalWeight = weightedErrors.reduce((s, e) => s + e.weight, 0) || 1;
    const weightedError = weightedErrors.reduce((s, e) => s + e.error * e.weight, 0) / totalWeight;
    const avgDelta = weightedErrors.reduce((s, e) => s + e.rawDelta * e.weight, 0) / totalWeight;
    const fitScore = Math.max(48, Math.min(99, Math.round(100 - weightedError * 2.65)));

    return {
      sizeLabel: row.sizeLabel,
      fitScore,
      smartFit: classifySmartFit(avgDelta),
      partBreakdown: parts,
    };
  });

  candidates.sort((a, b) => b.fitScore - a.fitScore);
  const best = candidates[0];
  const second = candidates[1];
  const margin = second ? best.fitScore - second.fitScore : 12;

  const dataRichnessBonus = Math.min(6, wardrobe.length * 1.5 + (body.inseamCm ? 1 : 0));
  const confidence = Math.max(76, Math.min(98, Math.round(best.fitScore * 0.92 + Math.min(margin, 8) * 0.85 + dataRichnessBonus * 0.5)));

  let returnRisk: ReturnRisk = ReturnRisk.LOW;
  if (confidence < 82 || best.fitScore < 76) returnRisk = ReturnRisk.HIGH;
  else if (confidence < 90 || best.fitScore < 86) returnRisk = ReturnRisk.MEDIUM;

  const stretchPrediction =
    product.stretchPct >= 15
      ? `High recovery stretch (${product.stretchPct}% elastane/knit). Forgives ±3 cm chest or waist variation comfortably.`
      : product.stretchPct >= 6
      ? `Moderate stretch (${product.stretchPct}%). Adapts smoothly after 1–2 wears without losing structure.`
      : `Low stretch (${product.stretchPct}%). Structured drape — rely on shoulder and chest ease.`;

  const shrinkPrediction =
    product.shrinkPct >= 3
      ? `Expect up to ${product.shrinkPct}% shrink on warm wash. Cold wash & air dry recommended to lock in fit.`
      : product.shrinkPct >= 1.5
      ? `Minimal shrink (~${product.shrinkPct}%). Pre-compensated inside our recommendation.`
      : `Virtually shrink-resistant (${product.shrinkPct}%). Retains exact chart proportions after washing.`;

  return {
    recommendedSize: best.sizeLabel,
    alternativeSizes: candidates.slice(1, 3).map((c) => c.sizeLabel),
    fitScore: best.fitScore,
    confidence,
    smartFit: best.smartFit,
    returnRisk,
    stretchPrediction,
    shrinkPrediction,
    reasons: buildReasons(best.partBreakdown, best.smartFit, product.stretchPct, product.shrinkPct),
    partBreakdown: best.partBreakdown,
    candidates,
  };
}

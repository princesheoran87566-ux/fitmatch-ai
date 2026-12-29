import { BodyShape, BodyType } from '@prisma/client';

export interface BodyAnalysisInput {
  heightCm: number;
  weightKg: number;
  shoulderCm: number;
  chestCm: number;
  waistCm: number;
  hipCm: number;
  bodyType?: BodyType;
}

export interface BodyAnalysisResult {
  bmi: number;
  bmiCategory: 'Underweight' | 'Optimal' | 'Athletic / Elevated' | 'High';
  bodyShape: BodyShape;
  shoulderWidthRating: 'Narrow' | 'Balanced' | 'Broad' | 'Extra Broad';
  shoulderToWaistRatio: number;
  chestToWaistRatio: number;
  waistToHipRatio: number;
  suggestedBrands: Array<{ name: string; reason: string; fitNote: string }>;
  stylingNotes: string[];
}

/**
 * Pure anthropometric body analyzer used by Profile, Body Scan, Dashboard,
 * and the AI Stylist chatbot.
 */
export function analyzeBody(input: BodyAnalysisInput): BodyAnalysisResult {
  const heightM = input.heightCm / 100;
  const bmi = Number((input.weightKg / (heightM * heightM)).toFixed(1));
  const shoulderToWaistRatio = Number(((input.shoulderCm * 2.4) / input.waistCm).toFixed(2));
  const chestToWaistRatio = Number((input.chestCm / input.waistCm).toFixed(2));
  const waistToHipRatio = Number((input.waistCm / input.hipCm).toFixed(2));

  let bodyShape: BodyShape = BodyShape.RECTANGLE;
  if (input.waistCm > input.chestCm * 0.94 && input.waistCm > input.hipCm * 0.95) {
    bodyShape = BodyShape.OVAL;
  } else if (chestToWaistRatio >= 1.18 || shoulderToWaistRatio >= 1.38) {
    bodyShape = BodyShape.ATHLETIC;
  } else if (input.hipCm > input.chestCm * 1.04) {
    bodyShape = BodyShape.TRIANGLE;
  }

  let bmiCategory: BodyAnalysisResult['bmiCategory'] = 'Optimal';
  if (bmi < 18.5) bmiCategory = 'Underweight';
  else if (bmi >= 25 && bmi < 29.5) bmiCategory = 'Athletic / Elevated';
  else if (bmi >= 29.5) bmiCategory = 'High';

  const shoulderHeightRatio = input.shoulderCm / input.heightCm;
  let shoulderWidthRating: BodyAnalysisResult['shoulderWidthRating'] = 'Balanced';
  if (shoulderHeightRatio < 0.245) shoulderWidthRating = 'Narrow';
  else if (shoulderHeightRatio > 0.285) shoulderWidthRating = 'Extra Broad';
  else if (shoulderHeightRatio > 0.265) shoulderWidthRating = 'Broad';

  const suggestedBrandsByShape: Record<BodyShape, BodyAnalysisResult['suggestedBrands']> = {
    ATHLETIC: [
      { name: 'Nike', reason: 'Tapered athletic cut matches strong shoulder-to-waist ratio.', fitNote: 'Size up in Slim tees for chest ease.' },
      { name: 'Lululemon', reason: 'High-stretch fabrics hug upper torso without pulling.', fitNote: 'True to size in Athletic Fit.' },
      { name: 'Adidas', reason: 'Generous raglan shoulder construction.', fitNote: 'True to size across tops & joggers.' },
    ],
    RECTANGLE: [
      { name: 'Uniqlo', reason: 'Straight structured blocks drape cleanly.', fitNote: 'True to size in Regular Fit.' },
      { name: 'H&M', reason: 'Balanced chest-to-hem proportions.', fitNote: 'Reference baseline fit.' },
      { name: "Levi's", reason: '511 & 501 cuts define a clean leg line.', fitNote: 'True waist sizing with 2% elastane.' },
    ],
    TRIANGLE: [
      { name: 'Ralph Lauren', reason: 'Structured shoulders balance hip line.', fitNote: 'Relaxed waist drape on Oxford shirts.' },
      { name: 'Patagonia', reason: 'Boxier torso ease prevents hem riding.', fitNote: 'Ideal for layered outerwear.' },
      { name: 'Adidas', reason: 'Slightly roomier lower sweep on jerseys.', fitNote: 'True to size in Regular/Relaxed.' },
    ],
    OVAL: [
      { name: 'Ralph Lauren', reason: 'Classic fit delivers comfortable midsection ease.', fitNote: 'Avoid Slim Fit; choose Regular/Classic.' },
      { name: 'Patagonia', reason: 'Generous cut through waist and chest.', fitNote: 'True to size in Relaxed Fit.' },
      { name: 'Uniqlo', reason: 'Soft Supima knits drape without clinging.', fitNote: 'Consider +1 size in fitted button-downs.' },
    ],
  };

  const stylingNotes = [
    bodyShape === 'ATHLETIC'
      ? 'Prioritize stretch cotton (3–8% elastane) to balance broad shoulders with a tapered waist.'
      : bodyShape === 'RECTANGLE'
      ? 'Structured collars, mid-weight knits, and straight-leg denim add crisp visual proportion.'
      : bodyShape === 'TRIANGLE'
      ? 'Lighter structured layers on top and darker tapered bottoms create ideal symmetry.'
      : 'Choose breathable drape-heavy fabrics with slight hem length for clean vertical lines.',
    shoulderWidthRating === 'Broad' || shoulderWidthRating === 'Extra Broad'
      ? 'Watch shoulder seam width carefully on European Slim brands like Zara — sizing up 1 step prevents pulling.'
      : 'Standard shoulder seams align cleanly across most US and EU sizing charts.',
  ];

  return {
    bmi,
    bmiCategory,
    bodyShape,
    shoulderWidthRating,
    shoulderToWaistRatio,
    chestToWaistRatio,
    waistToHipRatio,
    suggestedBrands: suggestedBrandsByShape[bodyShape],
    stylingNotes,
  };
}

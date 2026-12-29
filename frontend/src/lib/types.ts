export type FitType = 'REGULAR' | 'SLIM' | 'OVERSIZED' | 'RELAXED' | 'COMPRESSION';
export type BodyType = 'SKINNY' | 'ATHLETIC' | 'AVERAGE' | 'HEAVY';
export type BodyShape = 'TRIANGLE' | 'RECTANGLE' | 'OVAL' | 'ATHLETIC';
export type Gender = 'MALE' | 'FEMALE' | 'UNISEX' | 'KIDS';
export type SmartFitLabel = 'VERY_TIGHT' | 'TIGHT' | 'PERFECT' | 'LOOSE' | 'OVERSIZED' | 'VERY_LOOSE';
export type WardrobeFitFeedback = 'TOO_TIGHT' | 'PERFECT' | 'LOOSE';
export type ReturnRisk = 'LOW' | 'MEDIUM' | 'HIGH';
export type PlanTier = 'FREE' | 'PRO' | 'STYLIST';

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  plan: PlanTier;
  emailVerified: boolean;
  preferredFit: FitType;
  scansUsedMonth?: number;
}

export interface BodyProfile {
  name: string;
  age: number;
  gender: Gender;
  heightCm: number;
  weightKg: number;
  shoulderCm: number;
  chestCm: number;
  waistCm: number;
  hipCm: number;
  neckCm: number;
  armLengthCm: number;
  legLengthCm: number;
  inseamCm: number;
  footLengthCm: number;
  bodyType: BodyType;
  bodyShape?: BodyShape;
  bmi?: number;
}

export interface SizeChartRow {
  sizeLabel: string;
  shoulderCm?: number;
  chestCm?: number;
  waistCm?: number;
  hipCm?: number;
  lengthCm?: number;
  sleeveCm?: number;
  inseamCm?: number;
  footLengthCm?: number;
}

export interface ProductItem {
  id: string;
  slug: string;
  brand: string;
  brandSlug: string;
  brandBias: number;
  category: string;
  categorySlug: string;
  model: string;
  barcode: string;
  fabric: string;
  fitType: FitType;
  stretchPct: number;
  shrinkPct: number;
  style: string;
  gender: Gender;
  season: string;
  color: string;
  priceUsd: number;
  description: string;
  sizeChart: SizeChartRow[];
}

export interface FitRecommendation {
  recommendedSize: string;
  alternativeSizes: string[];
  fitScore: number;
  confidence: number;
  smartFit: SmartFitLabel;
  returnRisk: ReturnRisk;
  stretchPrediction: string;
  shrinkPrediction: string;
  reasons: string[];
  partBreakdown: Array<{
    part: string;
    userCm: number;
    garmentCm: number;
    deltaCm: number;
    status: 'Tight' | 'Ideal' | 'Relaxed' | 'Loose';
  }>;
}

export interface WardrobeEntry {
  id: string;
  brandName: string;
  productName: string;
  category: string;
  sizeLabel: string;
  fitFeedback: WardrobeFitFeedback;
  color?: string;
  barcode?: string;
  notes?: string;
}

export interface NotificationEntry {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
}

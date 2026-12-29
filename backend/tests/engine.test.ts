import test from 'node:test';
import assert from 'node:assert/strict';
import { FitType, WardrobeFitFeedback } from '@prisma/client';
import { computeRecommendation } from '../src/modules/recommend/engine';
import { analyzeBody } from '../src/utils/bodyAnalysis';
import { extractMeasurementsFromPhotos } from '../src/modules/bodyScan/aiExtractor';
import { classifyGarmentImage } from '../src/modules/scan/visionClassifier';

const STANDARD_TEE_CHART = [
  { sizeLabel: 'S', sortOrder: 1, shoulderCm: 44, chestCm: 94, waistCm: 80, hipCm: 94 },
  { sizeLabel: 'M', sortOrder: 2, shoulderCm: 46, chestCm: 100, waistCm: 86, hipCm: 100 },
  { sizeLabel: 'L', sortOrder: 3, shoulderCm: 48, chestCm: 106, waistCm: 92, hipCm: 106 },
  { sizeLabel: 'XL', sortOrder: 4, shoulderCm: 50.5, chestCm: 113, waistCm: 99, hipCm: 113 },
  { sizeLabel: 'XXL', sortOrder: 5, shoulderCm: 53, chestCm: 120, waistCm: 107, hipCm: 120 },
];

test('FitMatch AI recommends XL for athletic user on slim-running Nike tee', () => {
  const result = computeRecommendation(
    { shoulderCm: 49.5, chestCm: 108, waistCm: 88, hipCm: 101, preferredFit: FitType.REGULAR },
    {
      id: 'prod-1',
      model: 'Nike Dri-FIT Legend',
      brandName: 'Nike',
      brandSizingBias: -1.8,
      categorySlug: 't-shirts',
      fitType: FitType.SLIM,
      stretchPct: 6,
      shrinkPct: 1,
    },
    STANDARD_TEE_CHART
  );

  assert.equal(result.recommendedSize, 'XL');
  assert.ok(result.confidence >= 80 && result.confidence <= 98);
  assert.ok(result.reasons.length >= 2);
  assert.ok(['LOW', 'MEDIUM', 'HIGH'].includes(result.returnRisk));
});

test('Wardrobe TOO_TIGHT feedback nudges recommendation larger', () => {
  const baseline = computeRecommendation(
    { shoulderCm: 47, chestCm: 103, waistCm: 85, hipCm: 98, preferredFit: FitType.REGULAR },
    {
      id: 'prod-2',
      model: 'Zara Stretch Tee',
      brandName: 'Zara',
      brandSizingBias: -2.4,
      categorySlug: 't-shirts',
      fitType: FitType.SLIM,
      stretchPct: 4,
      shrinkPct: 2,
    },
    STANDARD_TEE_CHART,
    [
      { brandName: 'Zara', category: 'T-shirts', sizeLabel: 'L', fitFeedback: WardrobeFitFeedback.TOO_TIGHT },
    ]
  );

  assert.equal(baseline.recommendedSize, 'XL');
});

test('Body analysis classifies ATHLETIC shape and computes BMI accurately', () => {
  const analysis = analyzeBody({
    heightCm: 180,
    weightKg: 79,
    shoulderCm: 48.5,
    chestCm: 104,
    waistCm: 84,
    hipCm: 98,
  });

  assert.equal(analysis.bmi, 24.4);
  assert.equal(analysis.bodyShape, 'ATHLETIC');
  assert.ok(analysis.suggestedBrands.length >= 3);
});

test('3-view AI body scan extracts complete measurements and 3D mesh params', () => {
  const scan = extractMeasurementsFromPhotos({
    frontPhotoUrl: 'data:image/jpeg;base64,frontview1234',
    sidePhotoUrl: 'data:image/jpeg;base64,sideview12345',
    backPhotoUrl: 'data:image/jpeg;base64,backview12345',
    heightCm: 180,
    weightKg: 78,
    gender: 'MALE',
  });

  assert.ok(scan.confidenceScore >= 90);
  assert.equal(scan.model3dParams.landmarksDetected, 33);
  assert.ok(scan.measurements.chestCm > 90);
});

test('Image search classifier identifies brand, type, color, and style', () => {
  const res = classifyGarmentImage('nike-black-hoodie.jpg', 'streetwear pullover');
  assert.equal(res.detectedBrand, 'Nike');
  assert.equal(res.detectedType, 'Hoodies');
  assert.equal(res.detectedColor, 'Obsidian Black');
});

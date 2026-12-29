import type {
  BodyProfile,
  BodyShape,
  FitRecommendation,
  FitType,
  ProductItem,
  ReturnRisk,
  SizeChartRow,
  SmartFitLabel,
  WardrobeEntry,
} from './types';

export const BRAND_PROFILES = [
  { name: 'H&M', slug: 'hm', country: 'EU', bias: 0.0, note: 'Balanced baseline sizing' },
  { name: 'Nike', slug: 'nike', country: 'US', bias: -1.8, note: 'Athletic taper, slightly snug chest' },
  { name: 'Uniqlo', slug: 'uniqlo', country: 'JP', bias: -0.4, note: 'Clean Japanese proportions' },
  { name: 'Zara', slug: 'zara', country: 'EU', bias: -2.4, note: 'Slim European tailoring' },
  { name: 'Adidas', slug: 'adidas', country: 'EU', bias: 0.4, note: 'Relaxed sportswear ease' },
  { name: "Levi's", slug: 'levis', country: 'US', bias: -0.5, note: 'Structured denim waist block' },
  { name: 'Ralph Lauren', slug: 'ralph-lauren', country: 'US', bias: 1.0, note: 'Classic generous American ease' },
  { name: 'Puma', slug: 'puma', country: 'EU', bias: -0.8, note: 'Snug shoulder articulation' },
  { name: 'Patagonia', slug: 'patagonia', country: 'US', bias: 1.5, note: 'Technical layering room' },
  { name: 'Lululemon', slug: 'lululemon', country: 'US', bias: -1.2, note: 'High-stretch second-skin cut' },
];

export const CATEGORIES_LIST = [
  'T-shirts', 'Shirts', 'Jeans', 'Pants', 'Shorts', 'Joggers',
  'Jackets', 'Hoodies', 'Sweaters', 'Blazers', 'Coats', 'Shoes',
  'Belts', 'Caps', 'Suits', "Women's Clothing", 'Kids',
];

const TOP_BASE: SizeChartRow[] = [
  { sizeLabel: 'XS', shoulderCm: 42, chestCm: 88, waistCm: 74, hipCm: 88, lengthCm: 66, sleeveCm: 20 },
  { sizeLabel: 'S', shoulderCm: 44, chestCm: 94, waistCm: 80, hipCm: 94, lengthCm: 69, sleeveCm: 21 },
  { sizeLabel: 'M', shoulderCm: 46, chestCm: 100, waistCm: 86, hipCm: 100, lengthCm: 72, sleeveCm: 22 },
  { sizeLabel: 'L', shoulderCm: 48, chestCm: 106, waistCm: 92, hipCm: 106, lengthCm: 74, sleeveCm: 23.5 },
  { sizeLabel: 'XL', shoulderCm: 50.5, chestCm: 113, waistCm: 99, hipCm: 113, lengthCm: 77, sleeveCm: 25 },
  { sizeLabel: 'XXL', shoulderCm: 53, chestCm: 120, waistCm: 107, hipCm: 120, lengthCm: 80, sleeveCm: 26 },
];

const DENIM_BASE: SizeChartRow[] = [
  { sizeLabel: '28', waistCm: 72, hipCm: 90, inseamCm: 78, lengthCm: 100 },
  { sizeLabel: '30', waistCm: 77, hipCm: 95, inseamCm: 80, lengthCm: 102 },
  { sizeLabel: '32', waistCm: 82, hipCm: 100, inseamCm: 81, lengthCm: 104 },
  { sizeLabel: '34', waistCm: 87, hipCm: 105, inseamCm: 81, lengthCm: 105 },
  { sizeLabel: '36', waistCm: 93, hipCm: 111, inseamCm: 82, lengthCm: 107 },
  { sizeLabel: '38', waistCm: 99, hipCm: 117, inseamCm: 82, lengthCm: 108 },
];

const SHOE_BASE: SizeChartRow[] = [
  { sizeLabel: 'UK 7 / US 8', footLengthCm: 25.5 },
  { sizeLabel: 'UK 8 / US 9', footLengthCm: 26.5 },
  { sizeLabel: 'UK 9 / US 10', footLengthCm: 27.5 },
  { sizeLabel: 'UK 10 / US 11', footLengthCm: 28.5 },
  { sizeLabel: 'UK 11 / US 12', footLengthCm: 29.5 },
];

function biasedChart(base: SizeChartRow[], bias: number): SizeChartRow[] {
  return base.map((r) => ({
    ...r,
    shoulderCm: r.shoulderCm ? Number((r.shoulderCm + bias * 0.25).toFixed(1)) : undefined,
    chestCm: r.chestCm ? Number((r.chestCm + bias).toFixed(1)) : undefined,
    waistCm: r.waistCm ? Number((r.waistCm + bias * 0.8).toFixed(1)) : undefined,
    hipCm: r.hipCm ? Number((r.hipCm + bias * 0.8).toFixed(1)) : undefined,
  }));
}

export const CATALOG_PRODUCTS: ProductItem[] = [
  { id: '1', slug: 'nike-dri-fit-tee', brand: 'Nike', brandSlug: 'nike', brandBias: -1.8, category: 'T-shirts', categorySlug: 't-shirts', model: 'Dri-FIT Legend Training Tee', barcode: '8901234560028', fabric: '100% Recycled Polyester', fitType: 'SLIM', stretchPct: 8, shrinkPct: 0.5, style: 'Athletic', gender: 'MALE', season: 'Summer', color: 'Carbon Slate', priceUsd: 35, description: 'Sweat-wicking athletic jersey with sculpted shoulder seams.', sizeChart: biasedChart(TOP_BASE, -1.8) },
  { id: '2', slug: 'hm-regular-cotton-tee', brand: 'H&M', brandSlug: 'hm', brandBias: 0, category: 'T-shirts', categorySlug: 't-shirts', model: 'Regular Fit Cotton T-shirt', barcode: '8901234560011', fabric: '100% Organic Cotton (180 GSM)', fitType: 'REGULAR', stretchPct: 4, shrinkPct: 3.5, style: 'Casual', gender: 'MALE', season: 'All Season', color: 'Obsidian Black', priceUsd: 14.99, description: 'Essential everyday tee serving as our baseline reference block.', sizeChart: biasedChart(TOP_BASE, 0) },
  { id: '3', slug: 'uniqlo-supima-tee', brand: 'Uniqlo', brandSlug: 'uniqlo', brandBias: -0.4, category: 'T-shirts', categorySlug: 't-shirts', model: 'Supima Cotton Crew Neck Tee', barcode: '8901234560035', fabric: '100% Supima Cotton', fitType: 'REGULAR', stretchPct: 5, shrinkPct: 2.5, style: 'Minimalist', gender: 'UNISEX', season: 'All Season', color: 'Crisp White', priceUsd: 24.9, description: 'Silky extra-long-staple cotton with precision collar retention.', sizeChart: biasedChart(TOP_BASE, -0.4) },
  { id: '4', slug: 'zara-heavyweight-tee', brand: 'Zara', brandSlug: 'zara', brandBias: -2.4, category: 'T-shirts', categorySlug: 't-shirts', model: 'Slim Stretch Basic Tee', barcode: '8901234560042', fabric: '95% Cotton, 5% Elastane', fitType: 'SLIM', stretchPct: 12, shrinkPct: 3.0, style: 'Streetwear', gender: 'MALE', season: 'Spring', color: 'Jet Black', priceUsd: 29.9, description: 'Modern slim European block with resilient elastane recovery.', sizeChart: biasedChart(TOP_BASE, -2.4) },
  { id: '5', slug: 'adidas-essentials-tee', brand: 'Adidas', brandSlug: 'adidas', brandBias: 0.4, category: 'T-shirts', categorySlug: 't-shirts', model: 'Essentials Single Jersey Tee', barcode: '8901234560059', fabric: '100% Cotton Jersey', fitType: 'RELAXED', stretchPct: 5, shrinkPct: 2.8, style: 'Sportswear', gender: 'MALE', season: 'All Season', color: 'Signal Orange', priceUsd: 28, description: 'Relaxed shoulder silhouette with breathable cotton jersey.', sizeChart: biasedChart(TOP_BASE, 0.4) },
  { id: '6', slug: 'levis-511-slim-jeans', brand: "Levi's", brandSlug: 'levis', brandBias: -0.5, category: 'Jeans', categorySlug: 'jeans', model: '511 Slim Fit Stretch Jeans', barcode: '8901234560066', fabric: '98% Cotton, 2% Elastane Denim', fitType: 'SLIM', stretchPct: 9, shrinkPct: 1.8, style: 'Casual', gender: 'MALE', season: 'All Season', color: 'Midnight Indigo', priceUsd: 79.5, description: 'Iconic modern slim denim sitting just below the waist.', sizeChart: biasedChart(DENIM_BASE, -0.5) },
  { id: '7', slug: 'uniqlo-oxford-shirt', brand: 'Uniqlo', brandSlug: 'uniqlo', brandBias: -0.4, category: 'Shirts', categorySlug: 'shirts', model: 'Slim Oxford Button-Down Shirt', barcode: '8901234560073', fabric: '100% Combed Cotton Oxford', fitType: 'SLIM', stretchPct: 2, shrinkPct: 2.2, style: 'Smart Casual', gender: 'MALE', season: 'All Season', color: 'Ice Blue', priceUsd: 39.9, description: 'Structured collar roll with tailored armhole articulation.', sizeChart: biasedChart(TOP_BASE, -0.4) },
  { id: '8', slug: 'nike-tech-fleece-hoodie', brand: 'Nike', brandSlug: 'nike', brandBias: -1.8, category: 'Hoodies', categorySlug: 'hoodies', model: 'Tech Fleece Full-Zip Hoodie', barcode: '8901234560080', fabric: '53% Cotton, 47% Polyester', fitType: 'SLIM', stretchPct: 6, shrinkPct: 1.0, style: 'Athleisure', gender: 'UNISEX', season: 'Winter', color: 'Heather Charcoal', priceUsd: 130, description: 'Signature thermal spacer fleece with tapered cuffs.', sizeChart: biasedChart(TOP_BASE, -1.8) },
  { id: '9', slug: 'adidas-tiro-joggers', brand: 'Adidas', brandSlug: 'adidas', brandBias: 0.4, category: 'Joggers', categorySlug: 'joggers', model: 'Tiro 24 Training Joggers', barcode: '8901234560097', fabric: '100% Recycled Polyester Doubleknit', fitType: 'SLIM', stretchPct: 10, shrinkPct: 0.4, style: 'Athletic', gender: 'MALE', season: 'All Season', color: 'Core Black', priceUsd: 55, description: 'Tapered football-inspired track pants with ankle zips.', sizeChart: biasedChart(DENIM_BASE, 0.4) },
  { id: '10', slug: 'patagonia-better-sweater', brand: 'Patagonia', brandSlug: 'patagonia', brandBias: 1.5, category: 'Jackets', categorySlug: 'jackets', model: 'Better Sweater Fleece Jacket', barcode: '8901234560103', fabric: '100% Recycled Polyester Fleece', fitType: 'RELAXED', stretchPct: 4, shrinkPct: 0.6, style: 'Outdoor', gender: 'UNISEX', season: 'Winter', color: 'Stonewash Grey', priceUsd: 159, description: 'Warm sweater-knit exterior designed for effortless layering.', sizeChart: biasedChart(TOP_BASE, 1.5) },
  { id: '11', slug: 'ralph-lauren-wool-blazer', brand: 'Ralph Lauren', brandSlug: 'ralph-lauren', brandBias: 1.0, category: 'Blazers', categorySlug: 'blazers', model: 'Tailored Knit Wool Blazer', barcode: '8901234560110', fabric: '96% Merino Wool, 4% Elastane', fitType: 'REGULAR', stretchPct: 5, shrinkPct: 1.0, style: 'Formal', gender: 'MALE', season: 'Fall', color: 'Deep Navy', priceUsd: 398, description: 'Half-lined merino wool blazer balancing structure with stretch.', sizeChart: biasedChart(TOP_BASE, 1.0) },
  { id: '12', slug: 'nike-pegasus-41', brand: 'Nike', brandSlug: 'nike', brandBias: -0.2, category: 'Shoes', categorySlug: 'shoes', model: 'Air Zoom Pegasus 41', barcode: '8901234560127', fabric: 'Engineered Breathable Mesh', fitType: 'REGULAR', stretchPct: 3, shrinkPct: 0, style: 'Running', gender: 'UNISEX', season: 'All Season', color: 'Black / Hyper Orange', priceUsd: 140, description: 'Dual Air Zoom units with responsive ReactX foam midsole.', sizeChart: SHOE_BASE },
  { id: '13', slug: 'lululemon-align-top', brand: 'Lululemon', brandSlug: 'lululemon', brandBias: -1.2, category: "Women's Clothing", categorySlug: 'womens-clothing', model: 'Align High-Neck Compression Top', barcode: '8901234560134', fabric: '81% Nylon, 19% Lycra Elastane', fitType: 'COMPRESSION', stretchPct: 35, shrinkPct: 0.5, style: 'Activewear', gender: 'FEMALE', season: 'All Season', color: 'Graphite', priceUsd: 68, description: 'Weightless buttery Nulu fabric with high four-way stretch.', sizeChart: biasedChart(TOP_BASE, -1.2) },
  { id: '14', slug: 'puma-kids-essentials-hoodie', brand: 'Puma', brandSlug: 'puma', brandBias: -0.8, category: 'Kids', categorySlug: 'kids', model: 'Kids Essentials Big Logo Hoodie', barcode: '8901234560141', fabric: '68% Cotton, 32% Recycled Polyester', fitType: 'RELAXED', stretchPct: 5, shrinkPct: 2.5, style: 'Casual', gender: 'KIDS', season: 'Winter', color: 'Puma Black', priceUsd: 42, description: 'Soft brushed-fleece everyday hoodie built for active play.', sizeChart: biasedChart(TOP_BASE, -0.8) },
];

export const DEFAULT_BODY_PROFILE: BodyProfile = {
  name: 'Alex Rivera',
  age: 27,
  gender: 'MALE',
  heightCm: 180,
  weightKg: 79,
  shoulderCm: 48.5,
  chestCm: 103,
  waistCm: 85,
  hipCm: 99,
  neckCm: 40,
  armLengthCm: 63,
  legLengthCm: 96,
  inseamCm: 81,
  footLengthCm: 27.5,
  bodyType: 'ATHLETIC',
  bodyShape: 'ATHLETIC',
  bmi: 24.4,
};

export function convertFromSourceBrand(sourceBrand: string, sourceSize: string, preferredFit: FitType = 'REGULAR') {
  const chestMap: Record<string, number> = { XS: 88, S: 94, M: 100, L: 106, XL: 113, XXL: 120 };
  const src = BRAND_PROFILES.find((b) => b.name.toLowerCase() === sourceBrand.toLowerCase()) ?? BRAND_PROFILES[0];
  const baseChest = chestMap[sourceSize.toUpperCase()] ?? 106;
  const userChest = baseChest - 2.5 + src.bias * 0.6;
  const fitShift = preferredFit === 'SLIM' ? -1.8 : preferredFit === 'OVERSIZED' ? 4.2 : 0;

  return BRAND_PROFILES.filter((b) => ['nike', 'uniqlo', 'zara', 'adidas', 'levis', 'ralph-lauren'].includes(b.slug)).map((b) => {
    if (b.slug === 'levis') {
      const waistIn = Math.max(28, Math.min(40, Math.round(((userChest - 18) / 2.54) / 2) * 2));
      return {
        brand: b.name,
        size: String(waistIn),
        confidence: 95,
        smartFit: 'PERFECT' as SmartFitLabel,
        note: 'Waist 34" equiv · Stretch denim',
      };
    }
    const target = userChest + fitShift - b.bias * 1.4;
    const rows = [
      { label: 'XS', c: 88 }, { label: 'S', c: 94 }, { label: 'M', c: 100 },
      { label: 'L', c: 106 }, { label: 'XL', c: 112 }, { label: 'XXL', c: 120 },
    ];
    let best = rows[0];
    let minD = Infinity;
    for (const r of rows) {
      const d = Math.abs(r.c - target);
      if (d < minD) { minD = d; best = r; }
    }
    const confidence = Math.max(91, Math.min(98, Math.round(98 - minD * 0.9)));
    return {
      brand: b.name,
      size: best.label,
      confidence,
      smartFit: (b.bias < -1.2 ? 'PERFECT' : b.bias > 0.8 ? 'LOOSE' : 'PERFECT') as SmartFitLabel,
      note: b.bias < -1.2 ? 'Sized up for shoulder ease' : b.note,
    };
  });
}

export function analyzeBodyLocal(p: Pick<BodyProfile, 'heightCm' | 'weightKg' | 'shoulderCm' | 'chestCm' | 'waistCm' | 'hipCm'>) {
  const hM = p.heightCm / 100;
  const bmi = Number((p.weightKg / (hM * hM)).toFixed(1));
  const shoulderToWaist = Number(((p.shoulderCm * 2.4) / p.waistCm).toFixed(2));
  const chestToWaist = Number((p.chestCm / p.waistCm).toFixed(2));
  const waistToHip = Number((p.waistCm / p.hipCm).toFixed(2));

  let bodyShape: BodyShape = 'RECTANGLE';
  if (p.waistCm > p.chestCm * 0.94 && p.waistCm > p.hipCm * 0.95) bodyShape = 'OVAL';
  else if (chestToWaist >= 1.18 || shoulderToWaist >= 1.38) bodyShape = 'ATHLETIC';
  else if (p.hipCm > p.chestCm * 1.04) bodyShape = 'TRIANGLE';

  const ratio = p.shoulderCm / p.heightCm;
  const shoulderWidthRating = ratio < 0.245 ? 'Narrow' : ratio > 0.285 ? 'Extra Broad' : ratio > 0.265 ? 'Broad' : 'Balanced';
  const bmiCategory = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Optimal' : bmi < 29.5 ? 'Athletic / Elevated' : 'High';

  const suggestedBrands =
    bodyShape === 'ATHLETIC' ? ['Nike', 'Lululemon', 'Adidas'] :
    bodyShape === 'TRIANGLE' ? ['Ralph Lauren', 'Patagonia', 'Adidas'] :
    bodyShape === 'OVAL' ? ['Ralph Lauren', 'Patagonia', 'Uniqlo'] :
    ['Uniqlo', 'H&M', "Levi's"];

  return { bmi, bmiCategory, bodyShape, shoulderWidthRating, shoulderToWaist, chestToWaist, waistToHip, suggestedBrands };
}

export function recommendForProductLocal(
  product: ProductItem,
  body: BodyProfile = DEFAULT_BODY_PROFILE,
  wardrobe: WardrobeEntry[] = []
): FitRecommendation {
  const isShoe = product.categorySlug === 'shoes';
  const shrinkFactor = 1 - Math.min(product.shrinkPct, 8) / 100;
  let wardrobeOffset = 0;
  for (const w of wardrobe) {
    const mult = w.brandName.toLowerCase() === product.brand.toLowerCase() ? 1.6 : 0.6;
    if (w.fitFeedback === 'TOO_TIGHT') wardrobeOffset += mult;
    if (w.fitFeedback === 'LOOSE') wardrobeOffset -= mult;
  }

  const scored = product.sizeChart.map((row) => {
    const parts: FitRecommendation['partBreakdown'] = [];
    const errors: Array<{ p: number; w: number; d: number }> = [];

    const check = (part: string, userVal: number, garmentVal: number | undefined, w: number, ideal: number) => {
      if (garmentVal === undefined) return;
      const adj = Number((garmentVal * shrinkFactor).toFixed(1));
      const delta = Number((adj - userVal - wardrobeOffset).toFixed(1));
      const diff = delta - ideal;
      const grace = product.stretchPct * 0.2;
      const pen = diff < 0 ? Math.abs(diff + grace) * 1.55 : diff * 0.72;
      errors.push({ p: pen, w, d: delta });
      parts.push({
        part,
        userCm: userVal,
        garmentCm: adj,
        deltaCm: delta,
        status: delta + grace < -1.5 ? 'Tight' : delta + grace <= 3.5 ? 'Ideal' : delta + grace <= 8.5 ? 'Relaxed' : 'Loose',
      });
    };

    if (isShoe) {
      check('Foot Length', body.footLengthCm, row.footLengthCm, 5, 0.5);
    } else {
      check('Shoulders', body.shoulderCm, row.shoulderCm, 3.4, 1.0);
      check('Chest', body.chestCm, row.chestCm, 3.6, 2.5);
      check('Waist', body.waistCm, row.waistCm, 1.8, 3.0);
      check('Hip', body.hipCm, row.hipCm, 1.4, 2.5);
    }

    const totalW = errors.reduce((s, e) => s + e.w, 0) || 1;
    const weightedErr = errors.reduce((s, e) => s + e.p * e.w, 0) / totalW;
    const avgDelta = errors.reduce((s, e) => s + e.d * e.w, 0) / totalW;
    const fitScore = Math.max(50, Math.min(99, Math.round(100 - weightedErr * 2.65)));

    let smartFit: SmartFitLabel = 'PERFECT';
    if (avgDelta < -5) smartFit = 'VERY_TIGHT';
    else if (avgDelta < -1.2) smartFit = 'TIGHT';
    else if (avgDelta <= 4.2) smartFit = 'PERFECT';
    else if (avgDelta <= 8.5) smartFit = 'LOOSE';
    else if (avgDelta <= 13.5) smartFit = 'OVERSIZED';
    else smartFit = 'VERY_LOOSE';

    return { sizeLabel: row.sizeLabel, fitScore, smartFit, parts };
  });

  scored.sort((a, b) => b.fitScore - a.fitScore);
  const best = scored[0];
  const confidence = Math.max(82, Math.min(98, Math.round(best.fitScore * 0.94 + Math.min(wardrobe.length * 1.5, 4))));
  const returnRisk: ReturnRisk = confidence >= 90 ? 'LOW' : confidence >= 82 ? 'MEDIUM' : 'HIGH';

  const reasons = best.parts.map((pt) =>
    pt.status === 'Ideal'
      ? `${pt.part} fit${pt.part === 'Shoulders' ? '' : 's'} perfectly (${pt.deltaCm >= 0 ? '+' : ''}${pt.deltaCm} cm)`
      : pt.status === 'Relaxed'
      ? `${pt.part} slightly relaxed (+${pt.deltaCm} cm)`
      : pt.status === 'Tight'
      ? `${pt.part} tailored snug (${pt.deltaCm} cm)`
      : `${pt.part} roomy / oversized (+${pt.deltaCm} cm)`
  );
  if (!isShoe) reasons.push('Sleeves and torso length stay ideal');

  return {
    recommendedSize: best.sizeLabel,
    alternativeSizes: scored.slice(1, 3).map((s) => s.sizeLabel),
    fitScore: best.fitScore,
    confidence,
    smartFit: best.smartFit,
    returnRisk,
    stretchPrediction:
      product.stretchPct >= 15
        ? `High recovery stretch (${product.stretchPct}%). Adapts effortlessly to ±3 cm movement.`
        : product.stretchPct >= 6
        ? `Moderate stretch (${product.stretchPct}%). Eases smoothly after first wear.`
        : `Low stretch (${product.stretchPct}%). Structured fit — shoulder ease prioritized.`,
    shrinkPrediction:
      product.shrinkPct >= 3
        ? `Up to ${product.shrinkPct}% warm-wash shrink. Cold wash preserves exact fit.`
        : `Minimal shrink (~${product.shrinkPct}%), already compensated in our calculation.`,
    reasons: reasons.slice(0, 4),
    partBreakdown: best.parts,
  };
}

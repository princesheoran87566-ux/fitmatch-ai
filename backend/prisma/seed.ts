import { PrismaClient, FitType, Gender, BodyType, BodyShape, Role, PlanTier, WardrobeFitFeedback } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

const COUNTRIES = [
  { code: 'US', name: 'United States', systemName: 'US Standard' },
  { code: 'EU', name: 'European Union', systemName: 'EU Metric' },
  { code: 'UK', name: 'United Kingdom', systemName: 'UK Standard' },
  { code: 'IN', name: 'India', systemName: 'IN Standard' },
  { code: 'JP', name: 'Japan', systemName: 'JP Sizing' },
];

const CATEGORIES = [
  { slug: 't-shirts', name: 'T-shirts', group: 'Tops', description: 'Crew, v-neck, graphic & performance tees' },
  { slug: 'shirts', name: 'Shirts', group: 'Tops', description: 'Oxford, dress & casual button-downs' },
  { slug: 'jeans', name: 'Jeans', group: 'Bottoms', description: 'Slim, straight, tapered & relaxed denim' },
  { slug: 'pants', name: 'Pants', group: 'Bottoms', description: 'Chinos, trousers & tech pants' },
  { slug: 'shorts', name: 'Shorts', group: 'Bottoms', description: 'Athletic, chino & sweat shorts' },
  { slug: 'joggers', name: 'Joggers', group: 'Bottoms', description: 'Fleece & tapered track joggers' },
  { slug: 'jackets', name: 'Jackets', group: 'Outerwear', description: 'Bomber, denim, shell & windbreakers' },
  { slug: 'hoodies', name: 'Hoodies', group: 'Outerwear', description: 'Pullover & zip fleece hoodies' },
  { slug: 'sweaters', name: 'Sweaters', group: 'Tops', description: 'Merino knit, crewneck & cardigans' },
  { slug: 'blazers', name: 'Blazers', group: 'Tailoring', description: 'Structured & unstructured blazers' },
  { slug: 'coats', name: 'Coats', group: 'Outerwear', description: 'Wool overcoats, parkas & trenches' },
  { slug: 'shoes', name: 'Shoes', group: 'Footwear', description: 'Sneakers, runners, boots & loafers' },
  { slug: 'belts', name: 'Belts', group: 'Accessories', description: 'Leather & woven waist belts' },
  { slug: 'caps', name: 'Caps', group: 'Accessories', description: 'Fitted & adjustable headwear' },
  { slug: 'suits', name: 'Suits', group: 'Tailoring', description: 'Two-piece & tailored formal suits' },
  { slug: 'womens-clothing', name: "Women's Clothing", group: 'Womens', description: 'Dresses, tops, activewear & tailoring' },
  { slug: 'kids', name: 'Kids', group: 'Kids', description: 'Youth everyday, school & athletic wear' },
];

const BRANDS = [
  { slug: 'hm', name: 'H&M', countryCode: 'EU', sizingBias: 0.0, rating: 4.3, description: 'Modern European essentials with balanced baseline sizing.' },
  { slug: 'nike', name: 'Nike', countryCode: 'US', sizingBias: -1.8, rating: 4.8, description: 'Athletic-cut performance apparel; tends to run slightly tapered.' },
  { slug: 'uniqlo', name: 'Uniqlo', countryCode: 'JP', sizingBias: -0.4, rating: 4.7, description: 'Precision Japanese basics with clean, consistent silhouettes.' },
  { slug: 'zara', name: 'Zara', countryCode: 'EU', sizingBias: -2.4, rating: 4.4, description: 'Fashion-forward tailoring; typically runs slim through chest and shoulders.' },
  { slug: 'adidas', name: 'Adidas', countryCode: 'EU', sizingBias: 0.4, rating: 4.7, description: 'Relaxed sportswear silhouettes with true-to-size athletic drape.' },
  { slug: 'levis', name: "Levi's", countryCode: 'US', sizingBias: -0.5, rating: 4.8, description: 'Heritage denim engineered for structured waist and hip fit.' },
  { slug: 'ralph-lauren', name: 'Ralph Lauren', countryCode: 'US', sizingBias: 1.0, rating: 4.9, description: 'Classic American tailoring with slightly generous chest ease.' },
  { slug: 'puma', name: 'Puma', countryCode: 'EU', sizingBias: -0.8, rating: 4.5, description: 'Sleek athletic wear with snug shoulder articulation.' },
  { slug: 'patagonia', name: 'Patagonia', countryCode: 'US', sizingBias: 1.5, rating: 4.9, description: 'Outdoor technical layering designed with extra mobility room.' },
  { slug: 'lululemon', name: 'Lululemon', countryCode: 'US', sizingBias: -1.2, rating: 4.8, description: 'High-stretch technical fits engineered close to the body.' },
];

const TOP_SIZES = [
  { sizeLabel: 'XS', sortOrder: 1, shoulderCm: 42, chestCm: 88, waistCm: 74, hipCm: 88, lengthCm: 66, sleeveCm: 20 },
  { sizeLabel: 'S', sortOrder: 2, shoulderCm: 44, chestCm: 94, waistCm: 80, hipCm: 94, lengthCm: 69, sleeveCm: 21 },
  { sizeLabel: 'M', sortOrder: 3, shoulderCm: 46, chestCm: 100, waistCm: 86, hipCm: 100, lengthCm: 72, sleeveCm: 22 },
  { sizeLabel: 'L', sortOrder: 4, shoulderCm: 48, chestCm: 106, waistCm: 92, hipCm: 106, lengthCm: 74, sleeveCm: 23.5 },
  { sizeLabel: 'XL', sortOrder: 5, shoulderCm: 50.5, chestCm: 113, waistCm: 99, hipCm: 113, lengthCm: 77, sleeveCm: 25 },
  { sizeLabel: 'XXL', sortOrder: 6, shoulderCm: 53, chestCm: 120, waistCm: 107, hipCm: 120, lengthCm: 80, sleeveCm: 26 },
];

const DENIM_SIZES = [
  { sizeLabel: '28', sortOrder: 1, waistCm: 72, hipCm: 90, inseamCm: 78, lengthCm: 100 },
  { sizeLabel: '30', sortOrder: 2, waistCm: 77, hipCm: 95, inseamCm: 80, lengthCm: 102 },
  { sizeLabel: '32', sortOrder: 3, waistCm: 82, hipCm: 100, inseamCm: 81, lengthCm: 104 },
  { sizeLabel: '34', sortOrder: 4, waistCm: 87, hipCm: 105, inseamCm: 81, lengthCm: 105 },
  { sizeLabel: '36', sortOrder: 5, waistCm: 93, hipCm: 111, inseamCm: 82, lengthCm: 107 },
  { sizeLabel: '38', sortOrder: 6, waistCm: 99, hipCm: 117, inseamCm: 82, lengthCm: 108 },
];

const SHOE_SIZES = [
  { sizeLabel: 'UK 7 / US 8', sortOrder: 1, footLengthCm: 25.5 },
  { sizeLabel: 'UK 8 / US 9', sortOrder: 2, footLengthCm: 26.5 },
  { sizeLabel: 'UK 9 / US 10', sortOrder: 3, footLengthCm: 27.5 },
  { sizeLabel: 'UK 10 / US 11', sortOrder: 4, footLengthCm: 28.5 },
  { sizeLabel: 'UK 11 / US 12', sortOrder: 5, footLengthCm: 29.5 },
];

function applyBias(rows: typeof TOP_SIZES, bias: number) {
  return rows.map((r) => ({
    ...r,
    shoulderCm: r.shoulderCm ? Number((r.shoulderCm + bias * 0.25).toFixed(1)) : undefined,
    chestCm: r.chestCm ? Number((r.chestCm + bias).toFixed(1)) : undefined,
    waistCm: r.waistCm ? Number((r.waistCm + bias * 0.8).toFixed(1)) : undefined,
    hipCm: r.hipCm ? Number((r.hipCm + bias * 0.8).toFixed(1)) : undefined,
  }));
}

async function main() {
  console.log('Seeding FitMatch AI database...');

  for (const c of COUNTRIES) {
    await prisma.country.upsert({ where: { code: c.code }, update: c, create: c });
  }

  const categoryMap = new Map<string, string>();
  for (const cat of CATEGORIES) {
    const record = await prisma.category.upsert({ where: { slug: cat.slug }, update: cat, create: cat });
    categoryMap.set(cat.slug, record.id);
  }

  const brandMap = new Map<string, { id: string; bias: number }>();
  for (const b of BRANDS) {
    const record = await prisma.brand.upsert({ where: { slug: b.slug }, update: b, create: b });
    brandMap.set(b.slug, { id: record.id, bias: b.sizingBias });
  }

  const usCountry = await prisma.country.findUnique({ where: { code: 'US' } });

  const fitPresets: Array<{ type: FitType; name: string; easeChestCm: number; easeWaistCm: number; easeHipCm: number; description: string }> = [
    { type: FitType.REGULAR, name: 'Regular Fit', easeChestCm: 6, easeWaistCm: 4, easeHipCm: 5, description: 'Balanced drape with everyday ease.' },
    { type: FitType.SLIM, name: 'Slim Fit', easeChestCm: 2.5, easeWaistCm: 1.5, easeHipCm: 2.5, description: 'Tailored closer to shoulders and torso.' },
    { type: FitType.OVERSIZED, name: 'Oversized Fit', easeChestCm: 14, easeWaistCm: 12, easeHipCm: 11, description: 'Boxy dropped-shoulder silhouette.' },
    { type: FitType.RELAXED, name: 'Relaxed Fit', easeChestCm: 9.5, easeWaistCm: 7, easeHipCm: 8, description: 'Generous room for layering and movement.' },
    { type: FitType.COMPRESSION, name: 'Compression Fit', easeChestCm: -3, easeWaistCm: -2, easeHipCm: -2, description: 'Second-skin performance support.' },
  ];

  const fitMap = new Map<FitType, string>();
  for (const fp of fitPresets) {
    const existing = await prisma.fit.findFirst({ where: { type: fp.type, brandId: null } });
    const record = existing ?? (await prisma.fit.create({ data: fp }));
    fitMap.set(fp.type, record.id);
  }

  const productsSeed = [
    { slug: 'hm-regular-cotton-tee', brand: 'hm', category: 't-shirts', model: 'Regular Fit Cotton T-shirt', barcode: '8901234560011', fabric: '100% Organic Cotton (180 GSM)', fitType: FitType.REGULAR, stretchPct: 4, shrinkPct: 3.5, style: 'Casual', gender: Gender.MALE, season: 'All Season', color: 'Obsidian Black', priceUsd: 14.99, chart: 'top' },
    { slug: 'nike-dri-fit-tee', brand: 'nike', category: 't-shirts', model: 'Dri-FIT Legend Training Tee', barcode: '8901234560028', fabric: '100% Recycled Polyester', fitType: FitType.SLIM, stretchPct: 8, shrinkPct: 0.5, style: 'Athletic', gender: Gender.MALE, season: 'Summer', color: 'Carbon Slate', priceUsd: 35.0, chart: 'top' },
    { slug: 'uniqlo-supima-tee', brand: 'uniqlo', category: 't-shirts', model: 'Supima Cotton Crew Neck Tee', barcode: '8901234560035', fabric: '100% Supima Cotton', fitType: FitType.REGULAR, stretchPct: 5, shrinkPct: 2.5, style: 'Minimalist', gender: Gender.UNISEX, season: 'All Season', color: 'Crisp White', priceUsd: 24.9, chart: 'top' },
    { slug: 'zara-heavyweight-tee', brand: 'zara', category: 't-shirts', model: 'Slim Stretch Basic Tee', barcode: '8901234560042', fabric: '95% Cotton, 5% Elastane', fitType: FitType.SLIM, stretchPct: 12, shrinkPct: 3.0, style: 'Streetwear', gender: Gender.MALE, season: 'Spring', color: 'Jet Black', priceUsd: 29.9, chart: 'top' },
    { slug: 'adidas-essentials-tee', brand: 'adidas', category: 't-shirts', model: 'Essentials Single Jersey Tee', barcode: '8901234560059', fabric: '100% Cotton Jersey', fitType: FitType.RELAXED, stretchPct: 5, shrinkPct: 2.8, style: 'Sportswear', gender: Gender.MALE, season: 'All Season', color: 'Signal Orange', priceUsd: 28.0, chart: 'top' },
    { slug: 'levis-511-slim-jeans', brand: 'levis', category: 'jeans', model: '511 Slim Fit Stretch Jeans', barcode: '8901234560066', fabric: '98% Cotton, 2% Elastane Denim', fitType: FitType.SLIM, stretchPct: 9, shrinkPct: 1.8, style: 'Casual', gender: Gender.MALE, season: 'All Season', color: 'Midnight Indigo', priceUsd: 79.5, chart: 'denim' },
    { slug: 'uniqlo-oxford-shirt', brand: 'uniqlo', category: 'shirts', model: 'Slim Oxford Button-Down Shirt', barcode: '8901234560073', fabric: '100% Combed Cotton Oxford', fitType: FitType.SLIM, stretchPct: 2, shrinkPct: 2.2, style: 'Smart Casual', gender: Gender.MALE, season: 'All Season', color: 'Ice Blue', priceUsd: 39.9, chart: 'top' },
    { slug: 'nike-tech-fleece-hoodie', brand: 'nike', category: 'hoodies', model: 'Tech Fleece Full-Zip Hoodie', barcode: '8901234560080', fabric: '53% Cotton, 47% Polyester', fitType: FitType.SLIM, stretchPct: 6, shrinkPct: 1.0, style: 'Athleisure', gender: Gender.UNISEX, season: 'Winter', color: 'Heather Charcoal', priceUsd: 130.0, chart: 'top' },
    { slug: 'adidas-tiro-joggers', brand: 'adidas', category: 'joggers', model: 'Tiro 24 Training Joggers', barcode: '8901234560097', fabric: '100% Recycled Polyester Doubleknit', fitType: FitType.SLIM, stretchPct: 10, shrinkPct: 0.4, style: 'Athletic', gender: Gender.MALE, season: 'All Season', color: 'Core Black', priceUsd: 55.0, chart: 'denim' },
    { slug: 'patagonia-better-sweater', brand: 'patagonia', category: 'jackets', model: 'Better Sweater Fleece Jacket', barcode: '8901234560103', fabric: '100% Recycled Polyester Fleece', fitType: FitType.RELAXED, stretchPct: 4, shrinkPct: 0.6, style: 'Outdoor', gender: Gender.UNISEX, season: 'Winter', color: 'Stonewash Grey', priceUsd: 159.0, chart: 'top' },
    { slug: 'ralph-lauren-wool-blazer', brand: 'ralph-lauren', category: 'blazers', model: 'Tailored Knit Wool Blazer', barcode: '8901234560110', fabric: '96% Merino Wool, 4% Elastane', fitType: FitType.REGULAR, stretchPct: 5, shrinkPct: 1.0, style: 'Formal', gender: Gender.MALE, season: 'Fall', color: 'Deep Navy', priceUsd: 398.0, chart: 'top' },
    { slug: 'nike-pegasus-41', brand: 'nike', category: 'shoes', model: 'Air Zoom Pegasus 41', barcode: '8901234560127', fabric: 'Engineered Breathable Mesh', fitType: FitType.REGULAR, stretchPct: 3, shrinkPct: 0.0, style: 'Running', gender: Gender.UNISEX, season: 'All Season', color: 'Black / Hyper Orange', priceUsd: 140.0, chart: 'shoe' },
    { slug: 'lululemon-align-top', brand: 'lululemon', category: 'womens-clothing', model: 'Align High-Neck Compression Top', barcode: '8901234560134', fabric: '81% Nylon, 19% Lycra Elastane', fitType: FitType.COMPRESSION, stretchPct: 35, shrinkPct: 0.5, style: 'Activewear', gender: Gender.FEMALE, season: 'All Season', color: 'Graphite', priceUsd: 68.0, chart: 'top' },
    { slug: 'puma-kids-essentials-hoodie', brand: 'puma', category: 'kids', model: 'Kids Essentials Big Logo Hoodie', barcode: '8901234560141', fabric: '68% Cotton, 32% Recycled Polyester', fitType: FitType.RELAXED, stretchPct: 5, shrinkPct: 2.5, style: 'Casual', gender: Gender.KIDS, season: 'Winter', color: 'Puma Black', priceUsd: 42.0, chart: 'top' },
  ];

  for (const p of productsSeed) {
    const brandInfo = brandMap.get(p.brand)!;
    const categoryId = categoryMap.get(p.category)!;
    const existing = await prisma.product.findUnique({ where: { slug: p.slug } });
    if (existing) continue;

    const product = await prisma.product.create({
      data: {
        slug: p.slug,
        brandId: brandInfo.id,
        categoryId,
        fitId: fitMap.get(p.fitType),
        model: p.model,
        barcode: p.barcode,
        fabric: p.fabric,
        fitType: p.fitType,
        stretchPct: p.stretchPct,
        shrinkPct: p.shrinkPct,
        style: p.style,
        gender: p.gender,
        season: p.season,
        color: p.color,
        priceUsd: p.priceUsd,
        description: `${p.model} engineered in ${p.fabric} with a ${p.fitType.toLowerCase()} silhouette.`,
        shoulderCm: p.chart === 'top' ? 46 + brandInfo.bias * 0.25 : undefined,
        chestCm: p.chart === 'top' ? 100 + brandInfo.bias : undefined,
        waistCm: p.chart === 'denim' ? 82 + brandInfo.bias * 0.8 : p.chart === 'top' ? 86 + brandInfo.bias * 0.8 : undefined,
        hipCm: p.chart !== 'shoe' ? 100 + brandInfo.bias * 0.8 : undefined,
        lengthCm: p.chart === 'top' ? 72 : undefined,
        sleeveCm: p.chart === 'top' ? 22 : undefined,
      },
    });

    const chart = await prisma.sizeChart.create({
      data: {
        productId: product.id,
        countryId: usCountry?.id,
        name: `${p.model} Official Size Chart`,
      },
    });

    const rows = p.chart === 'shoe' ? SHOE_SIZES : p.chart === 'denim' ? DENIM_SIZES : applyBias(TOP_SIZES, brandInfo.bias);
    await prisma.measurement.createMany({
      data: rows.map((r) => ({ ...r, sizeChartId: chart.id })),
    });
  }

  // Demo users
  const adminHash = await bcrypt.hash('AdminFit@2026!', 12);
  const demoHash = await bcrypt.hash('DemoFit@2026!', 12);

  await prisma.user.upsert({
    where: { email: 'admin@fitmatch.ai' },
    update: {},
    create: {
      email: 'admin@fitmatch.ai',
      passwordHash: adminHash,
      name: 'FitMatch Admin',
      role: Role.ADMIN,
      plan: PlanTier.STYLIST,
      emailVerified: true,
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: 'alex@fitmatch.ai' },
    update: {},
    create: {
      email: 'alex@fitmatch.ai',
      passwordHash: demoHash,
      name: 'Alex Rivera',
      role: Role.USER,
      plan: PlanTier.PRO,
      emailVerified: true,
      preferredFit: FitType.REGULAR,
    },
  });

  await prisma.bodyProfile.upsert({
    where: { userId: demoUser.id },
    update: {},
    create: {
      userId: demoUser.id,
      name: 'Alex Rivera',
      age: 27,
      gender: Gender.MALE,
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
      bodyType: BodyType.ATHLETIC,
      bodyShape: BodyShape.ATHLETIC,
      bmi: 24.4,
    },
  });

  const existingWardrobe = await prisma.wardrobeItem.count({ where: { userId: demoUser.id } });
  if (existingWardrobe === 0) {
    const hmTee = await prisma.product.findUnique({ where: { slug: 'hm-regular-cotton-tee' } });
    await prisma.wardrobeItem.create({
      data: {
        userId: demoUser.id,
        productId: hmTee?.id,
        brandName: 'H&M',
        productName: 'Regular Fit Cotton T-shirt',
        category: 'T-shirts',
        sizeLabel: 'L',
        fitFeedback: WardrobeFitFeedback.PERFECT,
        color: 'Obsidian Black',
        barcode: '8901234560011',
        notes: 'Reference benchmark fit through shoulders and chest.',
      },
    });
  }

  console.log('Seed complete: 10 brands, 17 categories, 14 products, countries, fits, demo & admin users.');
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

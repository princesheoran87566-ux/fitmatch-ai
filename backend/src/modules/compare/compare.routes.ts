import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { sendSuccess } from '../../utils/apiResponse';

export const compareRouter = Router();

compareRouter.get('/', async (req, res, next) => {
  try {
    const slugsParam = String(req.query.brands ?? 'nike,adidas,hm');
    const size = String(req.query.size ?? 'L').toUpperCase();
    const slugs = slugsParam
      .split(',')
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean)
      .slice(0, 4);

    const brands = await prisma.brand.findMany({
      where: { slug: { in: slugs } },
      include: {
        products: {
          where: { category: { slug: 't-shirts' } },
          include: {
            sizeCharts: {
              include: { measurements: { where: { sizeLabel: size } } },
            },
          },
          take: 1,
        },
      },
    });

    const fallbackSizes: Record<string, { shoulderCm: number; chestCm: number; waistCm: number; lengthCm: number; sleeveCm: number }> = {
      S: { shoulderCm: 44, chestCm: 94, waistCm: 80, lengthCm: 69, sleeveCm: 21 },
      M: { shoulderCm: 46, chestCm: 100, waistCm: 86, lengthCm: 72, sleeveCm: 22 },
      L: { shoulderCm: 48, chestCm: 106, waistCm: 92, lengthCm: 74, sleeveCm: 23.5 },
      XL: { shoulderCm: 50.5, chestCm: 113, waistCm: 99, lengthCm: 77, sleeveCm: 25 },
    };
    const base = fallbackSizes[size] ?? fallbackSizes.L;

    const comparison = brands.map((brand) => {
      const m = brand.products[0]?.sizeCharts[0]?.measurements[0];
      const chestCm = m?.chestCm ?? Number((base.chestCm + brand.sizingBias).toFixed(1));
      const shoulderCm = m?.shoulderCm ?? Number((base.shoulderCm + brand.sizingBias * 0.25).toFixed(1));
      const waistCm = m?.waistCm ?? Number((base.waistCm + brand.sizingBias * 0.8).toFixed(1));
      const lengthCm = m?.lengthCm ?? base.lengthCm;
      const sleeveCm = m?.sleeveCm ?? base.sleeveCm;

      return {
        brand: brand.name,
        slug: brand.slug,
        sizeLabel: size,
        countryCode: brand.countryCode,
        sizingBias: brand.sizingBias,
        shoulderCm,
        chestCm,
        waistCm,
        lengthCm,
        sleeveCm,
        fitSummary:
          brand.sizingBias < -1
            ? 'Slim / Tapered vs baseline'
            : brand.sizingBias > 0.5
            ? 'Relaxed / Generous vs baseline'
            : 'Balanced baseline fit',
      };
    });

    const baseline = comparison[0];
    const diffs = comparison.map((row) => ({
      ...row,
      chestDeltaCm: baseline ? Number((row.chestCm - baseline.chestCm).toFixed(1)) : 0,
      shoulderDeltaCm: baseline ? Number((row.shoulderCm - baseline.shoulderCm).toFixed(1)) : 0,
      waistDeltaCm: baseline ? Number((row.waistCm - baseline.waistCm).toFixed(1)) : 0,
    }));

    sendSuccess(res, { referenceBrand: baseline?.brand ?? 'H&M', size, brands: diffs });
  } catch (err) {
    next(err);
  }
});

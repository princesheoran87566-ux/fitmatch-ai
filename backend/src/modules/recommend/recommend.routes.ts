import { Router } from 'express';
import { z } from 'zod';
import { FitType } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { optionalAuth, requireAuth, AuthenticatedRequest } from '../../middleware/auth';
import { aiLimiter } from '../../middleware/rateLimit';
import { validateBody } from '../../middleware/validate';
import { AppError, sendSuccess } from '../../utils/apiResponse';
import { computeRecommendation } from './engine';

const recommendSchema = z.object({
  productSlug: z.string().min(1),
  measurements: z
    .object({
      shoulderCm: z.coerce.number().min(25).max(75),
      chestCm: z.coerce.number().min(50).max(170),
      waistCm: z.coerce.number().min(40).max(165),
      hipCm: z.coerce.number().min(50).max(175),
      neckCm: z.coerce.number().optional(),
      inseamCm: z.coerce.number().optional(),
      footLengthCm: z.coerce.number().optional(),
      preferredFit: z.nativeEnum(FitType).optional(),
    })
    .optional(),
});

const quickConvertSchema = z.object({
  sourceBrand: z.string().min(1),
  category: z.string().default('T-shirts'),
  sourceSize: z.string().min(1),
  preferredFit: z.nativeEnum(FitType).default(FitType.REGULAR),
});

const BASE_CHEST_BY_SIZE: Record<string, number> = {
  XS: 88,
  S: 94,
  M: 100,
  L: 106,
  XL: 113,
  XXL: 120,
};

export const recommendRouter = Router();

recommendRouter.post('/product', optionalAuth, aiLimiter, validateBody(recommendSchema), async (req: AuthenticatedRequest, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.body.productSlug },
      include: {
        brand: true,
        category: true,
        sizeCharts: { include: { measurements: { orderBy: { sortOrder: 'asc' } } } },
      },
    });
    if (!product) throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');

    const chartRows = product.sizeCharts[0]?.measurements ?? [];
    let bodyMeasurements = req.body.measurements;
    let wardrobeItems: Array<{ brandName: string; category: string; sizeLabel: string; fitFeedback: any }> = [];
    let returns: Array<{ productId: string; reason: string }> = [];

    if (req.user) {
      const [profile, wardrobe, userReturns, user] = await Promise.all([
        prisma.bodyProfile.findUnique({ where: { userId: req.user.sub } }),
        prisma.wardrobeItem.findMany({ where: { userId: req.user.sub } }),
        prisma.purchaseReturn.findMany({ where: { userId: req.user.sub, productId: product.id } }),
        prisma.user.findUnique({ where: { id: req.user.sub }, select: { preferredFit: true } }),
      ]);
      if (!bodyMeasurements && profile) {
        bodyMeasurements = {
          shoulderCm: profile.shoulderCm,
          chestCm: profile.chestCm,
          waistCm: profile.waistCm,
          hipCm: profile.hipCm,
          neckCm: profile.neckCm,
          inseamCm: profile.inseamCm,
          footLengthCm: profile.footLengthCm,
          preferredFit: user?.preferredFit ?? FitType.REGULAR,
        };
      }
      wardrobeItems = wardrobe;
      returns = userReturns;
    }

    if (!bodyMeasurements) {
      bodyMeasurements = {
        shoulderCm: 48,
        chestCm: 103,
        waistCm: 85,
        hipCm: 99,
        footLengthCm: 27.5,
        preferredFit: FitType.REGULAR,
      };
    }

    const result = computeRecommendation(
      bodyMeasurements,
      {
        id: product.id,
        model: product.model,
        brandName: product.brand.name,
        brandSizingBias: product.brand.sizingBias,
        categorySlug: product.category.slug,
        fitType: product.fitType,
        stretchPct: product.stretchPct,
        shrinkPct: product.shrinkPct,
      },
      chartRows,
      wardrobeItems,
      returns
    );

    if (req.user) {
      await prisma.recommendation.create({
        data: {
          userId: req.user.sub,
          productId: product.id,
          recommendedSize: result.recommendedSize,
          fitScore: result.fitScore,
          confidence: result.confidence,
          smartFit: result.smartFit,
          returnRisk: result.returnRisk,
          stretchPrediction: result.stretchPrediction,
          shrinkPrediction: result.shrinkPrediction,
          reasons: result.reasons,
          partBreakdown: result.partBreakdown as any,
        },
      });
    }

    sendSuccess(res, { productSlug: product.slug, recommendation: result });
  } catch (err) {
    next(err);
  }
});

recommendRouter.post('/quick-convert', validateBody(quickConvertSchema), async (req, res, next) => {
  try {
    const { sourceBrand, sourceSize, preferredFit } = req.body;
    const brands = await prisma.brand.findMany({ orderBy: { name: 'asc' } });
    const src = brands.find((b) => b.name.toLowerCase() === sourceBrand.toLowerCase() || b.slug === sourceBrand.toLowerCase());
    const baseChest = BASE_CHEST_BY_SIZE[sourceSize.toUpperCase()] ?? 104;
    const userChest = baseChest - 3 + (src?.sizingBias ?? 0) * 0.6;
    const fitShift = preferredFit === FitType.SLIM ? -1.5 : preferredFit === FitType.OVERSIZED ? 4 : 0;

    const sizeBands = [
      { label: 'XS', chest: 88 },
      { label: 'S', chest: 94 },
      { label: 'M', chest: 100 },
      { label: 'L', chest: 106 },
      { label: 'XL', chest: 113 },
      { label: 'XXL', chest: 120 },
    ];

    const recommendations = brands.map((brand) => {
      const target = userChest + fitShift - brand.sizingBias * 1.15;
      const isDenim = brand.slug === 'levis';

      if (isDenim) {
        const waistIn = Math.round(((userChest - 18) / 2.54) / 2) * 2;
        return {
          brand: brand.name,
          slug: brand.slug,
          size: `${Math.max(28, Math.min(40, waistIn))}`,
          confidence: 94,
          fitLabel: 'PERFECT',
          note: `Waist ${Math.round(userChest - 18)} cm · Structured stretch denim`,
        };
      }

      let best = sizeBands[0];
      let minDiff = Infinity;
      for (const s of sizeBands) {
        const d = Math.abs(s.chest - target);
        if (d < minDiff) {
          minDiff = d;
          best = s;
        }
      }
      const confidence = Math.max(86, Math.min(98, Math.round(97 - minDiff * 1.2)));
      return {
        brand: brand.name,
        slug: brand.slug,
        size: best.label,
        confidence,
        fitLabel: brand.sizingBias < -1 ? 'SLIMMER CUT' : brand.sizingBias > 0.8 ? 'RELAXED CUT' : 'PERFECT',
        note: brand.sizingBias < -1 ? 'Runs slightly small vs H&M' : brand.sizingBias > 0.8 ? 'Generous chest ease' : 'True to baseline fit',
      };
    });

    sendSuccess(res, {
      source: { brand: src?.name ?? sourceBrand, size: sourceSize.toUpperCase(), estimatedChestCm: Math.round(userChest) },
      recommendations,
    });
  } catch (err) {
    next(err);
  }
});

recommendRouter.get('/history', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const history = await prisma.recommendation.findMany({
      where: { userId: req.user!.sub },
      include: { product: { include: { brand: true, category: true } } },
      orderBy: { createdAt: 'desc' },
      take: 25,
    });
    sendSuccess(res, { history });
  } catch (err) {
    next(err);
  }
});

import { Router } from 'express';
import { z } from 'zod';
import { WardrobeFitFeedback } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { optionalAuth, requireAuth, AuthenticatedRequest } from '../../middleware/auth';
import { aiLimiter } from '../../middleware/rateLimit';
import { validateBody } from '../../middleware/validate';
import { AppError, sendSuccess } from '../../utils/apiResponse';
import { classifyGarmentImage } from './visionClassifier';

const barcodeSchema = z.object({
  barcode: z.string().min(4).max(40),
  sizeLabel: z.string().default('L'),
  fitFeedback: z.nativeEnum(WardrobeFitFeedback).default(WardrobeFitFeedback.PERFECT),
  saveToWardrobe: z.boolean().default(false),
});

const imageSearchSchema = z.object({
  fileName: z.string().default('garment.jpg'),
  hintText: z.string().max(200).optional(),
  imageData: z.string().optional(),
});

export const scanRouter = Router();

scanRouter.post('/barcode', optionalAuth, validateBody(barcodeSchema), async (req: AuthenticatedRequest, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { barcode: req.body.barcode },
      include: { brand: true, category: true },
    });

    if (!product) {
      throw new AppError(
        `No garment matched barcode "${req.body.barcode}". Try seeded codes like 8901234560011 (H&M) or 8901234560028 (Nike).`,
        404,
        'BARCODE_NOT_FOUND'
      );
    }

    let savedItem = null;
    if (req.body.saveToWardrobe && req.user) {
      savedItem = await prisma.wardrobeItem.create({
        data: {
          userId: req.user.sub,
          productId: product.id,
          brandName: product.brand.name,
          productName: product.model,
          category: product.category.name,
          sizeLabel: req.body.sizeLabel,
          fitFeedback: req.body.fitFeedback,
          color: product.color,
          barcode: product.barcode,
        },
      });
    }

    sendSuccess(res, {
      detected: {
        brand: product.brand.name,
        product: product.model,
        category: product.category.name,
        size: req.body.sizeLabel,
        barcode: product.barcode,
        slug: product.slug,
      },
      savedItem,
    });
  } catch (err) {
    next(err);
  }
});

scanRouter.post('/image-search', aiLimiter, validateBody(imageSearchSchema), async (req, res, next) => {
  try {
    const detection = classifyGarmentImage(req.body.fileName, req.body.hintText);
    const matches = await prisma.product.findMany({
      where: {
        OR: [
          { brand: { name: { equals: detection.detectedBrand, mode: 'insensitive' } } },
          { category: { name: { equals: detection.detectedType, mode: 'insensitive' } } },
          { style: { contains: detection.detectedStyle, mode: 'insensitive' } },
        ],
      },
      include: { brand: true, category: true },
      take: 6,
    });

    sendSuccess(res, {
      detection,
      suggestedSize: detection.detectedBrand === 'Nike' || detection.detectedBrand === 'Zara' ? 'XL' : 'L',
      matches,
    });
  } catch (err) {
    next(err);
  }
});

scanRouter.post('/returns', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const schema = z.object({
      productId: z.string(),
      sizeLabel: z.string(),
      reason: z.enum(['TOO_SMALL', 'TOO_LARGE', 'FIT_MISMATCH', 'STYLE']),
    });
    const parsed = schema.parse(req.body);
    const record = await prisma.purchaseReturn.create({
      data: { userId: req.user!.sub, ...parsed },
    });
    sendSuccess(res, { record }, 201, 'Return feedback recorded for AI calibration');
  } catch (err) {
    next(err);
  }
});

import { Router } from 'express';
import { z } from 'zod';
import { WardrobeFitFeedback } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { requireAuth, AuthenticatedRequest } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { AppError, sendSuccess } from '../../utils/apiResponse';

const wardrobeItemSchema = z.object({
  productId: z.string().optional(),
  brandName: z.string().min(1).max(60),
  productName: z.string().min(1).max(120),
  category: z.string().min(1).max(60),
  sizeLabel: z.string().min(1).max(20),
  fitFeedback: z.nativeEnum(WardrobeFitFeedback).default(WardrobeFitFeedback.PERFECT),
  color: z.string().max(40).optional(),
  barcode: z.string().max(40).optional(),
  imageUrl: z.string().max(500).optional(),
  notes: z.string().max(300).optional(),
});

export const wardrobeRouter = Router();

wardrobeRouter.get('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const items = await prisma.wardrobeItem.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
    });
    sendSuccess(res, { items });
  } catch (err) {
    next(err);
  }
});

wardrobeRouter.post('/', requireAuth, validateBody(wardrobeItemSchema), async (req: AuthenticatedRequest, res, next) => {
  try {
    const item = await prisma.wardrobeItem.create({
      data: { userId: req.user!.sub, ...req.body },
    });
    sendSuccess(res, { item }, 201, 'Added to virtual wardrobe');
  } catch (err) {
    next(err);
  }
});

wardrobeRouter.patch('/:id', requireAuth, validateBody(wardrobeItemSchema.partial()), async (req: AuthenticatedRequest, res, next) => {
  try {
    const existing = await prisma.wardrobeItem.findFirst({
      where: { id: req.params.id, userId: req.user!.sub },
    });
    if (!existing) throw new AppError('Wardrobe item not found', 404, 'NOT_FOUND');

    const item = await prisma.wardrobeItem.update({
      where: { id: existing.id },
      data: req.body,
    });
    sendSuccess(res, { item }, 200, 'Wardrobe item updated');
  } catch (err) {
    next(err);
  }
});

wardrobeRouter.delete('/:id', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const existing = await prisma.wardrobeItem.findFirst({
      where: { id: req.params.id, userId: req.user!.sub },
    });
    if (!existing) throw new AppError('Wardrobe item not found', 404, 'NOT_FOUND');

    await prisma.wardrobeItem.delete({ where: { id: existing.id } });
    sendSuccess(res, { deleted: true });
  } catch (err) {
    next(err);
  }
});

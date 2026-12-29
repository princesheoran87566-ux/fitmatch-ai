import { Router } from 'express';
import { z } from 'zod';
import { Gender, FitType } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { requireAuth, AuthenticatedRequest } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { AppError, sendSuccess } from '../../utils/apiResponse';

const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  sizeBought: z.string().min(1).max(20),
  fitFeedback: z.enum(['Runs Small', 'True to Size', 'Runs Large']),
  comment: z.string().min(3).max(600),
});

export const catalogRouter = Router();

catalogRouter.get('/meta', async (_req, res, next) => {
  try {
    const [brands, categories, countries, fits] = await Promise.all([
      prisma.brand.findMany({ orderBy: { name: 'asc' } }),
      prisma.category.findMany({ orderBy: { name: 'asc' } }),
      prisma.country.findMany({ orderBy: { code: 'asc' } }),
      prisma.fit.findMany({ where: { brandId: null }, orderBy: { type: 'asc' } }),
    ]);
    sendSuccess(res, { brands, categories, countries, fits });
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/products', async (req, res, next) => {
  try {
    const q = String(req.query.q ?? '').trim();
    const brand = String(req.query.brand ?? '').trim();
    const category = String(req.query.category ?? '').trim();
    const style = String(req.query.style ?? '').trim();
    const gender = String(req.query.gender ?? '').trim().toUpperCase();
    const season = String(req.query.season ?? '').trim();
    const fitType = String(req.query.fitType ?? '').trim().toUpperCase();

    const products = await prisma.product.findMany({
      where: {
        ...(q
          ? {
              OR: [
                { model: { contains: q, mode: 'insensitive' } },
                { style: { contains: q, mode: 'insensitive' } },
                { fabric: { contains: q, mode: 'insensitive' } },
                { brand: { name: { contains: q, mode: 'insensitive' } } },
                { category: { name: { contains: q, mode: 'insensitive' } } },
              ],
            }
          : {}),
        ...(brand ? { brand: { slug: brand } } : {}),
        ...(category ? { category: { slug: category } } : {}),
        ...(style ? { style: { contains: style, mode: 'insensitive' } } : {}),
        ...(gender && gender in Gender ? { gender: gender as Gender } : {}),
        ...(season ? { season: { contains: season, mode: 'insensitive' } } : {}),
        ...(fitType && fitType in FitType ? { fitType: fitType as FitType } : {}),
      },
      include: {
        brand: true,
        category: true,
        sizeCharts: { include: { measurements: { orderBy: { sortOrder: 'asc' } } } },
        _count: { select: { reviews: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    sendSuccess(res, { products });
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/products/:slug', async (req, res, next) => {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: {
        brand: true,
        category: true,
        fit: true,
        sizeCharts: {
          include: {
            country: true,
            measurements: { orderBy: { sortOrder: 'asc' } },
          },
        },
        reviews: {
          where: { approved: true },
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });
    if (!product) throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');

    const similar = await prisma.product.findMany({
      where: {
        id: { not: product.id },
        OR: [{ categoryId: product.categoryId }, { style: product.style }],
      },
      include: { brand: true, category: true },
      take: 4,
    });

    sendSuccess(res, { product, similar });
  } catch (err) {
    next(err);
  }
});

catalogRouter.post('/products/:slug/reviews', requireAuth, validateBody(reviewSchema), async (req: AuthenticatedRequest, res, next) => {
  try {
    const product = await prisma.product.findUnique({ where: { slug: req.params.slug } });
    if (!product) throw new AppError('Product not found', 404, 'PRODUCT_NOT_FOUND');

    const review = await prisma.review.create({
      data: { userId: req.user!.sub, productId: product.id, ...req.body },
      include: { user: { select: { name: true } } },
    });

    sendSuccess(res, { review }, 201, 'Review submitted');
  } catch (err) {
    next(err);
  }
});

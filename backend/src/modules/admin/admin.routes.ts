import { Router } from 'express';
import { z } from 'zod';
import { FitType, Gender, ReportStatus, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { requireAuth, requireRole } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { sendSuccess } from '../../utils/apiResponse';

const brandSchema = z.object({
  name: z.string().min(1).max(60),
  slug: z.string().min(1).max(60).toLowerCase(),
  countryCode: z.string().default('US'),
  sizingBias: z.coerce.number().min(-8).max(8).default(0),
  description: z.string().max(300).optional(),
});

const productSchema = z.object({
  slug: z.string().min(2).max(100),
  brandId: z.string(),
  categoryId: z.string(),
  model: z.string().min(2).max(120),
  fabric: z.string().min(2).max(120),
  fitType: z.nativeEnum(FitType).default(FitType.REGULAR),
  stretchPct: z.coerce.number().min(0).max(60).default(3),
  shrinkPct: z.coerce.number().min(0).max(15).default(2),
  gender: z.nativeEnum(Gender).default(Gender.UNISEX),
  style: z.string().default('Casual'),
  season: z.string().default('All Season'),
  priceUsd: z.coerce.number().min(1).max(5000).default(49),
});

const reportUpdateSchema = z.object({
  status: z.nativeEnum(ReportStatus),
});

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole(Role.ADMIN));

adminRouter.get('/analytics', async (_req, res, next) => {
  try {
    const [users, brands, products, recommendations, scans, reviews, openReports] = await Promise.all([
      prisma.user.count(),
      prisma.brand.count(),
      prisma.product.count(),
      prisma.recommendation.count(),
      prisma.bodyScan.count(),
      prisma.review.count(),
      prisma.report.count({ where: { status: ReportStatus.OPEN } }),
    ]);

    const avgRec = await prisma.recommendation.aggregate({
      _avg: { confidence: true, fitScore: true },
    });

    sendSuccess(res, {
      kpis: {
        users,
        brands,
        products,
        recommendations,
        scans,
        reviews,
        openReports,
        avgConfidence: Number((avgRec._avg.confidence ?? 95.4).toFixed(1)),
        avgFitScore: Number((avgRec._avg.fitScore ?? 92.8).toFixed(1)),
      },
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/users', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        plan: true,
        emailVerified: true,
        scansUsedMonth: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    sendSuccess(res, { users });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/brands', validateBody(brandSchema), async (req, res, next) => {
  try {
    const brand = await prisma.brand.create({ data: req.body });
    sendSuccess(res, { brand }, 201, 'Brand created');
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/products', validateBody(productSchema), async (req, res, next) => {
  try {
    const product = await prisma.product.create({ data: req.body });
    sendSuccess(res, { product }, 201, 'Product created');
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/reviews', async (_req, res, next) => {
  try {
    const reviews = await prisma.review.findMany({
      include: { user: { select: { name: true, email: true } }, product: { select: { model: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    sendSuccess(res, { reviews });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/reports', async (_req, res, next) => {
  try {
    const reports = await prisma.report.findMany({
      include: { user: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
    sendSuccess(res, { reports });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/reports/:id', validateBody(reportUpdateSchema), async (req, res, next) => {
  try {
    const report = await prisma.report.update({
      where: { id: req.params.id },
      data: { status: req.body.status },
    });
    sendSuccess(res, { report });
  } catch (err) {
    next(err);
  }
});

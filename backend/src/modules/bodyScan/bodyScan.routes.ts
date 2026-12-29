import { Router } from 'express';
import { z } from 'zod';
import { Gender, PlanTier } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { requireAuth, AuthenticatedRequest } from '../../middleware/auth';
import { aiLimiter } from '../../middleware/rateLimit';
import { validateBody } from '../../middleware/validate';
import { AppError, sendSuccess } from '../../utils/apiResponse';
import { uploadMedia } from '../../services/cloudinary';
import { extractMeasurementsFromPhotos } from './aiExtractor';
import { dispatchNotification } from '../../services/push';

const scanSchema = z.object({
  frontPhoto: z.string().min(5),
  sidePhoto: z.string().min(5),
  backPhoto: z.string().min(5),
  heightCm: z.coerce.number().min(100).max(240),
  weightKg: z.coerce.number().min(20).max(250),
  gender: z.nativeEnum(Gender).default(Gender.MALE),
  age: z.coerce.number().int().min(5).max(110).optional(),
  syncProfile: z.boolean().default(true),
});

export const bodyScanRouter = Router();

bodyScanRouter.get('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const scans = await prisma.bodyScan.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    sendSuccess(res, { scans });
  } catch (err) {
    next(err);
  }
});

bodyScanRouter.post('/', requireAuth, aiLimiter, validateBody(scanSchema), async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
    if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');

    if (user.plan === PlanTier.FREE && user.scansUsedMonth >= 2) {
      throw new AppError(
        'Free plan includes 2 AI body scans per month. Upgrade to FitMatch Pro for unlimited scans.',
        402,
        'SCAN_LIMIT_REACHED'
      );
    }

    const [front, side, back] = await Promise.all([
      uploadMedia(req.body.frontPhoto, `scans/${user.id}`),
      uploadMedia(req.body.sidePhoto, `scans/${user.id}`),
      uploadMedia(req.body.backPhoto, `scans/${user.id}`),
    ]);

    const extracted = extractMeasurementsFromPhotos({
      frontPhotoUrl: front.url,
      sidePhotoUrl: side.url,
      backPhotoUrl: back.url,
      heightCm: req.body.heightCm,
      weightKg: req.body.weightKg,
      gender: req.body.gender,
      age: req.body.age,
    });

    const scan = await prisma.bodyScan.create({
      data: {
        userId: user.id,
        frontPhotoUrl: front.url,
        sidePhotoUrl: side.url,
        backPhotoUrl: back.url,
        extractedData: extracted.measurements as any,
        model3dParams: extracted.model3dParams as any,
        confidenceScore: extracted.confidenceScore,
        engineVersion: extracted.engineVersion,
      },
    });

    await prisma.user.update({
      where: { id: user.id },
      data: { scansUsedMonth: { increment: 1 } },
    });

    if (req.body.syncProfile) {
      await prisma.bodyProfile.upsert({
        where: { userId: user.id },
        update: {
          heightCm: req.body.heightCm,
          weightKg: req.body.weightKg,
          gender: req.body.gender,
          ...extracted.measurements,
          bodyShape: extracted.analysis.bodyShape,
          bmi: extracted.analysis.bmi,
        },
        create: {
          userId: user.id,
          name: user.name,
          age: req.body.age ?? 27,
          gender: req.body.gender,
          heightCm: req.body.heightCm,
          weightKg: req.body.weightKg,
          ...extracted.measurements,
          bodyShape: extracted.analysis.bodyShape,
          bmi: extracted.analysis.bmi,
        },
      });
    }

    await dispatchNotification({
      userId: user.id,
      title: '3D Body Scan Complete',
      message: `Your AI scan finished with ${extracted.confidenceScore}% confidence (${extracted.analysis.bodyShape} body shape).`,
    });

    sendSuccess(res, { scan, extracted }, 201, 'Body scan processed');
  } catch (err) {
    next(err);
  }
});

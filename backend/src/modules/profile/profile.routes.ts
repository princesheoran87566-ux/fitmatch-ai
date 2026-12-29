import { Router } from 'express';
import { z } from 'zod';
import { BodyType, FitType, Gender } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { requireAuth, AuthenticatedRequest } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { sendSuccess } from '../../utils/apiResponse';
import { analyzeBody } from '../../utils/bodyAnalysis';

const bodyProfileSchema = z.object({
  name: z.string().min(1).max(80),
  age: z.coerce.number().int().min(5).max(110),
  gender: z.nativeEnum(Gender),
  heightCm: z.coerce.number().min(80).max(250),
  weightKg: z.coerce.number().min(15).max(280),
  shoulderCm: z.coerce.number().min(25).max(75),
  chestCm: z.coerce.number().min(50).max(170),
  waistCm: z.coerce.number().min(40).max(165),
  hipCm: z.coerce.number().min(50).max(175),
  neckCm: z.coerce.number().min(24).max(60),
  armLengthCm: z.coerce.number().min(35).max(95),
  legLengthCm: z.coerce.number().min(45).max(135),
  inseamCm: z.coerce.number().min(35).max(110),
  footLengthCm: z.coerce.number().min(14).max(36),
  bodyType: z.nativeEnum(BodyType),
  preferredFit: z.nativeEnum(FitType).optional(),
});

export const profileRouter = Router();

profileRouter.get('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const profile = await prisma.bodyProfile.findUnique({ where: { userId: req.user!.sub } });
    const analysis = profile ? analyzeBody(profile) : null;
    sendSuccess(res, { profile, analysis });
  } catch (err) {
    next(err);
  }
});

profileRouter.put('/', requireAuth, validateBody(bodyProfileSchema), async (req: AuthenticatedRequest, res, next) => {
  try {
    const { preferredFit, ...measurements } = req.body;
    const analysis = analyzeBody(measurements);

    const profile = await prisma.bodyProfile.upsert({
      where: { userId: req.user!.sub },
      update: { ...measurements, bodyShape: analysis.bodyShape, bmi: analysis.bmi },
      create: { userId: req.user!.sub, ...measurements, bodyShape: analysis.bodyShape, bmi: analysis.bmi },
    });

    if (preferredFit) {
      await prisma.user.update({ where: { id: req.user!.sub }, data: { preferredFit } });
    }

    sendSuccess(res, { profile, analysis }, 200, 'Body profile saved');
  } catch (err) {
    next(err);
  }
});

profileRouter.post('/analyze', validateBody(bodyProfileSchema.pick({
  heightCm: true,
  weightKg: true,
  shoulderCm: true,
  chestCm: true,
  waistCm: true,
  hipCm: true,
  bodyType: true,
})), async (req, res) => {
  const analysis = analyzeBody(req.body);
  sendSuccess(res, analysis);
});

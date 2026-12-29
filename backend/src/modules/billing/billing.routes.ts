import { Router } from 'express';
import { z } from 'zod';
import { PlanTier } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { env } from '../../config/env';
import { requireAuth, AuthenticatedRequest } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { AppError, sendSuccess } from '../../utils/apiResponse';
import { PLAN_CATALOG, createCheckoutSession, getStripeClient } from '../../services/stripe';
import { dispatchNotification } from '../../services/push';

const checkoutSchema = z.object({
  plan: z.nativeEnum(PlanTier),
});

export const billingRouter = Router();

billingRouter.get('/plans', (_req, res) => {
  sendSuccess(res, { plans: PLAN_CATALOG });
});

billingRouter.post('/checkout', requireAuth, validateBody(checkoutSchema), async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user!.sub } });
    if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');

    const session = await createCheckoutSession({
      userId: user.id,
      email: user.email,
      plan: req.body.plan,
      successUrl: `${env.FRONTEND_URL}/pricing?status=success`,
      cancelUrl: `${env.FRONTEND_URL}/pricing?status=cancelled`,
    });

    if (session.mode === 'demo' && req.body.plan !== PlanTier.FREE) {
      await prisma.$transaction([
        prisma.user.update({ where: { id: user.id }, data: { plan: req.body.plan } }),
        prisma.subscription.upsert({
          where: { userId: user.id },
          update: { plan: req.body.plan, status: 'active', currentPeriodEnd: new Date(Date.now() + 30 * 86400000) },
          create: { userId: user.id, plan: req.body.plan, status: 'active', currentPeriodEnd: new Date(Date.now() + 30 * 86400000) },
        }),
      ]);

      await dispatchNotification({
        userId: user.id,
        email: user.email,
        title: `Upgraded to ${req.body.plan}`,
        message: 'Unlimited body scans, virtual wardrobe, and AI Stylist features are now unlocked.',
      });
    }

    sendSuccess(res, session);
  } catch (err) {
    next(err);
  }
});

billingRouter.post('/webhook', async (req, res, next) => {
  try {
    const stripe = getStripeClient();
    const sig = req.headers['stripe-signature'] as string | undefined;

    if (!stripe || !env.STRIPE_WEBHOOK_SECRET || !sig) {
      sendSuccess(res, { received: true, mode: 'noop' });
      return;
    }

    const event = stripe.webhooks.constructEvent(req.body, sig, env.STRIPE_WEBHOOK_SECRET);
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as any;
      const userId = session.metadata?.userId;
      const plan = session.metadata?.plan as PlanTier | undefined;

      if (userId && plan) {
        await prisma.$transaction([
          prisma.user.update({ where: { id: userId }, data: { plan } }),
          prisma.subscription.upsert({
            where: { userId },
            update: { stripeSubscriptionId: session.subscription, plan, status: 'active' },
            create: { userId, stripeSubscriptionId: session.subscription, plan, status: 'active' },
          }),
        ]);
      }
    }

    sendSuccess(res, { received: true });
  } catch (err) {
    next(err);
  }
});

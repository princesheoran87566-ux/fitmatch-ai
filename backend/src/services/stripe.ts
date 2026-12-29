import Stripe from 'stripe';
import { PlanTier } from '@prisma/client';
import { env } from '../config/env';

const stripe = env.STRIPE_SECRET_KEY ? new Stripe(env.STRIPE_SECRET_KEY) : null;

export const PLAN_CATALOG = [
  {
    id: PlanTier.FREE,
    name: 'Essential',
    priceMonthly: 0,
    priceYearly: 0,
    description: 'Smart cross-brand sizing for everyday shopping.',
    features: [
      'Cross-brand size translator (10+ top brands)',
      'Full body profile & BMI / shape analysis',
      '2 AI body scans per month',
      'Virtual wardrobe (up to 15 items)',
      'Standard return risk estimator',
    ],
  },
  {
    id: PlanTier.PRO,
    name: 'FitMatch Pro',
    priceMonthly: 12,
    priceYearly: 99,
    description: 'Unlimited precision AI scans and wardrobe intelligence.',
    highlighted: true,
    features: [
      'Unlimited AI body scans & 3D mesh modeling',
      'Unlimited virtual wardrobe & barcode scanner',
      'Image search brand & style detection',
      'Shrink & stretch fabric simulation',
      'Priority AI fit chatbot access',
    ],
  },
  {
    id: PlanTier.STYLIST,
    name: 'AI Stylist+',
    priceMonthly: 29,
    priceYearly: 249,
    description: 'Personal AI stylist, outfit curation, and shopping concierge.',
    features: [
      'Everything in FitMatch Pro',
      'AI Stylist & daily outfit recommendations',
      'Automated shopping assistant & deal alerts',
      'Multi-brand side-by-side pro comparator',
      'Priority email & push size-drop alerts',
    ],
  },
];

export function getStripeClient(): Stripe | null {
  return stripe;
}

export async function createCheckoutSession(params: {
  userId: string;
  email: string;
  plan: PlanTier;
  successUrl: string;
  cancelUrl: string;
}): Promise<{ checkoutUrl: string; sessionId: string; mode: 'stripe' | 'demo' }> {
  if (stripe && params.plan !== PlanTier.FREE) {
    const priceId =
      params.plan === PlanTier.PRO ? env.STRIPE_PRICE_PRO_MONTHLY : env.STRIPE_PRICE_STYLIST_MONTHLY;

    if (priceId) {
      const session = await stripe.checkout.sessions.create({
        mode: 'subscription',
        customer_email: params.email,
        line_items: [{ price: priceId, quantity: 1 }],
        success_url: params.successUrl,
        cancel_url: params.cancelUrl,
        metadata: { userId: params.userId, plan: params.plan },
      });
      return {
        checkoutUrl: session.url ?? params.successUrl,
        sessionId: session.id,
        mode: 'stripe',
      };
    }
  }

  // Transparent simulated checkout URL when Stripe live keys are absent
  return {
    checkoutUrl: `${params.successUrl}?demo_plan=${params.plan}`,
    sessionId: `demo_sess_${Date.now()}`,
    mode: 'demo',
  };
}

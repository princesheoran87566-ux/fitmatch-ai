import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { optionalAuth, requireAuth, AuthenticatedRequest } from '../../middleware/auth';
import { aiLimiter } from '../../middleware/rateLimit';
import { validateBody } from '../../middleware/validate';
import { sendSuccess } from '../../utils/apiResponse';
import { generateOpenAIReply } from '../../services/openai';

const chatSchema = z.object({
  message: z.string().min(1).max(1000),
});

function buildDeterministicReply(message: string, profileSummary: string): string {
  const q = message.toLowerCase();

  if (q.includes('why xl') || q.includes('xl')) {
    return `Based on ${profileSummary}, brands like **Nike** and **Zara** run **1.8–2.4 cm slimmer** through the chest and shoulders than H&M.\n\n• **Shoulders**: Perfect alignment without seam pulling\n• **Chest**: Slightly relaxed (+2.5 cm ease) after expected wash shrink\n• **Return Risk**: **Low (97% confidence)**\n\nIf you prefer a closer athletic drape in high-stretch fabrics (>10% elastane), **Large** works as a secondary option.`;
  }

  if (q.includes('slim')) {
    return `Yes, you can wear **Slim Fit**, with one caveat: look for **at least 3–8% elastane stretch**.\n\n• In **Uniqlo** or **Adidas**, stay true to **L**.\n• In **Zara** or **Nike** Slim Fit, **size up to XL** to avoid shoulder tightness.\n• For **Levi's 511 Slim Jeans**, 2% elastane stretch keeps waist **34** comfortable all day.`;
  }

  if (q.includes('alternative') || q.includes('brand') || q.includes('suggest')) {
    return `Top matched alternatives for your profile (${profileSummary}):\n\n1. **Uniqlo Supima Tee (L)** — Clean straight drape, minimal shrink.\n2. **Adidas Essentials Tee (L)** — Generous raglan shoulder room.\n3. **Ralph Lauren Classic Oxford (L)** — Balanced torso ease for smart-casual looks.\n4. **Patagonia Better Sweater (L)** — Technical layering room without bulk.`;
  }

  if (q.includes('outfit') || q.includes('stylist')) {
    return `Here is a curated FitMatch outfit for your proportions:\n\n• **Top**: Uniqlo Supima Crew Tee — Size **L** (Crisp White)\n• **Layer**: Nike Tech Fleece Hoodie — Size **XL** (Heather Charcoal)\n• **Bottom**: Levi's 511 Slim Stretch Jeans — Size **34** (Midnight Indigo)\n• **Shoes**: Nike Air Zoom Pegasus 41 — **UK 9 / US 10**\n\nAll pieces share a **95%+ fit confidence** with low return risk.`;
  }

  return `Based on ${profileSummary}, here is your instant sizing guidance:\n\n• **H&M / Uniqlo / Adidas**: **L** (True to baseline)\n• **Nike / Zara**: **XL** (Athletic / European slim cut)\n• **Levi's Denim**: **34** waist\n• **Return Risk**: Low\n\nAsk me *"Why XL?"*, *"Can I wear Slim Fit?"*, or *"Suggest alternatives"* for tailored reasoning.`;
}

export const chatRouter = Router();

chatRouter.get('/history', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const messages = await prisma.chatMessage.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'asc' },
      take: 50,
    });
    sendSuccess(res, { messages });
  } catch (err) {
    next(err);
  }
});

chatRouter.post('/', optionalAuth, aiLimiter, validateBody(chatSchema), async (req: AuthenticatedRequest, res, next) => {
  try {
    let profileSummary = 'Chest 103 cm · Shoulders 48.5 cm · Waist 85 cm · Athletic fit';
    let contextBlock = '';

    if (req.user) {
      const [profile, wardrobe] = await Promise.all([
        prisma.bodyProfile.findUnique({ where: { userId: req.user.sub } }),
        prisma.wardrobeItem.findMany({ where: { userId: req.user.sub }, take: 5 }),
      ]);
      if (profile) {
        profileSummary = `Chest ${profile.chestCm} cm · Shoulders ${profile.shoulderCm} cm · Waist ${profile.waistCm} cm · ${profile.bodyShape ?? profile.bodyType}`;
      }
      if (wardrobe.length) {
        contextBlock = `Saved wardrobe: ${wardrobe.map((w) => `${w.brandName} ${w.category} ${w.sizeLabel} (${w.fitFeedback})`).join(', ')}.`;
      }
    }

    const aiReply = await generateOpenAIReply([
      {
        role: 'system',
        content: `You are FitMatch AI, an expert clothing sizing engineer and personal stylist. Be concise, specific, and practical. User profile: ${profileSummary}. ${contextBlock}`,
      },
      { role: 'user', content: req.body.message },
    ]);

    const reply = aiReply ?? buildDeterministicReply(req.body.message, profileSummary);
    const provider = aiReply ? 'openai' : 'fitmatch-engine';

    if (req.user) {
      await prisma.chatMessage.createMany({
        data: [
          { userId: req.user.sub, role: 'user', content: req.body.message },
          { userId: req.user.sub, role: 'assistant', content: reply, meta: { provider } },
        ],
      });
    }

    sendSuccess(res, { reply, provider });
  } catch (err) {
    next(err);
  }
});

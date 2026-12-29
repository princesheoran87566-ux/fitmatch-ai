import { Router } from 'express';
import { z } from 'zod';
import { OtpPurpose, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { cacheDel, cacheGet, cacheSet } from '../../config/redis';
import { isProd } from '../../config/env';
import { authLimiter } from '../../middleware/rateLimit';
import { requireAuth, AuthenticatedRequest } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { AppError, sendSuccess } from '../../utils/apiResponse';
import { generateOtp, generateSecureToken, hashPassword, sha256, verifyPassword } from '../../utils/crypto';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { sendOtpEmail } from '../../services/email';
import { dispatchNotification } from '../../services/push';

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email().toLowerCase(),
  password: z.string().min(8).max(128),
});

const loginSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(1),
});

const googleSchema = z.object({
  email: z.string().email().toLowerCase(),
  name: z.string().min(1).max(80),
  googleId: z.string().min(3),
  avatarUrl: z.string().url().optional(),
});

const otpRequestSchema = z.object({
  email: z.string().email().toLowerCase(),
  purpose: z.nativeEnum(OtpPurpose).default(OtpPurpose.LOGIN_OTP),
});

const otpVerifySchema = z.object({
  email: z.string().email().toLowerCase(),
  code: z.string().length(6),
  purpose: z.nativeEnum(OtpPurpose).default(OtpPurpose.LOGIN_OTP),
});

const forgotSchema = z.object({
  email: z.string().email().toLowerCase(),
});

const resetSchema = z.object({
  email: z.string().email().toLowerCase(),
  code: z.string().length(6),
  newPassword: z.string().min(8).max(128),
});

async function issueSession(user: { id: string; email: string; name: string; role: Role; plan: any }) {
  const jti = generateSecureToken(16);
  const accessToken = signAccessToken({ sub: user.id, email: user.email, role: user.role, plan: user.plan });
  const refreshToken = signRefreshToken({ sub: user.id, jti });

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash: sha256(refreshToken),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return { accessToken, refreshToken };
}

function setAuthCookies(res: any, accessToken: string, refreshToken: string) {
  res.cookie('fitmatch_access', accessToken, {
    httpOnly: true,
    sameSite: isProd ? 'strict' : 'lax',
    secure: isProd,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie('fitmatch_refresh', refreshToken, {
    httpOnly: true,
    sameSite: isProd ? 'strict' : 'lax',
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function publicUser(user: any) {
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    plan: user.plan,
    emailVerified: user.emailVerified,
    preferredFit: user.preferredFit,
    unitSystem: user.unitSystem,
    avatarUrl: user.avatarUrl,
    scansUsedMonth: user.scansUsedMonth,
    createdAt: user.createdAt,
  };
}

export const authRouter = Router();

authRouter.post('/register', authLimiter, validateBody(registerSchema), async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) throw new AppError('An account with this email already exists', 409, 'EMAIL_EXISTS');

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: { name, email, passwordHash, emailVerified: false },
    });

    const tokens = await issueSession(user);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);

    await dispatchNotification({
      userId: user.id,
      email: user.email,
      title: 'Welcome to FitMatch AI',
      message: 'Complete your body profile or upload a 3-view scan to unlock cross-brand size matching.',
    });

    sendSuccess(res, { user: publicUser(user), ...tokens }, 201, 'Account created');
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', authLimiter, validateBody(loginSchema), async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.passwordHash) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');

    const tokens = await issueSession(user);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    sendSuccess(res, { user: publicUser(user), ...tokens }, 200, 'Signed in');
  } catch (err) {
    next(err);
  }
});

authRouter.post('/google', authLimiter, validateBody(googleSchema), async (req, res, next) => {
  try {
    const { email, name, googleId, avatarUrl } = req.body;
    let user = await prisma.user.findFirst({ where: { OR: [{ googleId }, { email }] } });

    if (!user) {
      user = await prisma.user.create({
        data: { email, name, googleId, avatarUrl, emailVerified: true },
      });
    } else if (!user.googleId) {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { googleId, avatarUrl: avatarUrl ?? user.avatarUrl, emailVerified: true },
      });
    }

    const tokens = await issueSession(user);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    sendSuccess(res, { user: publicUser(user), ...tokens }, 200, 'Google login successful');
  } catch (err) {
    next(err);
  }
});

authRouter.post('/otp/request', authLimiter, validateBody(otpRequestSchema), async (req, res, next) => {
  try {
    const { email, purpose } = req.body;
    const code = generateOtp();
    const codeHash = sha256(code);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.otpCode.create({
      data: { email, codeHash, purpose, expiresAt },
    });
    await cacheSet(`otp:${purpose}:${email}`, codeHash, 600);

    await sendOtpEmail(email, code, purpose === OtpPurpose.PASSWORD_RESET ? 'password reset' : 'sign-in verification');

    sendSuccess(
      res,
      {
        sent: true,
        expiresInSeconds: 600,
        ...(isProd ? {} : { devCode: code }),
      },
      200,
      'One-time verification code sent'
    );
  } catch (err) {
    next(err);
  }
});

authRouter.post('/otp/verify', authLimiter, validateBody(otpVerifySchema), async (req, res, next) => {
  try {
    const { email, code, purpose } = req.body;
    const codeHash = sha256(code);
    const cachedHash = await cacheGet(`otp:${purpose}:${email}`);

    const record = await prisma.otpCode.findFirst({
      where: { email, purpose, used: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });

    const matches = (cachedHash && cachedHash === codeHash) || (record && record.codeHash === codeHash);
    if (!matches) {
      if (record) {
        await prisma.otpCode.update({ where: { id: record.id }, data: { attempts: { increment: 1 } } });
      }
      throw new AppError('Invalid or expired OTP code', 400, 'INVALID_OTP');
    }

    if (record) {
      await prisma.otpCode.update({ where: { id: record.id }, data: { used: true } });
    }
    await cacheDel(`otp:${purpose}:${email}`);

    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: { email, name: email.split('@')[0], emailVerified: true },
      });
    } else {
      user = await prisma.user.update({ where: { id: user.id }, data: { emailVerified: true } });
    }

    const tokens = await issueSession(user);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    sendSuccess(res, { user: publicUser(user), ...tokens }, 200, 'OTP verified');
  } catch (err) {
    next(err);
  }
});

authRouter.post('/forgot-password', authLimiter, validateBody(forgotSchema), async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    let devCode: string | undefined;

    if (user) {
      const code = generateOtp();
      devCode = code;
      const codeHash = sha256(code);
      await prisma.otpCode.create({
        data: {
          userId: user.id,
          email,
          codeHash,
          purpose: OtpPurpose.PASSWORD_RESET,
          expiresAt: new Date(Date.now() + 10 * 60 * 1000),
        },
      });
      await cacheSet(`otp:PASSWORD_RESET:${email}`, codeHash, 600);
      await sendOtpEmail(email, code, 'password reset');
    }

    sendSuccess(
      res,
      { sent: true, ...(isProd || !devCode ? {} : { devCode }) },
      200,
      'If the account exists, a reset code has been emailed'
    );
  } catch (err) {
    next(err);
  }
});

authRouter.post('/reset-password', authLimiter, validateBody(resetSchema), async (req, res, next) => {
  try {
    const { email, code, newPassword } = req.body;
    const codeHash = sha256(code);
    const record = await prisma.otpCode.findFirst({
      where: { email, purpose: OtpPurpose.PASSWORD_RESET, used: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });

    if (!record || record.codeHash !== codeHash) {
      throw new AppError('Invalid or expired reset code', 400, 'INVALID_RESET_CODE');
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.$transaction([
      prisma.otpCode.update({ where: { id: record.id }, data: { used: true } }),
      prisma.user.update({ where: { email }, data: { passwordHash } }),
    ]);
    await cacheDel(`otp:PASSWORD_RESET:${email}`);

    sendSuccess(res, { reset: true }, 200, 'Password updated successfully');
  } catch (err) {
    next(err);
  }
});

authRouter.post('/refresh', async (req, res, next) => {
  try {
    const refreshToken = req.body?.refreshToken || req.cookies?.fitmatch_refresh;
    if (!refreshToken) throw new AppError('Refresh token required', 401, 'NO_REFRESH_TOKEN');

    const payload = verifyRefreshToken(refreshToken);
    const stored = await prisma.refreshToken.findFirst({
      where: { tokenHash: sha256(refreshToken), revoked: false, expiresAt: { gt: new Date() } },
    });
    if (!stored) throw new AppError('Refresh token revoked or expired', 401, 'INVALID_REFRESH');

    const user = await prisma.user.findUnique({ where: { id: payload.sub } });
    if (!user) throw new AppError('User not found', 401, 'USER_NOT_FOUND');

    await prisma.refreshToken.update({ where: { id: stored.id }, data: { revoked: true } });
    const tokens = await issueSession(user);
    setAuthCookies(res, tokens.accessToken, tokens.refreshToken);
    sendSuccess(res, { user: publicUser(user), ...tokens });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', async (req, res, next) => {
  try {
    const refreshToken = req.body?.refreshToken || req.cookies?.fitmatch_refresh;
    if (refreshToken) {
      await prisma.refreshToken.updateMany({
        where: { tokenHash: sha256(refreshToken) },
        data: { revoked: true },
      });
    }
    res.clearCookie('fitmatch_access');
    res.clearCookie('fitmatch_refresh');
    sendSuccess(res, { loggedOut: true });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.sub },
      include: { bodyProfile: true, subscription: true },
    });
    if (!user) throw new AppError('User not found', 404, 'NOT_FOUND');
    sendSuccess(res, { user: publicUser(user), bodyProfile: user.bodyProfile, subscription: user.subscription });
  } catch (err) {
    next(err);
  }
});

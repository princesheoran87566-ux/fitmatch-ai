import { Request, Response, NextFunction } from 'express';
import { generateSecureToken } from '../utils/crypto';
import { isProd } from '../config/env';

const CSRF_COOKIE = 'fitmatch_csrf';
const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);
const CSRF_EXEMPT_PREFIXES = ['/api/billing/webhook', '/api/auth/login', '/api/auth/register', '/api/auth/google', '/api/auth/otp', '/api/auth/forgot-password', '/api/auth/reset-password'];

/**
 * Double-submit cookie CSRF defense.
 * Clients receive `fitmatch_csrf` cookie via GET /api/csrf-token and echo it in `X-CSRF-Token`.
 */
export function issueCsrfToken(_req: Request, res: Response): void {
  const token = generateSecureToken(24);
  res.cookie(CSRF_COOKIE, token, {
    httpOnly: false,
    sameSite: isProd ? 'strict' : 'lax',
    secure: isProd,
    path: '/',
  });
  res.json({ success: true, data: { csrfToken: token } });
}

export function csrfProtection(req: Request, res: Response, next: NextFunction): void {
  if (SAFE_METHODS.has(req.method)) {
    next();
    return;
  }
  if (CSRF_EXEMPT_PREFIXES.some((prefix) => req.path.startsWith(prefix))) {
    next();
    return;
  }
  // Bearer-authenticated API requests (non-cookie clients) are immune to CSRF
  if (req.headers.authorization?.startsWith('Bearer ')) {
    next();
    return;
  }

  const cookieToken = req.cookies?.[CSRF_COOKIE];
  const headerToken = req.headers['x-csrf-token'];

  if (!cookieToken || !headerToken || cookieToken !== headerToken) {
    res.status(403).json({
      success: false,
      error: { code: 'CSRF_INVALID', message: 'Invalid or missing CSRF token' },
    });
    return;
  }
  next();
}

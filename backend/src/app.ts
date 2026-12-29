import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env';
import { isRedisConnected } from './config/redis';
import { globalLimiter } from './middleware/rateLimit';
import { csrfProtection, issueCsrfToken } from './middleware/security';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { authRouter } from './modules/auth/auth.routes';
import { profileRouter } from './modules/profile/profile.routes';
import { bodyScanRouter } from './modules/bodyScan/bodyScan.routes';
import { catalogRouter } from './modules/catalog/catalog.routes';
import { recommendRouter } from './modules/recommend/recommend.routes';
import { wardrobeRouter } from './modules/wardrobe/wardrobe.routes';
import { scanRouter } from './modules/scan/scan.routes';
import { compareRouter } from './modules/compare/compare.routes';
import { chatRouter } from './modules/chat/chat.routes';
import { notificationsRouter } from './modules/notifications/notifications.routes';
import { billingRouter } from './modules/billing/billing.routes';
import { adminRouter } from './modules/admin/admin.routes';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  // Security headers
  app.use(
    helmet({
      contentSecurityPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  // Strict CORS allowlist
  const allowedOrigins = env.FRONTEND_URL.split(',').map((o) => o.trim());
  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || origin.startsWith('http://localhost:')) {
          callback(null, true);
        } else {
          callback(new Error('Blocked by CORS policy'));
        }
      },
      credentials: true,
      allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
    })
  );

  // Stripe webhook requires raw body before express.json()
  app.use('/api/billing/webhook', express.raw({ type: 'application/json' }));

  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));
  app.use(cookieParser());
  app.use('/api', globalLimiter);

  // Health & CSRF
  app.get('/api/health', (_req, res) => {
    res.json({
      success: true,
      service: 'fitmatch-ai-api',
      status: 'healthy',
      redisConnected: isRedisConnected(),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/csrf-token', issueCsrfToken);
  app.use('/api', csrfProtection);

  // Domain routes
  app.use('/api/auth', authRouter);
  app.use('/api/profile', profileRouter);
  app.use('/api/body-scans', bodyScanRouter);
  app.use('/api/catalog', catalogRouter);
  app.use('/api/recommend', recommendRouter);
  app.use('/api/wardrobe', wardrobeRouter);
  app.use('/api/scan', scanRouter);
  app.use('/api/compare', compareRouter);
  app.use('/api/chat', chatRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/billing', billingRouter);
  app.use('/api/admin', adminRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

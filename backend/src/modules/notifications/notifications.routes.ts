import { Router } from 'express';
import { prisma } from '../../config/prisma';
import { requireAuth, AuthenticatedRequest } from '../../middleware/auth';
import { sendSuccess } from '../../utils/apiResponse';

export const notificationsRouter = Router();

notificationsRouter.get('/', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.sub },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    const unreadCount = notifications.filter((n) => !n.read).length;
    sendSuccess(res, { notifications, unreadCount });
  } catch (err) {
    next(err);
  }
});

notificationsRouter.patch('/:id/read', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { id: req.params.id, userId: req.user!.sub },
      data: { read: true },
    });
    sendSuccess(res, { read: true });
  } catch (err) {
    next(err);
  }
});

notificationsRouter.post('/read-all', requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    await prisma.notification.updateMany({
      where: { userId: req.user!.sub, read: false },
      data: { read: true },
    });
    sendSuccess(res, { readAll: true });
  } catch (err) {
    next(err);
  }
});

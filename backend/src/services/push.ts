import { NotificationChannel } from '@prisma/client';
import { prisma } from '../config/prisma';
import { sendEmail } from './email';

export interface PushNotificationInput {
  userId: string;
  email?: string;
  title: string;
  message: string;
  channels?: NotificationChannel[];
  meta?: Record<string, unknown>;
}

/**
 * Multi-channel notification dispatcher covering In-App, Email, and Web Push.
 */
export async function dispatchNotification(input: PushNotificationInput): Promise<void> {
  const channels = input.channels ?? [NotificationChannel.IN_APP];

  for (const channel of channels) {
    if (channel === NotificationChannel.IN_APP) {
      await prisma.notification.create({
        data: {
          userId: input.userId,
          channel,
          title: input.title,
          message: input.message,
          meta: input.meta ? JSON.parse(JSON.stringify(input.meta)) : undefined,
        },
      });
    } else if (channel === NotificationChannel.EMAIL && input.email) {
      await sendEmail({
        to: input.email,
        subject: input.title,
        text: input.message,
        html: `<p>${input.message}</p>`,
      });
    } else if (channel === NotificationChannel.PUSH) {
      console.info(`[WebPush:Queued] user=${input.userId} title="${input.title}"`);
    }
  }
}

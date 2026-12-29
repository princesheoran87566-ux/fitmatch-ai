import nodemailer from 'nodemailer';
import { env } from '../config/env';

const hasSmtp = Boolean(env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS);

const transporter = hasSmtp
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT ?? 587,
      secure: (env.SMTP_PORT ?? 587) === 465,
      auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
    })
  : null;

export interface EmailPayload {
  to: string;
  subject: string;
  html: string;
  text: string;
}

export async function sendEmail(payload: EmailPayload): Promise<{ delivered: boolean; mode: 'smtp' | 'log' }> {
  if (transporter) {
    await transporter.sendMail({
      from: env.EMAIL_FROM,
      to: payload.to,
      subject: payload.subject,
      html: payload.html,
      text: payload.text,
    });
    return { delivered: true, mode: 'smtp' };
  }

  console.info(`[Email:DevLog] To=${payload.to} Subject="${payload.subject}" Body=${payload.text}`);
  return { delivered: true, mode: 'log' };
}

export async function sendOtpEmail(email: string, code: string, purposeLabel: string): Promise<void> {
  await sendEmail({
    to: email,
    subject: `Your FitMatch AI ${purposeLabel} code: ${code}`,
    text: `Your one-time verification code is ${code}. It expires in 10 minutes.`,
    html: `
      <div style="background:#0D0F14;color:#FFFFFF;font-family:-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif;padding:32px;border-radius:16px;">
        <h2 style="margin:0 0 12px;color:#FF6A00;">FitMatch AI</h2>
        <p style="color:#CBD5E1;font-size:15px;">Use this one-time code to complete your <strong>${purposeLabel}</strong>:</p>
        <div style="margin:20px 0;padding:16px 24px;background:#1A1D24;border-radius:12px;font-size:28px;letter-spacing:8px;font-weight:700;text-align:center;">
          ${code}
        </div>
        <p style="color:#94A3B8;font-size:12px;">Expires in 10 minutes. If you did not request this, ignore this message.</p>
      </div>
    `,
  });
}

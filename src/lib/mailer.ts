import nodemailer from "nodemailer";
import { HttpError } from "@/lib/api-error";

export interface MailAttachment {
  filename: string;
  content: Buffer;
  contentType: string;
}

export interface SendMailOptions {
  to: string;
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
  attachments?: MailAttachment[];
}

export function getSmtpConfig() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || "587");
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();
  const from = process.env.SMTP_FROM?.trim() || user;

  if (!host || !user || !pass || !from || !Number.isFinite(port) || port <= 0) {
    return null;
  }

  return {
    host,
    port,
    secure: port === 465 || process.env.SMTP_SECURE === "true",
    auth: { user, pass },
    from,
  };
}

export async function sendMail(options: SendMailOptions) {
  const config = getSmtpConfig();
  if (!config) {
    console.error("[Mailer] Missing SMTP configuration (SMTP_HOST, SMTP_USER, SMTP_PASS)");
    throw new HttpError(
      503,
      "ระบบส่งอีเมลยังไม่ได้ตั้งค่า SMTP กรุณาติดต่อฝ่ายบุคคลที่ 0945152493 หรือส่งอีเมลตรงที่ system.frontend5.topprovider@gmail.com"
    );
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: config.auth,
  });

  await transporter.sendMail({
    from: `"TOP PROVIDER Careers" <${config.from}>`,
    to: options.to,
    replyTo: options.replyTo,
    subject: options.subject,
    text: options.text,
    html: options.html,
    attachments: options.attachments,
  });
}

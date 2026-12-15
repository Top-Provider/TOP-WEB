import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { checkOrigin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { sendMail, type MailAttachment } from "@/lib/mailer";
import { hashToken } from "@/lib/password";

const MAX_FILES = 3;
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB per file
const MAX_TOTAL_BYTES = 10 * 1024 * 1024; // 10 MB total
const RATE_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS_PER_IP = 5;
const MAX_REQUESTS_PER_EMAIL = 3;
const MIN_FORM_FILL_MS = 2500;

const rateLimitStore = new Map<string, number[]>();

function isRateLimited(bucketKey: string, limit: number, now: number): boolean {
  const cutoff = now - RATE_WINDOW_MS;
  const existing = (rateLimitStore.get(bucketKey) || []).filter((t) => t > cutoff);

  // Prune stale buckets periodically to keep memory bounded
  if (rateLimitStore.size > 500) {
    for (const [k, timestamps] of rateLimitStore.entries()) {
      const fresh = timestamps.filter((t) => t > cutoff);
      if (fresh.length === 0) rateLimitStore.delete(k);
      else rateLimitStore.set(k, fresh);
    }
  }

  if (existing.length >= limit) {
    rateLimitStore.set(bucketKey, existing);
    return true;
  }

  existing.push(now);
  rateLimitStore.set(bucketKey, existing);
  return false;
}

function getClientIpKey(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const realIp = req.headers.get("x-real-ip")?.trim();
  return hashToken(`ip:${forwarded || realIp || "local"}`);
}

const applySchema = z.object({
  fullName: z.string().trim().min(1, "กรุณาระบุชื่อ - นามสกุล").max(120),
  email: z.string().trim().email("รูปแบบอีเมลไม่ถูกต้อง").max(254),
  phone: z.string().trim().min(6, "กรุณาระบุเบอร์โทรศัพท์ให้ถูกต้อง").max(30),
  position: z.string().trim().min(1, "กรุณาระบุตำแหน่งที่ต้องการสมัคร").max(150),
  notes: z.string().trim().max(2000).optional().default(""),
});

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeFilename(name: string): string {
  const base = name.split(/[/\\]/).pop() || "attachment";
  return base.replace(/[\r\n\0<>:"|?*]/g, "_").slice(0, 120) || "attachment";
}

function detectAllowedFileType(buffer: Buffer, filename: string): string | null {
  const lower = filename.toLowerCase();
  const isJpegExt = lower.endsWith(".jpg") || lower.endsWith(".jpeg");
  const isPdfExt = lower.endsWith(".pdf");

  // JPEG magic bytes: FF D8 FF
  if (isJpegExt && buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PDF magic bytes: %PDF-
  if (isPdfExt && buffer.length >= 5 && buffer.subarray(0, 5).toString("ascii") === "%PDF-") {
    return "application/pdf";
  }

  return null;
}

export async function POST(req: NextRequest) {
  try {
    checkOrigin(req);

    const now = Date.now();
    if (isRateLimited(getClientIpKey(req), MAX_REQUESTS_PER_IP, now)) {
      throw new HttpError(429, "ส่งใบสมัครถี่เกินไป กรุณารอสักครู่แล้วลองใหม่อีกครั้งใน 15 นาที");
    }

    const formData = await req.formData();

    // Honeypot check: bots often auto-fill hidden fields like "website"
    if (String(formData.get("website") ?? "").trim() !== "") {
      return NextResponse.json({ success: true });
    }

    // Minimum form fill time check to block instant automated submissions
    const loadedAtRaw = Number(formData.get("formLoadedAt") ?? 0);
    if (Number.isFinite(loadedAtRaw) && loadedAtRaw > 0 && now - loadedAtRaw < MIN_FORM_FILL_MS) {
      throw new HttpError(429, "กรุณารอสักครู่ก่อนส่งใบสมัครอีกครั้ง");
    }

    const parsed = applySchema.parse({
      fullName: String(formData.get("fullName") ?? ""),
      email: String(formData.get("email") ?? ""),
      phone: String(formData.get("phone") ?? ""),
      position: String(formData.get("position") ?? ""),
      notes: String(formData.get("notes") ?? ""),
    });

    const emailKey = hashToken(`email:${parsed.email.toLowerCase()}`);
    if (isRateLimited(emailKey, MAX_REQUESTS_PER_EMAIL, now)) {
      throw new HttpError(429, "อีเมลนี้ส่งใบสมัครครบจำนวนที่กำหนดแล้ว กรุณาลองใหม่อีกครั้งใน 15 นาที");
    }

    const uploadedEntries = formData
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File && entry.size > 0);

    if (uploadedEntries.length > MAX_FILES) {
      throw new HttpError(400, `อัปโหลดได้สูงสุด ${MAX_FILES} ไฟล์เท่านั้น`);
    }

    let totalBytes = 0;
    const attachments: MailAttachment[] = [];

    for (const file of uploadedEntries) {
      if (file.size > MAX_FILE_BYTES) {
        throw new HttpError(400, `ไฟล์ "${file.name}" มีขนาดเกิน 5 MB`);
      }
      totalBytes += file.size;
      if (totalBytes > MAX_TOTAL_BYTES) {
        throw new HttpError(400, "ขนาดไฟล์แนบรวมทั้งหมดต้องไม่เกิน 10 MB");
      }

      const buffer = Buffer.from(await file.arrayBuffer());
      const contentType = detectAllowedFileType(buffer, file.name);
      if (!contentType) {
        throw new HttpError(400, `ไฟล์ "${file.name}" ไม่ถูกต้อง รองรับเฉพาะ .jpg และ .pdf เท่านั้น`);
      }

      attachments.push({
        filename: sanitizeFilename(file.name),
        content: buffer,
        contentType,
      });
    }

    const targetEmail =
      process.env.HR_EMAIL?.trim() || "system.frontend5.topprovider@gmail.com";
    const safeSubjectPos = parsed.position.replace(/[\r\n]/g, " ");
    const safeSubjectName = parsed.fullName.replace(/[\r\n]/g, " ");
    const subject = `[สมัครงาน] ${safeSubjectPos} - ${safeSubjectName}`;

    const textLines = [
      `มีผู้สมัครงานใหม่ผ่านเว็บไซต์ TOP PROVIDER`,
      ``,
      `ตำแหน่งที่สมัคร: ${parsed.position}`,
      `ชื่อ - นามสกุล: ${parsed.fullName}`,
      `อีเมล: ${parsed.email}`,
      `เบอร์โทรศัพท์: ${parsed.phone}`,
      `ไฟล์แนบ: ${attachments.length} ไฟล์`,
      parsed.notes ? `\nรายละเอียดเพิ่มเติม:\n${parsed.notes}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const html = `
      <div style="font-family: 'Segoe UI', Tahoma, sans-serif; color: #0f172a; line-height: 1.6; max-width: 640px;">
        <h2 style="color: #0066FF; margin-bottom: 12px;">ใบสมัครงานใหม่ผ่านเว็บไซต์ TOP PROVIDER</h2>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
          <tr>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: 600; width: 160px;">ตำแหน่งที่สมัคร</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${escapeHtml(parsed.position)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: 600;">ชื่อ - นามสกุล</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${escapeHtml(parsed.fullName)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: 600;">อีเมล</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;"><a href="mailto:${escapeHtml(parsed.email)}">${escapeHtml(parsed.email)}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: 600;">เบอร์โทรศัพท์</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${escapeHtml(parsed.phone)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0; background: #f8fafc; font-weight: 600;">จำนวนไฟล์แนบ</td>
            <td style="padding: 8px 12px; border: 1px solid #e2e8f0;">${attachments.length} ไฟล์</td>
          </tr>
        </table>
        ${parsed.notes
        ? `<div style="padding: 12px 14px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px;">
                <div style="font-weight: 600; margin-bottom: 4px;">รายละเอียดเพิ่มเติม</div>
                <div style="white-space: pre-wrap;">${escapeHtml(parsed.notes)}</div>
              </div>`
        : ""
      }
      </div>
    `;

    await sendMail({
      to: targetEmail,
      replyTo: parsed.email,
      subject,
      text: textLines,
      html,
      attachments,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    return apiError(error);
  }
}

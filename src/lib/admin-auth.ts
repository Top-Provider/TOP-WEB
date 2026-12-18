import { NextRequest } from "next/server";
import { query } from "@/lib/db";
import { hashToken } from "@/lib/password";
import { HttpError } from "@/lib/api-error";
import { resolveRequestOrigin } from "@/lib/request-origin";

export const SESSION_COOKIE = "top_admin_session";
export const SESSION_SECONDS = 60 * 60 * 8;
export type AccountRole = "admin" | "hr" | "viewer";
export type BackofficeRole = "admin" | "hr";

/**
 * Signing in with username + authenticator code and no password leaves a single factor (the phone),
 * so it is off unless the server sets ADMIN_CODE_ONLY_LOGIN=true in deploy.env.
 */
export function codeOnlyLoginEnabled() {
  return process.env.ADMIN_CODE_ONLY_LOGIN?.trim().toLowerCase() === "true";
}

export function isBackofficeRole(role: string): role is BackofficeRole {
  return role === "admin" || role === "hr";
}

export function checkOrigin(req: Request) {
  const origin = req.headers.get("origin");
  const expected = process.env.APP_ORIGIN || resolveRequestOrigin(req.url, req.headers);
  if (!origin || origin !== expected) throw new HttpError(403, "คำขอนี้ไม่ได้มาจากเว็บไซต์ที่อนุญาต");
}

async function requireAccount(req: NextRequest) {
  if (!["GET", "HEAD"].includes(req.method)) checkOrigin(req);
  const token = req.cookies.get(SESSION_COOKIE)?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) throw new HttpError(401, "กรุณาเข้าสู่ระบบ");
  const result = await query(`SELECT a.id, a.username, a.role, a.org_name FROM admin_sessions s
    JOIN admin_accounts a ON a.id = s.account_id
    WHERE s.token_hash = $1 AND s.expires_at > now() AND a.is_active = true`, [hashToken(token)]);
  const user = result.rows[0];
  if (!user) throw new HttpError(401, "เซสชันหมดอายุ กรุณาเข้าสู่ระบบอีกครั้ง");
  return {
    id: Number(user.id),
    username: String(user.username),
    role: String(user.role) as AccountRole,
    org_name: user.org_name ? String(user.org_name) : null,
  };
}

export async function requireRole<T extends AccountRole>(
  req: NextRequest,
  allowedRoles: readonly T[]
) {
  const user = await requireAccount(req);
  if (!allowedRoles.includes(user.role as T)) {
    throw new HttpError(403, "บัญชีนี้ไม่มีสิทธิ์เข้าถึงส่วนนี้");
  }
  return { ...user, role: user.role as T };
}

export async function requireAdmin(req: NextRequest) {
  return requireRole(req, ["admin"] as const);
}

export async function requireHrOrAdmin(req: NextRequest) {
  return requireRole(req, ["admin", "hr"] as const);
}

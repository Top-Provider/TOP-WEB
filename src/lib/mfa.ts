import { createCipheriv, createDecipheriv, randomBytes, randomInt } from "node:crypto";
import { NextResponse } from "next/server";
import { generateSecret, generateURI, verifySync } from "otplib";
import QRCode from "qrcode";
import { query } from "@/lib/db";
import { HttpError } from "@/lib/api-error";
import { hashToken, verifyPassword } from "@/lib/password";
import { SESSION_COOKIE, SESSION_SECONDS } from "@/lib/admin-auth";

export const TOTP_ISSUER = "TOP PROVIDER Back-Office";
export const MFA_CHALLENGE_SECONDS = 5 * 60;
export const MFA_MAX_ATTEMPTS = 6;
export const MFA_CODE_FAILURE_LIMIT = 5;
export const SETUP_CODE_MINUTES = 30;
// Short on purpose: the initial password travels by chat or email, and whoever uses it first can bind their own phone.
export const OPEN_ENROLLMENT_HOURS = 4;
export const RECOVERY_CODE_COUNT = 10;
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // 32 symbols, no 0/O/1/I

export type MfaPurpose = "login" | "enroll" | "rotate";

function randomCode(length: number) {
  let out = "";
  for (let i = 0; i < length; i++) out += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return out;
}
function group(code: string, size: number) {
  return code.match(new RegExp(`.{1,${size}}`, "g"))!.join("-");
}
export function normalizeCode(input: string) {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, "");
}
export function hashCode(kind: "recovery" | "setup", code: string) {
  return hashToken(`${kind}:${normalizeCode(code)}`);
}
/** 10 characters from a 32-symbol alphabet = 50 bits per recovery code. */
export function generateRecoveryCodes(count = RECOVERY_CODE_COUNT) {
  return Array.from({ length: count }, () => group(randomCode(10), 5));
}
/** 16 characters = 80 bits per operator-issued setup code. */
export function generateSetupCode() {
  return group(randomCode(16), 4);
}
export async function replaceRecoveryCodes(accountId: number) {
  const codes = generateRecoveryCodes();
  await query("DELETE FROM admin_recovery_codes WHERE account_id = $1", [accountId]);
  for (const code of codes) {
    await query("INSERT INTO admin_recovery_codes (account_id, code_hash) VALUES ($1, $2)", [accountId, hashCode("recovery", code)]);
  }
  return codes;
}
export async function consumeRecoveryCode(accountId: number, code: string) {
  const result = await query(`UPDATE admin_recovery_codes SET used_at = now()
    WHERE account_id = $1 AND code_hash = $2 AND used_at IS NULL RETURNING id`, [accountId, hashCode("recovery", code)]);
  return (result.rowCount ?? 0) > 0;
}
/** Opens a short window in which the account may enroll without a typed setup code (new users). */
export async function openEnrollment(accountId: number) {
  await query("DELETE FROM admin_mfa_setup_codes WHERE account_id = $1", [accountId]);
  await query(`INSERT INTO admin_mfa_setup_codes (code_hash, account_id, expires_at, open_enrollment)
    VALUES ($1, $2, now() + ($3 || ' hours')::interval, true)`, [hashCode("setup", randomCode(16)), accountId, String(OPEN_ENROLLMENT_HOURS)]);
}
export async function hasOpenEnrollment(accountId: number) {
  const result = await query(`SELECT 1 FROM admin_mfa_setup_codes
    WHERE account_id = $1 AND open_enrollment AND used_at IS NULL AND expires_at > now()`, [accountId]);
  return result.rows.length > 0;
}
export async function consumeOpenEnrollment(accountId: number) {
  const result = await query(`UPDATE admin_mfa_setup_codes SET used_at = now()
    WHERE account_id = $1 AND open_enrollment AND used_at IS NULL AND expires_at > now() RETURNING code_hash`, [accountId]);
  return (result.rowCount ?? result.rows.length) > 0;
}
export async function consumeSetupCode(accountId: number, code: string) {
  const result = await query(`UPDATE admin_mfa_setup_codes SET used_at = now()
    WHERE account_id = $1 AND code_hash = $2 AND NOT open_enrollment AND used_at IS NULL AND expires_at > now() RETURNING code_hash`, [accountId, hashCode("setup", code)]);
  return (result.rowCount ?? 0) > 0;
}

/** AES-256-GCM at rest. MFA_ENCRYPTION_KEY = 32 random bytes, base64 or hex. Fails closed when unset. */
function encryptionKey() {
  const raw = process.env.MFA_ENCRYPTION_KEY?.trim() || "";
  const key = /^[a-f0-9]{64}$/i.test(raw) ? Buffer.from(raw, "hex") : Buffer.from(raw, "base64");
  if (key.length !== 32) throw new HttpError(500, "ยังไม่ได้ตั้งค่า MFA_ENCRYPTION_KEY บนเซิร์ฟเวอร์");
  return key;
}
export function encryptSecret(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const data = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return `v1:${iv.toString("base64")}:${cipher.getAuthTag().toString("base64")}:${data.toString("base64")}`;
}
export function decryptSecret(stored: string) {
  const [version, iv, tag, data] = stored.split(":");
  if (version !== "v1" || !iv || !tag || !data) throw new HttpError(500, "ข้อมูล 2FA เสียหาย");
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), Buffer.from(iv, "base64"));
  decipher.setAuthTag(Buffer.from(tag, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(data, "base64")), decipher.final()]).toString("utf8");
}

export function newTotpSecret() { return generateSecret(); }
export async function totpEnrollmentInfo(username: string, secret: string) {
  const otpauthUri = generateURI({ issuer: TOTP_ISSUER, label: username, secret });
  const qr = await QRCode.toDataURL(otpauthUri, { margin: 1, width: 220, errorCorrectionLevel: "M" });
  return { otpauthUri, qr, secret };
}
/** Returns the matched time step (±1 step tolerance, steps at or before `afterStep` rejected as replays), or null. */
export function checkTotp(secret: string, token: string, afterStep?: number) {
  if (!/^\d{6}$/.test(token)) return null;
  const result = verifySync({ secret, token, epochTolerance: 30, ...(afterStep ? { afterTimeStep: afterStep } : {}) });
  return result.valid && "timeStep" in result ? result.timeStep : null;
}
export async function hasTotp(accountId: number) {
  const result = await query("SELECT 1 FROM admin_totp WHERE account_id = $1", [accountId]);
  return (result.rowCount ?? result.rows.length) > 0;
}
/**
 * Verifies a code against the account's enrolled secret and atomically records the step so the same
 * code can never be accepted twice.
 */
export async function verifyAccountTotp(accountId: number, token: string) {
  const row = (await query("SELECT secret_enc, last_step FROM admin_totp WHERE account_id = $1", [accountId])).rows[0];
  if (!row) return false;
  const step = checkTotp(decryptSecret(String(row.secret_enc)), token, Number(row.last_step));
  if (step === null) return false;
  const claimed = await query("UPDATE admin_totp SET last_step = $2 WHERE account_id = $1 AND last_step < $2 RETURNING account_id", [accountId, step]);
  return (claimed.rowCount ?? claimed.rows.length) > 0;
}
export async function saveAccountTotp(accountId: number, secret: string, step: number) {
  await query(`INSERT INTO admin_totp (account_id, secret_enc, last_step) VALUES ($1, $2, $3)
    ON CONFLICT (account_id) DO UPDATE SET secret_enc = EXCLUDED.secret_enc, last_step = EXCLUDED.last_step, created_at = now()`,
    [accountId, encryptSecret(secret), step]);
}

/** Counts an attempt against `key` (15-minute window) and refuses once `limit` is exceeded. */
export async function throttle(key: string, limit: number, message: string) {
  const result = await query(`INSERT INTO admin_login_attempts (account_key) VALUES ($1)
    ON CONFLICT (account_key) DO UPDATE SET
    attempts = CASE WHEN admin_login_attempts.window_start < now() - interval '15 minutes' THEN 1 ELSE admin_login_attempts.attempts + 1 END,
    window_start = CASE WHEN admin_login_attempts.window_start < now() - interval '15 minutes' THEN now() ELSE admin_login_attempts.window_start END
    RETURNING attempts`, [key]);
  if (Number(result.rows[0].attempts) > limit) throw new HttpError(429, message);
}
export async function clearThrottle(key: string) {
  await query("DELETE FROM admin_login_attempts WHERE account_key = $1", [key]);
}
/** Every second-factor guess (code or recovery code) for an account shares one small budget. */
export async function throttleSecondFactor(username: string) {
  await throttle(hashToken(`mfa:${username}`), MFA_CODE_FAILURE_LIMIT, "ใส่รหัสผิดหลายครั้ง บัญชีถูกล็อกชั่วคราว กรุณาลองใหม่ใน 15 นาที");
}
export async function clearSecondFactorThrottle(username: string) {
  await clearThrottle(hashToken(`mfa:${username}`));
}

export interface ChallengeRow {
  token_hash: string;
  account_id: number;
  purpose: MfaPurpose;
  challenge: string | null;
  setup_verified: boolean;
  must_change_password: boolean;
}
export async function createChallenge(accountId: number, purpose: MfaPurpose, challenge?: string | null) {
  const token = randomBytes(32).toString("hex");
  await query("DELETE FROM admin_mfa_challenges WHERE expires_at <= now()");
  await query(`INSERT INTO admin_mfa_challenges (token_hash, account_id, purpose, challenge, expires_at)
    VALUES ($1, $2, $3, $4, now() + ($5 || ' seconds')::interval)`, [hashToken(token), accountId, purpose, challenge ?? null, String(MFA_CHALLENGE_SECONDS)]);
  return token;
}
/** Loads a live challenge and spends one attempt atomically; fails closed once attempts run out. */
export async function spendChallenge(token: unknown, purpose: MfaPurpose): Promise<ChallengeRow> {
  if (typeof token !== "string" || !/^[a-f0-9]{64}$/.test(token)) throw new HttpError(401, "เซสชันการยืนยันตัวตนหมดอายุ กรุณาเข้าสู่ระบบใหม่");
  const result = await query(`UPDATE admin_mfa_challenges SET attempts = attempts + 1
    WHERE token_hash = $1 AND purpose = $2 AND expires_at > now() AND attempts < $3
    RETURNING token_hash, account_id, purpose, challenge, setup_verified, must_change_password`, [hashToken(token), purpose, MFA_MAX_ATTEMPTS]);
  const row = result.rows[0];
  if (!row) throw new HttpError(401, "เซสชันการยืนยันตัวตนหมดอายุหรือลองผิดเกินกำหนด กรุณาเข้าสู่ระบบใหม่");
  return { ...row, account_id: Number(row.account_id) } as ChallengeRow;
}
export async function setChallengeState(tokenHash: string, challenge: string, setupVerified?: boolean, mustChangePassword = false) {
  await query("UPDATE admin_mfa_challenges SET challenge = $2, setup_verified = COALESCE($3, setup_verified), must_change_password = $4 WHERE token_hash = $1",
    [tokenHash, challenge, setupVerified ?? null, mustChangePassword]);
}
export async function deleteChallenge(tokenHash: string) {
  await query("DELETE FROM admin_mfa_challenges WHERE token_hash = $1", [tokenHash]);
}

/** The single place a back-office session cookie is issued — only after every factor has passed. */
/** Sign out every other device of this account, keeping the session that made the request. */
export async function revokeOtherSessions(req: { cookies: { get(name: string): { value: string } | undefined } }, accountId: number) {
  const current = req.cookies.get(SESSION_COOKIE)?.value ?? "";
  await query("DELETE FROM admin_sessions WHERE account_id = $1 AND token_hash <> $2", [accountId, hashToken(current)]);
}

export async function startSession(account: { id: number; username: string; role: string }, extra: Record<string, unknown> = {}) {
  const token = randomBytes(32).toString("hex");
  await query("INSERT INTO admin_sessions (token_hash, account_id, expires_at) VALUES ($1, $2, now() + interval '8 hours')", [hashToken(token), account.id]);
  await query("DELETE FROM admin_sessions WHERE expires_at <= now()");
  await query("DELETE FROM admin_login_attempts WHERE account_key = $1 OR window_start < now() - interval '1 day'", [hashToken(account.username)]);
  const response = NextResponse.json({ success: true, user: { username: account.username, role: account.role }, ...extra });
  response.headers.set("Cache-Control", "no-store");
  response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict", path: "/", maxAge: SESSION_SECONDS });
  return response;
}

export async function loadAccount(accountId: number) {
  const result = await query("SELECT id, username, role, is_active FROM admin_accounts WHERE id = $1", [accountId]);
  const row = result.rows[0];
  if (!row || !row.is_active) throw new HttpError(401, "บัญชีนี้ไม่สามารถใช้งานได้");
  return { id: Number(row.id), username: String(row.username), role: String(row.role) };
}

export function jsonNoStore(body: unknown, init?: ResponseInit) {
  const response = NextResponse.json(body, init);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

/**
 * Step-up for sensitive changes: re-check the password AND (unless `codeRequired` is false) a fresh
 * authenticator code, throttled. A stolen session cookie alone can never pass this.
 */
export async function reauthenticate(account: { id: number; username: string }, password: unknown, code: unknown, codeRequired = true) {
  if (typeof password !== "string" || !password || password.length > 256 || (codeRequired && typeof code !== "string")) {
    throw new HttpError(401, codeRequired ? "กรุณายืนยันรหัสผ่านและ Authenticator code" : "กรุณายืนยันรหัสผ่าน");
  }
  await throttle(hashToken(`reauth:${account.username}`), 5, "ยืนยันผิดหลายครั้ง กรุณาลองใหม่ใน 15 นาที");
  const row = (await query("SELECT password_hash FROM admin_accounts WHERE id = $1", [account.id])).rows[0];
  const passwordOk = !!row && (await verifyPassword(password, String(row.password_hash)));
  const codeOk = passwordOk && (!codeRequired || (await verifyAccountTotp(account.id, String(code).trim())));
  if (!passwordOk || !codeOk) throw new HttpError(401, codeRequired ? "รหัสผ่านหรือ Authenticator code ไม่ถูกต้อง" : "รหัสผ่านไม่ถูกต้อง");
  await clearThrottle(hashToken(`reauth:${account.username}`));
}

/** Random initial password (80 bits). Shown once to the admin who creates/resets the account. */
export function generatePassword() { return randomCode(16); }

/** Issues a fresh one-time setup code for the account's first authenticator, replacing any older one. */
export async function issueSetupCode(accountId: number) {
  const code = generateSetupCode();
  await query("DELETE FROM admin_mfa_setup_codes WHERE account_id = $1", [accountId]);
  await query("INSERT INTO admin_mfa_setup_codes (code_hash, account_id, expires_at) VALUES ($1, $2, now() + ($3 || ' minutes')::interval)",
    [hashCode("setup", code), accountId, String(SETUP_CODE_MINUTES)]);
  return code;
}
/** Removes every authenticator-related secret and all sessions for an account. */
export async function wipeAccountMfa(accountId: number) {
  for (const table of ["admin_sessions", "admin_totp", "admin_recovery_codes", "admin_mfa_setup_codes", "admin_mfa_challenges"]) {
    await query(`DELETE FROM ${table} WHERE account_id = $1`, [accountId]);
  }
}

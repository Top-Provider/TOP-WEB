import { NextRequest } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { generatePassword, issueSetupCode, jsonNoStore, openEnrollment, reauthenticate, wipeAccountMfa, OPEN_ENROLLMENT_HOURS, SETUP_CODE_MINUTES } from "@/lib/mfa";
import { hashPassword } from "@/lib/password";

// Step-up for account management is the admin's password only: the authenticator code is asked at login (and when
// changing the authenticator itself), so a stolen session cookie still cannot manage accounts without the password.
const proof = { password: z.string().max(256) };
const username = z.string().trim().toLowerCase().max(254).regex(/^[a-z0-9][a-z0-9@._+-]{2,253}$/, "username ต้องเป็นอีเมลหรือตัวอักษร a-z ตัวเลข @ . _ + -");
const createBody = z.object({ username, role: z.enum(["admin", "hr"]), ...proof }).strict();
const patchBody = z.object({
  id: z.number().int().positive(),
  action: z.enum(["setup-code", "reset-2fa", "reset-password", "deactivate", "activate", "set-role"]),
  role: z.enum(["admin", "hr"]).optional(),
  ...proof,
}).strict().refine(value => value.action !== "set-role" || value.role, { message: "role required" });
const deleteBody = z.object({ id: z.number().int().positive(), ...proof }).strict();

async function assertAnotherActiveAdmin(excludeId: number) {
  const others = await query("SELECT count(*)::int AS n FROM admin_accounts WHERE role = 'admin' AND is_active AND id <> $1", [excludeId]);
  if (Number(others.rows[0].n) < 1) throw new HttpError(409, "ต้องเหลือแอดมินที่ใช้งานได้อย่างน้อย 1 คน");
}

/** Back-office accounts (admin/hr) with their 2FA state. Viewer accounts are not back-office users. */
export async function GET(req: NextRequest) {
  try {
    const me = await requireAdmin(req);
    const result = await query(`SELECT a.id, a.username, a.role, a.is_active, a.created_at,
        (t.account_id IS NOT NULL) AS has_2fa,
        (SELECT count(*)::int FROM admin_recovery_codes r WHERE r.account_id = a.id AND r.used_at IS NULL) AS recovery_left,
        EXISTS (SELECT 1 FROM admin_mfa_setup_codes c WHERE c.account_id = a.id AND c.used_at IS NULL AND c.expires_at > now()) AS setup_pending
      FROM admin_accounts a LEFT JOIN admin_totp t ON t.account_id = a.id
      WHERE a.role IN ('admin', 'hr') ORDER BY a.id`);
    return jsonNoStore({
      success: true, meId: me.id, setupCodeMinutes: SETUP_CODE_MINUTES, enrollmentHours: OPEN_ENROLLMENT_HOURS,
      accounts: result.rows.map(row => ({
        id: Number(row.id), username: String(row.username), role: String(row.role), is_active: Boolean(row.is_active), created_at: row.created_at,
        has_2fa: Boolean(row.has_2fa), recovery_left: Number(row.recovery_left), setup_pending: Boolean(row.setup_pending),
      })),
    });
  } catch (error) { return apiError(error); }
}

/** Creates an account with a generated password (returned once) and opens a short window to enroll 2FA at first login. */
export async function POST(req: NextRequest) {
  try {
    const me = await requireAdmin(req);
    const input = createBody.parse(await req.json());
    await reauthenticate(me, input.password, undefined, false);
    const password = generatePassword();
    let id: number;
    try {
      const created = await query("INSERT INTO admin_accounts (username, password_hash, role) VALUES ($1, $2, $3) RETURNING id", [input.username, await hashPassword(password), input.role]);
      id = Number(created.rows[0].id);
    } catch (error) {
      if ((error as { code?: string }).code === "23505") throw new HttpError(409, "มี username นี้อยู่แล้ว");
      throw error;
    }
    await openEnrollment(id);
    await audit(req, { actor: me, action: "account.create", target: input.username, detail: { role: input.role } });
    return jsonNoStore({ success: true, username: input.username, password, enrollmentHours: OPEN_ENROLLMENT_HOURS }, { status: 201 });
  } catch (error) { return apiError(error); }
}

export async function PATCH(req: NextRequest) {
  try {
    const me = await requireAdmin(req);
    const input = patchBody.parse(await req.json());
    await reauthenticate(me, input.password, undefined, false);
    const target = (await query("SELECT id, username, role, is_active FROM admin_accounts WHERE id = $1 AND role IN ('admin', 'hr')", [input.id])).rows[0];
    if (!target) throw new HttpError(404, "ไม่พบบัญชี");
    const isSelf = Number(target.id) === me.id;
    if (isSelf && input.action !== "setup-code") throw new HttpError(409, "ไม่สามารถทำรายการนี้กับบัญชีของตัวเองได้");
    if (target.role === "admin" && target.is_active && (input.action === "deactivate" || (input.action === "set-role" && input.role !== "admin"))) {
      await assertAnotherActiveAdmin(input.id);
    }
    if (input.action !== "activate" && input.action !== "deactivate" && !target.is_active) throw new HttpError(409, "บัญชีนี้ถูกปิดอยู่ เปิดใช้งานก่อน");
    const logged = () => audit(req, { actor: me, action: `account.${input.action}`, target: String(target.username), detail: input.role ? { role: input.role } : undefined });
    switch (input.action) {
      case "set-role":
        await query("UPDATE admin_accounts SET role = $1 WHERE id = $2", [input.role, input.id]);
        await logged();
        return jsonNoStore({ success: true });
      case "deactivate":
        await query("UPDATE admin_accounts SET is_active = false WHERE id = $1", [input.id]);
        await wipeAccountMfa(input.id);
        await logged();
        return jsonNoStore({ success: true });
      case "activate":
        // Re-enabled accounts have no authenticator: they must enroll again with a new setup code.
        await query("UPDATE admin_accounts SET is_active = true WHERE id = $1", [input.id]);
        await logged();
        return jsonNoStore({ success: true, setupCode: await issueSetupCode(input.id) });
      case "reset-2fa":
        await wipeAccountMfa(input.id);
        await logged();
        return jsonNoStore({ success: true, setupCode: await issueSetupCode(input.id) });
      case "reset-password": {
        const password = generatePassword();
        await query("UPDATE admin_accounts SET password_hash = $1 WHERE id = $2", [await hashPassword(password), input.id]);
        await query("DELETE FROM admin_sessions WHERE account_id = $1", [input.id]);
        await logged();
        return jsonNoStore({ success: true, password });
      }
      case "setup-code": {
        const enrolled = await query("SELECT 1 FROM admin_totp WHERE account_id = $1", [input.id]);
        if (enrolled.rows.length) throw new HttpError(409, "บัญชีนี้ตั้ง 2FA แล้ว ใช้ \"รีเซ็ต 2FA\" หากต้องตั้งใหม่");
        await logged();
        return jsonNoStore({ success: true, setupCode: await issueSetupCode(input.id) });
      }
    }
  } catch (error) { return apiError(error); }
}

/** Permanent removal. Prefer deactivating: accounts referenced by other data cannot be deleted. */
export async function DELETE(req: NextRequest) {
  try {
    const me = await requireAdmin(req);
    const input = deleteBody.parse(await req.json());
    await reauthenticate(me, input.password, undefined, false);
    const target = (await query("SELECT id, username, role, is_active FROM admin_accounts WHERE id = $1 AND role IN ('admin', 'hr')", [input.id])).rows[0];
    if (!target) throw new HttpError(404, "ไม่พบบัญชี");
    if (Number(target.id) === me.id) throw new HttpError(409, "ไม่สามารถลบบัญชีของตัวเองได้");
    if (target.role === "admin" && target.is_active) await assertAnotherActiveAdmin(input.id);
    try { await query("DELETE FROM admin_accounts WHERE id = $1", [input.id]); }
    catch (error) {
      if ((error as { code?: string }).code === "23503") throw new HttpError(409, "ลบไม่ได้เพราะมีข้อมูลอื่นอ้างอิงบัญชีนี้ ให้ใช้ปิดการใช้งานแทน");
      throw error;
    }
    await audit(req, { actor: me, action: "account.delete", target: String(target.username) });
    return jsonNoStore({ success: true });
  } catch (error) { return apiError(error); }
}

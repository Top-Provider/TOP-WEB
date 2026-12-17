import { randomInt } from "node:crypto";
import { query } from "@/lib/db";

export interface AuditEvent {
  actor?: { id: number; username: string } | null;
  action: string;
  target?: string | null;
  /** Small, non-secret context only (role, method). Never put passwords, codes or tokens here. */
  detail?: Record<string, unknown>;
}

/** Client IP only when a trusted reverse-proxy header is configured (same rule as login throttling). */
export function clientIpOf(req: Request): string | null {
  const header = process.env.TRUSTED_IP_HEADER?.trim().toLowerCase();
  const value = header ? req.headers.get(header)?.split(",")[0]?.trim() : "";
  return value ? value.slice(0, 64) : null;
}

/** Best-effort: an audit failure is logged but never blocks the operation being audited. */
export async function audit(req: Request, event: AuditEvent) {
  try {
    await query(`INSERT INTO admin_audit_log (actor_id, actor_username, action, target, detail, ip) VALUES ($1, $2, $3, $4, $5, $6)`, [
      event.actor?.id ?? null, event.actor?.username?.slice(0, 254) ?? null, event.action.slice(0, 64),
      event.target?.slice(0, 254) ?? null, event.detail ? JSON.stringify(event.detail) : null, clientIpOf(req),
    ]);
    if (randomInt(100) === 0) await query("DELETE FROM admin_audit_log WHERE at < now() - interval '365 days'");
  } catch (error) { console.error("[audit]", error); }
}

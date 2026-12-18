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

export type ContentAction = "create" | "update" | "upsert" | "delete";
type AuditRecord = Record<string, unknown>;

function text(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : "";
}

/** A human-readable name for a row (person, product, job...) so the log says what was touched, not just an id. */
export function recordLabel(row: AuditRecord | null | undefined): string | undefined {
  if (!row) return undefined;
  const person = [text(row.first_name_th), text(row.last_name_th)].filter(Boolean).join(" ")
    || [text(row.first_name_en), text(row.last_name_en)].filter(Boolean).join(" ");
  const label = text(row.name) || text(row.title) || text(row.label) || person || text(row.value);
  return label ? label.slice(0, 120) : undefined;
}

/**
 * Records who created, changed or deleted website content. Only ids and a short name are stored:
 * never field values, which can be large (base64 images) or personal (phone, email).
 */
export async function auditContent(req: Request, actor: { id: number; username: string }, action: ContentAction, table: string, records: AuditRecord[]) {
  const ids = records.map((row) => row.id).filter((id) => id !== undefined && id !== null).map(String);
  const name = records.length === 1 ? recordLabel(records[0]) : undefined;
  const detail: Record<string, unknown> = {};
  if (name) detail.name = name;
  if (records.length > 1) {
    detail.count = records.length;
    if (ids.length) detail.ids = ids.slice(0, 20).join(",") + (ids.length > 20 ? ",..." : "");
  }
  await audit(req, {
    actor, action: `content.${action}`,
    target: ids.length === 1 ? `${table}#${ids[0]}` : table,
    detail: Object.keys(detail).length ? detail : undefined,
  });
}

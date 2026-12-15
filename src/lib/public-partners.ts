import { query } from "./db";

export interface PublicPartner {
  partnerId: number;
  partnerName: string;
  logoUrl: string | null;
}

let partnersTableReady: Promise<void> | null = null;

/**
 * Ensures the TB_PARTNERS table exists before any read or write.
 */
export async function ensurePartnersTable(): Promise<void> {
  if (!partnersTableReady) {
    partnersTableReady = query(
      `CREATE TABLE IF NOT EXISTS public."TB_PARTNERS" (
         id SERIAL PRIMARY KEY,
         name VARCHAR(300) NOT NULL,
         logo_url TEXT,
         is_active BOOLEAN NOT NULL DEFAULT true,
         created_at TIMESTAMPTZ NOT NULL DEFAULT now()
       )`
    )
      .then(() => undefined)
      .catch((err) => {
        partnersTableReady = null;
        throw err;
      });
  }
  return partnersTableReady;
}

/**
 * Lists active partners for the public site, converting inline data URIs to /api/partner-image/[id].
 * Never runs DDL on public page loads so home SSR cannot block on schema locks.
 */
export async function listPublicPartners(): Promise<PublicPartner[]> {
  try {
    const result = await query(
      `SELECT id, name,
         CASE
           WHEN logo_url LIKE 'data:%' THEN '/api/partner-image/' || id || '?v=' || substr(md5(logo_url), 1, 8)
           ELSE logo_url
         END AS logo_url
       FROM public."TB_PARTNERS"
       WHERE is_active = true
       ORDER BY id ASC`
    );
    return (result.rows as Array<{ id: number | string; name: string; logo_url: string | null }>).map(
      (row) => ({
        partnerId: Number(row.id),
        partnerName: String(row.name || ""),
        logoUrl: row.logo_url || null,
      })
    );
  } catch (err) {
    const code = typeof err === "object" && err && "code" in err ? String((err as { code?: unknown }).code) : "";
    if (code === "42P01" || code === "42501") {
      return [];
    }
    throw err;
  }
}

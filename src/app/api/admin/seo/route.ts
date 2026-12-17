import { NextRequest } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { jsonNoStore } from "@/lib/mfa";
import { CUSTOM_PATH, findSeoPage, listSeoOverrides, SEO_PAGES } from "@/lib/seo";

const text = (max: number) => z.string().trim().max(max).default("");
const fields = {
  title: text(120), description: text(320), keywords: text(300),
  // A site path (/images/x.jpg) or an https URL only: never javascript:/data: or plain http.
  ogImage: text(500).refine((v) => v === "" || /^(\/(?!\/)|https:\/\/)/.test(v), "ลิงก์รูปต้องขึ้นต้นด้วย / หรือ https://"),
  noIndex: z.boolean().default(false),
};
const putBody = z.object({
  path: z.string().max(200),
  // Custom entries (pages not in the built-in list) carry their own name; `isNew` makes the call a create.
  label: z.string().trim().min(1).max(80).optional(), isNew: z.boolean().optional(),
  ...fields,
}).strict();
const deleteBody = z.object({ path: z.string().max(200) }).strict();
const saved = ["title", "description", "keywords", "ogImage"] as const;

/** Built-in pages plus the entries admins added. */
export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const overrides = await listSeoOverrides();
    const view = (path: string, label: string, defaults: { title: string; description: string; keywords: string; image: string }, custom: boolean) => {
      const o = overrides.get(path);
      return { path, label, custom, defaults, override: o ? { title: o.title ?? "", description: o.description ?? "", keywords: o.keywords ?? "", ogImage: o.og_image ?? "", noIndex: o.no_index } : null };
    };
    const builtIn = SEO_PAGES.map((page) => view(page.path, page.label, { title: page.title, description: page.description, keywords: page.keywords ?? "", image: page.image ?? "" }, false));
    const custom = [...overrides.values()].filter((o) => o.is_custom).map((o) => view(o.path, o.label || o.path, { title: "", description: "", keywords: "", image: "" }, true));
    return jsonNoStore({ success: true, pages: [...builtIn, ...custom] });
  } catch (error) { return apiError(error); }
}

/**
 * Saves an entry. Built-in page: saving only empty fields (indexing on) removes the override (= defaults).
 * Custom entry: needs a label; `isNew` creates it (409 if the path is already taken).
 */
export async function PUT(req: NextRequest) {
  try {
    const me = await requireAdmin(req);
    const input = putBody.parse(await req.json());
    const builtIn = !!findSeoPage(input.path);
    const values = [input.title || null, input.description || null, input.keywords || null, input.ogImage || null, input.noIndex, me.username];
    if (builtIn) {
      if (input.isNew || input.label) throw new HttpError(409, "หน้านี้มีอยู่ในรายการอยู่แล้ว ให้กดแก้ไข");
      if (!saved.some((key) => input[key]) && !input.noIndex) await query("DELETE FROM seo_pages WHERE path = $1", [input.path]);
      else await query(`INSERT INTO seo_pages (path, title, description, keywords, og_image, no_index, updated_by) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (path) DO UPDATE SET title = $2, description = $3, keywords = $4, og_image = $5, no_index = $6, updated_at = now(), updated_by = $7`, [input.path, ...values]);
    } else {
      if (!CUSTOM_PATH.test(input.path) || input.path.length > 200) throw new HttpError(400, "ที่อยู่หน้าไม่ถูกต้อง ต้องขึ้นต้นด้วย / ใช้ได้เฉพาะตัวอักษร ตัวเลข - _ / และห้ามเป็น /admin หรือ /api");
      const existing = await query("SELECT is_custom FROM seo_pages WHERE path = $1", [input.path]);
      if (input.isNew) {
        if (existing.rows.length) throw new HttpError(409, "มีที่อยู่หน้านี้อยู่แล้ว");
        if (!input.label) throw new HttpError(400, "กรุณาใส่ชื่อหน้า");
      } else if (!existing.rows[0]?.is_custom) throw new HttpError(404, "ไม่พบรายการนี้");
      await query(`INSERT INTO seo_pages (path, title, description, keywords, og_image, no_index, updated_by, label, is_custom) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
        ON CONFLICT (path) DO UPDATE SET title = $2, description = $3, keywords = $4, og_image = $5, no_index = $6, updated_at = now(), updated_by = $7, label = COALESCE($8, seo_pages.label)`,
      [input.path, ...values, input.label ?? null]);
    }
    await audit(req, { actor: me, action: input.isNew ? "seo.create" : "seo.update", target: input.path });
    return jsonNoStore({ success: true });
  } catch (error) { return apiError(error); }
}

/** Built-in page: back to the defaults. Custom entry: removed. */
export async function DELETE(req: NextRequest) {
  try {
    const me = await requireAdmin(req);
    const input = deleteBody.parse(await req.json());
    const builtIn = !!findSeoPage(input.path);
    const result = await query("DELETE FROM seo_pages WHERE path = $1 AND ($2 OR is_custom) RETURNING path", [input.path, builtIn]);
    if (!builtIn && !result.rows.length) throw new HttpError(404, "ไม่พบรายการนี้");
    await audit(req, { actor: me, action: builtIn ? "seo.reset" : "seo.delete", target: input.path });
    return jsonNoStore({ success: true });
  } catch (error) { return apiError(error); }
}

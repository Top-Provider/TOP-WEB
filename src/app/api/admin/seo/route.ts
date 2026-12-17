import { NextRequest } from "next/server";
import { z } from "zod";
import { query } from "@/lib/db";
import { audit } from "@/lib/audit";
import { requireAdmin } from "@/lib/admin-auth";
import { apiError, HttpError } from "@/lib/api-error";
import { jsonNoStore } from "@/lib/mfa";
import { findSeoPage, listSeoOverrides, SEO_PAGES } from "@/lib/seo";

const text = (max: number) => z.string().trim().max(max).default("");
const putBody = z.object({
  path: z.string().max(200),
  title: text(120), description: text(320), keywords: text(300),
  // A site path (/images/x.jpg) or an https URL only: never javascript:/data: or plain http.
  ogImage: text(500).refine((v) => v === "" || /^(\/(?!\/)|https:\/\/)/.test(v), "ลิงก์รูปต้องขึ้นต้นด้วย / หรือ https://"),
  noIndex: z.boolean().default(false),
}).strict();
const deleteBody = z.object({ path: z.string().max(200) }).strict();

function knownPath(path: string) {
  if (!findSeoPage(path)) throw new HttpError(404, "ไม่พบหน้านี้ในรายการ SEO");
}

/** Every editable page with its code defaults and any saved override. */
export async function GET(req: NextRequest) {
  try {
    await requireAdmin(req);
    const overrides = await listSeoOverrides();
    return jsonNoStore({
      success: true,
      pages: SEO_PAGES.map((page) => {
        const o = overrides.get(page.path);
        return {
          path: page.path, label: page.label, defaults: { title: page.title, description: page.description, image: page.image ?? "" },
          override: o ? { title: o.title ?? "", description: o.description ?? "", keywords: o.keywords ?? "", ogImage: o.og_image ?? "", noIndex: o.no_index } : null,
        };
      }),
    });
  } catch (error) { return apiError(error); }
}

/** Saves an override. Saving only empty fields (and indexing on) removes it, i.e. back to the defaults. */
export async function PUT(req: NextRequest) {
  try {
    const me = await requireAdmin(req);
    const input = putBody.parse(await req.json());
    knownPath(input.path);
    if (!input.title && !input.description && !input.keywords && !input.ogImage && !input.noIndex) {
      await query("DELETE FROM seo_pages WHERE path = $1", [input.path]);
    } else {
      await query(`INSERT INTO seo_pages (path, title, description, keywords, og_image, no_index, updated_by) VALUES ($1, $2, $3, $4, $5, $6, $7)
        ON CONFLICT (path) DO UPDATE SET title = $2, description = $3, keywords = $4, og_image = $5, no_index = $6, updated_at = now(), updated_by = $7`,
      [input.path, input.title || null, input.description || null, input.keywords || null, input.ogImage || null, input.noIndex, me.username]);
    }
    await audit(req, { actor: me, action: "seo.update", target: input.path });
    return jsonNoStore({ success: true });
  } catch (error) { return apiError(error); }
}

export async function DELETE(req: NextRequest) {
  try {
    const me = await requireAdmin(req);
    const input = deleteBody.parse(await req.json());
    knownPath(input.path);
    await query("DELETE FROM seo_pages WHERE path = $1", [input.path]);
    await audit(req, { actor: me, action: "seo.reset", target: input.path });
    return jsonNoStore({ success: true });
  } catch (error) { return apiError(error); }
}

import type { Metadata } from "next";
import { query } from "@/lib/db";
import { STATIC_SOFTWARE_SOLUTIONS } from "@/lib/software-programs";

const SUFFIX = "TOP PROVIDER SYSTEM GROUP";
const FALLBACK_IMAGE = "/images/Top Office.jpg";

export interface SeoPageDef { path: string; label: string; title: string; description: string; image?: string; canonical?: string }
export interface SeoOverride { path: string; title: string | null; description: string | null; keywords: string | null; og_image: string | null; no_index: boolean; label?: string | null; is_custom?: boolean }

/** Every public page whose SEO can be edited. The values here are the defaults used when no override is saved. */
export const SEO_PAGES: SeoPageDef[] = [
  { path: "/", label: "หน้าแรก", title: "TOP PROVIDER | Software Engineered for Speed and Scale", description: "TOP PROVIDER SYSTEM CO., LTD. - Enterprise Software Engineering, Cloud Platforms, and Modern Digital Systems." },
  { path: "/solutions/software", label: "Software Solution (หน้ารวม)", title: `Software Solution | ${SUFFIX}`, canonical: `/solutions/software/${STATIC_SOFTWARE_SOLUTIONS[0]?.id ?? ""}`,
    description: "โซลูชันซอฟต์แวร์บริหารจัดการโรงพยาบาลและระบบเบิกจ่ายค่ารักษาพยาบาลอัจฉริยะ (Vitanix Claim, Panacea Plus HIS, Smart Queue, EMR)" },
  ...STATIC_SOFTWARE_SOLUTIONS.map((p): SeoPageDef => ({ path: `/solutions/software/${p.id}`, label: `โปรแกรม: ${p.name}`, title: `${p.name} | ${SUFFIX}`, description: p.shortDesc, image: p.coverImage || undefined })),
  { path: "/solutions/hardware", label: "Hardware Solution", title: `Hardware Solution | ${SUFFIX}`,
    description: "ศูนย์รวมอุปกรณ์ฮาร์ดแวร์ทางการแพทย์และไอทีระดับองค์กร (Handheld Barcode Scanner, Barcode Scanner, All-in-One PC, Scanner ความเร็วสูง, UPS, Display, Projector) พร้อม Datasheet และ TOR" },
  { path: "/solutions/network", label: "Network Solution", title: `Network Solution | ${SUFFIX}`, description: "โซลูชันเครือข่ายและระบบ Network สำหรับโรงพยาบาลและองค์กร" },
  { path: "/solutions/printing", label: "Printing Solution", title: `Printing Solution | ${SUFFIX}`, description: "โซลูชันเครื่องพิมพ์และบริการงานพิมพ์สำหรับโรงพยาบาลและองค์กร" },
  { path: "/service-solution", label: "Service Solution", title: `Service Solution | ${SUFFIX}`, description: "ภาพรวมกระบวนการให้บริการ CS สำหรับโรงพยาบาล ตั้งแต่การรับแจ้ง การให้บริการนอกสถานที่ ไปจนถึงการบำรุงรักษาเชิงป้องกัน" },
  { path: "/products", label: "สินค้า (Printers & Supplies)", title: `ศูนย์รวมเครื่องพิมพ์ & วัสดุสิ้นเปลือง (Printers & Supplies) | ${SUFFIX}`,
    description: "ศูนย์รวมเครื่องพิมพ์คุณภาพสูง หมึกพิมพ์ ริบบอนบาร์โค้ด และวัสดุสิ้นเปลืองทางการแพทย์สำหรับโรงพยาบาลและองค์กร พร้อมสเปกและเอกสาร Datasheet / TOR" },
  { path: "/activities", label: "กิจกรรมบริษัท", title: `Company Activities & Events | ${SUFFIX}`, description: "รวมภาพกิจกรรม งานสัมมนา เวิร์กช็อป และช่วงเวลาสำคัญของทีมและพันธมิตร บริษัท ท็อป โปรไวเดอร์ ซิสเต็ม กรุ๊ป จำกัด" },
  { path: "/jobs", label: "รับสมัครงาน", title: `Jobs | ${SUFFIX}`, description: "ร่วมงานกับ บริษัท ท็อป โปรไวเดอร์ ซิสเท็ม กรุ๊ป จำกัด ตำแหน่งงานที่เปิดรับ สมัครงานออนไลน์ และดาวน์โหลดเอกสารสมัครงาน" },
];

export const findSeoPage = (path: string) => SEO_PAGES.find((page) => page.path === path);

/** Where an admin may add their own SEO entry: a normal site path, never the back office or API. */
export const CUSTOM_PATH = /^\/(?!admin(\/|$)|api(\/|$))[A-Za-z0-9\-_/]+$/;
export const customDef = (path: string, label: string): SeoPageDef => ({ path, label, title: `${label} | ${SUFFIX}`, description: "" });

/** Saved overrides by path. Never throws: without a database (or before the migration) pages simply use the defaults. */
export async function listSeoOverrides(): Promise<Map<string, SeoOverride>> {
  try {
    const result = await query("SELECT path, title, description, keywords, og_image, no_index, label, is_custom FROM seo_pages");
    return new Map(result.rows.map((row) => [String(row.path), row as SeoOverride]));
  } catch { return new Map(); }
}

const clean = (value: string | null | undefined) => (value && value.trim() ? value.trim() : undefined);

/** Pure merge of defaults and an optional override into Next.js metadata. */
export function buildSeoMetadata(def: SeoPageDef, override?: SeoOverride | null): Metadata {
  const title = clean(override?.title) ?? def.title;
  const description = clean(override?.description) ?? def.description;
  const keywords = clean(override?.keywords)?.split(",").map((k) => k.trim()).filter(Boolean);
  const image = clean(override?.og_image) ?? def.image ?? FALLBACK_IMAGE;
  return {
    title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: def.canonical ?? def.path },
    ...(override?.no_index ? { robots: { index: false, follow: false } } : {}),
    openGraph: { title, description, url: def.path, siteName: "TOP PROVIDER SYSTEM", locale: "th_TH", type: "website", images: [{ url: image, alt: title }] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** Metadata for a registered public page: code defaults, overridden by what an admin saved in /admin/seo. */
export async function seoMetadata(path: string): Promise<Metadata> {
  let override: SeoOverride | null = null;
  try {
    const result = await query("SELECT path, title, description, keywords, og_image, no_index, label, is_custom FROM seo_pages WHERE path = $1", [path]);
    override = (result.rows[0] as SeoOverride | undefined) ?? null;
  } catch { /* defaults */ }
  const def = findSeoPage(path) ?? (override?.is_custom ? customDef(path, override.label || path) : undefined);
  if (!def) return {};
  return buildSeoMetadata(def, override);
}

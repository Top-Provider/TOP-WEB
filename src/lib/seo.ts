import type { Metadata } from "next";
import { query } from "@/lib/db";
import { STATIC_SOFTWARE_SOLUTIONS } from "@/lib/software-programs";

const SUFFIX = "TOP PROVIDER SYSTEM GROUP";
const BRAND_KEYWORDS = "TOP PROVIDER, ท็อป โปรไวเดอร์ ซิสเต็ม กรุ๊ป";

/** Default keywords per page (brand first, then the topic). Admins can replace them in /admin/seo. */
const KEYWORDS: Record<string, string> = {
  "/": `${BRAND_KEYWORDS}, ซอฟต์แวร์โรงพยาบาล, ระบบ HIS, ระบบเบิกจ่ายค่ารักษาพยาบาล, อุปกรณ์ไอทีโรงพยาบาล, Hospital IT Solution`,
  "/solutions/software": `${BRAND_KEYWORDS}, ซอฟต์แวร์โรงพยาบาล, Hospital Software, ระบบ HIS, ระบบเบิกจ่าย, EMR`,
  "/solutions/hardware": `${BRAND_KEYWORDS}, ฮาร์ดแวร์โรงพยาบาล, Barcode Scanner, All-in-One PC, UPS, Projector, อุปกรณ์ไอที`,
  "/solutions/network": `${BRAND_KEYWORDS}, ระบบเครือข่าย, Network Solution, Wi-Fi โรงพยาบาล, อุปกรณ์เครือข่าย`,
  "/solutions/printing": `${BRAND_KEYWORDS}, เครื่องพิมพ์, Printing Solution, เครื่องพิมพ์บาร์โค้ด, ริบบอน, หมึกพิมพ์`,
  "/service-solution": `${BRAND_KEYWORDS}, บริการหลังการขาย, Service Solution, ซ่อมบำรุงไอที, บำรุงรักษาเชิงป้องกัน, CS โรงพยาบาล`,
  "/products": `${BRAND_KEYWORDS}, เครื่องพิมพ์, หมึกพิมพ์, ริบบอนบาร์โค้ด, วัสดุสิ้นเปลืองทางการแพทย์, Datasheet, TOR`,
  "/activities": `${BRAND_KEYWORDS}, กิจกรรมบริษัท, งานสัมมนา, เวิร์กช็อป, ข่าวสาร`,
  "/jobs": `${BRAND_KEYWORDS}, สมัครงาน, ร่วมงานกับเรา, ตำแหน่งงานว่าง, งานไอที`,
};
const PROGRAM_KEYWORDS: Record<string, string> = {
  "vitanix-claim": "Panacea Claim, ระบบเบิกจ่ายค่ารักษาพยาบาล, ตรวจสอบสิทธิ, Claim โรงพยาบาล, e-Claim",
  "panacea-plus-his": "Panacea Plus HIS, ระบบสารสนเทศโรงพยาบาล, Hospital Information System, HIS, ระบบบริหารโรงพยาบาล",
  "emr-smart-document": "EMR Smart Document, เวชระเบียนอิเล็กทรอนิกส์, EMR, Paperless, เอกสารผู้ป่วยดิจิทัล",
  "back-office-sap-erp": "Back Office, SAP, ERP, ระบบบริหารทรัพยากรองค์กร, ระบบบัญชีโรงพยาบาล",
  "ipd-round-ward": "IPD Round Ward, ระบบเยี่ยมไข้, ผู้ป่วยใน, Ward Round, โรงพยาบาล",
  "smart-appointment-online": "Smart Appointment, ระบบนัดหมายออนไลน์, จองคิวโรงพยาบาล, นัดหมายแพทย์",
  "smart-appointment-mobile-management": "Smart Appointment Mobile, ระบบจัดการนัดหมายบนมือถือ, จองคิว, โรงพยาบาล",
  "mobile-tracking-management": "Mobile Tracking, ระบบติดตามบนมือถือ, ติดตามงาน, Mobile Management",
  "cms": "CMS, ระบบจัดการเนื้อหา, Content Management System, เว็บไซต์โรงพยาบาล",
  "e-learning": "E-learning, ระบบเรียนออนไลน์, อบรมบุคลากร, Learning Management System",
  "health-scheduling": "Health Scheduling, ระบบนัดหมายสุขภาพ, จัดตารางตรวจสุขภาพ, นัดหมายแพทย์",
};
const FALLBACK_IMAGE = "/images/Top Office.jpg";

export interface SeoPageDef { path: string; label: string; title: string; description: string; keywords?: string; image?: string; canonical?: string }
export interface SeoOverride { path: string; title: string | null; description: string | null; keywords: string | null; og_image: string | null; no_index: boolean; label?: string | null; is_custom?: boolean }

/** Every public page whose SEO can be edited. The values here are the defaults used when no override is saved. */
export const SEO_PAGES: SeoPageDef[] = [
  { path: "/", label: "หน้าแรก", title: `ระบบบริหารโรงพยาบาล (HIS) และโซลูชันไอทีครบวงจร | ${SUFFIX}`, description: "บริษัท ท็อป โปรไวเดอร์ ซิสเต็ม กรุ๊ป จำกัด ผู้พัฒนาระบบบริหารโรงพยาบาล Panacea Plus (HIS), ระบบเบิกจ่ายค่ารักษาพยาบาล, EMR พร้อมเครื่องพิมพ์ ฮาร์ดแวร์ เครือข่าย และบริการดูแลหลังการขายสำหรับโรงพยาบาลและองค์กร", keywords: KEYWORDS["/"] },
  { path: "/solutions/software", label: "Software Solution (หน้ารวม)", title: `Software Solution | ${SUFFIX}`, canonical: `/solutions/software/${STATIC_SOFTWARE_SOLUTIONS[0]?.id ?? ""}`,
    description: "โซลูชันซอฟต์แวร์บริหารจัดการโรงพยาบาลและระบบเบิกจ่ายค่ารักษาพยาบาลอัจฉริยะ (Vitanix Claim, Panacea Plus HIS, Smart Queue, EMR)" },
  ...STATIC_SOFTWARE_SOLUTIONS.map((p): SeoPageDef => ({ path: `/solutions/software/${p.id}`, label: `โปรแกรม: ${p.name}`, title: `${p.name} | ${SUFFIX}`, description: p.shortDesc, keywords: `${BRAND_KEYWORDS}, ${PROGRAM_KEYWORDS[p.id] ?? `${p.name}, ${p.subCategory}`}`, image: p.coverImage || undefined })),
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

for (const page of SEO_PAGES) page.keywords ??= KEYWORDS[page.path];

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
  const keywords = (clean(override?.keywords) ?? def.keywords)?.split(",").map((k) => k.trim()).filter(Boolean);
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

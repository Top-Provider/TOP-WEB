import type { ProgramItem } from "@/components/software-solution-view";

export type DetailKey =
  | "vitanix"
  | "his"
  | "sap-erp"
  | "ipd-round-ward"
  | "emr-smart-document"
  | "mobile-tracking"
  | "mobile-app"
  | "smart-appointment"
  | "health-scheduling"
  | "cms"
  | "e-learning";

/** Known program ids -> detail page. Preferred over name matching, so renaming a program cannot break its page. */
const DETAIL_KEY_BY_ID: Record<string, DetailKey> = {
  "vitanix-claim": "vitanix",
  "panacea-plus-his": "his",
  "back-office-sap-erp": "sap-erp",
  "ipd-round-ward": "ipd-round-ward",
  "emr-smart-document": "emr-smart-document",
  "mobile-tracking-management": "mobile-tracking",
  "smart-appointment-mobile-management": "mobile-app",
  "smart-appointment-online": "smart-appointment",
  "health-scheduling": "health-scheduling",
  cms: "cms",
  "e-learning": "e-learning",
};

/** Name-based fallback for programs that come from the database with unknown ids. */
function detectByName(p: ProgramItem): DetailKey | null {
  const sub = p.subCategory || "";
  const client = p.clientSubtitle || "";
  const idName = `${p.id} ${p.name}`;
  if (/vitanix|claim/i.test(`${idName} ${sub} ${client}`)) return "vitanix";
  if (/\bhis\b/i.test(`${idName} ${sub} ${client}`) || p.name.toLowerCase().includes("panacea plus hospital solution")) return "his";
  if (/\bsap\b/i.test(`${idName} ${client}`)) return "sap-erp";
  if (/round\s*ward|\bipd\b/i.test(`${idName} ${client}`)) return "ipd-round-ward";
  if (/smart\s*document|document\s*management/i.test(`${idName} ${client}`)) return "emr-smart-document";
  if (/tracking|inventory\s*management/i.test(`${idName} ${sub}`)) return "mobile-tracking";
  if (/mobile\s*(management|application)/i.test(`${idName} ${sub}`)) return "mobile-app";
  if (/smart\s*appointment/i.test(`${idName} ${client}`)) return "smart-appointment";
  if (/health\s*scheduling|scheduling\s*system/i.test(`${idName} ${sub}`)) return "health-scheduling";
  if (/\bcms\b|crisis.*management/i.test(`${idName} ${sub}`)) return "cms";
  if (/e-?learning/i.test(`${idName} ${sub}`)) return "e-learning";
  return null;
}

export function detectDetailKey(program: ProgramItem | null | undefined): DetailKey | null {
  if (!program) return null;
  return DETAIL_KEY_BY_ID[program.id] ?? detectByName(program);
}

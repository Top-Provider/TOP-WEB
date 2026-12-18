import React from "react";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ArchitectureCard, ModuleCard, Outcome, RelatedSolution } from "@/lib/software-program-content";

export const SAMPLE_TEMPLATES = [
  {
    id: "vitanix-claim",
    name: "Vitanix Claim",
    category: "Hospital Claim",
    subCategory: "Healthcare Solution",
    shortDesc: "ระบบบริหารจัดการและเบิกจ่ายค่ารักษาพยาบาลอัตโนมัติ เชื่อมต่อข้อมูลสิทธิการรักษาและประกันภัยครบวงจร ช่วยลดขั้นตอนการตรวจสอบเอกสารและเพิ่มความแม่นยำในการเคลม",
    fullDesc: "Vitanix Claim ระบบบริหารจัดการและเบิกจ่ายค่ารักษาพยาบาลอัจฉริยะสำหรับโรงพยาบาลและสถานพยาบาลระดับองค์กร ช่วยให้การเคลมสิทธิการรักษาพยาบาล (e-Claim, ประกันสุขภาพ, สิทธิราชการ) เป็นไปอย่างถูกต้อง แม่นยำ และรวดเร็ว พร้อมระบบ Pre-audit ตรวจสอบความถูกต้องของเวชระเบียนและเอกสารก่อนส่งเคลม ลดอัตราการถูกปฏิเสธเคลมได้อย่างมีนัยสำคัญ",
    coverImage: "/assets/vitanix-claim.png",
    videoUrl: "https://www.youtube.com/embed/TNXBrlFZ5ps?autoplay=1&mute=1&playsinline=1&rel=0&start=1",
    features: [
      "Real-time Validation for OP-CR, PPFS & Fund Rules",
      "Seamless HIS & Insurer Policy Integration",
      "Automated ICD-10 & ICD-9 Coding Check",
      "Business Intelligence & Denial Analytics",
    ],
    metricLabel: "ความแม่นยำในการส่งข้อมูลเคลม",
    metricValue: "99.8%",
    feature1Badge: "PRE-AUDIT & VALIDATION SYSTEM",
    feature1Title: "Automated Healthcare Claim Validation & Pre-Audit System",
    feature1Desc: "ระบบช่วยตรวจสอบความถูกต้องของเวชระเบียนและเงื่อนไขกองทุนสุขภาพภาครัฐและเอกชนล่วงหน้า (Pre-audit) ตรวจสอบความถูกต้องของรหัสโรค ICD-10, ICD-9-CM และสิทธิการรักษาแบบอัตโนมัติก่อนส่งเคลม",
    feature1Bullets: [
      "Real-time Validation for OP-CR, PPFS & Fund Rules",
      "Seamless HIS & Insurer Policy Integration",
      "Automated ICD-10 & ICD-9 Coding Check",
    ],
    feature1Image: "/assets/vitanix-claim.png",
    feature2Badge: "HOSPITAL FINANCIAL BENEFITS",
    feature2Title: "Why Hospital Financial Teams Choose Vitanix Claim?",
    feature2Desc: "ลดความเสี่ยงในการสูญเสียรายได้จากการเบิกจ่ายไม่ทันเวลาหรือถูกตัดสิทธิ์ ช่วยให้ฝ่ายการเงินและเวชระเบียนมองเห็นสถานะการเคลมและลูกหนี้ค่ารักษาพยาบาลแบบ Real-time",
    feature2Highlights: [
      { title: "ลดความผิดพลาดก่อนส่งเบิก", desc: "ตัดปัญหาการถูกปฏิเสธเคลมหรือถูกตัดสิทธิ์ซ้ำซ้อนด้วยกฎ Pre-Audit" },
      { title: "อัตราความสำเร็จ Pre-Audit สูง", desc: "เพิ่มโอกาสรับเงินชดเชยค่ารักษาพยาบาลเต็มจำนวนอย่างแม่นยำ" },
      { title: "ลดรอบระยะเวลาการเบิกจ่าย", desc: "เพิ่มกระแสเงินสดหมุนเวียน (Cash Flow) ให้โรงพยาบาลได้รวดเร็วขึ้น" },
    ],
    feature2Tags: ["Fund Management", "E-Claim Validation", "Real-Time Analytics"],
    feature2Image: "/assets/vitanix-claim.png",
  },
];

export interface ProgramFormState {
  name: string;
  category: string;
  subCategory: string;
  full_description: string;
  video_url: string;
  cover_image_url: string;
  is_active: boolean;

  // Feature Deep-Dive Section 1
  feature_1_badge: string;
  feature_1_title: string;
  feature_1_desc: string;
  feature_1_bullets: string;
  feature_1_image: string;

  // Feature Deep-Dive Section 2
  feature_2_badge: string;
  feature_2_title: string;
  feature_2_desc: string;
  feature_2_highlights: Outcome[];
  feature_2_tags: RelatedSolution[];
  feature_2_image: string;
  architecture_badge: string;
  architecture_title: string;
  architecture_description: string;
  architecture_image: string;
  architecture_cards: ArchitectureCard[];
  module_badge: string;
  module_title: string;
  module_description: string;
  module_cards: ModuleCard[];
}

export const defaultProgramState: ProgramFormState = {
  name: "",
  category: "Hospital Claim",
  subCategory: "Healthcare Solution",
  full_description: "",
  video_url: "",
  cover_image_url: "",
  is_active: true,

  // Feature 1
  feature_1_badge: "",
  feature_1_title: "",
  feature_1_desc: "",
  feature_1_bullets: "",
  feature_1_image: "",

  // Feature 2
  feature_2_badge: "",
  feature_2_title: "",
  feature_2_desc: "",
  feature_2_highlights: [],
  feature_2_tags: [],
  feature_2_image: "",
  architecture_badge: "",
  architecture_title: "",
  architecture_description: "",
  architecture_image: "",
  architecture_cards: [],
  module_badge: "",
  module_title: "",
  module_description: "",
  module_cards: [],
};

export const VITANIX_MODULE_CARD_ROWS = [
  "ตรวจสอบสิทธิ์ & Authen Code | Eligibility & Authentication • ตรวจสอบสิทธิการรักษาพยาบาลอัตโนมัติทุกสิทธิ • เชื่อมต่อระบบ NHSO Authen และออก Authen Code • รองรับการปิดสิทธิและยืนยันตัวตนผู้รับบริการอย่างแม่นยำ",
  "เบิกจ่ายครบทุกกองทุนหลัก | Multi-Fund e-Claim (UC • CGD • SSO) • สปสช. (UC): OP-Anywhere, OP-AE/UCEP, OP-Refer, PPFS, IPD (DRG/RW) และกองทุนเฉพาะทาง • กรมบัญชีกลาง: ส่งเบิกตรง OP/IP และระบบ CSCD / OCPA • ประกันสังคม (SSO): ส่งเบิกค่ารักษาและติดตามผลการอนุมัติครบวงจร",
  "Pre-Audit 16 แฟ้ม & จัดการเคสติด C | Validation & Reject Management • ตรวจสอบความครบถ้วนของข้อมูล 16 แฟ้มและเงื่อนไขกองทุนก่อนส่งเคลม • แจ้งเตือนรายการผิดพลาดและติดเงื่อนไข C กองทุนล่วงหน้า • บริหารจัดการการแก้ไขข้อมูล ส่งเคลมซ้ำ และยื่นอุทธรณ์อย่างเป็นระบบ",
  "ติดตาม REP / STM & BI Dashboard | Reimbursement Analytics & Reporting • แดชบอร์ดภาพรวมการเบิกจ่ายแบบ Real-time แยกตามกองทุนและแผนก • นำเข้าและกระทบยอดผลตอบกลับ REP / STM พร้อมติดตามยอดค้างรับ • ส่งออกรายงานสรุปผลการเบิกจ่ายเป็นไฟล์ Excel และ PDF ได้ทันที",
  "เชื่อมต่อ HIS & Catalog มาตรฐาน | HIS Integration & Catalog API • เชื่อมต่อและดึงข้อมูลการรักษาจากฐานข้อมูล HIS อัตโนมัติ • ซิงค์รหัสมาตรฐานผ่าน Drug Catalog API • ซิงค์รหัสตรวจทางห้องปฏิบัติการผ่าน Lab Catalog API ให้ตรงเกณฑ์กองทุน",
  "ประเมินเวชระเบียน (MRA) & ความปลอดภัย | MRA Support & Enterprise Security • สนับสนุนการตรวจสอบและประเมินคุณภาพเวชระเบียน (Medical Record Assessment) • กำหนดสิทธิ์ผู้ใช้งานตามบทบาทหน้าที่ (Role-Based Access Control) • บันทึก Audit Log การใช้งานครบถ้วน พร้อมระบบสำรองข้อมูลและความปลอดภัยระดับองค์กร",
].join("\n");

export const SOLUTION_GROUP_OPTIONS = [
  { value: "Healthcare Solution", label: "Healthcare Solution (โซลูชันทางการแพทย์และสาธารณสุข)" },
  { value: "Paperless Solution", label: "Paperless Solution (โซลูชันระบบองค์กรไร้กระดาษ)" },
  { value: "E-Learning Platform", label: "E-Learning Platform (แพลตฟอร์มการเรียนรู้ออนไลน์)" },
  { value: "Disaster & Incident CMS", label: "Disaster & Incident CMS (ระบบจัดการเหตุฉุกเฉินและสาธารณภัย)" },
  { value: "Enterprise Portal", label: "Enterprise Portal (พอร์ทัลบริการข้อมูลองค์กร)" },
];

export const PROGRAM_CATEGORY_OPTIONS = [
  { value: "Hospital Claim", label: "Hospital Claim (ระบบบริหารและเบิกจ่ายค่ารักษา)" },
  { value: "Smart IPD", label: "Smart IPD (ระบบบริหารจัดการผู้ป่วยในอัจฉริยะ)" },
  { value: "Smart Hospital", label: "Smart Hospital (ระบบบริหารโรงพยาบาลอัจฉริยะ)" },
  { value: "Public Health CMS", label: "Public Health CMS (ระบบสารสนเทศสุขภาพชุมชน/สาธารณสุข)" },
  { value: "Hospital HIS", label: "Hospital HIS (โปรแกรมบริหารจัดการโรงพยาบาลครบวงจร)" },
  { value: "Pharmacy & Stock", label: "Pharmacy & Stock (คลังยาและเวชภัณฑ์)" },
  { value: "Queue & Triage", label: "Queue & Triage (คัดกรองและคิวอัตโนมัติ)" },
  { value: "Medical Record (EMR)", label: "Medical Record / EMR (เวชระเบียน)" },
  { value: "Telemedicine", label: "Telemedicine (การแพทย์ทางไกล)" },
  { value: "Financial & Billing", label: "Financial & Billing (การเงินและบัญชี)" },
];

export const _FILTER_GROUP_OPTIONS = [
  { value: "all", label: "ทุกกลุ่มโซลูชัน (All Groups)" },
  ...SOLUTION_GROUP_OPTIONS,
];

export const _FILTER_CATEGORY_OPTIONS = [
  { value: "all", label: "ทุกหมวดหมู่ซอฟต์แวร์ (All Categories)" },
  ...PROGRAM_CATEGORY_OPTIONS,
];

export const PROGRAM_COLUMNS = { category: "program_code", subCategory: "client_subtitle" } as const;

export function ProgramField({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700">{label}</label>
      {children}
    </div>
  );
}

export interface ProgramItemData {
  id: number;
  name: string;
  category: string;
  subCategory: string;
  shortDesc: string;
  fullDesc: string;
  videoUrl: string;
  coverImage: string;
  isActive: boolean;
  feature1Badge: string;
  feature1Title: string;
  feature1Desc: string;
  feature1Bullets: string;
  feature1Image: string;
  feature2Badge: string;
  feature2Title: string;
  feature2Desc: string;
  feature2Highlights: Outcome[];
  feature2Tags: RelatedSolution[];
  feature2Image: string;
  architectureBadge: string;
  architectureTitle: string;
  architectureDescription: string;
  architectureImage: string;
  architectureCards: ArchitectureCard[];
  moduleBadge: string;
  moduleTitle: string;
  moduleDescription: string;
  moduleCards: ModuleCard[];
}

export function ProgramRows<T extends Record<keyof T, string>>({ id, label, count, rows, empty, fields, onChange }: {
  id: string;
  label: string;
  count: number;
  rows: T[];
  empty: T;
  fields: { name: keyof T & string; label: string; multiline?: boolean }[];
  onChange: (rows: T[]) => void;
}) {
  const visibleRows = Array.from({ length: Math.max(count, rows.length) }, (_, index) => rows[index] ?? empty);
  return (
    <div className="space-y-3">
      <h4 className="text-sm font-semibold text-slate-800">{label}</h4>
      <div className="grid gap-3 sm:grid-cols-2">
        {visibleRows.map((row, index) => (
          <fieldset key={index} id={`${id}-card-${index + 1}`} className="min-w-0 space-y-3 rounded-xl border border-slate-200 px-3 pb-3">
            <legend className="px-1 text-xs font-semibold text-blue-800">{label} {index + 1}</legend>
            {fields.map(({ name, label, multiline }) => {
              const fieldId = `${id}-${index + 1}-${name}`;
              const Control = multiline ? Textarea : Input;
              return (
                <ProgramField key={name} id={fieldId} label={label}>
                  <Control
                    id={fieldId}
                    value={row[name]}
                    onChange={(event) => {
                      const nextRows = visibleRows.map((entry, position) => position === index
                        ? { ...entry, [name]: event.target.value }
                        : entry);
                      const lastFilled = nextRows.findLastIndex((entry) => Object.values(entry).some(Boolean));
                      onChange(nextRows.slice(0, lastFilled + 1));
                    }}
                    className={multiline ? "min-h-20 text-sm" : "text-sm"}
                  />
                </ProgramField>
              );
            })}
          </fieldset>
        ))}
      </div>
    </div>
  );
}

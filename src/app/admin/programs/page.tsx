"use client";

import React, { useState, useEffect } from "react";
import { AlertDialog, DropdownMenu } from "radix-ui";
import { Modal } from "@/components/ui/modal";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ImageUpload } from "@/components/ui/image-upload";
import { VideoUpload } from "@/components/ui/video-upload";
import { toast } from "@/components/ui/toast";
import { AdminLoadingState } from "@/components/admin/admin-loading-state";
import { saveRecord, fetchRecords } from "@/lib/crud";
import { PROGRAM_PAGE_SECTIONS, SoftwareProgramPreview } from "@/components/admin/software-program-preview";
import { parseArchitectureCards, parseModuleCards, parseOutcomes, parseRelatedSolutions, safeRelatedSolutionHref, type ArchitectureCard, type ModuleCard, type Outcome, type RelatedSolution } from "@/lib/software-program-content";
import { Plus, Search, Video, Edit, Trash2, Loader2, Sparkles, DownloadCloud, Ellipsis, Download } from "lucide-react";

const SAMPLE_TEMPLATES = [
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

interface ProgramFormState {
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

const defaultProgramState: ProgramFormState = {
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

const VITANIX_MODULE_CARD_ROWS = [
  "ตรวจสอบสิทธิ์ & Authen Code | Eligibility & Authentication • ตรวจสอบสิทธิการรักษาพยาบาลอัตโนมัติทุกสิทธิ • เชื่อมต่อระบบ NHSO Authen และออก Authen Code • รองรับการปิดสิทธิและยืนยันตัวตนผู้รับบริการอย่างแม่นยำ",
  "เบิกจ่ายครบทุกกองทุนหลัก | Multi-Fund e-Claim (UC • CGD • SSO) • สปสช. (UC): OP-Anywhere, OP-AE/UCEP, OP-Refer, PPFS, IPD (DRG/RW) และกองทุนเฉพาะทาง • กรมบัญชีกลาง: ส่งเบิกตรง OP/IP และระบบ CSCD / OCPA • ประกันสังคม (SSO): ส่งเบิกค่ารักษาและติดตามผลการอนุมัติครบวงจร",
  "Pre-Audit 16 แฟ้ม & จัดการเคสติด C | Validation & Reject Management • ตรวจสอบความครบถ้วนของข้อมูล 16 แฟ้มและเงื่อนไขกองทุนก่อนส่งเคลม • แจ้งเตือนรายการผิดพลาดและติดเงื่อนไข C กองทุนล่วงหน้า • บริหารจัดการการแก้ไขข้อมูล ส่งเคลมซ้ำ และยื่นอุทธรณ์อย่างเป็นระบบ",
  "ติดตาม REP / STM & BI Dashboard | Reimbursement Analytics & Reporting • แดชบอร์ดภาพรวมการเบิกจ่ายแบบ Real-time แยกตามกองทุนและแผนก • นำเข้าและกระทบยอดผลตอบกลับ REP / STM พร้อมติดตามยอดค้างรับ • ส่งออกรายงานสรุปผลการเบิกจ่ายเป็นไฟล์ Excel และ PDF ได้ทันที",
  "เชื่อมต่อ HIS & Catalog มาตรฐาน | HIS Integration & Catalog API • เชื่อมต่อและดึงข้อมูลการรักษาจากฐานข้อมูล HIS อัตโนมัติ • ซิงค์รหัสมาตรฐานผ่าน Drug Catalog API • ซิงค์รหัสตรวจทางห้องปฏิบัติการผ่าน Lab Catalog API ให้ตรงเกณฑ์กองทุน",
  "ประเมินเวชระเบียน (MRA) & ความปลอดภัย | MRA Support & Enterprise Security • สนับสนุนการตรวจสอบและประเมินคุณภาพเวชระเบียน (Medical Record Assessment) • กำหนดสิทธิ์ผู้ใช้งานตามบทบาทหน้าที่ (Role-Based Access Control) • บันทึก Audit Log การใช้งานครบถ้วน พร้อมระบบสำรองข้อมูลและความปลอดภัยระดับองค์กร",
].join("\n");

const SOLUTION_GROUP_OPTIONS = [
  { value: "Healthcare Solution", label: "Healthcare Solution (โซลูชันทางการแพทย์และสาธารณสุข)" },
  { value: "Paperless Solution", label: "Paperless Solution (โซลูชันระบบองค์กรไร้กระดาษ)" },
  { value: "E-Learning Platform", label: "E-Learning Platform (แพลตฟอร์มการเรียนรู้ออนไลน์)" },
  { value: "Disaster & Incident CMS", label: "Disaster & Incident CMS (ระบบจัดการเหตุฉุกเฉินและสาธารณภัย)" },
  { value: "Enterprise Portal", label: "Enterprise Portal (พอร์ทัลบริการข้อมูลองค์กร)" },
];

const PROGRAM_CATEGORY_OPTIONS = [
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

const PROGRAM_COLUMNS = { category: "program_code", subCategory: "client_subtitle" } as const;

function ProgramField({ id, label, children }: { id: string; label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="block text-xs font-semibold text-slate-700">{label}</label>
      {children}
    </div>
  );
}

interface ProgramItemData {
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

function ProgramRows<T extends Record<keyof T, string>>({ id, label, count, rows, empty, fields, onChange }: {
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

export default function AdminProgramsPage() {
  const [programs, setPrograms] = useState<ProgramItemData[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<ProgramFormState>(defaultProgramState);
  const [initialForm, setInitialForm] = useState(defaultProgramState);
  const [activeTab, setActiveTab] = useState<keyof typeof PROGRAM_PAGE_SECTIONS>("intro");
  const [showMobilePreview, setShowMobilePreview] = useState(false);
  const [isDiscardOpen, setIsDiscardOpen] = useState(false);
  const changedFields = (Object.keys(formData) as (keyof ProgramFormState)[])
    .filter((key) => {
      const value = formData[key];
      return Array.isArray(value)
        ? JSON.stringify(value) !== JSON.stringify(initialForm[key])
        : value !== initialForm[key];
    });
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedGroup, setSelectedGroup] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [solutionGroupOptions, setSolutionGroupOptions] = useState(SOLUTION_GROUP_OPTIONS);
  const [programCategoryOptions, setProgramCategoryOptions] = useState(PROGRAM_CATEGORY_OPTIONS);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; name: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSyncConfirmOpen, setIsSyncConfirmOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);

  const loadPrograms = async () => {
    try {
      setLoading(true);
      const records = await fetchRecords<{
        id: number;
        name: string;
        category_id: string;
        program_code?: string;
        client_subtitle?: string;
        short_description?: string;
        full_description?: string;
        video_url?: string;
        cover_image_url?: string;
        is_active?: boolean;
        feature_1_badge?: string;
        feature_1_title?: string;
        feature_1_desc?: string;
        feature_1_bullets?: string[] | string;
        feature_1_image?: string;
        feature_2_badge?: string;
        feature_2_title?: string;
        feature_2_desc?: string;
        feature_2_highlights?: unknown;
        feature_2_tags?: unknown;
        feature_2_image?: string;
        architecture_badge?: string;
        architecture_title?: string;
        architecture_description?: string;
        architecture_image?: string;
        architecture_cards?: unknown;
        module_badge?: string;
        module_title?: string;
        module_description?: string;
        module_cards?: unknown;
      }>({
        table: "TB_PRODUCT_SOFTWARE",
        orderBy: "id",
        orderDir: "desc",
      });

      if (records && records.length > 0) {
        setPrograms(
          records.map((r) => {
            // Edit the stored value, not a derived API URL that would overwrite
            // the image with a reference to itself on the next save.
            const formatArray = (val: string[] | string | undefined) => {
              if (Array.isArray(val)) return val.join("\n");
              return val || "";
            };
            return {
              id: r.id,
              name: r.name,
              category:
                (r.program_code && r.program_code !== "Software")
                  ? r.program_code
                  : (r.category_id && r.category_id !== "Software"
                    ? r.category_id
                    : "Hospital Claim"),
              subCategory: r.client_subtitle || "Healthcare Solution",
              shortDesc: r.short_description || "",
              fullDesc: r.full_description || "",
              videoUrl: r.video_url || "",
              // Keep an empty value empty so deleting the image in the editor
              // does not re-populate the form with the preview fallback.
              coverImage: r.cover_image_url || "",
              isActive: r.is_active === true,

              feature1Badge: r.feature_1_badge || "",
              feature1Title: r.feature_1_title || "",
              feature1Desc: r.feature_1_desc || "",
              feature1Bullets: formatArray(r.feature_1_bullets),
              feature1Image: r.feature_1_image || "",

              feature2Badge: r.feature_2_badge || "",
              feature2Title: r.feature_2_title || "",
              feature2Desc: r.feature_2_desc || "",
              feature2Highlights: parseOutcomes(r.feature_2_highlights),
              feature2Tags: parseRelatedSolutions(r.feature_2_tags),
              feature2Image: r.feature_2_image || "",
              architectureBadge: r.architecture_badge || "",
              architectureTitle: r.architecture_title || "",
              architectureDescription: r.architecture_description || "",
              architectureImage: r.architecture_image || "",
              architectureCards: parseArchitectureCards(r.architecture_cards),
              moduleBadge: r.module_badge || "",
              moduleTitle: r.module_title || "",
              moduleDescription: r.module_description || "",
              moduleCards: parseModuleCards(r.module_cards),
            };
          })
        );
      } else {
        setPrograms([]);
      }
    } catch (err) {
      console.log("Could not load programs from API:", err);
      setPrograms([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLoadDefaultTemplate = (programKey: string = "vitanix-claim") => {
    const p = SAMPLE_TEMPLATES.find((item) => item.id === programKey) || SAMPLE_TEMPLATES[0];
    if (!p) return;
    setFormData({
      name: p.name,
      category: p.category,
      subCategory: p.subCategory,
      full_description: p.fullDesc,
      video_url: p.videoUrl || "",
      cover_image_url: p.coverImage || "/assets/vitanix-claim.png",
      is_active: true,
      feature_1_badge: p.feature1Badge || "",
      feature_1_title: p.feature1Title || "",
      feature_1_desc: p.feature1Desc || "",
      feature_1_bullets: p.feature1Bullets?.join("\n") || "",
      feature_1_image: p.feature1Image || "",
      feature_2_badge: p.feature2Badge || "",
      feature_2_title: p.feature2Title || "",
      feature_2_desc: p.feature2Desc || "",
      feature_2_highlights: p.feature2Highlights ?? [],
      feature_2_tags: parseRelatedSolutions(p.feature2Tags),
      feature_2_image: p.feature2Image || "",
      architecture_badge: "",
      architecture_title: "",
      architecture_description: "",
      architecture_image: "",
      architecture_cards: [],
      module_badge: "VITANIX CLAIM COMPLETE MODULES",
      module_title: "ครบทุกฟังก์ชันการเบิกจ่ายค่ารักษาพยาบาลในระบบเดียว",
      module_description: "สรุปโครงสร้างความสามารถหลักทั้ง 6 กลุ่มโมดูล ครอบคลุมตั้งแต่จุดตรวจสอบสิทธิหน้างานจนถึงการรับยอดชดเชย STM",
      module_cards: parseModuleCards(VITANIX_MODULE_CARD_ROWS),
    });
  };

  const handleExecuteSyncDefaults = async () => {
    try {
      setIsSyncing(true);
      for (const p of SAMPLE_TEMPLATES) {
        await saveRecord({
          table: "TB_PRODUCT_SOFTWARE",
          action: "insert",
          data: {
            name: p.name,
            slug: p.id,
            category_id: "Software",
            program_code: p.category,
            client_subtitle: p.subCategory || "Healthcare Solution",
            short_description: p.shortDesc,
            full_description: p.fullDesc,
            video_url: p.videoUrl || "",
      cover_image_url: p.coverImage || "/assets/vitanix-claim.png",
            key_features: p.features || [],
            metric_label: p.metricLabel || "ความแม่นยำในการส่งข้อมูลเคลม",
            metric_value: p.metricValue || "99.8%",
            is_active: true,
            feature_1_badge: p.feature1Badge || "",
            feature_1_title: p.feature1Title || "",
            feature_1_desc: p.feature1Desc || "",
            feature_1_bullets: p.feature1Bullets || [],
      feature_1_image: p.feature1Image || "/assets/vitanix-claim.png",
            feature_2_badge: p.feature2Badge || "",
            feature_2_title: p.feature2Title || "",
            feature_2_desc: p.feature2Desc || "",
            feature_2_highlights: p.feature2Highlights?.map((h) => `${h.title} | ${h.desc}`) || [],
            feature_2_tags: p.feature2Tags || [],
      feature_2_image: p.feature2Image || "/assets/vitanix-claim.png",
        technology_badge: "WHY CHOOSE VITANIX CLAIM",
        technology_title: "Technology That Powers Smarter Hospital Claims",
        technology_description: "ออกแบบมาเพื่อช่วยให้โรงพยาบาลบริหารจัดการงานเคลมได้อย่างแม่นยำ ลดการติดขัด และเพิ่มสภาพคล่องทางการเงินอย่างมีประสิทธิภาพ",
        technology_cards: [
          "Clinical & Coding Accuracy | ตรวจสอบรหัสโรคและข้อมูลการเคลมให้ถูกต้อง",
          "Seamless HIS Integration | เชื่อมต่อข้อมูลกับระบบ HIS ได้อย่างราบรื่น",
          "Faster Reimbursement | ลดขั้นตอนและเวลาการเบิกจ่าย",
          "Continuous Rule Updates | อัปเดตกฎการเบิกจ่ายอย่างต่อเนื่อง",
        ],
          },
        });
      }
      toast.success("นำเข้าข้อมูลโปรแกรมเริ่มต้นเข้าฐานข้อมูล Supabase เรียบร้อยแล้ว!");
      setIsSyncConfirmOpen(false);
      await loadPrograms();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : String(err), "เกิดข้อผิดพลาดในการนำเข้า");
    } finally {
      setIsSyncing(false);
    }
  };

  const loadOptions = async () => {
    try {
      const res = await fetch("/api/admin/program-options");
      const json = await res.json();
      if (json && json.success) {
        if (Array.isArray(json.solutionGroups) && json.solutionGroups.length > 0) {
          setSolutionGroupOptions(json.solutionGroups);
        }
        if (Array.isArray(json.programCategories) && json.programCategories.length > 0) {
          setProgramCategoryOptions(json.programCategories);
        }
      }
    } catch (err) {
      console.log("Could not load program options from API:", err);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPrograms();
      void loadOptions();
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const openProgram = (initial: ProgramFormState, item?: ProgramItemData) => {
    setEditingId(item?.id ?? null);
    setInitialForm(initial);
    setFormData(initial);
    setActiveTab("intro");
    setShowMobilePreview(false);
    setFormErrors({});
    setIsModalOpen(true);
  };

  const requestClose = () => {
    if (isSaving) return;
    if (changedFields.length) setIsDiscardOpen(true);
    else setIsModalOpen(false);
  };

  const focusFormField = (targetId: string, tab: keyof typeof PROGRAM_PAGE_SECTIONS = "intro") => {
    setActiveTab(tab);
    setShowMobilePreview(false);
    requestAnimationFrame(() => {
      const target = document.getElementById(targetId);
      const section = target?.closest("details");
      if (section) section.open = true;
      target?.scrollIntoView({ block: "center", behavior: "instant" });
      const textField = "input:not([type='hidden']):not([type='file']), textarea";
      const field = target?.matches(`${textField}, button`)
        ? target
        : target?.querySelector<HTMLElement>(textField) ?? target?.querySelector("button") ?? target;
      field?.focus({ preventScroll: true });
    });
  };

  const validateProgramForm = () => {
    const errors: Record<string, string> = {};
    const needsValidation = (key: keyof ProgramFormState) => !editingId || changedFields.includes(key);

    if (needsValidation("name") && !formData.name.trim()) {
      errors.name = "กรุณากรอกชื่อโปรแกรม (Program Name)";
    }
    if (needsValidation("full_description") && !formData.full_description.trim()) {
      errors.full_description = "กรุณากรอกคำอธิบายใต้ชื่อโปรแกรม";
    }
    const invalidRelatedLink = needsValidation("feature_2_tags")
      ? formData.feature_2_tags.findIndex(({ label, href }) => href.trim() && (!label.trim() || !safeRelatedSolutionHref(href)))
      : -1;
    if (invalidRelatedLink !== -1) {
      errors.related = "กรุณาระบุชื่อโซลูชันและใช้ลิงก์ที่ขึ้นต้นด้วย / หรือ http(s)://";
    }

    setFormErrors(errors);

    const errorKeys = Object.keys(errors);
    if (errorKeys.length > 0) {
      const firstKey = errorKeys[0];
      if (firstKey === "related") focusFormField(`related-solutions-${invalidRelatedLink + 1}-href`, "featureTwo");
      else focusFormField(firstKey === "name" ? "program-name-input" : "program-full-description");

      toast.warning(errors[firstKey], "กรุณากรอกข้อมูลที่จำเป็น");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isSaving || isDiscardOpen) return;
    if (editingId && !changedFields.length) {
      setIsModalOpen(false);
      return;
    }

    if (!validateProgramForm()) {
      return;
    }

    setIsSaving(true);

    try {
      const slug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

      const payload = {
        name: formData.name,
        slug: slug || `prog-${Date.now()}`,
        category_id: "Software",
        program_code: formData.category,
        client_subtitle: formData.subCategory || "Healthcare Solution",
        short_description: formData.full_description,
        full_description: formData.full_description,
        video_url: formData.video_url,
        cover_image_url: formData.cover_image_url,
        is_active: formData.is_active,
        feature_1_badge: formData.feature_1_badge,
        feature_1_title: formData.feature_1_title,
        feature_1_desc: formData.feature_1_desc,
        feature_1_bullets: formData.feature_1_bullets.split("\n").map((line) => line.trim()).filter(Boolean),
        feature_1_image: formData.feature_1_image,
        feature_2_badge: formData.feature_2_badge,
        feature_2_title: formData.feature_2_title,
        feature_2_desc: formData.feature_2_desc,
        feature_2_highlights: parseOutcomes(formData.feature_2_highlights),
        feature_2_tags: parseRelatedSolutions(formData.feature_2_tags),
        feature_2_image: formData.feature_2_image,
        architecture_badge: formData.architecture_badge,
        architecture_title: formData.architecture_title,
        architecture_description: formData.architecture_description,
        architecture_image: formData.architecture_image,
        architecture_cards: parseArchitectureCards(formData.architecture_cards),
        module_badge: formData.module_badge,
        module_title: formData.module_title,
        module_description: formData.module_description,
        module_cards: parseModuleCards(formData.module_cards),
      };

      const data = editingId
        ? Object.fromEntries(changedFields.map((field) => {
            const column = field === "category" || field === "subCategory" ? PROGRAM_COLUMNS[field] : field;
            return [column, payload[column]];
          }))
        : payload;

      await saveRecord({
        table: "TB_PRODUCT_SOFTWARE",
        action: editingId ? "update" : "insert",
        id: editingId || undefined,
        data,
      });

      await loadPrograms();
      setIsModalOpen(false);
      toast.success(
        editingId ? "อัปเดตข้อมูลโปรแกรมเรียบร้อยแล้ว" : "เพิ่มโปรแกรมใหม่เรียบร้อยแล้ว",
        "สำเร็จ"
      );
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(msg, "บันทึกโปรแกรมไม่สำเร็จ");
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    try {
      setIsDeleting(true);
      await saveRecord({
        table: "TB_PRODUCT_SOFTWARE",
        action: "delete",
        id: deleteTarget.id,
      });
      await loadPrograms();
      toast.success(`ลบโปรแกรม "${deleteTarget.name}" เรียบร้อยแล้ว`, "สำเร็จ");
      setDeleteTarget(null);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      toast.error(msg, "ลบข้อมูลไม่สำเร็จ");
    } finally {
      setIsDeleting(false);
    }
  };

  const filterGroupOptions = [
    { value: "all", label: "ทุกกลุ่มโซลูชัน (All Groups)" },
    ...solutionGroupOptions,
  ];

  const filterCategoryOptions = [
    { value: "all", label: "ทุกหมวดหมู่ซอฟต์แวร์ (All Categories)" },
    ...programCategoryOptions,
  ];

  const filtered = programs.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase()) ||
      p.subCategory.toLowerCase().includes(search.toLowerCase());
    const matchesCat =
      selectedCategory === "all" || p.category === selectedCategory;
    const matchesGroup =
      selectedGroup === "all" || p.subCategory === selectedGroup;
    return matchesSearch && matchesCat && matchesGroup;
  });

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
            จัดการโปรแกรม & ซอฟต์แวร์
          </h2>
        </div>

        <div className="flex items-center gap-2.5">
          <DropdownMenu.Root>
            <DropdownMenu.Trigger asChild>
              <Button type="button" variant="outline" size="icon" aria-label="ตัวเลือกเพิ่มเติม" disabled={isSaving || isSyncing}>
                <Ellipsis className="size-4" />
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Portal>
              <DropdownMenu.Content align="end" sideOffset={6} className="z-50 rounded-lg border border-slate-200 bg-white p-1 shadow-lg">
                <DropdownMenu.Item onSelect={() => setIsSyncConfirmOpen(true)} className="flex cursor-pointer items-center gap-2 rounded-md px-3 py-2 text-sm outline-none data-highlighted:bg-slate-100">
                  <DownloadCloud className="size-4" /> นำเข้าข้อมูลเริ่มต้น
                </DropdownMenu.Item>
              </DropdownMenu.Content>
            </DropdownMenu.Portal>
          </DropdownMenu.Root>

          <Button
            onClick={() => openProgram(defaultProgramState)}
            className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white h-10 px-5 text-sm font-semibold shadow-sm shadow-blue-600/20 gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>เพิ่มโปรแกรม</span>
          </Button>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <Card className="p-4 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-3 shadow-xs relative z-30 overflow-visible">
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <Input
            type="text"
            aria-label="ค้นหาโปรแกรม"
            placeholder="ค้นหาชื่อโปรแกรม..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 h-9 text-xs rounded-xl"
          />
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-2.5 w-full sm:w-auto">
          <div className="w-full sm:w-60">
            <Select
              value={selectedGroup}
              onChange={(val) => setSelectedGroup(val)}
              options={filterGroupOptions}
            />
          </div>
          <div className="w-full sm:w-60">
            <Select
              value={selectedCategory}
              onChange={(val) => setSelectedCategory(val)}
              options={filterCategoryOptions}
            />
          </div>
        </div>
      </Card>

      {/* Programs List Table */}
      <Card className="rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[490px] text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4">ชื่อโปรแกรม</th>
                <th className="py-3.5 px-4">กลุ่ม / หมวด</th>
                <th className="py-3.5 px-4 whitespace-nowrap">สถานะบนเว็บ</th>
                <th className="py-3.5 px-4 text-right sticky right-0 z-10 bg-slate-50 border-l border-slate-200/70 whitespace-nowrap">การจัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {loading ? (
                <tr>
                  <td colSpan={4}>
                    <AdminLoadingState label="กำลังโหลดข้อมูลโปรแกรม..." />
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={4} className="py-12 text-center text-slate-400 text-xs">
                    {search || selectedCategory !== "all" || selectedGroup !== "all" ? "ไม่พบโปรแกรมที่ตรงกับตัวกรอง" : "ยังไม่มีข้อมูลโปรแกรมในระบบ"}
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 max-w-xs">
                      <p className="font-bold text-slate-900 text-sm">{item.name}</p>
                      <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-500">
                        {item.videoUrl && <Video className="size-3" />}
                        {item.videoUrl ? "มีวิดีโอสาธิต" : "ไม่มีวิดีโอสาธิต"}
                      </p>
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-medium">{item.subCategory}</p>
                      <p className="mt-1 text-slate-500">{item.category}</p>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium ${item.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                        {item.isActive ? "แสดงอยู่" : "ซ่อนอยู่"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right sticky right-0 z-10 bg-white border-l border-slate-100">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          title="Export รูปทั้งหมดของโปรแกรมนี้"
                          aria-label={`Export รูป ${item.name}`}
                          onClick={async () => {
                            const dbId = String(item.id).replace(/^software-/, "");
                            const downloadImage = async (src: string, suffix: string) => {
                              const res = await fetch(src);
                              if (!res.ok) return false;
                              const blob = await res.blob();
                              const mime = blob.type || "image/png";
                              const ext = mime.includes("webp")
                                ? "webp"
                                : mime.includes("jpeg") || mime.includes("jpg")
                                  ? "jpg"
                                  : mime.includes("svg")
                                    ? "svg"
                                    : "png";
                              const objectUrl = URL.createObjectURL(blob);
                              const a = document.createElement("a");
                              a.href = objectUrl;
                              a.download = `${item.name.replace(/[^\w\u0E00-\u0E7F-]+/g, "_")}-${suffix}.${ext}`;
                              document.body.appendChild(a);
                              a.click();
                              a.remove();
                              URL.revokeObjectURL(objectUrl);
                              return true;
                            };
                            try {
                              const detailRes = await fetch(`/api/software-details?id=${encodeURIComponent(dbId)}`, { cache: "no-store" });
                              const detailJson = detailRes.ok ? ((await detailRes.json()) as { data?: Record<string, unknown> }) : null;
                              const rec = detailJson?.data || {};
                              const candidates = [
                                { src: typeof rec.cover_image_url === "string" && rec.cover_image_url ? rec.cover_image_url : item.coverImage, suffix: "cover" },
                                { src: typeof rec.feature_1_image === "string" ? rec.feature_1_image : item.feature1Image, suffix: "feature1" },
                                { src: typeof rec.feature_2_image === "string" ? rec.feature_2_image : item.feature2Image, suffix: "feature2" },
                                { src: typeof rec.architecture_image === "string" ? rec.architecture_image : item.architectureImage, suffix: "architecture" },
                              ].filter((c): c is { src: string; suffix: string } => Boolean(c.src));
                              let count = 0;
                              for (const c of candidates) {
                                if (await downloadImage(c.src, c.suffix)) count += 1;
                              }
                              if (count > 0) {
                                toast.success(`Export รูปภาพ ${count} ไฟล์เรียบร้อยแล้ว`);
                              } else {
                                toast.error("ไม่พบรูปภาพสำหรับ Export");
                              }
                            } catch {
                              toast.error("ไม่สามารถ Export รูปภาพได้");
                            }
                          }}
                          className="p-1.5 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200/70 rounded-lg transition-colors cursor-pointer"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="แก้ไข"
                          aria-label={`แก้ไข ${item.name}`}
                          onClick={() => openProgram({
                              name: item.name,
                              category: item.category,
                              subCategory: item.subCategory,
                              full_description: item.fullDesc || item.shortDesc,
                              video_url: item.videoUrl,
                              cover_image_url: item.coverImage,
                              is_active: item.isActive,
                              feature_1_badge: item.feature1Badge || "",
                              feature_1_title: item.feature1Title || "",
                              feature_1_desc: item.feature1Desc || "",
                              feature_1_bullets: item.feature1Bullets || "",
                              feature_1_image: item.feature1Image || "",
                              feature_2_badge: item.feature2Badge || "",
                              feature_2_title: item.feature2Title || "",
                              feature_2_desc: item.feature2Desc || "",
                              feature_2_highlights: item.feature2Highlights,
                              feature_2_tags: item.feature2Tags,
                              feature_2_image: item.feature2Image || "",
                              architecture_badge: item.architectureBadge || "",
                              architecture_title: item.architectureTitle || "",
                              architecture_description: item.architectureDescription || "",
                              architecture_image: item.architectureImage || "",
                              architecture_cards: item.architectureCards,
                              module_badge: item.moduleBadge || "",
                              module_title: item.moduleTitle || "",
                              module_description: item.moduleDescription || "",
                              module_cards: item.moduleCards,
                            }, item)}
                          className="p-1.5 bg-amber-50 text-amber-600 hover:bg-amber-100 border border-amber-200/70 rounded-lg transition-colors cursor-pointer"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title="ลบ"
                          aria-label={`ลบ ${item.name}`}
                          onClick={() => setDeleteTarget({ id: item.id, name: item.name })}
                          className="p-1.5 bg-rose-50 text-rose-600 hover:bg-rose-100 border border-rose-200/70 rounded-lg transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* ========================================================================= */}
      {/* POPUP MODAL: ฟอร์มเพิ่ม / แก้ไขโปรแกรม Program & Video                      */}
      {/* ========================================================================= */}
      <Modal
        isOpen={isModalOpen}
        onClose={requestClose}
        title={editingId ? "แก้ไขโปรแกรมซอฟต์แวร์" : "เพิ่มโปรแกรมซอฟต์แวร์"}
        maxWidth="7xl"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={requestClose}
              disabled={isSaving}
              className="rounded-xl px-5 h-10 text-sm font-medium cursor-pointer"
            >
              ยกเลิก
            </Button>
            <AlertDialog.Root open={isDiscardOpen} onOpenChange={setIsDiscardOpen}>
              <AlertDialog.Portal>
                <AlertDialog.Overlay className="fixed inset-0 z-[60] bg-slate-900/50" />
                <AlertDialog.Content className="fixed left-1/2 top-1/2 z-[60] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-5 shadow-xl">
                  <AlertDialog.Title className="font-semibold text-slate-900">ออกจากฟอร์มโดยไม่บันทึก?</AlertDialog.Title>
                  <AlertDialog.Description className="mt-2 text-sm text-slate-600">การแก้ไขครั้งนี้จะถูกทิ้ง</AlertDialog.Description>
                  <div className="mt-5 flex flex-wrap justify-end gap-2">
                    <AlertDialog.Cancel asChild><Button type="button" variant="outline">แก้ไขต่อ</Button></AlertDialog.Cancel>
                    <AlertDialog.Action asChild>
                      <Button type="button" variant="destructive" onClick={() => setIsModalOpen(false)}>ทิ้งการแก้ไข</Button>
                    </AlertDialog.Action>
                  </div>
                </AlertDialog.Content>
              </AlertDialog.Portal>
            </AlertDialog.Root>
            <Button
              type="submit"
              form="program-form"
              disabled={isSaving}
              className="rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 h-10 text-sm font-semibold shadow-sm shadow-blue-600/20 cursor-pointer flex items-center gap-2"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>กำลังบันทึก...</span>
                </>
              ) : (
                <span>บันทึกข้อมูลโปรแกรม</span>
              )}
            </Button>
          </>
        }
      >
        <form id="program-form" onSubmit={handleSubmit} noValidate className="space-y-6">
          {/* Quick Template Selector */}
          {!editingId && (
            <div className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-xs font-semibold text-blue-900">
                  ดึงข้อมูลโปรแกรมตัวอย่างมาใส่ฟอร์มอัตโนมัติ:
                </span>
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleLoadDefaultTemplate("vitanix-claim")}
                  className="h-8 text-xs bg-white text-blue-700 border-blue-300 hover:bg-blue-50 rounded-xl cursor-pointer"
                >
                  ดึงข้อมูล Vitanix Claim
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => handleLoadDefaultTemplate("panacea-his")}
                  className="h-8 text-xs bg-white text-slate-700 border-slate-300 hover:bg-slate-50 rounded-xl cursor-pointer"
                >
                  Panacea HIS
                </Button>
              </div>
            </div>
          )}

          <Button type="button" variant="outline" className="w-full xl:hidden" aria-expanded={showMobilePreview} onClick={() => setShowMobilePreview((visible) => !visible)}>
            {showMobilePreview ? "กลับไปกรอกข้อมูล" : "ดูตำแหน่งบนหน้าเว็บ"}
          </Button>
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
            <div className={showMobilePreview ? "hidden min-w-0 xl:block" : "min-w-0"}>
              <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as keyof typeof PROGRAM_PAGE_SECTIONS)} className="min-w-0 gap-5">
                <TabsList aria-label="ส่วนของเนื้อหาซอฟต์แวร์" className="grid h-auto! w-full grid-cols-5 items-stretch! gap-1 rounded-xl bg-slate-100 p-1">
                  {Object.entries(PROGRAM_PAGE_SECTIONS).map(([key, section]) => (
                    <TabsTrigger key={key} value={key} aria-label={`Section ${section.number} ${section.title}`}
                      className="h-auto! min-h-10 min-w-0 whitespace-normal px-1 py-2 text-xs data-[state=active]:bg-white data-[state=active]:text-blue-700">
                      Section {section.number}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{PROGRAM_PAGE_SECTIONS[activeTab].title}</h3>
                  <p className="mt-1 text-xs text-slate-600">{PROGRAM_PAGE_SECTIONS[activeTab].location}</p>
                </div>
                <TabsContent value="intro" forceMount className="space-y-4 data-[state=inactive]:hidden">
                  <ProgramField id="program-name-input" label="ชื่อโปรแกรม *">
                    <Input
                      id="program-name-input"
                      required aria-invalid={Boolean(formErrors.name)}
                      value={formData.name}
                      onChange={(event) => setFormData((prev) => ({ ...prev, name: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                    {formErrors.name && <p className="text-xs text-rose-700">{formErrors.name}</p>}
                  </ProgramField>
                  <ProgramField id="program-full-description" label="คำอธิบายใต้ชื่อโปรแกรม *">
                    <Textarea
                      id="program-full-description"
                      rows={4}
                      required aria-invalid={Boolean(formErrors.full_description)}
                      value={formData.full_description}
                      onChange={(event) => setFormData((prev) => ({ ...prev, full_description: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                    {formErrors.full_description && <p className="text-xs text-rose-700">{formErrors.full_description}</p>}
                  </ProgramField>
                </TabsContent>
                <TabsContent value="architecture" forceMount className="space-y-4 data-[state=inactive]:hidden">
                  <ProgramField id="architecture_badge" label="ป้ายเหนือหัวข้อ">
                    <Input
                      id="architecture_badge"
                      value={formData.architecture_badge}
                      onChange={(event) => setFormData((prev) => ({ ...prev, architecture_badge: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <ProgramField id="architecture_title" label="หัวข้อหลัก">
                    <Input
                      id="architecture_title"
                      value={formData.architecture_title}
                      onChange={(event) => setFormData((prev) => ({ ...prev, architecture_title: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <ProgramField id="architecture_description" label="ข้อความใต้หัวข้อ">
                    <Textarea
                      id="architecture_description"
                      rows={4}
                      value={formData.architecture_description}
                      onChange={(event) => setFormData((prev) => ({ ...prev, architecture_description: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <div id="architecture_image" tabIndex={-1}>
                    <ImageUpload value={formData.architecture_image} onChange={(value) => setFormData((prev) => ({ ...prev, architecture_image: value }))} label="ภาพ Context Diagram" description="แสดงใต้คำอธิบายและเหนือการ์ดขั้นตอน" />
                  </div>
                  <ProgramRows<ArchitectureCard>
                    id="architecture-section"
                    label="ขั้นตอน"
                    count={4}
                    rows={formData.architecture_cards}
                    empty={{ badge: "", tag: "", title: "", description: "" }}
                    fields={[
                      { name: "badge", label: "ป้ายขั้นตอน" },
                      { name: "tag", label: "ป้ายกำกับด้านขวา" },
                      { name: "title", label: "หัวข้อการ์ด" },
                      { name: "description", label: "คำอธิบายการ์ด", multiline: true },
                    ]}
                    onChange={(value) => setFormData((prev) => ({ ...prev, architecture_cards: value }))}
                  />
                </TabsContent>
                <TabsContent value="featureOne" forceMount className="space-y-4 data-[state=inactive]:hidden">
                  <ProgramField id="feature_1_badge" label="ป้ายเหนือหัวข้อ">
                    <Input
                      id="feature_1_badge"
                      value={formData.feature_1_badge}
                      onChange={(event) => setFormData((prev) => ({ ...prev, feature_1_badge: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <ProgramField id="feature_1_title" label="หัวข้อหลัก">
                    <Input
                      id="feature_1_title"
                      value={formData.feature_1_title}
                      onChange={(event) => setFormData((prev) => ({ ...prev, feature_1_title: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <ProgramField id="feature_1_desc" label="ข้อความใต้หัวข้อ">
                    <Textarea
                      id="feature_1_desc"
                      rows={4}
                      value={formData.feature_1_desc}
                      onChange={(event) => setFormData((prev) => ({ ...prev, feature_1_desc: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <ProgramField id="feature_1_bullets" label="รายการจุดเด่น (หนึ่งข้อต่อบรรทัด)">
                    <Textarea
                      id="feature_1_bullets"
                      rows={4}
                      value={formData.feature_1_bullets}
                      onChange={(event) => setFormData((prev) => ({ ...prev, feature_1_bullets: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <div id="feature_1_image" tabIndex={-1}>
                    <ImageUpload value={formData.feature_1_image} onChange={(value) => setFormData((prev) => ({ ...prev, feature_1_image: value }))} label="ภาพประกอบด้านขวา" description="แสดงข้างข้อความการทำงานของระบบ" />
                  </div>
                </TabsContent>
                <TabsContent value="featureTwo" forceMount className="space-y-4 data-[state=inactive]:hidden">
                  <div id="feature_2_image" tabIndex={-1}>
                    <ImageUpload value={formData.feature_2_image} onChange={(value) => setFormData((prev) => ({ ...prev, feature_2_image: value }))} label="ภาพประกอบด้านซ้าย" description="แสดงข้างข้อความประโยชน์และผลลัพธ์" />
                  </div>
                  <ProgramField id="feature_2_badge" label="ป้ายเหนือหัวข้อ">
                    <Input
                      id="feature_2_badge"
                      value={formData.feature_2_badge}
                      onChange={(event) => setFormData((prev) => ({ ...prev, feature_2_badge: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <ProgramField id="feature_2_title" label="หัวข้อหลัก">
                    <Input
                      id="feature_2_title"
                      value={formData.feature_2_title}
                      onChange={(event) => setFormData((prev) => ({ ...prev, feature_2_title: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <ProgramField id="feature_2_desc" label="ข้อความใต้หัวข้อ">
                    <Textarea
                      id="feature_2_desc"
                      rows={4}
                      value={formData.feature_2_desc}
                      onChange={(event) => setFormData((prev) => ({ ...prev, feature_2_desc: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <ProgramRows<Outcome>
                    id="feature-two-highlights"
                    label="ผลลัพธ์"
                    count={3}
                    rows={formData.feature_2_highlights}
                    empty={{ title: "", desc: "" }}
                    fields={[
                      { name: "title", label: "ข้อความหลัก" },
                      { name: "desc", label: "คำอธิบายเพิ่มเติม", multiline: true },
                    ]}
                    onChange={(value) => setFormData((prev) => ({ ...prev, feature_2_highlights: value }))}
                  />
                  <ProgramRows<RelatedSolution>
                    id="related-solutions"
                    label="โซลูชันที่เกี่ยวข้อง"
                    count={3}
                    rows={formData.feature_2_tags}
                    empty={{ label: "", href: "" }}
                    fields={[
                      { name: "label", label: "ชื่อโซลูชัน" },
                      { name: "href", label: "ลิงก์" },
                    ]}
                    onChange={(value) => setFormData((prev) => ({ ...prev, feature_2_tags: value }))}
                  />
                  {formErrors.related && <p className="text-xs text-rose-700">{formErrors.related}</p>}
                </TabsContent>
                <TabsContent value="modules" forceMount className="space-y-4 data-[state=inactive]:hidden">
                  <ProgramField id="module_badge" label="ป้ายเหนือหัวข้อ">
                    <Input
                      id="module_badge"
                      value={formData.module_badge}
                      onChange={(event) => setFormData((prev) => ({ ...prev, module_badge: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <ProgramField id="module_title" label="หัวข้อหลัก">
                    <Input
                      id="module_title"
                      value={formData.module_title}
                      onChange={(event) => setFormData((prev) => ({ ...prev, module_title: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <ProgramField id="module_description" label="คำอธิบายข้างหัวข้อ">
                    <Textarea
                      id="module_description"
                      rows={4}
                      value={formData.module_description}
                      onChange={(event) => setFormData((prev) => ({ ...prev, module_description: event.target.value }))}
                      className="rounded-xl text-sm"
                    />
                  </ProgramField>
                  <ProgramRows<ModuleCard>
                    id="modules-section"
                    label="โมดูล"
                    count={6}
                    rows={formData.module_cards}
                    empty={{ title: "", subtitle: "", description: "" }}
                    fields={[
                      { name: "title", label: "ชื่อโมดูล" },
                      { name: "subtitle", label: "คำโปรยใต้ชื่อ" },
                      { name: "description", label: "รายละเอียด (หนึ่งข้อต่อบรรทัด)", multiline: true },
                    ]}
                    onChange={(value) => setFormData((prev) => ({ ...prev, module_cards: value }))}
                  />
                </TabsContent>
              </Tabs>
              <details className="mt-5 space-y-4 border-t border-slate-200 pt-4">
                <summary className="cursor-pointer text-sm font-medium text-slate-700">ตั้งค่าโปรแกรม</summary>
                <div className="grid gap-4 sm:grid-cols-2">
                  <ProgramField id="program-category-select" label="หมวดซอฟต์แวร์">
                    <Select id="program-category-select" value={formData.category} options={programCategoryOptions}
                      onChange={(category) => setFormData((prev) => ({ ...prev, category }))} />
                  </ProgramField>
                  <ProgramField id="program-subcategory-select" label="กลุ่มโซลูชัน">
                    <Select id="program-subcategory-select" value={formData.subCategory} options={solutionGroupOptions}
                      onChange={(subCategory) => setFormData((prev) => ({ ...prev, subCategory }))} />
                  </ProgramField>
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input type="checkbox" checked={formData.is_active} className="size-4 accent-blue-600"
                    onChange={(event) => setFormData((prev) => ({ ...prev, is_active: event.target.checked }))} />
                  แสดงโปรแกรมบนเว็บไซต์
                </label>
                <VideoUpload value={formData.video_url} onChange={(value) => setFormData((prev) => ({ ...prev, video_url: value }))}
                  label="วิดีโอสาธิต" description="ใช้กับกล่องสื่อเหนือชื่อโปรแกรม" />
                <ImageUpload value={formData.cover_image_url} onChange={(value) => setFormData((prev) => ({ ...prev, cover_image_url: value }))}
                  label="รูปปกโปรแกรม" description="แสดงเมื่อไม่มีวิดีโอ หรือใช้เป็นภาพหน้าปกไฟล์วิดีโอ" />
              </details>
            </div>
            <SoftwareProgramPreview
              data={formData}
              onEditField={focusFormField}
              hasChanges={changedFields.length > 0}
              className={showMobilePreview ? "" : "hidden xl:block"}
            />
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => {
          if (!isDeleting) setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
        title="ยืนยันการลบโปรแกรม"
        itemName={deleteTarget?.name}
        description="คุณแน่ใจหรือไม่ว่าต้องการลบโปรแกรมนี้ออกจากระบบ? การดำเนินการนี้ไม่สามารถย้อนกลับได้"
        confirmText="ยืนยันการลบ"
        cancelText="ยกเลิก"
        isLoading={isDeleting}
        variant="danger"
      />

      {/* Sync Defaults Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isSyncConfirmOpen}
        onClose={() => {
          if (!isSyncing) setIsSyncConfirmOpen(false);
        }}
        onConfirm={handleExecuteSyncDefaults}
        title="ยืนยันการนำเข้าข้อมูลเริ่มต้น (Sync DB)"
        description="คุณต้องการนำเข้าข้อมูลโปรแกรมเริ่มต้นทั้งหมด (Vitanix Claim, HIS ฯลฯ) เข้าสู่ฐานข้อมูล Supabase ใช่หรือไม่?"
        confirmText="ยืนยันการนำเข้า"
        cancelText="ยกเลิก"
        isLoading={isSyncing}
        variant="info"
      />
    </div>
  );
}

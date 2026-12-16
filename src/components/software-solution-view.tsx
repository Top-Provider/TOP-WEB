"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { parseArchitectureCards, parseModuleCards, parseOutcomes, parseRelatedSolutions, safeRelatedSolutionHref, type ArchitectureCard, type ModuleCard, type RelatedSolution } from "@/lib/software-program-content";
import { SolutionCategoryTabs } from "@/components/solution-category-tabs";
import { HisSolutionDetail } from "@/components/his-solution-detail";
import { VitanixClaimDetail } from "@/components/vitanix-claim-detail";
import { SapErpDetail } from "@/components/sap-erp-detail";
import { IpdRoundWardDetail } from "@/components/ipd-roundward-detail";
import { EmrSmartDocumentDetail } from "@/components/emr-smart-document-detail";
import { SmartAppointmentDetail } from "@/components/smart-appointment-detail";
import { MobileAppDetail } from "@/components/mobile-app-detail";
import { MobileTrackingDetail } from "@/components/mobile-tracking-detail";
import { SOFTWARE_GALLERY_CONFIGS, SoftwareGalleryDetail } from "@/components/software-gallery-detail";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";
import {
  ShieldCheck,
  Zap,
  CheckCircle2,
  ChevronRight,
  Award,
  Package,
  Stethoscope,
  Layers,
  Headphones,
  Image as ImageIcon,
} from "lucide-react";
import { Select } from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { MedicalCrossLoader } from "@/components/ui/medical-cross-loader";
import { fetchPublicRecords } from "@/lib/crud";

export interface ProgramItem {
  id: string;
  name: string;
  category: string;
  subCategory: string;
  shortDesc: string;
  fullDesc: string;
  coverImage: string;
  videoUrl?: string;
  clientSubtitle?: string;
  features?: string[];
  metrics?: { label: string; value: string }[];
  feature1Badge?: string;
  feature1Title?: string;
  feature1Desc?: string;
  feature1Bullets?: string[];
  feature1Image?: string;
  feature2Badge?: string;
  feature2Title?: string;
  feature2Desc?: string;
  feature2Highlights?: { title: string; desc: string }[];
  feature2Tags?: RelatedSolution[];
  feature2Image?: string;
  architectureBadge?: string;
  architectureTitle?: string;
  architectureDescription?: string;
  architectureImage?: string;
  architectureCards?: ArchitectureCard[];
  moduleBadge?: string;
  moduleTitle?: string;
  moduleDescription?: string;
  moduleCards?: ModuleCard[];
  technologyBadge?: string;
  technologyTitle?: string;
  technologyDescription?: string;
  technologyCards?: { icon: string; title: string; description: string }[];
}

// ข้อมูล Fallback สำหรับ Vitanix Claim ในกรณีที่ฟิลด์ Feature ในฐานข้อมูลยังว่างอยู่
export const VITANIX_FALLBACK = {
  feature1Badge: "PRE-AUDIT & VALIDATION SYSTEM",
  feature1Title: "Automated Healthcare Claim Validation & Pre-Audit System",
  feature1Desc:
    "ระบบช่วยตรวจสอบความถูกต้องของเวชระเบียนและเงื่อนไขกองทุนสุขภาพภาครัฐและเอกชนล่วงหน้า (Pre-audit) ตรวจสอบความถูกต้องของรหัสโรค ICD-10, ICD-9-CM และสิทธิการรักษาแบบอัตโนมัติก่อนส่งเคลม\n\nพร้อมระบบตรวจจับข้อผิดพลาดแบบอัจฉริยะ ป้องกันการส่งเคลมซ้ำซ้อนหรือข้อมูลไม่ครบถ้วน ช่วยให้โรงพยาบาลได้รับการอนุมัติการจ่ายเงินที่รวดเร็วและแม่นยำยิ่งขึ้น",
  feature1Bullets: [
    "Real-time Validation for OP-CR, PPFS & Fund Rules",
    "Seamless HIS & Insurer Policy Integration",
    "Automated ICD-10 & ICD-9 Coding Check",
  ],
  feature1Image: "/images/software-solution/Claim/vitanix-dashboard-daily.jpg",
  feature2Badge: "HOSPITAL FINANCIAL BENEFITS",
  feature2Title: "Why Hospital Financial Teams Choose Vitanix Claim?",
  feature2Desc:
    "ลดความเสี่ยงในการสูญเสียรายได้จากการเบิกจ่ายไม่ทันเวลาหรือถูกตัดสิทธิ์ ช่วยให้ฝ่ายการเงินและเวชระเบียนมองเห็นสถานะการเคลมและลูกหนี้ค่ารักษาพยาบาลแบบ Real-time",
  feature2Highlights: [
    { title: "ลดความผิดพลาดก่อนส่งเบิก", desc: "ตัดปัญหาการถูกปฏิเสธเคลมหรือถูกตัดสิทธิ์ซ้ำซ้อนด้วยกฎ Pre-Audit" },
    { title: "อัตราความสำเร็จ Pre-Audit สูง", desc: "เพิ่มโอกาสรับเงินชดเชยค่ารักษาพยาบาลเต็มจำนวนอย่างแม่นยำ" },
    { title: "ลดรอบระยะเวลาการเบิกจ่าย", desc: "เพิ่มกระแสเงินสดหมุนเวียน (Cash Flow) ให้โรงพยาบาลได้รวดเร็วขึ้น" },
  ],
  feature2Tags: [
    "Denial Management",
    "Cash Flow Optimization",
    "Direct Billing Reconciliation",
  ],
  feature2Image: "/images/software-solution/Claim/vitanix-dashboard-stm.jpg",
};

// ค่าเริ่มต้นเป็น Array ว่าง ไม่ใช้ข้อมูล mock
export const DEFAULT_PROGRAMS: ProgramItem[] = [];

function getYoutubeEmbedUrl(url: string) {
  const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([A-Za-z0-9_-]{6,})/);
  return match ? `https://www.youtube.com/embed/${match[1]}` : url;
}

const DEFAULT_ARCHITECTURE_CARDS = [
  { badge: "STEP 01", title: "ส่งข้อมูลจาก HIS", description: "รับข้อมูลผู้ป่วยและรายการรักษาจากระบบ HIS" },
  { badge: "STEP 02", title: "ตรวจสอบและ Approve Code", description: "ตรวจสอบรหัสโรค หัตถการ และเงื่อนไขกองทุน" },
  { badge: "STEP 03", title: "เชื่อมต่อกองทุนและส่งเคลม", description: "จัดเตรียมข้อมูลและส่งต่อไปยังกองทุนที่เกี่ยวข้อง" },
  { badge: "STEP 04", title: "ติดตามผลแบบ Real-time", description: "ติดตามสถานะเคลมและผลการเบิกจ่ายจาก Dashboard" },
];

const LEGACY_DEFAULT_MODULE_CARDS = [
  { title: "ตรวจสอบสิทธิ์และ Authen Code", description: "ตรวจสอบสิทธิ์ผู้ป่วยและรหัสอนุมัติก่อนเข้ารับบริการ" },
  { title: "จัดเก็บข้อมูลการเคลม", description: "รวมข้อมูลผู้ป่วย การรักษา และเอกสารที่เกี่ยวข้องไว้ในจุดเดียว" },
  { title: "ตรวจสอบ ICD-10 และข้อมูลการรักษา", description: "ตรวจสอบรหัสโรค หัตถการ และความครบถ้วนของข้อมูล" },
  { title: "สรุปผล REP / STM & BI Dashboard", description: "ดูรายงาน วิเคราะห์แนวโน้ม และติดตามผลการเคลม" },
  { title: "เชื่อมต่อ HIS & Catalog มาตรฐาน", description: "รองรับการเชื่อมต่อข้อมูลและ Catalog ตามมาตรฐาน" },
  { title: "ติดตามสถานะเคลมและการเบิกจ่าย", description: "ติดตามสถานะ Rejected, Approved และยอดค้างแบบ Real-time" },
];

void LEGACY_DEFAULT_MODULE_CARDS;

const DEFAULT_MODULE_CARDS = [
  { title: "ตรวจสอบสิทธิ์ & Authen Code", description: "Eligibility & Authentication\nตรวจสอบสิทธิการรักษาพยาบาลอัตโนมัติทุกสิทธิ\nเชื่อมต่อระบบ NHSO Authen และออก Authen Code\nรองรับการปิดสิทธิและยืนยันตัวตนผู้รับบริการอย่างแม่นยำ" },
  { title: "เบิกจ่ายครบทุกกองทุนหลัก", description: "Multi-Fund e-Claim (UC • CGD • SSO)\nสปสช. (UC): OP-Anywhere, OP-AE/UCEP, OP-Refer, PPFS, IPD (DRG/RW) และกองทุนเฉพาะทาง\nกรมบัญชีกลาง (สิทธิข้าราชการ): ส่งเบิกตรง OP/IP, ระบบ CSCD / OCPA\nประกันสังคม (SSO): ส่งเบิกค่ารักษาและติดตามผลการอนุมัติครบวงจร" },
  { title: "Pre-Audit 16 แฟ้ม & จัดการเคสติด C", description: "Validation & Reject Management\nตรวจสอบความครบถ้วนของข้อมูล 16 แฟ้มและเงื่อนไขกองทุนก่อนส่งเคลม\nแจ้งเตือนรายการผิดพลาดและติดเงื่อนไข C กองทุนล่วงหน้า\nบริหารจัดการการแก้ไขข้อมูล ส่งเคลมซ้ำ และยื่นอุทธรณ์อย่างเป็นระบบ" },
  { title: "ติดตาม REP / STM & BI Dashboard", description: "Reimbursement Analytics & Reporting\nแดชบอร์ดภาพรวมการเบิกจ่ายแบบ Real-time แยกตามกองทุนและแผนก\nนำเข้าและกระทบยอดผลตอบกลับ REP / STM พร้อมติดตามยอดค้างรับ\nส่งออกรายงานสรุปผลการเบิกจ่ายเป็นไฟล์ Excel และ PDF ได้ทันที" },
  { title: "เชื่อมต่อ HIS & Catalog มาตรฐาน", description: "HIS Integration & Catalog API\nเชื่อมต่อและดึงข้อมูลการรักษาจากฐานข้อมูล HIS อัตโนมัติ\nซิงค์รหัสมาตรฐานผ่าน Drug Catalog API\nซิงค์รหัสตรวจทางห้องปฏิบัติการผ่าน Lab Catalog API ให้ตรงเกณฑ์กองทุน" },
  { title: "ประเมินเวชระเบียน (MRA) & ความปลอดภัย", description: "MRA Support & Enterprise Security\nสนับสนุนการตรวจสอบและประเมินคุณภาพเวชระเบียน (Medical Record Assessment)\nกำหนดสิทธิ์ผู้ใช้งานตามบทบาทหน้าที่ (Role-Based Access Control)\nบันทึก Audit Log การใช้งานครบถ้วน พร้อมระบบสำรองข้อมูลและความปลอดภัยระดับองค์กร" },
];

export function mapSoftwareRecordToProgram(
  r: {
    id: number;
    name?: string;
    category_id?: string;
    program_code?: string;
    client_subtitle?: string;
    short_description?: string;
    full_description?: string;
    cover_image_url?: string;
    video_url?: string;
    is_active?: boolean;
    key_features?: string[] | string;
    metric_label?: string;
    metric_value?: string;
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
    technology_badge?: string;
    technology_title?: string;
    technology_description?: string;
    technology_cards?: { icon?: string; title?: string; description?: string }[] | string;
  },
): ProgramItem {
  const parseBullets = (val: string[] | string | undefined) => {
    if (Array.isArray(val) && val.length > 0) return val;
    if (typeof val === "string" && val.trim()) return val.split("\n").map((s) => s.trim()).filter(Boolean);
    return [];
  };

  const parseTechnologyCards = (val: {
    icon?: string;
    title?: string;
    description?: string;
  }[] | string | undefined) => {
    if (Array.isArray(val)) {
      return val
        .map((card) => ({
          icon: card.icon || "layers",
          title: card.title || "",
          description: card.description || "",
        }))
        .filter((card) => card.title);
    }
    if (typeof val === "string" && val.trim()) {
      return val
        .split("\n")
        .map((line) => {
          const [title, description] = line.split("|");
          return { icon: "layers", title: title?.trim() || "", description: description?.trim() || "" };
        })
        .filter((card) => card.title);
    }
    return [];
  };

  const category =
    r.program_code && r.program_code !== "Software"
      ? r.program_code
      : r.category_id && r.category_id !== "Software"
        ? r.category_id
        : "Healthcare Software";

  const subCategory = r.client_subtitle || category;
  const rawCover = r.cover_image_url || "";
  const coverImage = rawCover.startsWith("data:")
    ? `/api/software-image/${r.id}`
    : rawCover || "";

  const metrics: { label: string; value: string }[] = [];
  if (r.metric_value) {
    metrics.push({
      value: r.metric_value,
      label: r.metric_label || "ความแม่นยำในการทำงาน",
    });
  }

  const features = parseBullets(r.key_features);
  const isVitanix = (r.name || "").toLowerCase().includes("vitanix");

  const parsedF1Bullets = parseBullets(r.feature_1_bullets);
  const f1Bullets = parsedF1Bullets.length > 0
    ? parsedF1Bullets
    : (isVitanix ? VITANIX_FALLBACK.feature1Bullets : undefined);

  const parsedF2Highlights = parseOutcomes(r.feature_2_highlights);
  const f2Highlights = parsedF2Highlights.length > 0
    ? parsedF2Highlights
    : (isVitanix ? VITANIX_FALLBACK.feature2Highlights : undefined);

  const parsedF2Tags = parseRelatedSolutions(r.feature_2_tags);
  const f2Tags = parsedF2Tags.length > 0
    ? parsedF2Tags
    : (isVitanix ? parseRelatedSolutions(VITANIX_FALLBACK.feature2Tags) : undefined);
  const technologyCards = parseTechnologyCards(r.technology_cards);
  const architectureCards = parseArchitectureCards(r.architecture_cards);
  const moduleCards = parseModuleCards(r.module_cards);

  const feature1Badge = r.feature_1_badge || (isVitanix ? VITANIX_FALLBACK.feature1Badge : "");
  const feature1Title = r.feature_1_title || (isVitanix ? VITANIX_FALLBACK.feature1Title : "");
  const feature1Desc = r.feature_1_desc || (isVitanix ? VITANIX_FALLBACK.feature1Desc : "");
  const rawF1Image = r.feature_1_image || "";
  const feature1Image = rawF1Image.startsWith("data:")
    ? `/api/software-image/${r.id}?field=feature_1_image`
    : rawF1Image;

  const feature2Badge = r.feature_2_badge || (isVitanix ? VITANIX_FALLBACK.feature2Badge : "");
  const feature2Title = r.feature_2_title || (isVitanix ? VITANIX_FALLBACK.feature2Title : "");
  const feature2Desc = r.feature_2_desc || (isVitanix ? VITANIX_FALLBACK.feature2Desc : "");
  const rawF2Image = r.feature_2_image || "";
  const feature2Image = rawF2Image.startsWith("data:")
    ? `/api/software-image/${r.id}?field=feature_2_image`
    : rawF2Image;

  return {
    id: `software-${r.id}`,
    name: r.name || `ซอฟต์แวร์โปรแกรม #${r.id}`,
    category,
    subCategory,
    clientSubtitle: r.client_subtitle || "",
    shortDesc: r.short_description || "",
    fullDesc: r.full_description || r.short_description || "",
    coverImage,
    videoUrl: r.video_url || "",
    features: features.length > 0 ? features : undefined,
    metrics: metrics.length > 0 ? metrics : undefined,
    feature1Badge,
    feature1Title,
    feature1Desc,
    feature1Bullets: f1Bullets,
    feature1Image,
    feature2Badge,
    feature2Title,
    feature2Desc,
    feature2Highlights: f2Highlights,
    feature2Tags: f2Tags,
    feature2Image,
    architectureBadge: r.architecture_badge || "",
    architectureTitle: r.architecture_title || "",
    architectureDescription: r.architecture_description || "",
    architectureImage: r.architecture_image || "",
    architectureCards,
    moduleBadge: r.module_badge || "",
    moduleTitle: r.module_title || "",
    moduleDescription: r.module_description || "",
    moduleCards,
    technologyBadge: r.technology_badge || "",
    technologyTitle: r.technology_title || "",
    technologyDescription: r.technology_description || "",
    technologyCards,
  };
}

export interface SoftwareSolutionViewProps {
  initialRecords?: Record<string, unknown>[];
  initialPrograms?: ProgramItem[];
}

const STATIC_SOFTWARE_SOLUTIONS: ProgramItem[] = [
  {
    id: "vitanix-claim",
    name: "Panacea Claim",
    category: "Software Solution",
    subCategory: "Hospital Claim Management",
    clientSubtitle: "Hospital Claim Management",
    shortDesc: "ระบบบริหารจัดการข้อมูลและตรวจสอบสิทธิเบิกจ่ายค่ารักษาพยาบาลอัตโนมัติ (Pre-Audit) เชื่อมโยงระบบ HIS สู่ทุกกองทุนสุขภาพ",
    fullDesc: "ระบบบริหารจัดการข้อมูลและตรวจสอบสิทธิเบิกจ่ายค่ารักษาพยาบาลอัตโนมัติ (Pre-Audit) เชื่อมโยงระบบ HIS สู่ทุกกองทุนสุขภาพอย่างแม่นยำ",
    coverImage: "/images/software-solution/Claim/vitanix-dashboard-daily.jpg",
    videoUrl: "/images/software-solution/Claim/vitanix-demo.mp4",
  },
  {
    id: "panacea-plus-his",
    name: "Panacea Plus HIS",
    category: "Software Solution",
    subCategory: "Hospital Information System",
    clientSubtitle: "Hospital Information System",
    shortDesc: "ระบบบริหารจัดการข้อมูลและกระบวนการทำงานภายในโรงพยาบาลครบวงจร (HIS)",
    fullDesc: "ระบบบริหารจัดการข้อมูลและกระบวนการทำงานภายในโรงพยาบาล เชื่อมโยงข้อมูลการให้บริการและสนับสนุนการทำงานของบุคลากรทางการแพทย์",
    coverImage: "/images/software-solution/His/panacea-his-screen.jpg",
  },
  // {
  //   id: "emr-tablet-mobile",
  //   name: "EMR Tablet & Mobile",
  //   category: "Software Solution",
  //   subCategory: "Mobile Clinical Records",
  //   clientSubtitle: "EMR Tablet & Mobile",
  //   shortDesc: "ระบบเวชระเบียนอิเล็กทรอนิกส์บนแท็บเล็ตและอุปกรณ์พกพาสำหรับแพทย์และพยาบาล",
  //   fullDesc: "ยกระดับการบันทึกข้อมูลผู้ป่วยข้างเตียงและห้องตรวจด้วย EMR Tablet & Mobile เชื่อมต่อข้อมูลกับระบบ HIS แบบ Real-Time",
  //   coverImage: "",
  // },
  // {
  //   id: "front-back-project-his",
  //   name: "FrontBackProject / HIS",
  //   category: "Software Solution",
  //   subCategory: "Front & Back Office Integration",
  //   clientSubtitle: "FrontBackProject / HIS",
  //   shortDesc: "สถาปัตยกรรมเชื่อมโยงระบบงานบริการส่วนหน้า (Front Office) และงานบริหารส่วนหลัง (Back Office)",
  //   fullDesc: "เชื่อมโยงกระบวนการทำงานภายในโรงพยาบาลครบวงจรทั้ง 30 ระบบงานพื้นฐานและ 34 ระบบงานเฉพาะทาง",
  //   coverImage: "/images/software-solution/His/panacea-his-screen.jpg",
  // },
  {
    id: "emr-smart-document",
    name: "EMR Smart Document",
    category: "Software Solution",
    subCategory: "Smart Paperless EMR",
    clientSubtitle: "EMR Smart Document",
    shortDesc: "ระบบจัดการเอกสารเวชระเบียนอิเล็กทรอนิกส์และการลงนามดิจิทัล (Paperless)",
    fullDesc: "บริหารจัดการเอกสารทางการแพทย์ ใบยินยอม และแบบฟอร์มคลินิกแบบดิจิทัล ลดการใช้กระดาษและค้นหาข้อมูลย้อนหลังได้ทันที",
    coverImage: "/images/software-solution/EMR Smart Document/emr-scan-1.png",
  },
  {
    id: "back-office-sap-erp",
    name: "Back Office (SAP - ERP)",
    category: "Software Solution",
    subCategory: "Enterprise Resource Planning",
    clientSubtitle: "Back Office (SAP - ERP)",
    shortDesc: "ระบบบริหารจัดการหลังบ้านสำหรับองค์กร เชื่อมต่อระบบบัญชี การเงิน และ ERP มาตรฐานสากล",
    fullDesc: "เชื่อมต่อข้อมูลรายได้ ลูกหนี้ค่ารักษาพยาบาล และคลังเวชภัณฑ์จากระบบโรงพยาบาลเข้าสู่ SAP / ERP ได้อย่างเป็นระบบ",
    coverImage: "/images/software-solution/ERP/erp-5.png",
  },
  {
    id: "ipd-round-ward",
    name: "IPD Round Ward",
    category: "Software Solution",
    subCategory: "Inpatient Care Management",
    clientSubtitle: "IPD Round Ward",
    shortDesc: "ระบบสนับสนุนการตรวจเยี่ยมผู้ป่วยใน (Round Ward) สำหรับแพทย์และทีมพยาบาลหอผู้ป่วย",
    fullDesc: "ติดตามอาการผู้ป่วยใน สัญญาณชีพ ผลแล็บ และคำสั่งการรักษาแบบ Real-Time บนหน้าจอหอผู้ป่วย",
    coverImage: "/images/software-solution/IPD Round Ward/ipd-roundward-1.png",
  },
  {
    id: "smart-appointment-online",
    name: "Smart Appointment Online",
    category: "Software Solution",
    subCategory: "Online Patient Booking",
    clientSubtitle: "Smart Appointment Online",
    shortDesc: "ระบบนัดหมายแพทย์และตรวจสุขภาพออนไลน์สำหรับผู้ป่วย",
    fullDesc: "อำนวยความสะดวกให้ผู้รับบริการจองคิว เลือกแพทย์ และแจ้งเตือนวันนัดหมายผ่านช่องทางออนไลน์ เชื่อมต่อตารางตรวจ HIS โดยตรง",
    coverImage: "/images/software-solution/Queue/queue-1.png",
  },
  {
    id: "smart-appointment-mobile-management",
    name: "Program Smart Appoint Mobile Application Patients",
    category: "Software Solution",
    subCategory: "Mobile Application Patients",
    clientSubtitle: "Mobile Application & Kiosk",
    shortDesc: "แอปพลิเคชันผู้ป่วยและระบบตู้ Kiosk Self-Register / Self-Payment เชื่อมต่อระบบ HIS แบบครบวงจร",
    fullDesc: "ยกระดับบริการผู้ป่วยด้วย Mobile Application สำหรับตรวจสอบคิว นัดหมาย ดูผลตรวจ ประวัติใช้ยา ชำระเงิน และบริการ Telemed พร้อมตู้ Kiosk ลงทะเบียนและชำระเงินอัตโนมัติ",
    coverImage: "/images/software-solution/Program smart appoint mobile application patients/Container (1).png",
  },
  {
    id: "mobile-tracking-management",
    name: "Mobile Tracking Management",
    category: "Software Solution",
    subCategory: "Inventory & Asset Tracking",
    clientSubtitle: "RFID & Patient Tracking",
    shortDesc: "ระบบบริหารจัดการคลังพัสดุ ครุภัณฑ์ และการติดตามผู้ป่วยด้วย RFID, Mobile Beacon และ Handheld",
    fullDesc: "บริหารจัดการสินทรัพย์ อุปกรณ์ไอที ครุภัณฑ์สำนักงาน และเครื่องมือแพทย์ออนไลน์ (MES) พร้อมตรวจนับสต็อกและติดตามตำแหน่งแบบ Real-Time",
    coverImage: "/images/software-solution/Mobile tracking management/Image (5).png",
  },
  {
    id: "cms",
    name: "CMS",
    category: "Software Solution",
    subCategory: "Content Management System",
    clientSubtitle: "Content Management System",
    shortDesc: "ระบบบริหารจัดการเนื้อหา ข่าวสาร และข้อมูลองค์กรสำหรับโรงพยาบาล",
    fullDesc: "จัดการข่าวสาร ประชาสัมพันธ์ บทความสุขภาพ และกิจกรรมของหน่วยงานได้สะดวก รวดเร็ว และปลอดภัย",
    coverImage: "/images/software-solution/CMS/cms-1.png",
  },
  {
    id: "e-learning",
    name: "E-Learning",
    category: "Software Solution",
    subCategory: "Healthcare Training Platform",
    clientSubtitle: "E-Learning Platform",
    shortDesc: "แพลตฟอร์มการเรียนรู้ออนไลน์และอบรมบุคลากรทางการแพทย์",
    fullDesc: "สนับสนุนการจัดคอร์สอบรม คู่มือการใช้งานระบบ และการทดสอบความรู้สำหรับบุคลากรภายในโรงพยาบาล",
    coverImage: "/images/software-solution/E-learning/E-learning-1.png",
  },
  {
    id: "health-scheduling",
    name: "Health Scheduling",
    category: "Software Solution",
    subCategory: "Check-up & Resource Scheduling",
    clientSubtitle: "Health Scheduling",
    shortDesc: "ระบบจัดตารางนัดหมายตรวจสุขภาพและบริหารจัดการทรัพยากรคลินิก",
    fullDesc: "วางแผนตารางตรวจสุขภาพประจำปี คิวห้องตรวจ และบุคลากรอย่างเป็นระบบ ลดความแออัดหน้างาน",
    coverImage: "",
  },
  // {
  //   id: "erp-back-office-sw",
  //   name: "ERP (Back Office) SW",
  //   category: "Software Solution",
  //   subCategory: "Hospital Back Office Software",
  //   clientSubtitle: "ERP (Back Office) SW",
  //   shortDesc: "ซอฟต์แวร์บริหารทรัพยากรหลังบ้านสำหรับโรงพยาบาล (พัสดุ คลัง การเงิน บัญชี และ HR)",
  //   fullDesc: "บริหารจัดการงานจัดซื้อจัดจ้าง คลังเวชภัณฑ์ บัญชีการเงิน และทรัพยากรบุคคลของโรงพยาบาลแบบครบวงจร",
  //   coverImage: "/images/software-solution/ERP/erp-1.png",
  // },
];

export function SoftwareSolutionView({ initialRecords, initialPrograms }: SoftwareSolutionViewProps = {}) {
  const initialList = useMemo(() => {
    if (initialPrograms && initialPrograms.length > 0) return initialPrograms;
    void initialRecords;
    return STATIC_SOFTWARE_SOLUTIONS;
  }, [initialRecords, initialPrograms]);

  const [programs] = useState<ProgramItem[]>(initialList);
  const loading = false;
  const [selectedId, setSelectedId] = useState<string>(initialList[0]?.id || "");
  const selectedLoading = false;

  const handleProgramSelect = (id: string) => {
    setSelectedId(id);
  };

  const activeProgram =
    programs.find((p) => p.id === selectedId) || programs[0] || null;
  const isVitanixSelected = Boolean(
    activeProgram &&
    (/vitanix|claim/i.test(`${activeProgram.id} ${activeProgram.name} ${activeProgram.subCategory} ${activeProgram.clientSubtitle || ""}`))
  );
  const isHisSelected = Boolean(
    activeProgram &&
    (/\bhis\b/i.test(`${activeProgram.id} ${activeProgram.name} ${activeProgram.subCategory} ${activeProgram.clientSubtitle || ""}`) ||
      activeProgram.name.toLowerCase().includes("panacea plus hospital solution"))
  );
  const isSapErpSelected = Boolean(
    activeProgram &&
    (activeProgram.id === "back-office-sap-erp" ||
      /\bsap\b/i.test(`${activeProgram.id} ${activeProgram.name} ${activeProgram.clientSubtitle || ""}`))
  );
  const isIpdRoundWardSelected = Boolean(
    activeProgram &&
    (activeProgram.id === "ipd-round-ward" ||
      /round\s*ward|\bipd\b/i.test(`${activeProgram.id} ${activeProgram.name} ${activeProgram.clientSubtitle || ""}`))
  );
  const isEmrSmartDocSelected = Boolean(
    activeProgram &&
    (activeProgram.id === "emr-smart-document" ||
      /smart\s*document|document\s*management/i.test(`${activeProgram.id} ${activeProgram.name} ${activeProgram.clientSubtitle || ""}`))
  );
  const isMobileTrackingSelected = Boolean(
    activeProgram &&
    (activeProgram.id === "mobile-tracking-management" ||
      /tracking|inventory\s*management/i.test(`${activeProgram.id} ${activeProgram.name} ${activeProgram.subCategory}`))
  );
  const isMobileAppSelected = Boolean(
    activeProgram &&
    !isMobileTrackingSelected &&
    (activeProgram.id === "smart-appointment-mobile-management" ||
      /mobile\s*(management|application)/i.test(`${activeProgram.id} ${activeProgram.name} ${activeProgram.subCategory}`))
  );
  const isSmartAppointmentSelected = Boolean(
    activeProgram &&
    !isMobileAppSelected &&
    (activeProgram.id === "smart-appointment-online" ||
      /smart\s*appointment/i.test(`${activeProgram.id} ${activeProgram.name} ${activeProgram.clientSubtitle || ""}`))
  );
  const previewVideoUrl = isVitanixSelected
    ? "/images/software-solution/Claim/vitanix-demo.mp4"
    : activeProgram?.videoUrl;
  const previewCoverImage = isVitanixSelected
    ? "/images/software-solution/Claim/vitanix-dashboard-daily.jpg"
    : isHisSelected
      ? "/images/software-solution/His/panacea-his-screen.jpg"
      : isSapErpSelected
        ? "/images/software-solution/ERP/erp-5.png"
        : activeProgram?.coverImage || "";
  const architectureCards = activeProgram?.architectureCards?.length ? activeProgram.architectureCards : parseArchitectureCards(DEFAULT_ARCHITECTURE_CARDS);
  const isVitanixProgram = activeProgram?.name.toLowerCase().includes("vitanix") ?? false;
  const moduleCards = activeProgram?.moduleCards?.length ? activeProgram.moduleCards : parseModuleCards(DEFAULT_MODULE_CARDS);
  const moduleTitle = activeProgram?.moduleTitle || (isVitanixProgram
    ? "ครบทุกฟังก์ชันการเบิกจ่ายค่ารักษาพยาบาลในระบบเดียว"
    : "ความสามารถของระบบ");
  const moduleDescription = activeProgram?.moduleDescription || (isVitanixProgram
    ? "สรุปโครงสร้างความสามารถหลักทั้ง 6 กลุ่มโมดูล ครอบคลุมตั้งแต่จุดตรวจสอบสิทธิหน้างานจนถึงการรับยอดชดเชย STM"
    : "รวมความสามารถสำคัญสำหรับงานเคลม ตั้งแต่ตรวจสอบสิทธิ์จนถึงติดตามผลการเบิกจ่าย");

  return (
    <div className="w-full bg-[#F8FAFC] text-slate-900 pb-20 select-none">
      {/* 1. TOP SOLUTION CATEGORY TABS */}
      <SolutionCategoryTabs activeId="software" />

      {/* 2. HERO SHOWCASE: SIDEBAR PROGRAM SELECTOR + BROWSER DASHBOARD */}
      <div className="w-[94%] max-w-[1400px] mx-auto px-2 sm:px-4 lg:px-6 pt-2 sm:pt-4">
        {programs.length === 0 && !loading ? (
          <div className="rounded-3xl bg-white border border-slate-200/90 p-12 text-center my-8 shadow-sm">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600">
              <Package className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">ยังไม่มีข้อมูลโปรแกรมซอฟต์แวร์</h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              ขณะนี้ยังไม่มีข้อมูลโปรแกรมซอฟต์แวร์ในระบบฐานข้อมูล คุณสามารถเพิ่มข้อมูลได้ที่ระบบจัดการแอดมิน
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 rounded-[28px] border border-slate-200/90 bg-white p-4 shadow-sm sm:p-6 lg:grid-cols-12">
            {/* MOBILE PROGRAM SELECTOR (lg:hidden) */}
            <div className="lg:hidden col-span-1 w-full space-y-1.5 mb-4">
              <div className="flex items-center justify-between px-1">
                <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
                  เลือกโปรแกรมซอฟต์แวร์ :
                </span>
                <span className="text-[11px] font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                  {programs.length} ระบบ
                </span>
              </div>
              <Select
                value={selectedId}
                onChange={(val) => void handleProgramSelect(val)}
                options={programs.map((prog, idx) => ({
                  value: prog.id,
                  label: `${idx + 1}. ${prog.name}`,
                }))}
                placeholder="เลือกโปรแกรมซอฟต์แวร์..."
                triggerClassName="rounded-full text-xs sm:text-sm font-semibold shadow-2xs h-10 px-4"
              />
            </div>

            {/* Left Column (3 cols on XL): Vertical Program Menu (Desktop) */}
            <div aria-busy={selectedLoading ? true : undefined} className="hidden min-w-0 border-r border-slate-200/80 pr-5 lg:col-span-4 lg:block xl:col-span-3 lg:sticky lg:top-24">
              <div className="pb-3 border-b border-slate-100 mb-3 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                    LIST OF SOLUTIONS
                  </p>
                  <h3 className="sr-only">รายการโซลูชันซอฟต์แวร์</h3>
                </div>
              </div>

              <div className="space-y-1 overflow-visible pr-1">
                {loading && programs.length === 0 ? (
                  <div className="space-y-2 py-1">
                    {[1, 2, 3].map((i) => (
                      <div
                        key={i}
                        className="w-full p-3 rounded-2xl border border-slate-100 bg-slate-50/70 animate-pulse flex items-center justify-between"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-7 h-7 rounded-xl bg-slate-200 shrink-0" />
                          <div className="space-y-1.5">
                            <div className="w-24 h-3.5 bg-slate-200 rounded-md" />
                            <div className="w-16 h-2.5 bg-slate-100 rounded-md" />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  programs.map((prog, idx) => {
                    const isSelected = activeProgram ? prog.id === activeProgram.id : false;
                    return (
                      <button
                        key={prog.id}
                        onClick={() => void handleProgramSelect(prog.id)}
                        className={`w-full text-left px-3 py-2.5 rounded-xl transition-all flex items-center justify-between group cursor-pointer ${isSelected
                          ? "bg-blue-50/90 text-blue-700 font-semibold"
                          : "bg-transparent hover:bg-slate-50 text-slate-700"
                          }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`hidden w-7 h-7 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 transition-colors ${isSelected
                              ? "bg-blue-600 text-white shadow-xs"
                              : "bg-slate-100 text-slate-500 border border-slate-200/60 group-hover:bg-slate-200"
                              }`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <p
                              className={`text-xs sm:text-[13px] truncate ${isSelected ? "text-blue-700 font-semibold" : "text-slate-700 font-medium"
                                }`}
                            >
                              {prog.name}
                            </p>
                            <p className="hidden text-[11px] text-slate-400 truncate">
                              {prog.category}
                            </p>
                          </div>
                        </div>

                        <ChevronRight
                          className={`w-4 h-4 shrink-0 transition-transform ${isSelected
                            ? "text-blue-600 translate-x-0.5"
                            : "text-slate-300 group-hover:text-slate-500"
                            }`}
                        />
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Column (9 cols on XL): Browser Preview & Overview Card */}
            {((loading && !activeProgram) || selectedLoading) ? (
              <div className="lg:col-span-8 xl:col-span-9 min-h-[500px] rounded-3xl bg-white border border-slate-200/90 shadow-sm p-8 flex flex-col items-center justify-center text-center">
                <MedicalCrossLoader size="md" />
              </div>
            ) : activeProgram ? (
              <div className="min-w-0 lg:col-span-8 xl:col-span-9 space-y-4">
                {/* Mac Browser Window Mockup */}
                <div className="rounded-3xl bg-white border border-slate-200/90 shadow-md shadow-slate-200/60 overflow-hidden">
                  <div className="px-5 py-3 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FF5F56] inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#FFBD2E] inline-block" />
                        <span className="w-2.5 h-2.5 rounded-full bg-[#27C93F] inline-block" />
                      </div>
                      <span className="text-[11px] font-mono text-slate-400 ml-2 hidden sm:inline">
                        {isVitanixSelected
                          ? "Topprovider.co.th / Vitanix Claim"
                          : isHisSelected
                            ? "Topprovider.co.th / Panacea Plus HIS"
                            : `topprovider.co.th/solutions/software/${activeProgram.id}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {isVitanixSelected ? (
                        <>
                          <span className="text-[11px] font-medium text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                            Hospital Claim Management
                          </span>
                          <span className="hidden sm:inline text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                            Pre-Audit &amp; Analytics
                          </span>
                        </>
                      ) : isHisSelected ? (
                        <>
                          <span className="text-[11px] font-medium text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                            Hospital Information System
                          </span>
                          <span className="hidden sm:inline text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                            Core Hospital Platform
                          </span>
                        </>
                      ) : (
                        <span className="text-[11px] font-medium text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                          Live System Preview
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Laptop Frame Stage */}
                  <div className="bg-slate-50/40 px-5 py-7 sm:px-10 sm:py-10 flex items-center justify-center">
                    <div className="w-full max-w-[780px] mx-auto">
                      <div className="relative w-full overflow-hidden rounded-t-xl sm:rounded-t-2xl border-[5px] sm:border-[7px] border-[#0F172A] bg-[#0F172A] shadow-[0_20px_50px_rgba(15,23,42,0.18)] group">
                        <div className="relative w-full overflow-hidden rounded-sm bg-white">
                          {previewVideoUrl ? (
                            previewVideoUrl.includes("youtube.com") || previewVideoUrl.includes("youtu.be") ? (
                              <div className="aspect-video w-full">
                                <iframe
                                  src={getYoutubeEmbedUrl(previewVideoUrl)}
                                  title={`${activeProgram.name} video`}
                                  className="h-full w-full border-0"
                                  allow="autoplay; encrypted-media; picture-in-picture"
                                  allowFullScreen
                                />
                              </div>
                            ) : (
                              <video
                                src={previewVideoUrl}
                                poster={previewCoverImage}
                                autoPlay
                                loop
                                muted
                                controls
                                playsInline
                                className="block w-full h-auto"
                              />
                            )
                          ) : previewCoverImage ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={previewCoverImage}
                              alt={activeProgram.name}
                              className="block w-full h-auto group-hover:scale-[1.02] transition-transform duration-500"
                            />
                          ) : (
                            <div className="aspect-video w-full bg-slate-100 flex flex-col items-center justify-center gap-2 text-slate-400">
                              <ImageIcon className="w-10 h-10 opacity-60" />
                              <span className="text-xs font-medium">ยังไม่มีรูปภาพ</span>
                            </div>
                          )}
                          <WatermarkOverlay />
                        </div>
                      </div>
                      {/* Laptop Base */}
                      <div className="relative mx-auto h-2.5 sm:h-3 w-[104%] -ml-[2%] rounded-b-xl bg-gradient-to-b from-slate-200 via-slate-300 to-slate-400/80 shadow-md">
                        <div className="mx-auto h-1 w-16 sm:w-24 rounded-b-md bg-slate-400/60" />
                      </div>
                    </div>
                  </div>
                </div>

              </div>
            ) : null}
          </div>
        )}
      </div>

      {/* 3-5. DEEP-DIVE, CAPABILITY & TECHNOLOGY SECTIONS */}
      {activeProgram && isVitanixSelected ? (
        <VitanixClaimDetail />
      ) : activeProgram && isHisSelected ? (
        <HisSolutionDetail />
      ) : activeProgram && isSapErpSelected ? (
        <SapErpDetail />
      ) : activeProgram && isIpdRoundWardSelected ? (
        <IpdRoundWardDetail />
      ) : activeProgram && isEmrSmartDocSelected ? (
        <EmrSmartDocumentDetail />
      ) : activeProgram && isMobileTrackingSelected ? (
        <MobileTrackingDetail />
      ) : activeProgram && isMobileAppSelected ? (
        <MobileAppDetail />
      ) : activeProgram && isSmartAppointmentSelected ? (
        <SmartAppointmentDetail />
      ) : activeProgram && SOFTWARE_GALLERY_CONFIGS[activeProgram.id] ? (
        <SoftwareGalleryDetail config={SOFTWARE_GALLERY_CONFIGS[activeProgram.id]} />
      ) : (
        <>
          {/* 3. DEEP-DIVE SECTIONS: DETAILED PROGRAM INFO */}
          {activeProgram && (
            <div
              id="details-deep-dive"
              className="w-full bg-white border-y border-slate-200/80 py-16 sm:py-20 my-12 sm:my-16"
            >
              <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-16 sm:space-y-20">
                {/* Header Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-[11px] font-mono font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                        {activeProgram.clientSubtitle || activeProgram.category}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-xs text-slate-500">
                        Enterprise Solution
                      </span>
                    </div>
                    <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                      {activeProgram.name}
                    </h2>
                    {(activeProgram.fullDesc || activeProgram.shortDesc) && (
                      <p className="text-xs sm:text-sm text-slate-500 mt-1 max-w-2xl leading-relaxed whitespace-pre-line">
                        {activeProgram.fullDesc || activeProgram.shortDesc}
                      </p>
                    )}
                  </div>
                </div>

                {/* Architecture Overview: present in the new reference layout */}
                <section className="rounded-3xl border border-slate-200/90 bg-slate-50/70 p-5 sm:p-8">
                  <div className="mx-auto max-w-3xl text-center">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-600">
                      {activeProgram.architectureBadge || "CONTEXT DIAGRAM • CLAIM ARCHITECTURE"}
                    </span>
                    <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                      {activeProgram.architectureTitle || "ภาพรวมการเชื่อมต่อระบบ"}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                      {activeProgram.architectureDescription || "เชื่อมต่อข้อมูลจาก HIS ผ่าน API และระบบตรวจสอบกลาง เพื่อส่งข้อมูลเคลมไปยังกองทุนและติดตามผลได้ในระบบเดียว"}
                    </p>
                  </div>

                  <div className="mx-auto mt-6 max-w-4xl rounded-2xl border border-slate-200 bg-white p-3 shadow-sm">
                    {/* Uploaded diagrams have variable dimensions. Let the browser size each image from its intrinsic ratio. */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={activeProgram.architectureImage || "/images/service-flow-process.png"}
                      alt={`ภาพรวมการเชื่อมต่อระบบ ${activeProgram.name}`}
                      loading="lazy"
                      decoding="async"
                      className="block h-auto w-full rounded-xl"
                    />
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {architectureCards.map((card, index) => (
                      <Card key={index} className={`rounded-2xl border p-4 shadow-xs ${index === 2 ? "border-blue-300 bg-blue-50/50" : "border-slate-200 bg-white"}`}>
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">{card.badge || `STEP ${String(index + 1).padStart(2, "0")}`}</span>
                          {card.tag && <span className="rounded-full border border-blue-100 bg-blue-50 px-2 py-0.5 text-[10px] text-blue-700">{card.tag}</span>}
                        </div>
                        <h4 className="mt-1 text-xs font-bold text-slate-900">{card.title}</h4>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">{card.description}</p>
                      </Card>
                    ))}
                  </div>
                </section>

                {/* Feature Block 1 (Optional, from DB) */}
                {(activeProgram.feature1Badge || activeProgram.feature1Title || activeProgram.feature1Desc || activeProgram.feature1Image || Boolean(activeProgram.feature1Bullets?.length)) && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                    <div className="lg:col-span-6 space-y-4">
                      {activeProgram.feature1Badge && (
                        <span className="text-[11px] font-bold text-blue-600 tracking-wider uppercase block">
                          {activeProgram.feature1Badge}
                        </span>
                      )}
                      {activeProgram.feature1Title && (
                        <h3 className="text-xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
                          {activeProgram.feature1Title}
                        </h3>
                      )}
                      {activeProgram.feature1Desc && (
                        <div className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line space-y-2">
                          {activeProgram.feature1Desc}
                        </div>
                      )}

                      {activeProgram.feature1Bullets && activeProgram.feature1Bullets.length > 0 && (
                        <div className="space-y-2.5 pt-2">
                          {activeProgram.feature1Bullets.map((bullet, idx) => (
                            <div key={idx} className="flex items-start gap-2.5">
                              <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                              <span className="text-xs sm:text-sm text-slate-700 font-medium">
                                {bullet}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-6">
                      <Card className="rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-200/50 overflow-hidden bg-slate-50 p-2 group">
                        <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/60 flex items-center justify-center">
                          {(activeProgram.feature1Image || activeProgram.coverImage) ? (
                            <Image
                              src={activeProgram.feature1Image || activeProgram.coverImage}
                              alt={activeProgram.feature1Title || activeProgram.name}
                              fill
                              className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                              unoptimized
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                              <ImageIcon className="w-10 h-10 opacity-60" />
                              <span className="text-xs font-medium">ยังไม่มีรูปภาพ</span>
                            </div>
                          )}
                        </div>
                      </Card>
                    </div>
                  </div>
                )}

                {/* Feature Block 2 (Optional, from DB) */}
                {(activeProgram.feature2Badge || activeProgram.feature2Title || activeProgram.feature2Desc || activeProgram.feature2Image || Boolean(activeProgram.feature2Highlights?.length || activeProgram.feature2Tags?.length)) && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
                    <div className="lg:col-span-6 order-2 lg:order-1">
                      <Card className="rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-200/50 overflow-hidden bg-slate-50 p-2 group">
                        <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-slate-100 border border-slate-200/60 flex items-center justify-center">
                          {(activeProgram.feature2Image || activeProgram.coverImage) ? (
                            <Image
                              src={activeProgram.feature2Image || activeProgram.coverImage}
                              alt={activeProgram.feature2Title || activeProgram.name}
                              fill
                              className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                              unoptimized
                            />
                          ) : (
                            <div className="flex flex-col items-center justify-center gap-2 text-slate-400">
                              <ImageIcon className="w-10 h-10 opacity-60" />
                              <span className="text-xs font-medium">ยังไม่มีรูปภาพ</span>
                            </div>
                          )}
                        </div>
                      </Card>
                    </div>

                    <div className="lg:col-span-6 space-y-4 order-1 lg:order-2">
                      {activeProgram.feature2Badge && (
                        <span className="text-[11px] font-bold text-blue-600 tracking-wider uppercase block">
                          {activeProgram.feature2Badge}
                        </span>
                      )}
                      {activeProgram.feature2Title && (
                        <h3 className="text-xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
                          {activeProgram.feature2Title}
                        </h3>
                      )}
                      {activeProgram.feature2Desc && (
                        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                          {activeProgram.feature2Desc}
                        </p>
                      )}

                      {activeProgram.feature2Highlights && activeProgram.feature2Highlights.length > 0 && (
                        <div className="space-y-3 pt-2">
                          {activeProgram.feature2Highlights.map((hl, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-100 flex items-center gap-3"
                            >
                              <span className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                                {idx === 0 ? (
                                  <CheckCircle2 className="w-4 h-4" />
                                ) : idx === 1 ? (
                                  <Award className="w-4 h-4" />
                                ) : (
                                  <Zap className="w-4 h-4" />
                                )}
                              </span>
                              <div>
                                <p className="text-xs sm:text-sm font-bold text-slate-900">
                                  {hl.title}
                                </p>
                                <p className="text-[11px] sm:text-xs text-slate-500">
                                  {hl.desc}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {activeProgram.feature2Tags && activeProgram.feature2Tags.length > 0 && (
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-2 text-xs">
                          <span className="font-semibold text-slate-800">โซลูชันที่เกี่ยวข้อง</span>
                          {activeProgram.feature2Tags.map(({ label, href }, index) => {
                            const safeHref = safeRelatedSolutionHref(href);
                            return safeHref ? (
                              <a key={index} className="font-medium text-blue-700 underline underline-offset-2" href={safeHref}>{label}</a>
                            ) : <span key={index} className="text-slate-600">{label}</span>;
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 4. MODULE / CAPABILITY GRID */}
          {activeProgram && (
            <section className="w-full bg-white py-14 sm:py-18">
              <div className="w-[94%] max-w-[1320px] mx-auto px-2 sm:px-4 lg:px-6">
                <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                  <div>
                    <span className="inline-flex rounded-full border border-blue-100 bg-[#EEF5FF] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1264F5]">
                      {activeProgram.moduleBadge || "VITANIX CLAIM COMPLETE MODULES"}
                    </span>
                    <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">{moduleTitle}</h3>
                  </div>
                  <p className="max-w-lg text-xs leading-relaxed text-slate-500 sm:text-right sm:text-sm">{moduleDescription}</p>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {moduleCards.map((module, index) => (
                    <Card key={module.title} className="min-h-[272px] rounded-[22px] border border-slate-200/90 bg-[#F8FAFC] p-6 shadow-xs transition hover:border-blue-200 hover:shadow-md">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white text-blue-600">
                          {index % 3 === 0 ? <ShieldCheck className="h-5 w-5" /> : index % 3 === 1 ? <Layers className="h-5 w-5" /> : <Zap className="h-5 w-5" />}
                        </div>
                        <span className="rounded-full bg-blue-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-blue-600">0{index + 1}</span>
                      </div>
                      <h4 className="mt-5 text-base font-bold leading-snug text-slate-900">{module.title}</h4>
                      {module.subtitle && <p className="mt-2 text-[11px] font-medium text-blue-600">{module.subtitle}</p>}
                      {module.description && (
                        <ul className="mt-2 space-y-2 text-xs leading-5 text-slate-500">
                          {module.description.split("\n").filter(Boolean).map((line, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                              <span>{line}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </Card>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* 5. TECHNOLOGY GRID & CTA BANNER */}
          <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-12 sm:space-y-16">
            <div className="space-y-8 pt-4">
              <div className="text-center max-w-2xl mx-auto space-y-2.5">
                <span className="text-[11px] font-bold text-blue-600 tracking-wider uppercase block">
                  {activeProgram?.technologyBadge || "WHY CHOOSE VITANIX CLAIM"}
                </span>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                  {activeProgram?.technologyTitle || "Technology That Powers Smarter Hospital Claims"}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                  {activeProgram?.technologyDescription || (
                    <>
                      ออกแบบมาเพื่อช่วยให้โรงพยาบาลบริหารจัดการงานเคลมทุกกองทุนได้อย่างแม่นยำ ลดการติด C
                      <br className="hidden sm:inline" /> และเพิ่มสภาพคล่องทางการเงินอย่างมีประสิทธิภาพ
                    </>
                  )}
                </p>
              </div>

              {activeProgram?.technologyCards && activeProgram.technologyCards.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                  {activeProgram.technologyCards.map((card) => {
                    const Icon = card.icon === "stethoscope"
                      ? Stethoscope
                      : card.icon === "zap"
                        ? Zap
                        : card.icon === "headphones"
                          ? Headphones
                          : Layers;
                    return <Card key={card.title} className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-200 transition-all space-y-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">{card.title}</h4>
                      <p className="text-xs text-slate-500 leading-relaxed">{card.description}</p>
                    </Card>;
                  })}
                </div>
              )}

              {(!activeProgram?.technologyCards || activeProgram.technologyCards.length === 0) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
                  <Card className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-200 transition-all space-y-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Stethoscope className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Clinical &amp; Coding Accuracy
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      ตรวจสอบรหัสโรค (ICD-10) หัตถการ (ICD-9) และมาตรฐานข้อมูล 16 แฟ้มตามเกณฑ์แต่ละกองทุนได้อย่างแม่นยำก่อนส่งเบิก
                    </p>
                  </Card>

                  <Card className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-200 transition-all space-y-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Layers className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Seamless HIS Integration
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      เชื่อมต่อข้อมูลการรักษา สิทธิผู้ป่วย และรายการยาจากระบบ HIS เข้าสู่ระบบเคลมทุกกองทุนและประกันภัยได้แบบไร้รอยต่อ
                    </p>
                  </Card>

                  <Card className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-200 transition-all space-y-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Zap className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Faster Reimbursement
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      ลดขั้นตอนการตรวจสอบเอกสารซ้ำซ้อนด้วยระบบ Pre-Audit อัตโนมัติ ช่วยลดอัตราการถูกปฏิเสธจ่าย (Rejected Claims) และเร่งรอบรับเงิน
                    </p>
                  </Card>

                  <Card className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-200 transition-all space-y-3">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Headphones className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Continuous Rule Updates
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      อัปเดตเงื่อนไขการเบิกจ่ายและเกณฑ์กองทุนสุขภาพ (สปสช., ประกันสังคม, ข้าราชการ) ให้เป็นปัจจุบันเสมอ พร้อมทีมผู้เชี่ยวชาญดูแล
                    </p>
                  </Card>
                </div>
              )}
            </div>

            <SolutionCtaBanner
              description="เราพร้อมเป็นส่วนหนึ่งในการขับเคลื่อนองค์กรของคุณด้วยโซลูชันเทคโนโลยีที่ตอบโจทย์ทุกความต้องการ"
              secondaryText="ดูโซลูชันทั้งหมด"
              secondaryHref="/solutions"
            />
          </div>
        </>
      )}
    </div>
  );
}

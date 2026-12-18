"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { useInView } from "framer-motion";
import { RevealText } from "@/components/reveal-text";
import {
  Activity,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Cpu,
  Database,
  FileCheck2,
  Fingerprint,
  HeartPulse,
  PhoneCall,
  ShieldCheck,
  Syringe,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";

interface ClaimSubItem {
  code: string;
  title: string;
  bullets: string[];
}

interface ClaimModuleGroup {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accentClass: string;
  badgeClass: string;
  directBullets?: string[];
  items?: ClaimSubItem[];
}

const CLAIM_MODULE_GROUPS: ClaimModuleGroup[] = [
  {
    id: "eligibility",
    number: "01",
    title: "ตรวจสอบสิทธิ / การขอ Authen",
    subtitle: "Eligibility & Authentication Services",
    icon: ShieldCheck,
    accentClass: "bg-blue-50 text-[#0052CC] border-blue-100",
    badgeClass: "bg-blue-50 text-[#0052CC]",
    items: [
      {
        code: "1.1",
        title: "ตรวจสอบสิทธิการรักษาผ่าน API",
        bullets: [
          "ตรวจสอบสิทธิ UC, OFC, SSO, LGO, กทม, ขสมก และสถานะสิทธิอื่น ๆ",
          "รองรับ API สปสช. และกองทุนต่าง ๆ",
          "แสดงผลสิทธิแบบ Real-Time",
        ],
      },
      {
        code: "1.2",
        title: "ประมวลผลรายงานการขอ Authen",
        bullets: [
          "เก็บข้อมูลการ Authen รายวัน",
          "รายงานสถานะ สำเร็จ / ล้มเหลว / ไม่พบสิทธิ / Code หมดอายุ",
        ],
      },
      {
        code: "1.3",
        title: "นำเข้า Authen Code ผ่าน API",
        bullets: [
          "Import จาก สปสช. และกองทุนภายนอก",
          "Mapping อัตโนมัติให้กับ Visit / HN",
          "ตรวจสอบความถูกต้องและ Flag Error",
        ],
      },
    ],
  },
  {
    id: "claim-submission",
    number: "02",
    title: "ส่งเบิกค่ารักษาพยาบาล",
    subtitle: "Claim Submission - ทุกกองทุน",
    icon: FileCheck2,
    accentClass: "bg-sky-50 text-sky-700 border-sky-100",
    badgeClass: "bg-sky-50 text-sky-700",
    items: [
      {
        code: "2.1",
        title: "ส่งเบิก OP/CR (Outpatient / Chronic)",
        bullets: [
          "จัดทำแฟ้มข้อมูลตามมาตรฐาน",
          "เชื่อม OP/CR API",
          "ตรวจสอบ completeness: diag / procedure / pttype",
        ],
      },
      {
        code: "2.2",
        title: "ส่งเบิก OP-Anywhere (Walk-in)",
        bullets: [
          "รองรับแบบ Walk-in ตามเกณฑ์ UCS",
          "ผูก Authen Code อัตโนมัติ",
        ],
      },
      {
        code: "2.3",
        title: "ส่งเบิก OP-AE / เขตรอยต่อ",
        bullets: [
          "ครอบคลุมอุบัติเหตุฉุกเฉินข้ามเขต (AE)",
          "ตรวจสอบเกณฑ์อายุ Code / ขอบเขตบริการ",
        ],
      },
      {
        code: "2.4",
        title: "ส่งเบิก OP-Virtual Account (VA)",
        bullets: [
          "เชื่อมระบบบัญชี VA",
          "ดึงยอดค่ารักษาและสถานะการจ่ายเงิน",
        ],
      },
      {
        code: "2.5",
        title: "ส่งเบิก ER คุณภาพ",
        bullets: [
          "ส่งเคส ER ตามเกณฑ์คุณภาพ (Quality ER)",
          "ตรวจสอบ MOPH Criteria อัตโนมัติ",
        ],
      },
      {
        code: "2.6",
        title: "ส่งเบิกโรคเฉพาะทาง",
        bullets: [
          "SK - STEMI / ACS (กล้ามเนื้อหัวใจขาดเลือด)",
          "rt-PA - Stroke อุดตัน / ตีบ",
          "Clopidogrel Claim",
          "ตรวจสอบ clinical pathway และเกณฑ์เบิกอัตโนมัติ",
        ],
      },
      {
        code: "2.7",
        title: "ส่งเบิกงานทันตกรรม",
        bullets: [
          "ฟันปลอม / ฟันเทียม",
          "Fluoride (กลุ่มเสี่ยง)",
          "ใช้ค่า Service Code มาตรฐาน ทพ.",
        ],
      },
      {
        code: "2.8",
        title: "ส่งเบิก Instrument",
        bullets: [
          "ค่าวัสดุทางการแพทย์",
          "Mapping Item Code กับ Catalog กองทุน",
        ],
      },
      {
        code: "2.9",
        title: "ส่งเบิก Palliative Care",
        bullets: [
          "ดูแลระยะท้ายตามเกณฑ์ สปสช.",
          "ตรวจเยี่ยมที่บ้าน / Tele-consult",
        ],
      },
      {
        code: "2.10",
        title: "Telemedicine Claim",
        bullets: [
          "บันทึก Encounter Tele",
          "ส่งรายการยาตามมาตรฐาน Telehealth",
        ],
      },
      {
        code: "2.11",
        title: "Covid-19 Claim",
        bullets: [
          "OP Self-ATK",
          "การให้ยา",
          "Tele-consult",
          "Home Isolation",
        ],
      },
      {
        code: "2.12",
        title: "UCEP (บริการฉุกเฉิน 24 ชั่วโมงแรก)",
        bullets: [
          "ตรวจสอบเกณฑ์ UCEP",
          "ส่งเบิก 24 ชม. แรก",
          "ตรวจสอบสถานะการจ่ายเงิน",
        ],
      },
    ],
  },
  {
    id: "special-programs",
    number: "03",
    title: "บริการกองทุนเฉพาะทาง",
    subtitle: "Special Public-Health Programs",
    icon: HeartPulse,
    accentClass: "bg-cyan-50 text-cyan-700 border-cyan-100",
    badgeClass: "bg-cyan-50 text-cyan-700",
    items: [
      {
        code: "3.1",
        title: "PPFS (Preventive & Promotion Fund Service)",
        bullets: [
          "ดึงสถานะส่งเบิก PPFS ผ่าน API แบบ Real-Time",
          "เปรียบเทียบเคสที่ส่งแล้ว / ค้างส่ง / ติด C",
          "นำเข้า Statement ผ่าน API",
          "แสดง Dashboard สรุปผล",
        ],
      },
      {
        code: "3.2",
        title: "คัดกรองมะเร็งปากมดลูก - HPVcxs2020",
        bullets: [
          "ส่งข้อมูล HPV DNA + Cytology",
          "ตรวจสอบอายุและเงื่อนไขหญิงไทย-ต่างด้าว",
          "เก็บผล Lab",
        ],
      },
      {
        code: "3.3",
        title: "บริการฝากครรภ์ / โลหิตจางธาลัสซีเมีย",
        bullets: [
          "ANC 1-5 ครั้ง",
          "แบบทดสอบ Thalassemia",
          "บันทึกผล Screening",
        ],
      },
      {
        code: "3.4",
        title: "คัดกรองถ่ายภาพจอประสาทตา (Diabetic Retinopathy)",
        bullets: [
          "เก็บภาพ Retina",
          "ส่งข้อมูลผลตรวจผ่านระบบกองทุน",
        ],
      },
      {
        code: "3.5",
        title: "ตรวจหากลุ่มอาการดาวน์",
        bullets: [
          "NIPT / Quad test",
          "บันทึกความเสี่ยงและส่งเบิก",
        ],
      },
      {
        code: "3.6",
        title: "บริการหลังคลอด",
        bullets: [
          "PNC Visit",
          "เบิกค่าบริการตาม Package",
        ],
      },
      {
        code: "3.7",
        title: "บริการคุมกำเนิด",
        bullets: [
          "ยาเม็ด / ยาฉีด",
          "ห่วงอนามัย / ยาฝัง",
          "ถุงยางอนามัย (เบิก KTB)",
        ],
      },
      {
        code: "3.8",
        title: "ยุติการตั้งครรภ์ที่ไม่ปลอดภัย",
        bullets: [
          "เก็บข้อมูลตามกฎหมาย",
          "ส่งเบิกตามมาตรฐาน MOPH",
        ],
      },
      {
        code: "3.9",
        title: "แว่นตาเด็กที่มีสายตาผิดปกติ",
        bullets: [
          "คัดกรองสายตา",
          "จ่ายแว่น / ส่งเบิกกองทุน",
        ],
      },
      {
        code: "3.10",
        title: "คัดกรองรอยโรคเสี่ยงมะเร็งช่องปาก",
        bullets: [
          "CA Oral Screening",
          "ตรวจสอบกลุ่มเสี่ยง",
        ],
      },
      {
        code: "3.11",
        title: "คัดกรองวัณโรคกลุ่มเสี่ยงสูง - NTIP",
        bullets: [
          "TB Screening",
          "ส่งข้อมูลเข้าสู่ระบบ NTIP",
        ],
      },
      {
        code: "3.12",
        title: "ตรวจยีน BRCA1/BRCA2",
        bullets: [
          "สำหรับกลุ่มมะเร็งเต้านม",
          "รองรับผล Lab ส่งกองทุน",
        ],
      },
      {
        code: "3.13",
        title: "คัดกรองโลหิตจางจากขาดธาตุเหล็ก",
        bullets: [
          "Ferritin / Hb",
          "ส่งเบิกได้ตามเกณฑ์",
        ],
      },
      {
        code: "3.14",
        title: "ยาเม็ดเสริมธาตุเหล็ก",
        bullets: [
          "บันทึกการจ่ายยา",
          "รายงานจำนวนที่ให้บริการ",
        ],
      },
      {
        code: "3.15",
        title: "คัดกรองมะเร็งลำไส้ใหญ่ (FIT Test)",
        bullets: [
          "เก็บผล FIT",
          "ตรวจสอบ age criteria",
        ],
      },
      {
        code: "3.16",
        title: "คัดกรองโรคหัวใจและหลอดเลือด",
        bullets: [
          "CVD Risk Screening",
          "ส่งเบิกตามเกณฑ์ 12 เดือน/ครั้ง",
        ],
      },
    ],
  },
  {
    id: "other-claims",
    number: "04",
    title: "การส่งเบิกกองทุนอื่น ๆ",
    subtitle: "Other Claims",
    icon: Building2,
    accentClass: "bg-indigo-50 text-indigo-700 border-indigo-100",
    badgeClass: "bg-indigo-50 text-indigo-700",
    items: [
      {
        code: "4.1",
        title: "ส่งเบิกกองทุนสิทธิหลัก",
        bullets: [
          "UC (UCS) / ข้าราชการ (OFC)",
          "กทม / ขสมก / LGO",
          "SSO ประกันสังคม",
          "ผู้มีปัญหาสถานะสิทธิ",
          "Disability Claim (อุปกรณ์ผู้พิการ)",
        ],
      },
      {
        code: "4.2",
        title: "Health Rider Claim",
        bullets: [
          "สำหรับกรมธรรม์สวัสดิการพนักงาน",
          "Integration กับ HR / Insurance Company",
        ],
      },
    ],
  },
  {
    id: "finance-ar",
    number: "05",
    title: "ระบบสนับสนุนงานการเงิน / ลูกหนี้",
    subtitle: "Finance & AR Management",
    icon: Wallet,
    accentClass: "bg-emerald-50 text-emerald-700 border-emerald-100",
    badgeClass: "bg-emerald-50 text-emerald-700",
    items: [
      {
        code: "5.1",
        title: "รายงานผู้ป่วยชำระเงินเอง",
        bullets: ["แยกประเภทบริการ, เงินสด / บัตร / PromptPay"],
      },
      {
        code: "5.2",
        title: "Import Statement ผ่าน API",
        bullets: [
          "สปสช. / FDH / สกส. (กองทุน สกส.)",
          "ตรวจสอบยอดและ Reconcile อัตโนมัติ",
        ],
      },
      {
        code: "5.3",
        title: "ส่งข้อมูลการส่งเบิกทุกกองทุนผ่าน API",
        bullets: [
          "เก็บสถานะส่งเบิก",
          "ประวัติการส่งย้อนหลัง",
          "Error Handler",
        ],
      },
      {
        code: "5.4",
        title: "จัดทำลูกหนี้ทุกกองทุน",
        bullets: [
          "Aging Debtor",
          "รายงาน AR Summary / Details",
        ],
      },
      {
        code: "5.5",
        title: "Sync สถานะการส่งเบิก",
        bullets: [
          "สปสช. / FDH / สกส.",
          "Real-Time API Sync",
        ],
      },
    ],
  },
  {
    id: "catalog-data",
    number: "06",
    title: "Catalog & Data Integration",
    subtitle: "Standard Drug & Lab Mapping",
    icon: Database,
    accentClass: "bg-blue-50 text-[#0052CC] border-blue-100",
    badgeClass: "bg-blue-50 text-[#0052CC]",
    items: [
      {
        code: "6.1",
        title: "Drug Catalog API",
        bullets: [
          "ดึง Drug Code / Mapping / Price",
          "ตรวจสอบ Standard Code",
        ],
      },
      {
        code: "6.2",
        title: "Lab Catalog API",
        bullets: [
          "Lab Item / Lab Profile",
          "Mapping LOINC (ถ้ามี)",
        ],
      },
    ],
  },
  {
    id: "identity-labor",
    number: "07",
    title: "ระบบ Identity & International Labor",
    subtitle: "Foreign Worker Health Card & Biometrics",
    icon: Fingerprint,
    accentClass: "bg-teal-50 text-teal-700 border-teal-100",
    badgeClass: "bg-teal-50 text-teal-700",
    items: [
      {
        code: "7.1",
        title: "ขายบัตรสุขภาพต่างด้าว",
        bullets: [
          "ออกใบเสร็จ",
          "บันทึกข้อมูลผู้รับบริการต่างด้าว",
        ],
      },
      {
        code: "7.2",
        title: "สแกนลายนิ้วมือ",
        bullets: [
          "Fingerprint enroll",
          "เชื่อมฐานข้อมูลแรงงานต่างด้าว",
        ],
      },
    ],
  },
  {
    id: "emra",
    number: "08",
    title: "ระบบเวชระเบียนอิเล็กทรอนิกส์ (eMRA)",
    subtitle: "Medical Record Assessment - eMRA",
    icon: ClipboardCheck,
    accentClass: "bg-violet-50 text-violet-700 border-violet-100",
    badgeClass: "bg-violet-50 text-violet-700",
    directBullets: [
      "ประเมินความครบถ้วนของเวชระเบียน",
      "Check List OP / IP",
      "รายงานคะแนนคุณภาพเวชระเบียน",
    ],
  },
  {
    id: "checkup-vaccine",
    number: "09",
    title: "ระบบตรวจสุขภาพ / วัคซีน",
    subtitle: "SSO & MOPH",
    icon: Syringe,
    accentClass: "bg-amber-50 text-amber-700 border-amber-100",
    badgeClass: "bg-amber-50 text-amber-700",
    items: [
      {
        code: "9.1",
        title: "ตรวจสุขภาพประจำปีประกันสังคม",
        bullets: [
          "Package Checkup",
          "ส่งข้อมูลผลตรวจให้ SSO",
        ],
      },
      {
        code: "9.2",
        title: "ฉีดวัคซีนไข้หวัดใหญ่ (7 กลุ่มเสี่ยง)",
        bullets: [
          "ส่งเบิกวัคซีนแบบ API",
          "ตรวจสอบสิทธิกลุ่มเสี่ยง",
        ],
      },
      {
        code: "9.3",
        title: "ตรวจคัดกรองไวรัสตับอักเสบบี / ซี",
        bullets: [
          "HBsAg / Anti-HCV",
          "ส่งเบิกผ่านระบบกองทุน",
        ],
      },
    ],
  },
  {
    id: "core-platform",
    number: "10",
    title: "ระบบกลาง (Core Platform Features)",
    subtitle: "Validation, Dashboard, Queue & RBAC",
    icon: Cpu,
    accentClass: "bg-slate-100 text-slate-800 border-slate-200",
    badgeClass: "bg-slate-100 text-slate-700",
    items: [
      {
        code: "10.1",
        title: "Claim Data Validation",
        bullets: [
          "ตรวจสอบ completeness",
          "DIAG / PROCEDURE / DRUG / CHARGE",
          "Flag Error อัตโนมัติ",
        ],
      },
      {
        code: "10.2",
        title: "Claim Dashboard",
        bullets: [
          "จำนวนเคสและรายได้ที่คาดการณ์",
          "รายงานค้างส่ง / ส่งแล้ว / ผิดพลาด",
        ],
      },
      {
        code: "10.3",
        title: "Claim Audit Log",
        bullets: [
          "ประวัติการส่งทุกเคส",
          "บันทึก User, Timestamp, Status",
        ],
      },
      {
        code: "10.4",
        title: "Task Queue Engine",
        bullets: [
          "จัดคิวประมวลผลข้อมูลขนาดใหญ่",
          "รองรับหลายโรงพยาบาล (Multi-site)",
        ],
      },
      {
        code: "10.5",
        title: "Message Broker Integration",
        bullets: [
          "Redis Queue",
          "ใช้ในงาน Real-Time เช่น Authen, PPFS",
        ],
      },
      {
        code: "10.6",
        title: "ระบบผู้ใช้งานและสิทธิ์ (RBAC)",
        bullets: [
          "แยกบทบาท: Claim Officer, Auditor, Finance, Admin",
          "กำหนดสิทธิ์ตามเมนู",
        ],
      },
    ],
  },
];

function AnimatedHeading({
  text,
  className,
}: {
  text: string;
  className: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: "some" });

  return (
    <div ref={ref}>
      <RevealText
        as="h2"
        text={text}
        finalColor="#0F172A"
        isActive={isInView}
        colorize
        maxSweep={0.9}
        className={className}
      />
    </div>
  );
}

export function VitanixClaimDetail() {
  const [selectedGroupId, setSelectedGroupId] = useState<string>("all");

  const openContactModal = () => {
    window.dispatchEvent(new Event("top:open-contact-modal"));
  };

  const visibleGroups =
    selectedGroupId === "all"
      ? CLAIM_MODULE_GROUPS
      : CLAIM_MODULE_GROUPS.filter((g) => g.id === selectedGroupId);

  return (
    <>
      <div
        id="details-deep-dive"
        className="w-full bg-white border-y border-slate-200/80 pt-14 sm:pt-18 pb-16 sm:pb-20 mt-10 sm:mt-14 mb-10 sm:mb-14"
      >
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-12 sm:space-y-16">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-600">
                  IT SOLUTION &amp; PRODUCT
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-[11px] font-semibold text-[#0052CC] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                  Hospital Claim Management
                </span>
                <span className="text-[11px] font-medium text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  Product 01
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Vitanix Claim
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-2xl leading-relaxed">
                ระบบบริหารจัดการข้อมูล ตรวจสอบสิทธิ ขอ Authen และส่งเบิกค่ารักษาพยาบาลอัตโนมัติครบทุกกองทุนสุขภาพ พร้อมระบบการเงิน ลูกหนี้ และ Pre-Audit ครบวงจร
              </p>
            </div>

            <Button
              type="button"
              onClick={openContactModal}
              className="rounded-full bg-[#0066FF] hover:bg-blue-700 text-white px-5 h-10 text-xs sm:text-sm font-semibold shadow-sm shrink-0 gap-2 cursor-pointer self-start sm:self-auto"
            >
              <PhoneCall className="w-4 h-4" />
              Contact Sales
            </Button>
          </div>

          {/* Section 1: Context Diagram */}
          <section className="rounded-3xl border border-slate-200/90 bg-slate-50/70 p-5 sm:p-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0052CC]">
                CONTEXT DIAGRAM • CLAIM ARCHITECTURE
              </span>
              <AnimatedHeading
                text="ภาพรวมโครงสร้างการเชื่อมต่อระบบ Vitanix Claim"
                className="mt-2 text-xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
              />
              <p className="mt-2 text-xs leading-relaxed text-slate-600 sm:text-sm">
                เชื่อมโยงระบบ HIS ของโรงพยาบาลเข้ากับ API กลางของกองทุนสุขภาพทุกประเภท ตั้งแต่ตรวจสอบสิทธิ ขอ Authen Code ส่งเบิกค่ารักษาพยาบาล ไปจนถึงนำเข้า Statement และบริหารลูกหนี้แบบ Real-Time
              </p>
            </div>

            <div className="relative mx-auto mt-6 max-w-4xl rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm overflow-hidden">
              <Image
                src="/images/software-solution/Claim/vitanix-context-diagram.jpg"
                alt="ภาพรวมโครงสร้างการเชื่อมต่อระบบ Vitanix Claim (Context Diagram)"
                width={1024}
                height={706}
                sizes="(max-width: 768px) 92vw, 896px"
                className="block h-auto w-full rounded-xl"
              />
              <WatermarkOverlay />
            </div>
          </section>

          {/* Section 2: Complete 10-Module Specification */}
          <section className="space-y-6 sm:space-y-8">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-[#EEF5FF] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#0052CC]">
                <Activity className="h-3.5 w-3.5" />
                10 COMPLETE MODULES • FULL SCOPE
              </span>
              <AnimatedHeading
                text="ขอบเขตความสามารถระบบ Vitanix Claim ครบทั้ง 10 หมวดหลัก"
                className="text-xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
              />
              <p className="max-w-2xl text-xs leading-relaxed text-slate-600 sm:text-sm">
                เลือกกรองดูทีละหมวด หรือแสดงทั้งหมดเพื่อดูรายละเอียดความสามารถของระบบครบทุกกองทุน
              </p>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedGroupId("all")}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer border ${
                  selectedGroupId === "all"
                    ? "bg-[#0062FF] text-white border-[#0062FF] shadow-xs"
                    : "bg-white text-slate-700 border-slate-200 hover:border-blue-200 hover:text-[#0052CC]"
                }`}
              >
                ทั้งหมด (10 หมวด)
              </button>
              {CLAIM_MODULE_GROUPS.map((group) => {
                const isActive = selectedGroupId === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => setSelectedGroupId(group.id)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all cursor-pointer border ${
                      isActive
                        ? "bg-[#0062FF] text-white border-[#0062FF] shadow-xs"
                        : "bg-slate-50 text-slate-700 border-slate-200/90 hover:border-blue-200 hover:bg-blue-50/40 hover:text-[#0052CC]"
                    }`}
                  >
                    {group.number}. {group.title}
                  </button>
                );
              })}
            </div>

            {/* Module Groups List */}
            <div className="space-y-6">
              {visibleGroups.map((group) => {
                const Icon = group.icon;
                const itemCount = group.items?.length ?? group.directBullets?.length ?? 0;

                return (
                  <div
                    key={group.id}
                    className="rounded-3xl border border-slate-200/90 bg-[#F8FAFC] p-5 sm:p-7 space-y-5"
                  >
                    {/* Group Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-200/80">
                      <div className="flex items-start sm:items-center gap-3.5">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${group.accentClass}`}
                        >
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold ${group.badgeClass}`}
                            >
                              หมวด {group.number}
                            </span>
                            <span className="text-xs font-medium text-slate-600">
                              {group.subtitle}
                            </span>
                          </div>
                          <h3 className="mt-1 text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight">
                            {group.title}
                          </h3>
                        </div>
                      </div>

                      <span className="self-start sm:self-center rounded-full bg-white border border-slate-200 px-3 py-1 text-[11px] font-semibold text-slate-600 shrink-0">
                        {group.items ? `${itemCount} ระบบย่อย` : `${itemCount} ความสามารถหลัก`}
                      </span>
                    </div>

                    {/* Direct Bullets (e.g. Module 08 eMRA) */}
                    {group.directBullets && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {group.directBullets.map((bullet, idx) => (
                          <Card
                            key={idx}
                            className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-2xs flex items-start gap-2.5"
                          >
                            <CheckCircle2 className="h-4 w-4 text-[#0066FF] shrink-0 mt-0.5" />
                            <span className="text-xs sm:text-sm font-medium text-slate-700 leading-relaxed">
                              {bullet}
                            </span>
                          </Card>
                        ))}
                      </div>
                    )}

                    {/* Sub-Items Grid */}
                    {group.items && (
                      <div
                        className={`grid grid-cols-1 gap-3.5 ${
                          group.items.length === 2
                            ? "md:grid-cols-2"
                            : "md:grid-cols-2 lg:grid-cols-3"
                        }`}
                      >
                        {group.items.map((item) => (
                          <Card
                            key={item.code}
                            className="rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-2xs hover:border-blue-200 hover:shadow-sm transition-all flex flex-col"
                          >
                            <div className="flex items-start gap-2.5 mb-3">
                              <span className="inline-flex shrink-0 items-center justify-center rounded-lg bg-blue-50 border border-blue-100 px-2 py-0.5 font-mono text-[11px] font-bold text-[#0052CC]">
                                {item.code}
                              </span>
                              <h4 className="text-sm font-bold text-slate-900 leading-snug">
                                {item.title}
                              </h4>
                            </div>
                            <ul className="space-y-1.5 text-xs text-slate-600 leading-relaxed">
                              {item.bullets.map((line, i) => (
                                <li key={i} className="flex items-start gap-2">
                                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0066FF]" />
                                  <span>{line}</span>
                                </li>
                              ))}
                            </ul>
                          </Card>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      {/* CTA Banner */}
      <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6">
        <SolutionCtaBanner
          description="เราพร้อมเป็นส่วนหนึ่งในการขับเคลื่อนโรงพยาบาลของคุณด้วยระบบบริหารจัดการงานเคลมที่แม่นยำและครบวงจร"
          secondaryText="ดูโซลูชันทั้งหมด"
          secondaryHref="/solutions"
        />
      </div>
    </>
  );
}

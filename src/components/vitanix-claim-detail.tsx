"use client";

import React, { useRef } from "react";
import Image from "next/image";
import { useInView } from "framer-motion";
import { RevealText } from "@/components/reveal-text";
import {
  Award,
  CheckCircle2,
  Headphones,
  Layers,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";

const ARCHITECTURE_STEPS = [
  {
    badge: "STEP 01",
    tag: "Data & Query Structure",
    title: "เชื่อม HIS และส่งสิทธิ์",
    description:
      "รับข้อมูลจาก HIS เพื่อจัดโครงสร้างข้อมูล (Data / Query Structure) และเตรียมข้อมูลก่อนส่งตรวจสอบ",
    highlight: false,
  },
  {
    badge: "STEP 02",
    tag: "Authen & Approve",
    title: "ขอ Authen & Approve Code อัตโนมัติ",
    description:
      "เชื่อมต่อไปยัง API กลางเพื่อขอ Authen Code และ Approve Code แบบอัตโนมัติ ลดขั้นตอนงานหน้างาน",
    highlight: false,
  },
  {
    badge: "STEP 03",
    tag: "Pre-Audit & Claim Engine",
    title: "ชุดคำสั่ง Claim Data Warehouse",
    description:
      "ประมวลผล ตรวจสอบเงื่อนไขและกฎการเบิกจ่ายด้วย Vitanix Claim Engine พร้อมเก็บประวัติใน Claim Data Warehouse",
    highlight: false,
  },
  {
    badge: "STEP 04",
    tag: "Multi-Fund Gateway",
    title: "ส่งเบิกทุกกองทุน & STM Check",
    description:
      "ส่งข้อมูลเคลมไปยังกองทุนสุขภาพ (MOPH Claim, AIA, FDH, NHSO) และติดตามยอดชดเชย (STM)",
    highlight: false,
  },
];

const FEATURE_1_BULLETS = [
  "ตรวจสอบสิทธิและขอ Authen Code ผ่าน Single System เชื่อมต่อ NHSO ได้ทันที",
  "ระบบส่งข้อมูลแบบ Real-Time API พร้อมซิงค์ 16 แฟ้มมาตรฐานระหว่าง HIS และ FDH",
  "ช่วยอัปเดตและซิงค์รหัสยาและแล็บ (Drug & Lab Catalog) ให้ถูกต้องตามมาตรฐานล่าสุดอัตโนมัติ",
];

const FEATURE_2_HIGHLIGHTS = [
  {
    icon: CheckCircle2,
    title: "ระบบแจ้งเตือนเคสติด C และข้อมูลไม่ครบก่อนส่งเบิกจริง",
    desc: "ลดโอกาสถูกปฏิเสธเคลมและช่วยให้เจ้าหน้าที่แก้ไขเวชระเบียนได้ทันเวลา",
  },
  {
    icon: Award,
    title: "นำเข้าไฟล์ Statement (STM) กระทบยอดอัตโนมัติ",
    desc: "ตรวจสอบยอดรับชำระเทียบกับลูกหนี้ค่ารักษาพยาบาลได้อย่างแม่นยำ",
  },
  {
    icon: Zap,
    title: "แดชบอร์ดสรุปภาพรวมรายวันและสถิติแยกรายกองทุน",
    desc: "ช่วยให้ฝ่ายการเงินและผู้บริหารมองเห็นกระแสเงินสดและยอดเบิกจ่ายแบบ Real-Time",
  },
];

const VITANIX_MODULES = [
  {
    title: "การตรวจสิทธิและ Authen Code",
    subtitle: "Eligibility & Verification",
    bullets: [
      "ตรวจสอบสิทธิผู้ป่วยแบบ Real-Time ผ่านระบบกลาง",
      "ขอ Authen Code และ Approve Code อัตโนมัติ",
      "ลดขั้นตอนซ้ำซ้อนที่จุดลงทะเบียนผู้ป่วยนอกและผู้ป่วยใน",
    ],
  },
  {
    title: "เช็กความถูกต้องและกฎ Pre-Audit",
    subtitle: "Smart Pre-Audit Rule Engine",
    bullets: [
      "ตรวจสอบรหัสโรค ICD-10, ICD-9-CM และ 16 แฟ้มอัตโนมัติ",
      "แจ้งเตือนเคสเสี่ยงติด C หรือข้อมูลไม่ครบก่อนส่งเบิกจริง",
      "ลดอัตราการถูกปฏิเสธจ่าย (Rejected Claims)",
    ],
  },
  {
    title: "ส่งเบิกหลายกองทุนและติดตามสถานะ",
    subtitle: "Multi-Fund Claim Submission",
    bullets: [
      "รองรับ MOPH Claim, FDH, NHSO, ประกันสังคม และ AIA",
      "ติดตามสถานะการส่งเบิกรายเคสและรายกองทุนในหน้าจอเดียว",
      "ส่งซ้ำและจัดการเคสแก้ไขได้สะดวก รวดเร็ว",
    ],
  },
  {
    title: "วิเคราะห์ยอดรับ, STM และ Dashboard",
    subtitle: "Financial Analytics & STM Sync",
    bullets: [
      "นำเข้าไฟล์ STM เพื่อกระทบยอดรับชำระอัตโนมัติ",
      "เปรียบเทียบยอดส่งเบิก ยอดอนุมัติ และยอดค้างรับรายเดือน",
      "สรุปกราฟและรายงานผู้บริหารแบบ Real-Time",
    ],
  },
  {
    title: "เชื่อมต่อ HIS และ Catalog มาตรฐาน",
    subtitle: "HIS Integration & Catalog Sync",
    bullets: [
      "เชื่อมข้อมูลการรักษา ยา และแล็บจาก HIS ผ่าน API มาตรฐาน",
      "ซิงค์รหัส Drug & Lab Catalog ให้ตรงตามเกณฑ์กองทุนล่าสุด",
      "รองรับการทำงานร่วมกับ Panacea Plus HIS และ HIS อื่นๆ",
    ],
  },
  {
    title: "ระบบตรวจสอบย้อนหลังและความปลอดภัย",
    subtitle: "Audit Trail & Security Control",
    bullets: [
      "บันทึก Audit Log การแก้ไขและส่งข้อมูลเคลมทุกขั้นตอน",
      "กำหนดสิทธิ์ผู้ใช้งานตามบทบาท (Role-Based Access)",
      "จัดเก็บข้อมูลตามมาตรฐานความปลอดภัยและ PDPA",
    ],
  },
];

const VITANIX_WHY_CHOOSE = [
  {
    icon: Stethoscope,
    iconBoxClass: "bg-cyan-50 text-cyan-600",
    title: "ความเชี่ยวชาญด้านระบบสุขภาพ",
    desc: "โซลูชันที่พัฒนาขึ้นเพื่อรองรับกระบวนการทำงานของโรงพยาบาลและการบริหารจัดการด้านการแพทย์โดยเฉพาะ",
  },
  {
    icon: Layers,
    iconBoxClass: "bg-indigo-50 text-indigo-600",
    title: "เทคโนโลยีที่เชื่อมโยงครบวงจร",
    desc: "ระบบซอฟต์แวร์ที่ทำงานเชื่อมโยงข้อมูลระหว่างแผนกต่าง ๆ ภายในองค์กรได้อย่างราบรื่นไร้รอยต่อ",
  },
  {
    icon: Zap,
    iconBoxClass: "bg-amber-50 text-amber-600",
    title: "เพิ่มประสิทธิภาพการดำเนินงาน",
    desc: "ลดขั้นตอนการทำงานซ้ำซ้อน ลดภาระงานเอกสาร และยกระดับความถูกต้องรวดเร็วในการจัดการข้อมูล",
  },
  {
    icon: Headphones,
    iconBoxClass: "bg-emerald-50 text-emerald-600",
    title: "บริการดูแลและสนับสนุนที่มั่นใจได้",
    desc: "ทีมผู้เชี่ยวชาญพร้อมดูแลการติดตั้ง วางระบบ ฝึกอบรมผู้ใช้งาน และบำรุงรักษาระบบอย่างใกล้ชิดต่อเนื่อง",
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
  const openContactModal = () => {
    window.dispatchEvent(new Event("top:open-contact-modal"));
  };

  return (
    <>
      <div
        id="details-deep-dive"
        className="w-full bg-white border-y border-slate-200/80 pt-14 sm:pt-18 pb-16 sm:pb-20 mt-10 sm:mt-14 mb-10 sm:mb-14"
      >
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-14 sm:space-y-18">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                  IT SOLUTION &amp; PRODUCT
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                  Hospital Claim Management
                </span>
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  Product 01
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Vitanix Claim
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-2xl leading-relaxed">
                ระบบบริหารจัดการข้อมูลและตรวจสอบสิทธิเบิกจ่ายค่ารักษาพยาบาลอัตโนมัติ (Pre-Audit) เชื่อมโยงระบบ HIS สู่ทุกกองทุนสุขภาพอย่างแม่นยำ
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

          {/* Section 1: Context Diagram & Architecture Overview */}
          <section className="rounded-3xl border border-slate-200/90 bg-slate-50/70 p-5 sm:p-8">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-600">
                CONTEXT DIAGRAM • CLAIM ARCHITECTURE
              </span>
              <AnimatedHeading
                text="ภาพรวมโครงสร้างการเชื่อมต่อระบบ Vitanix Claim (Context Diagram)"
                className="mt-2 text-xl font-extrabold tracking-tight text-slate-900 sm:text-3xl"
              />
              <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                การแลกเปลี่ยนข้อมูลแบบไร้รอยต่อระหว่างระบบ HIS ของโรงพยาบาลกับ API กลาง เพื่อทำ Data/Query Structure,
                เช็กสิทธิ์/ขอ Authen Code, Approve Code และส่ง Claim ไปยังทุกกองทุน พร้อมฐานข้อมูลติดตามผลและวิเคราะห์ข้อมูล
              </p>
            </div>

            <div className="relative mx-auto mt-6 max-w-4xl rounded-2xl border border-slate-200 bg-white p-3 sm:p-4 shadow-sm overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/software-solution/Claim/vitanix-context-diagram.jpg"
                alt="ภาพรวมโครงสร้างการเชื่อมต่อระบบ Vitanix Claim (Context Diagram)"
                loading="lazy"
                decoding="async"
                className="block h-auto w-full rounded-xl"
              />
              <WatermarkOverlay />
            </div>

            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {ARCHITECTURE_STEPS.map((step) => (
                <Card
                  key={step.badge}
                  className={`rounded-2xl border p-4 shadow-xs ${
                    step.highlight
                      ? "border-blue-300 bg-blue-50/50"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-600">
                      {step.badge}
                    </span>
                    <span className="rounded-full border border-blue-100 bg-blue-50 px-2 py-0.5 text-[10px] text-blue-700">
                      {step.tag}
                    </span>
                  </div>
                  <h4 className="mt-1.5 text-xs font-bold text-slate-900">
                    {step.title}
                  </h4>
                  <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                    {step.description}
                  </p>
                </Card>
              ))}
            </div>
          </section>

          {/* Section 2: Feature Block 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="text-[11px] font-bold text-blue-600 tracking-wider uppercase block">
                SEAMLESS CLAIM INTEGRATION
              </span>
              <AnimatedHeading
                text="เชื่อมต่อระบบ HIS สู่ทุกกองทุนสุขภาพแบบครบวงจรอัตโนมัติ"
                className="text-xl sm:text-3xl font-extrabold text-slate-900 leading-snug"
              />
              <div className="text-xs sm:text-sm text-slate-600 leading-relaxed space-y-2.5">
                <p>
                  Vitanix Claim ช่วยยกระดับการบริหารจัดการงานเคลมตั้งแต่ต้นน้ำจนถึงปลายน้ำ เชื่อมต่อข้อมูลผู้ป่วย รายการรักษา ยา
                  และหัตถการจากระบบ HIS ผ่าน API มาตรฐาน พร้อมซิงค์ Catalog และรหัสมาตรฐานอย่างเป็นระบบ
                </p>
                <p>
                  รองรับการส่งเบิกจ่ายครบทุกกองทุนหลัก ได้แก่ MOPH Claim, FDH (Financial Data Hub), NHSO (สปสช.), ประกันสังคม,
                  กรมบัญชีกลาง และบริษัทประกันเอกชน (AIA / e-Claim) ในหน้าจอเดียว
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                {FEATURE_1_BULLETS.map((bullet, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-slate-700 font-medium">
                      {bullet}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <Card className="rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-200/50 overflow-hidden bg-slate-50 p-2 group">
                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-white border border-slate-200/60">
                  <Image
                    src="/images/software-solution/Claim/vitanix-dashboard-daily.jpg"
                    alt="Vitanix Claim Daily Dashboard"
                    fill
                    className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    unoptimized
                  />
                  <WatermarkOverlay />
                </div>
              </Card>
            </div>
          </div>

          {/* Section 3: Feature Block 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 order-2 lg:order-1">
              <Card className="rounded-3xl border border-slate-200/90 shadow-lg shadow-slate-200/50 overflow-hidden bg-slate-50 p-2 group">
                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden bg-white border border-slate-200/60">
                  <Image
                    src="/images/software-solution/Claim/vitanix-dashboard-stm.jpg"
                    alt="Vitanix Claim Pre-Audit & STM Dashboard"
                    fill
                    className="object-cover object-top group-hover:scale-105 transition-transform duration-500"
                    unoptimized
                  />
                  <WatermarkOverlay />
                </div>
              </Card>
            </div>

            <div className="lg:col-span-6 space-y-4 order-1 lg:order-2">
              <span className="text-[11px] font-bold text-blue-600 tracking-wider uppercase block">
                PRE-AUDIT &amp; STM RECONCILIATION
              </span>
              <AnimatedHeading
                text="ตรวจจับข้อผิดพลาดก่อนส่งเคลม ลดเคสติด C และติดตามยอด STM เรียลไทม์"
                className="text-xl sm:text-3xl font-extrabold text-slate-900 leading-snug"
              />
              <div className="text-xs sm:text-sm text-slate-600 leading-relaxed space-y-2.5">
                <p>
                  มาพร้อมชุดกฎ Pre-Audit อัจฉริยะที่ช่วยคัดกรองความถูกต้องของรหัสโรค ICD-10, ICD-9-CM
                  และเงื่อนไขกองทุนก่อนส่งเบิกจริง ช่วยแจ้งเตือนเคสที่ข้อมูลไม่ครบหรือเสี่ยงติด C ให้เจ้าหน้าที่แก้ไขได้ทันท่วงที
                </p>
                <p>
                  ติดตามสถานะการส่งเบิก รายการรอส่ง, ส่งเบิกสำเร็จ, เคสติด C รวมถึงนำเข้าไฟล์ STM (Statement)
                  เพื่อตรวจสอบยอดชดเชยรายรับเทียบกับยอดส่งเบิกและลูกหนี้ค่ารักษาพยาบาลแบบ Real-Time สำหรับผู้บริหาร
                </p>
              </div>

              <div className="space-y-3 pt-2">
                {FEATURE_2_HIGHLIGHTS.map((hl, idx) => {
                  const Icon = hl.icon;
                  return (
                    <div
                      key={idx}
                      className="p-3.5 rounded-2xl bg-blue-50/80 border border-blue-100 flex items-center gap-3"
                    >
                      <span className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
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
                  );
                })}
              </div>
            </div>
          </div>
          {/* Section 4: 6-Card Module Grid (inside white section) */}
          <section className="pt-4 sm:pt-6">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex rounded-full border border-blue-100 bg-[#EEF5FF] px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#1264F5]">
                  VITANIX CLAIM COMPLETE MODULES
                </span>
                <AnimatedHeading
                  text="ครบทุกฟังก์ชันการเบิกจ่ายค่ารักษาพยาบาลในระบบเดียว"
                  className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl"
                />
              </div>
              <p className="max-w-lg text-xs leading-relaxed text-slate-500 sm:text-right sm:text-sm">
                สรุปโครงสร้างความสามารถหลักทั้ง 6 กลุ่มโมดูล ครอบคลุมตั้งแต่จุดตรวจสอบสิทธิหน้างานจนถึงการรับยอดชดเชย STM
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {VITANIX_MODULES.map((mod, index) => (
                <Card
                  key={mod.title}
                  className="min-h-[260px] rounded-[22px] border border-slate-200/90 bg-[#F8FAFC] p-6 shadow-xs transition hover:border-blue-200 hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-blue-100 bg-white text-blue-600">
                      {index % 3 === 0 ? (
                        <ShieldCheck className="h-5 w-5" />
                      ) : index % 3 === 1 ? (
                        <Layers className="h-5 w-5" />
                      ) : (
                        <Zap className="h-5 w-5" />
                      )}
                    </div>
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 font-mono text-[10px] font-semibold text-blue-600">
                      0{index + 1}
                    </span>
                  </div>
                  <h4 className="mt-5 text-base font-bold leading-snug text-slate-900">
                    {mod.title}
                  </h4>
                  <p className="mt-1.5 text-[11px] font-medium text-blue-600">
                    {mod.subtitle}
                  </p>
                  <ul className="mt-2.5 space-y-2 text-xs leading-5 text-slate-500">
                    {mod.bullets.map((line, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-600" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </Card>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Section 5: Why Choose Vitanix Claim + CTA Banner (on #F8FAFC) */}
      <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-12 sm:space-y-16">
        <div className="space-y-8 pt-2">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="text-[11px] font-bold text-blue-600 tracking-wider uppercase block">
              ทำไมต้องเลือกโซลูชันของเรา
            </span>
            <AnimatedHeading
              text="เทคโนโลยีที่ยกระดับการบริการทางการแพทย์อย่างยั่งยืน"
              className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight"
            />
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              โซลูชันของเราได้รับการออกแบบมาเพื่อช่วยให้โรงพยาบาลและองค์กรด้านสุขภาพเพิ่มประสิทธิภาพการดำเนินงาน รองรับ
              <br className="hidden sm:inline" /> การทำงานแบบดิจิทัล และบริหารจัดการข้อมูลได้อย่างแม่นยำครบวงจร
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {VITANIX_WHY_CHOOSE.map((card) => {
              const Icon = card.icon;
              return (
                <Card
                  key={card.title}
                  className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-200 transition-all space-y-3"
                >
                  <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${card.iconBoxClass}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{card.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{card.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>

        <SolutionCtaBanner
          description="เราพร้อมเป็นส่วนหนึ่งในการขับเคลื่อนโรงพยาบาลของคุณด้วยระบบบริหารจัดการงานเคลมที่แม่นยำและครบวงจร"
          secondaryText="ดูโซลูชันทั้งหมด"
          secondaryHref="/solutions"
        />
      </div>
    </>
  );
}

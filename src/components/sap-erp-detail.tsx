"use client";

import React from "react";
import {
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileCheck2,
  FileSpreadsheet,
  KeyRound,
  Landmark,
  Layers,
  Package,
  PhoneCall,
  Receipt,
  ShieldCheck,
  Users,
  Wallet,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";

const BACK_OFFICE_SYSTEMS = [
  {
    icon: BookOpen,
    title: "ระบบบัญชีแยกประเภททั่วไป (General Ledger)",
    desc: "ครอบคลุมบัญชีเจ้าหนี้ (AP), บัญชีลูกหนี้ (AR) และงานภาษี (Tax) เชื่อมโยงข้อมูลออนไลน์แบบ Real-Time",
  },
  {
    icon: Users,
    title: "ระบบงานทรัพยากรบุคคล (Human Resource)",
    desc: "บริหารโครงสร้างองค์กร ประวัติบุคลากร การอนุมัติลางาน และพัฒนาทักษะผ่านระบบออนไลน์และ Mobile",
  },
  {
    icon: Wallet,
    title: "ระบบงานเงินเดือนและค่าตอบแทน (Payroll & Compensation)",
    desc: "คำนวณเงินเดือน โอที ค่าเวร และค่าตอบแทน P4P เชื่อมโยงต้นทุนรายหน่วยงานอัตโนมัติ",
  },
  {
    icon: Building2,
    title: "ระบบงานบริหารทรัพย์สิน (Assets Management)",
    desc: "ทะเบียนครุภัณฑ์ การโอนย้าย ซ่อมบำรุง แทงจำหน่าย และคำนวณค่าเสื่อมราคาอย่างแม่นยำ",
  },
  {
    icon: ClipboardCheck,
    title: "ระบบงานพัฒนาคุณภาพ (Quality Development)",
    desc: "สนับสนุนมาตรฐานการบริหารคุณภาพโรงพยาบาล พร้อมติดตามตัวชี้วัดและเอกสารสำคัญ",
  },
  {
    icon: FileCheck2,
    title: "ระบบบริหารสัญญาและแผนงบประมาณ (Contract & Budget Plan)",
    desc: "ควบคุมงบประมาณประจำปี ตรวจสอบสัญญาคู่ค้า พร้อมแจ้งเตือนสถานะสำคัญแบบ Real-Time",
  },
  {
    icon: BarChart3,
    title: "ระบบข้อมูลเพื่อการบริหาร (Business Intelligence / MIS)",
    desc: "แสดงตัวเลขการเรียกเก็บ ต้นทุน และข้อมูลเชิงลึกเพื่อสนับสนุนการตัดสินใจของผู้บริหาร",
  },
];

const MIS_PILLARS = [
  {
    image: "/images/software-solution/ERP/erp-7.png",
    title: "MIS Financial",
    desc: "วิเคราะห์รายรับ รายจ่าย กระแสเงินสด และสถานะลูกหนี้-เจ้าหนี้ของโรงพยาบาลแบบ Real-Time",
  },
  {
    image: "/images/software-solution/ERP/erp-8.png",
    title: "HR & Workforce Management",
    desc: "บริหารจัดการข้อมูลบุคลากร โครงสร้างกำลังคน การลางาน และการประเมินผลอย่างเป็นระบบ",
  },
  {
    image: "/images/software-solution/ERP/erp-9.png",
    title: "Budget & Cost Control",
    desc: "ควบคุมแผนงบประมาณ ตรวจสอบต้นทุนบริการ และวิเคราะห์ความคุ้มค่าการลงทุนในแต่ละหน่วยงาน",
  },
];

const WORKFORCE_BULLETS_1 = [
  "แสดงภาพรวมจำนวนบุคลากรทั้งหมด ตำแหน่งว่าง ระดับบริหาร (Management & Supervisor) และฝ่ายปฏิบัติการแบบ Real-Time",
  "วิเคราะห์โครงสร้างบุคลากรตามเพศ ช่วงอายุ และรุ่น (Generation) เพื่อวางแผนอัตรากำลังระยะยาว",
  "ติดตามสถิติการรับเข้าใหม่ (New Hires) และการลาออก (Left Employment) แยกรายปีได้อย่างแม่นยำ",
  "เชื่อมโยงข้อมูลบุคลากรเข้ากับระบบเงินเดือน ค่าล่วงเวลา และแผนพัฒนาบุคลากรในแพลตฟอร์มเดียว",
];

const WORKFORCE_BULLETS_2 = [
  "รองรับการอนุมัติลางาน การอบรม และการตรวจสอบข้อมูลเงินเดือนแบบ Real-Time ผ่านอุปกรณ์ Mobile",
  "คำนวณต้นทุนค่าตอบแทนบุคลากร (Labor Cost) จากเงินเดือน โอที ค่าเวร และ P4P แยกรายแผนกอัตโนมัติ",
  "ลดความซ้ำซ้อนในการจัดทำรายงานฝ่ายบุคคลและการเงิน พร้อมตรวจสอบประวัติย้อนหลังได้อย่างโปร่งใส",
  "ส่งออกรายงานวิเคราะห์ในรูปแบบ Excel, Word หรือ PDF เพื่อใช้ประกอบการประชุมผู้บริหารได้ทันที",
];

const SAP_CAPABILITIES = [
  {
    icon: Landmark,
    title: "ระบบบัญชีและการเงิน (Financials & Banking)",
    desc: "บริหารบัญชีแยกประเภท บัญชีเจ้าหนี้-ลูกหนี้ งบการเงิน และระบบธนาคารตามมาตรฐานบัญชีสากล",
  },
  {
    icon: Package,
    title: "บริหารคลังเวชภัณฑ์และวัสดุ (Inventory)",
    desc: "ควบคุมสต็อกเวชภัณฑ์ วัสดุสิ้นเปลือง และการเบิกจ่ายแบบ Real-Time ลดปัญหาสินค้าคงคลังคลาดเคลื่อน",
  },
  {
    icon: Receipt,
    title: "จัดซื้อจัดจ้างและคู่ค้า (Purchasing A/P & Business Partners)",
    desc: "จัดการกระบวนการขอซื้อ สั่งซื้อ ตรวจรับ และบริหารข้อมูลคู่ค้า-เจ้าหนี้อย่างเป็นระบบ",
  },
  {
    icon: Database,
    title: "เชื่อมโยง HIS Interface to SAP",
    desc: "เชื่อมต่อข้อมูลการรักษาพยาบาลและการเรียกเก็บจาก Panacea Plus HIS เข้าสู่ SAP Business One อัตโนมัติ",
  },
  {
    icon: Layers,
    title: "บริหารโครงการและทรัพยากร (Project, Resources & Service)",
    desc: "รองรับการวางแผนทรัพยากร (MRP), การบริหารโครงการ และการติดตามงานบริการภายในองค์กร",
  },
  {
    icon: FileSpreadsheet,
    title: "รายงานและความปลอดภัยระดับสากล (Reporting & Security)",
    desc: "Export รายงานเป็น Excel, Word, PDF ได้ทันที พร้อมกำหนดสิทธิ์การเข้าถึงข้อมูลอย่างรัดกุม",
  },
];

const PDPA_SUMMARY_BULLETS = [
  "กำหนดสิทธิ์การเข้าถึงข้อมูลส่วนบุคคลและข้อมูลผู้ป่วยตามบทบาทหน้าที่ (Role-Based Access Control)",
  "บันทึกประวัติการเข้าถึง แก้ไข และส่งออกข้อมูลทั้งหมด (Audit Trail) เพื่อรองรับการตรวจสอบย้อนหลัง",
  "จัดเก็บและส่งผ่านข้อมูลสำคัญด้วยการเข้ารหัสตามมาตรฐานความปลอดภัยสารสนเทศโรงพยาบาล",
  "บริหารจัดการคำยินยอม (Consent Management) อย่างเป็นระบบ โปร่งใส และตรวจสอบได้ตลอดเวลา",
];

const PDPA_CONSENT_GUIDELINES = [
  "แจ้งวัตถุประสงค์ในการเก็บ รวบรวม และใช้ข้อมูลส่วนบุคคลอย่างชัดเจนด้วยภาษาที่เข้าใจง่าย",
  "ผู้ให้ข้อมูลต้องเป็นผู้กดยืนยันความยินยอมด้วยตนเอง (Active Opt-in) ไม่บังคับหรือติ๊กเลือกไว้ล่วงหน้า",
  "แยกรายการขอความยินยอมออกจากเงื่อนไขการใช้งานทั่วไปอย่างชัดเจน",
  "รองรับการเก็บหลักฐานการยินยอมและการถอนความยินยอมตามสิทธิของเจ้าของข้อมูล",
];

function SectionBanner({
  badge,
  title,
  subtitle,
}: {
  badge: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-blue-50/90 via-sky-50/80 to-blue-50/90 border border-blue-100/90 px-5 py-4 sm:px-8 sm:py-5 text-center space-y-1">
      <span className="inline-block text-[10px] sm:text-[11px] font-mono font-semibold uppercase tracking-widest text-[#0066FF]">
        {badge}
      </span>
      <h3 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
        {title}
      </h3>
      {subtitle && (
        <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function SapErpDetail() {
  const openContactModal = () => {
    window.dispatchEvent(new Event("top:open-contact-modal"));
  };

  return (
    <>
      <div
        id="details-deep-dive"
        className="w-full bg-white border-y border-slate-200/80 py-14 sm:py-18 my-10 sm:my-14"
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
                  Enterprise Resource Planning
                </span>
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  SAP Business One
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Back Office (SAP - ERP)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-2xl leading-relaxed">
                ระบบบริหารจัดการหลังบ้านสำหรับโรงพยาบาลและองค์กร เชื่อมต่อระบบ HIS เข้ากับ SAP Business One
                มาตรฐานสากล ครอบคลุมงานบัญชี การเงิน คลังเวชภัณฑ์ ทรัพย์สิน HR และระบบวิเคราะห์ต้นทุนแบบครบวงจร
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

          {/* 1. Back Office Management Project Overview Diagram */}
          <div className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm">
            <div className="relative bg-white p-3 sm:p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/software-solution/ERP/erp-5.png"
                alt="Back Office Management Project - SAP Business One & Panacea Plus"
                className="w-full h-auto rounded-xl object-contain"
              />
              <WatermarkOverlay />
            </div>
          </div>

          {/* 2. Executive Hospital Dashboard & 7 Core Systems */}
          <div className="space-y-8">
            <SectionBanner
              badge="EXECUTIVE HOSPITAL DASHBOARD"
              title="Dashboard การบริหารงานโรงพยาบาล"
              subtitle="ติดตามสถิติการให้บริการ ข้อมูลสำคัญ และเชื่อมโยงทั้ง 7 ระบบงานหลังบ้านแบบ Real-Time"
            />

            <div className="rounded-3xl border border-slate-200/90 bg-slate-50/70 p-3 sm:p-5 shadow-xs">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200/80 bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/software-solution/ERP/erp-6.png"
                  alt="Hospital Management Dashboard"
                  className="w-full h-auto object-contain"
                />
                <WatermarkOverlay />
              </div>
            </div>

            <div className="space-y-4">
              <div className="text-center">
                <h4 className="text-base sm:text-lg font-bold text-slate-900">
                  7 ระบบงานหลักภายใต้ Back Office Management
                </h4>
                <p className="text-xs sm:text-sm text-slate-500 mt-1">
                  ออกแบบให้เหมาะกับการใช้งานในประเทศไทย เชื่อมต่อข้อมูลกับระบบ HIS ได้อย่างไร้รอยต่อ
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {BACK_OFFICE_SYSTEMS.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <Card
                      key={idx}
                      className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all"
                    >
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#0066FF] flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <h5 className="text-sm font-bold text-slate-900 leading-snug">
                            {item.title}
                          </h5>
                          <p className="text-xs text-slate-500 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 3. MIS Financial & Workforce Analytics */}
          <div className="space-y-10">
            <SectionBanner
              badge="MANAGEMENT INFORMATION SYSTEM"
              title="MIS Financial & ระบบข้อมูลเพื่อการบริหาร"
              subtitle="วิเคราะห์ข้อมูลทางการเงิน อัตรากำลังบุคลากร และงบประมาณอย่างแม่นยำในหน้าจอเดียว"
            />

            {/* 3 Illustration Pillars */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              {MIS_PILLARS.map((pillar, idx) => (
                <Card
                  key={idx}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 text-center space-y-3 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all"
                >
                  <div className="h-36 sm:h-40 flex items-center justify-center p-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={pillar.image}
                      alt={pillar.title}
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-slate-900">
                    {pillar.title}
                  </h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {pillar.desc}
                  </p>
                </Card>
              ))}
            </div>

            {/* Workforce Showcase Row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              <div className="lg:col-span-6">
                <div className="relative rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-sm overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/software-solution/ERP/erp-10.png"
                    alt="Workforce Profile Dashboard"
                    className="w-full h-auto rounded-xl object-contain"
                  />
                  <WatermarkOverlay />
                </div>
              </div>
              <div className="lg:col-span-6 space-y-4">
                <h4 className="text-lg sm:text-xl font-bold text-slate-900">
                  ระบบวิเคราะห์ข้อมูลบุคลากร (Workforce Profile)
                </h4>
                <div className="space-y-3">
                  {WORKFORCE_BULLETS_1.map((bullet, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {bullet}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Workforce Showcase Row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              <div className="lg:col-span-6">
                <div className="relative rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-sm overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/software-solution/ERP/erp-11.png"
                    alt="HR & Payroll Analytics Dashboard"
                    className="w-full h-auto rounded-xl object-contain"
                  />
                  <WatermarkOverlay />
                </div>
              </div>
              <div className="lg:col-span-6 space-y-4">
                <h4 className="text-lg sm:text-xl font-bold text-slate-900">
                  เชื่อมโยงระบบ HR, Payroll และรายงานผู้บริหาร
                </h4>
                <div className="space-y-3">
                  {WORKFORCE_BULLETS_2.map((bullet, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {bullet}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4. SAP Business One Core Section */}
          <div className="space-y-8">
            <SectionBanner
              badge="ENTERPRISE ERP CORE"
              title="มาตรฐานระบบบัญชีและการเงิน SAP Business One"
              subtitle="ผ่านการตรวจสอบมาตรฐานจากบริษัทผู้ตรวจสอบบัญชีรายใหญ่ระดับโลก BIG4 (PwC, EY, Deloitte, KPMG)"
            />

            <div className="flex flex-col items-center text-center space-y-3">
              <div className="px-8 py-5 rounded-2xl bg-white border border-slate-200/90 shadow-xs inline-flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/software-solution/ERP/erp-12.png"
                  alt="SAP Business One"
                  className="h-12 sm:h-14 w-auto object-contain"
                />
              </div>
              <p className="text-xs sm:text-sm text-slate-500 max-w-xl leading-relaxed">
                ข้อมูลเชื่อมโยงกันทั้งระบบในลักษณะ Online และ Real-Time รองรับการส่งออกรายงาน Excel, Word, PDF
                พร้อมระบบกำหนดสิทธิ์ความปลอดภัยระดับองค์กร
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {SAP_CAPABILITIES.map((cap, idx) => {
                const Icon = cap.icon;
                return (
                  <Card
                    key={idx}
                    className="rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h5 className="text-sm font-bold text-slate-900 leading-snug">
                          {cap.title}
                        </h5>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {cap.desc}
                        </p>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* 5. Revenue & Claim Integration Flow (HIS -> SAP B1) */}
          <div className="space-y-6">
            <SectionBanner
              badge="REVENUE & CLAIM WORKFLOW"
              title="ระบบงานเวชระเบียนและการเบิกค่ารักษาพยาบาลเข้าสู่ SAP B1"
              subtitle="เชื่อมโยงข้อมูลผู้ป่วยใน (AN) และผู้ป่วยนอก (HN) จากระบบ Panacea Plus สู่การส่งเบิกทุกสิทธิและการปรับปรุงบัญชีอัตโนมัติ"
            />
            <div className="rounded-3xl border border-slate-200/90 bg-white p-3 sm:p-6 shadow-sm">
              <div className="relative rounded-2xl overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/software-solution/ERP/erp-13.png"
                  alt="กระบวนการเบิกค่ารักษาพยาบาลตามสิทธิและการบันทึกบัญชี SAP B1"
                  className="w-full h-auto object-contain"
                />
                <WatermarkOverlay />
              </div>
            </div>
          </div>

          {/* 6. Unit Cost Flow (Patient & Department Costing) */}
          <div className="space-y-6">
            <SectionBanner
              badge="UNIT COST ANALYTICS"
              title="ต้นทุนรายผู้ป่วย - ต้นทุนรายหน่วยงาน (Unit Cost)"
              subtitle="คำนวณต้นทุนครบทุกมิติทั้ง Labor Cost, Material Cost และ Capital Cost เชื่อมโยงโปรแกรมบัญชี SAP B1 โดยตรง"
            />
            <div className="rounded-3xl border border-slate-200/90 bg-white p-3 sm:p-6 shadow-sm">
              <div className="relative rounded-2xl overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/software-solution/ERP/erp-14.png"
                  alt="Flow ต้นทุนรายผู้ป่วยและต้นทุนรายหน่วยงาน"
                  className="w-full h-auto object-contain"
                />
                <WatermarkOverlay />
              </div>
            </div>
          </div>

          {/* 7. PDPA Compliance */}
          <div className="space-y-8">
            <SectionBanner
              badge="DATA PRIVACY & GOVERNANCE"
              title="PDPA Compliance (พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล)"
              subtitle="ยกระดับมาตรฐานความปลอดภัยข้อมูลส่วนบุคคลของโรงพยาบาลทั้งฝั่งผู้ป่วยและบุคลากร"
            />

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 sm:p-6 space-y-2.5">
              {PDPA_SUMMARY_BULLETS.map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {item}
                  </span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              <div className="lg:col-span-6">
                <div className="relative rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs overflow-hidden flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/software-solution/ERP/erp-15.png"
                    alt="ตัวอย่างการขอความยินยอมที่ถูกต้องตามมาตรฐาน PDPA"
                    className="w-full max-w-[460px] h-auto object-contain"
                  />
                  <WatermarkOverlay />
                </div>
              </div>
              <div className="lg:col-span-6 space-y-4">
                <h4 className="text-lg sm:text-xl font-bold text-slate-900">
                  หลักเกณฑ์การขอความยินยอมที่ถูกต้องตาม PDPA
                </h4>
                <div className="space-y-3">
                  {PDPA_CONSENT_GUIDELINES.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 8. Electronic Signature */}
          <div className="space-y-6">
            <SectionBanner
              badge="DIGITAL TRUST & SECURITY"
              title="ระบบลายมือชื่ออิเล็กทรอนิกส์ (Electronic Signature)"
              subtitle="รับรองความถูกต้องของเอกสารดิจิทัลด้วยโครงสร้างรหัสลับ Public/Private Key และผู้ประกอบการรับรอง (CA)"
            />

            <div className="rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-8 shadow-sm flex flex-col items-center gap-6">
              <div className="relative w-full max-w-[680px] rounded-2xl overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/software-solution/ERP/erp-16.png"
                  alt="การทำงานของระบบลายมือชื่ออิเล็กทรอนิกส์ (Electronic Signature)"
                  className="w-full h-auto object-contain mx-auto"
                />
                <WatermarkOverlay />
              </div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 border border-blue-100 text-xs font-semibold text-[#0066FF]">
                <KeyRound className="w-4 h-4" />
                <span>ยืนยันตัวตนผู้ส่งและตรวจสอบความถูกต้องของเอกสารได้ 100%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 my-12 sm:my-16">
        <SolutionCtaBanner
          secondaryText="ดูโซลูชันทั้งหมด"
          secondaryHref="/solutions"
        />
      </div>
    </>
  );
}


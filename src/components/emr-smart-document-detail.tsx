"use client";

import React from "react";
import {
  ArrowRight,
  BedDouble,
  CheckCircle2,
  Database,
  FileCheck2,
  FileSearch,
  FileText,
  FolderOpen,
  Landmark,
  Package,
  PhoneCall,
  Pill,
  ScanLine,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";

const VIEW_DOC_STEPS = [
  "ค้นหาประวัติผู้ป่วยได้ทันทีด้วย HN หรือชื่อ-นามสกุล",
  "เลือกดูรายการเอกสารตามวันที่เข้ารับบริการ (Visit)",
  "เปิดดูประวัติการรักษาและเอกสารสแกนควบคู่กันได้ในหน้าจอเดียว",
  "รองรับการซูม หมุนภาพ เปรียบเทียบ และค้นหาย้อนหลังได้รวดเร็ว",
  "กำหนดสิทธิ์การเข้าถึงข้อมูลตามบทบาทและแผนกอย่างปลอดภัย",
  "ลดเวลาการรอแฟ้มเวชระเบียนกระดาษจากห้องเวชระเบียน",
];

const WORK_PROCESS_STEPS = [
  {
    step: "01",
    icon: FolderOpen,
    title: "จัดเตรียมเอกสาร",
    desc: "คัดแยกและติด Barcode / QR Code",
  },
  {
    step: "02",
    icon: ScanLine,
    title: "สแกนเข้าระบบ",
    desc: "รองรับเครื่อง Scanner ความเร็วสูง",
  },
  {
    step: "03",
    icon: Database,
    title: "จัดเก็บบน Server",
    desc: "บันทึกไฟล์ลง Image Server & HIS",
  },
  {
    step: "04",
    icon: FileSearch,
    title: "สืบค้นออนไลน์",
    desc: "แพทย์และพยาบาลเรียกดูได้ทันที",
  },
];

const SUPPORTED_AREAS = [
  { icon: FileText, label: "เวชระเบียน (Medical Record)" },
  { icon: Stethoscope, label: "ผู้ป่วยนอก (OPD)" },
  { icon: BedDouble, label: "ผู้ป่วยใน (IPD)" },
  { icon: Pill, label: "ห้องยา (Pharmacy)" },
  { icon: Landmark, label: "การเงินและบัญชี" },
  { icon: Package, label: "พัสดุและคลัง" },
];

const OFFICE_ONLINE_MODULES = [
  { icon: Stethoscope, label: "OPD" },
  { icon: Pill, label: "ห้องยา" },
  { icon: Landmark, label: "การเงินและบัญชี" },
  { icon: Package, label: "พัสดุ" },
  { icon: BedDouble, label: "IPD" },
  { icon: FileCheck2, label: "เอกสารสัญญา" },
];

const OFFICE_ONLINE_BENEFITS = [
  "ลดการรอคอยแฟ้ม ลดเวลาการค้นหาแฟ้มเวชระเบียน",
  "เพิ่มประสิทธิภาพในการบริหารจัดการ สะดวก รวดเร็ว",
  "ลดพื้นที่การจัดเก็บเอกสารกระดาษทั่วทั้งองค์กร",
  "ใช้สำรองข้อมูลเอกสารเวชระเบียนหลังจากที่มีการทำลาย",
  "จัดเก็บเอกสารทางการแพทย์ การเงิน และสัญญาสำคัญป้องกันการสูญหาย",
  "ตรวจสอบสิทธิ์การเข้าถึงและประวัติการใช้งานได้อย่างปลอดภัย",
];

const SCAN_STEPS = [
  "คลิกปุ่ม SCAN (Barcode / QR Code)",
  "เลือกเครื่อง Scanner ที่เชื่อมต่อ",
  "เลือกประเภทเอกสารและวันที่",
  "เลือกวิธีสแกน (สี / ขาวดำ / สแกนสองหน้า)",
  "กำหนดความละเอียดของภาพ (dpi)",
  "จัดเรียงและย้ายหน้าเอกสาร (Drag and Drop)",
  "หมุนเอกสาร (Rotation) และตรวจสอบภาพ (Preview)",
  "ลบหน้าที่ไม่ต้องการ (Delete) และบันทึกเข้าระบบ",
];

const DESIGN_CONCEPT_BULLETS = [
  "เพิ่มประสิทธิภาพในการจัดเก็บเวชระเบียนผู้ป่วย จัดเก็บ สืบค้น และเรียกดูข้อมูลได้รวดเร็วถูกต้องแม่นยำ",
  "จัดเก็บข้อมูลในรูปแบบไฟล์อิเล็กทรอนิกส์ (Paperless) ที่มีมาตรฐานและความปลอดภัยสูง",
  "ลดพื้นที่การจัดเก็บแฟ้มเวชระเบียน ลดการรอคอยแฟ้ม และลดต้นทุนกระดาษทั่วทั้งองค์กร",
  "ใช้สำรองข้อมูลเอกสารเวชระเบียนหลังจากที่มีการทำลายเอกสารต้นฉบับตามรอบระยะเวลา",
  "รองรับการสแกนเอกสารผ่าน Barcode / QR Code ช่วยแยกหมวดหมู่เอกสารได้อย่างอัตโนมัติ",
  "ใช้สำรองข้อมูลสำคัญในระบบทางการแพทย์ ทางการเงิน และเอกสารสัญญาต่างๆ เพื่อป้องกันการสูญหาย",
  "ยกระดับมาตรฐานความปลอดภัยและการบริหารจัดการข้อมูลโรงพยาบาลสู่ Digital Hospital อย่างสมบูรณ์",
];

function SectionBanner({
  badge,
  title,
  subtitle,
}: {
  badge?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="rounded-2xl bg-gradient-to-r from-blue-50/90 via-sky-50/80 to-blue-50/90 border border-blue-100/90 px-5 py-4 sm:px-8 sm:py-5 text-center space-y-1">
      {badge && (
        <span className="inline-block text-[10px] sm:text-[11px] font-mono font-semibold uppercase tracking-widest text-[#0066FF]">
          {badge}
        </span>
      )}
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

export function EmrSmartDocumentDetail() {
  const openContactModal = () => {
    window.dispatchEvent(new Event("top:open-contact-modal"));
  };

  return (
    <>
      <div
        id="details-deep-dive"
        className="w-full bg-white border-y border-slate-200/80 py-14 sm:py-18 my-10 sm:my-14"
      >
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-14 sm:space-y-16">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                  IT SOLUTION &amp; PRODUCT
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                  Smart Paperless EMR
                </span>
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  Document Management
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                EMR Smart Document
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-2xl leading-relaxed">
                บริหารจัดการงานเอกสารออนไลน์ EMR สำหรับเวชระเบียน, OPD, IPD, ห้องยา, พัสดุ และการเงิน
                จัดเก็บ สืบค้น และเรียกดูข้อมูลได้รวดเร็วถูกต้องแม่นยำในรูปแบบไฟล์อิเล็กทรอนิกส์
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

          {/* 1. Program Document Management Overview Diagram */}
          <div className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm">
            <div className="relative bg-white p-3 sm:p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/software-solution/EMR Smart Document/emr-scan-6.png"
                alt="Program Document Management - Before and After Paperless Workflow"
                className="w-full h-auto rounded-xl object-contain"
              />
              <WatermarkOverlay />
            </div>
          </div>

          {/* 2. Program Document Management: Architecture, Viewing Steps & Work on Process */}
          <div className="space-y-8">
            <SectionBanner
              badge="ELECTRONIC MEDICAL RECORD (EMR)"
              title="Program Document Management"
              subtitle="โครงสร้างระบบสแกนเอกสาร การเชื่อมโยงฐานข้อมูล HIS และการสืบค้นเอกสารเวชระเบียนออนไลน์"
            />

            {/* Row 1: System Overview Diagram (Left) + Document Viewing Preview & Steps (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-6 rounded-2xl border border-slate-200/90 bg-slate-50/60 p-3 sm:p-4 flex items-center justify-center">
                <div className="relative w-full rounded-xl overflow-hidden bg-white border border-slate-200/70">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/software-solution/EMR Smart Document/emr-scan-7.png"
                    alt="การพัฒนาระบบเวชระเบียนอิเล็กทรอนิกส์ ภาพรวมของระบบ"
                    className="w-full h-auto object-contain"
                  />
                  <WatermarkOverlay />
                </div>
              </div>

              <div className="lg:col-span-6 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-2xs grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                <div className="sm:col-span-5 flex items-center justify-center">
                  <div className="relative rounded-xl border border-slate-200 bg-slate-50 p-1.5 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="/images/software-solution/EMR Smart Document/emr-scan-5.png"
                      alt="ตัวอย่างหน้าจอการดูภาพเอกสารเวชระเบียน"
                      className="w-full max-h-[300px] object-contain rounded-lg"
                    />
                  </div>
                </div>
                <div className="sm:col-span-7 space-y-3">
                  <h4 className="text-base sm:text-lg font-bold text-[#0066FF]">
                    ขั้นตอนการดูภาพเอกสาร
                  </h4>
                  <div className="space-y-2.5">
                    {VIEW_DOC_STEPS.map((step, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0066FF] shrink-0" />
                        <span className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {step}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Row 2: Work on Process (Left) + 6 Supported Modules (Right) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-7 rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-slate-50/70 p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm sm:text-base font-bold text-slate-900">
                    Work on Process
                  </h4>
                  <span className="text-[11px] font-semibold text-[#0066FF] bg-white px-2.5 py-0.5 rounded-full border border-blue-100">
                    4 ขั้นตอนการทำงาน
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {WORK_PROCESS_STEPS.map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={idx}
                        className="relative rounded-xl bg-white border border-slate-200/80 p-3.5 text-center space-y-2 shadow-2xs"
                      >
                        <span className="inline-block text-[10px] font-mono font-bold text-[#0066FF] bg-blue-50 px-2 py-0.5 rounded-full">
                          STEP {item.step}
                        </span>
                        <div className="w-10 h-10 mx-auto rounded-xl bg-blue-50/80 text-[#0066FF] flex items-center justify-center">
                          <Icon className="w-5 h-5" />
                        </div>
                        <p className="text-xs font-bold text-slate-900">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-slate-500 leading-snug">
                          {item.desc}
                        </p>
                        {idx < WORK_PROCESS_STEPS.length - 1 && (
                          <ArrowRight className="hidden sm:block w-3.5 h-3.5 text-blue-400 absolute -right-2.5 top-1/2 -translate-y-1/2 z-10" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-5 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 flex flex-col justify-center">
                <h4 className="text-sm sm:text-base font-bold text-slate-900 mb-3.5">
                  รองรับเอกสารครบทุกแผนกในโรงพยาบาล
                </h4>
                <div className="grid grid-cols-2 gap-3">
                  {SUPPORTED_AREAS.map((area, idx) => {
                    const Icon = area.icon;
                    return (
                      <div
                        key={idx}
                        className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3 py-2.5"
                      >
                        <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-xs font-semibold text-slate-700 leading-snug">
                          {area.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Document Office Online */}
          <div className="space-y-7">
            <SectionBanner
              badge="PAPERLESS HOSPITAL OFFICE"
              title="Document Office Online"
              subtitle="บริหารจัดการเอกสารออนไลน์เชื่อมโยงทั้ง 6 หน่วยงานหลักภายในโรงพยาบาล"
            />

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              {OFFICE_ONLINE_MODULES.map((mod, idx) => {
                const Icon = mod.icon;
                return (
                  <Card
                    key={idx}
                    className="rounded-2xl border border-slate-200/90 bg-white p-4 flex flex-col items-center justify-center text-center gap-2.5 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all"
                  >
                    <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-[#0066FF] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs sm:text-sm font-bold text-slate-800">
                      {mod.label}
                    </span>
                  </Card>
                );
              })}
            </div>

            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {OFFICE_ONLINE_BENEFITS.map((benefit, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {benefit}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 4. ขั้นตอนการ Scan เอกสาร */}
          <div className="space-y-6">
            <div className="text-center space-y-1">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#0066FF]">
                DOCUMENT SCANNING WORKFLOW
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                ขั้นตอนการ Scan เอกสาร
              </h3>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left: Scanning Steps Screenshot */}
              <div className="lg:col-span-5">
                <div className="relative rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-sm overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/software-solution/EMR Smart Document/emr-scan-9.png"
                    alt="ขั้นตอนการ Scan เอกสาร 1-2-3"
                    className="w-full h-auto rounded-xl object-contain"
                  />
                  <WatermarkOverlay />
                </div>
              </div>

              {/* Center: Step List */}
              <div className="lg:col-span-4 rounded-2xl border border-slate-200/90 bg-white p-5 shadow-2xs space-y-3">
                <h4 className="text-sm sm:text-base font-bold text-slate-900 pb-2 border-b border-slate-100">
                  ฟังก์ชันการสแกนและจัดการไฟล์
                </h4>
                <div className="space-y-2.5">
                  {SCAN_STEPS.map((step, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-blue-50 border border-blue-100 text-[#0066FF] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="text-xs sm:text-sm text-slate-700 leading-snug">
                        {step}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Medical Record Viewer Screenshot */}
              <div className="lg:col-span-3">
                <div className="relative rounded-2xl border border-slate-200/90 bg-white p-2.5 shadow-sm overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/software-solution/EMR Smart Document/emr-scan-10.png"
                    alt="การแสดงผลประวัติการรักษาและเอกสารสแกน"
                    className="w-full h-auto rounded-xl object-contain"
                  />
                  <WatermarkOverlay />
                </div>
              </div>
            </div>
          </div>

          {/* 5. Design Concept for Document Management (Scan) */}
          <div className="space-y-6">
            <SectionBanner
              badge="DESIGN CONCEPT"
              title="Design Concept for Document Management (Scan)"
              subtitle="แนวคิดการออกแบบระบบจัดการเอกสารดิจิทัลเพื่อเพิ่มความรวดเร็วและความปลอดภัยสูงสุด"
            />

            <div className="rounded-3xl bg-gradient-to-br from-blue-50/70 via-white to-sky-50/60 border border-blue-100/90 p-5 sm:p-8">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-5 flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/software-solution/EMR Smart Document/emr-scan-8.png"
                    alt="Design Concept for Document Management"
                    className="w-full max-w-[380px] h-auto object-contain"
                  />
                </div>

                <div className="lg:col-span-7 space-y-3">
                  {DESIGN_CONCEPT_BULLETS.map((bullet, idx) => (
                    <div key={idx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                      <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {bullet}
                      </span>
                    </div>
                  ))}
                </div>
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

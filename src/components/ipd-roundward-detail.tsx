"use client";

import { useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  FileText,
  PhoneCall,
  Stethoscope,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";
import { OptimizedImg } from "@/components/ui/optimized-img";

const IPD_MODULES = [
  "1. Doctor Inpatient Care",
  "2. Nurse's Note",
  "3. Pre-Admit",
];

const IPD_FORMS_LIST = [
  "Pre Admission",
  "Doctor order",
  "Admit Information",
  "Vital signs",
  "Progress note",
  "Summary discharge",
  "ใบรับรองแพทย์ผู้ป่วยใน (Medical Certificate)",
  "ใบสรุปประวัติผู้ป่วย (Personal Health Record)",
];

const CLINICAL_FORM_PREVIEWS = [
  {
    src: "/images/software-solution/IPD Round Ward/ipd-roundward-7.png",
    label: "Pre-Admission",
  },
  {
    src: "/images/software-solution/IPD Round Ward/ipd-roundward-8.png",
    label: "Vital Signs",
  },
  {
    src: "/images/software-solution/IPD Round Ward/ipd-roundward-9.png",
    label: "Progress Note",
  },
  {
    src: "/images/software-solution/IPD Round Ward/ipd-roundward-10.png",
    label: "Doctor Order",
  },
  {
    src: "/images/software-solution/IPD Round Ward/ipd-roundward-11.png",
    label: "Medical Certificate",
  },
];

const SHOWCASE_SLIDES = [
  {
    src: "/images/software-solution/IPD Round Ward/ipd-roundward-6.png",
    alt: "Electronic Medical Record System on Tablet",
  },
  {
    src: "/images/software-solution/IPD Round Ward/ipd-roundward-1.png",
    alt: "IPD Round Ward Screen 1",
  },
  {
    src: "/images/software-solution/IPD Round Ward/ipd-roundward-2.png",
    alt: "IPD Round Ward Screen 2",
  },
  {
    src: "/images/software-solution/IPD Round Ward/ipd-roundward-3.png",
    alt: "IPD Round Ward Screen 3",
  },
  {
    src: "/images/software-solution/IPD Round Ward/ipd-roundward-4.png",
    alt: "IPD Round Ward Screen 4",
  },
];

const IPD_BENEFIT_BULLETS = [
  "เพิ่มประสิทธิภาพการรักษาด้วยการบันทึกข้อมูลผ่านระบบแทนบันทึกในกระดาษ ลดการใช้กระดาษ ลดการสแกน",
  "สามารถบันทึกข้อมูลประวัติผู้ป่วย ข้อมูลการรักษาของแพทย์และพยาบาล สั่งยา สั่ง Lab, X-Ray ข้อมูลทางการเงิน ค่าใช้จ่ายรวดเร็วและครบถ้วน",
  "SOAP > แก้ไข > Duplicate > Summary discharge",
  "จัดเก็บเป็น Text file หรือจัดเก็บรูปแบบ PDF file เป็นฟอร์มเอกสารและพรินต์ได้เมื่อต้องการนำไปใช้ต่อ",
];

export function IpdRoundWardDetail() {
  const [activeSlide, setActiveSlide] = useState(0);
  const [previewForm, setPreviewForm] = useState<{ src: string; label: string } | null>(null);

  const openContactModal = () => {
    window.dispatchEvent(new Event("top:open-contact-modal"));
  };

  return (
    <>
      <div
        id="details-deep-dive"
        className="w-full bg-white border-y border-slate-200/80 py-14 sm:py-18 my-10 sm:my-14"
      >
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-12 sm:space-y-14">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
                  IT SOLUTION &amp; PRODUCT
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                  Inpatient Care Management
                </span>
                <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  IPD Paperless
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                IPD Round Ward
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-2xl leading-relaxed">
                ระบบสนับสนุนการตรวจเยี่ยมผู้ป่วยใน (Round Ward) สำหรับแพทย์และทีมพยาบาลหอผู้ป่วย
                ยกระดับการบันทึกเวชระเบียนผู้ป่วยในสู่ดิจิทัลแบบครบวงจร เชื่อมต่อระบบ HIS แบบ Real-Time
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

          {/* 1. IPD Management Project Overview Diagram */}
          <div className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm">
            <div className="relative bg-white p-3 sm:p-6">
              <OptimizedImg loading="lazy" decoding="async"
                src="/images/software-solution/IPD Round Ward/ipd-roundward-5.png"
                alt="IPD Management Project - Before and After Digital Workflow"
                className="w-full h-auto rounded-xl object-contain"
              />
              <WatermarkOverlay />
            </div>
          </div>

          {/* 2. Two-Column Structured Section: Modules (Left) & Supported Forms (Right) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: IPD Round Ward Core Modules */}
            <div className="lg:col-span-5 flex flex-col gap-2.5">
              <div className="rounded-2xl bg-gradient-to-r from-[#0066FF] to-blue-600 text-white px-5 py-3.5 text-center shadow-sm flex items-center justify-center gap-2">
                <Stethoscope className="w-4 h-4 shrink-0" />
                <span className="text-sm sm:text-base font-bold tracking-tight">
                  IPD Round Ward
                </span>
              </div>

              <div className="flex-1 flex flex-col gap-2.5">
                {IPD_MODULES.map((mod, idx) => (
                  <div
                    key={idx}
                    className="flex-1 rounded-xl bg-blue-50/80 border border-blue-100/90 px-5 py-3.5 flex items-center justify-center text-center text-sm sm:text-base font-bold text-slate-800 hover:bg-blue-100/70 hover:border-blue-200 transition-colors"
                  >
                    {mod}
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Supported Clinical Forms Box */}
            <div className="lg:col-span-7 rounded-2xl border-2 border-blue-200/90 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-center">
              <div className="flex items-center justify-center gap-2 pb-3 mb-3 border-b border-slate-100">
                <ClipboardList className="w-4 h-4 text-[#0066FF]" />
                <h3 className="text-sm sm:text-base font-bold text-slate-900 text-center">
                  แบบฟอร์มทางการแพทย์ที่รองรับครบครัน
                </h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2">
                {IPD_FORMS_LIST.map((formName, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 text-xs sm:text-sm text-slate-700 py-1"
                  >
                    <FileText className="w-3.5 h-3.5 text-[#0066FF] shrink-0" />
                    <span className="font-medium leading-snug">{formName}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Five Clinical Form Thumbnails Strip */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              {CLINICAL_FORM_PREVIEWS.map((form, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPreviewForm(form)}
                  className="group rounded-2xl border border-slate-200/90 bg-white p-3 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col items-center gap-2.5 cursor-pointer text-center"
                >
                  <div className="w-full aspect-square rounded-xl bg-slate-50 border border-slate-100 p-2 flex items-center justify-center overflow-hidden">
                    <OptimizedImg loading="lazy" decoding="async"
                      src={form.src}
                      alt={form.label}
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  </div>
                  <span className="text-xs font-semibold text-slate-700 group-hover:text-[#0066FF] transition-colors">
                    {form.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 4. Bottom Highlight Band: Tablet Photo Carousel (Left) + Benefits (Right) */}
          <div className="rounded-3xl bg-gradient-to-br from-blue-50/80 via-sky-50/50 to-slate-50/90 border border-blue-100/90 p-5 sm:p-8 lg:p-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
              {/* Left: Photo + Slide Dots */}
              <div className="lg:col-span-6 space-y-3">
                <div className="relative aspect-[16/10] w-full rounded-2xl overflow-hidden border border-slate-200/90 bg-white shadow-md">
                  <OptimizedImg loading="lazy" decoding="async"
                    src={SHOWCASE_SLIDES[activeSlide].src}
                    alt={SHOWCASE_SLIDES[activeSlide].alt}
                    className="w-full h-full object-cover"
                  />
                  <WatermarkOverlay />
                </div>

                {/* Pagination Dots */}
                <div className="flex items-center justify-center gap-2 pt-1">
                  {SHOWCASE_SLIDES.map((_slide, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`ดูภาพที่ ${idx + 1}`}
                      className="group flex min-h-6 min-w-6 cursor-pointer items-center justify-center"
                    >
                      <span
                        className={`block h-2 rounded-full transition-all ${
                          activeSlide === idx
                            ? "w-6 bg-[#0066FF]"
                            : "w-2 bg-slate-300 group-hover:bg-slate-400"
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Right: Key Benefit Bullets */}
              <div className="lg:col-span-6 space-y-4">
                <div className="space-y-3.5">
                  {IPD_BENEFIT_BULLETS.map((bullet, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      <CheckCircle2 className="w-5 h-5 text-[#0066FF] shrink-0 mt-0.5" />
                      <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed font-medium">
                        {bullet}
                      </p>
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

      {/* Lightbox Modal for Clinical Form Preview */}
      {previewForm && (
        <div
          onClick={() => setPreviewForm(null)}
          className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200"
          >
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">
                {previewForm.label}
              </span>
              <button
                type="button"
                onClick={() => setPreviewForm(null)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 bg-slate-50 flex items-center justify-center">
              <OptimizedImg loading="lazy" decoding="async"
                src={previewForm.src}
                alt={previewForm.label}
                className="max-h-[70vh] w-auto object-contain rounded-xl bg-white p-2 border border-slate-200"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

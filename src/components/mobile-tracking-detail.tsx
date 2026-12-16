"use client";

import React from "react";
import {
  CheckCircle2,
  Cpu,
  PhoneCall,
  Radio,
  Stethoscope,
  Briefcase,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";

const BASE_PATH = "/images/software-solution/Mobile tracking management";

const TRACKING_HIGHLIGHTS = [
  "ตรวจนับสต็อกและครุภัณฑ์รวดเร็วด้วย Handheld RS35",
  "ติดตามตำแหน่งครุภัณฑ์และผู้ป่วยแบบ Real-Time ด้วย RFID & Beacon",
  "แสดงผังการวางสินค้าและตำแหน่งอุปกรณ์ผ่าน PC และ Mobile",
  "จัดกลุ่มสินทรัพย์หลักและกลุ่มย่อยอย่างเป็นระบบ ใช้งานง่าย",
  "ดูผลตรวจสุขภาพ ผลรังสีวินิจฉัย และดาวน์โหลดเอกสาร PDF ผ่านมือถือ",
  "ตรวจสอบประวัติการตรวจรับ เบิก-จ่าย โอนย้าย และซ่อมบำรุง",
  "เชื่อมต่อระบบจัดซื้อจัดจ้าง แผนงบประมาณ และการเบิกจ่าย",
  "ลดข้อผิดพลาดจากการตรวจนับด้วยกระดาษและป้องกันทรัพย์สินสูญหาย",
  "ออกรายงานสรุปและติดตามผลการใช้จ่ายงบประมาณได้ทันที",
];

const ASSET_GROUPS = [
  {
    title: "1. กลุ่มอุปกรณ์ไอที",
    badge: "IT & HARDWARE",
    icon: Cpu,
    headerClass: "from-[#0066FF] to-blue-600",
    items: [
      { img: `${BASE_PATH}/Figure.png`, label: "Computer All-in-One" },
      { img: `${BASE_PATH}/Figure (1).png`, label: "Display" },
      { img: `${BASE_PATH}/Figure (2).png`, label: "Projector" },
      { img: `${BASE_PATH}/Figure (3).png`, label: "Tablet" },
      { img: `${BASE_PATH}/Figure (4).png`, label: "Harddisk" },
      { img: `${BASE_PATH}/Figure (5).png`, label: "UPS" },
      { img: `${BASE_PATH}/Figure (6).png`, label: "Handheld Barcode Scanner" },
      { img: `${BASE_PATH}/Figure (7).png`, label: "Barcode Scanner" },
      { img: `${BASE_PATH}/Figure (8).png`, label: "Scanner" },
      { img: `${BASE_PATH}/Figure (9).png`, label: "Camera" },
    ],
  },
  {
    title: "2. กลุ่มครุภัณฑ์สำนักงาน",
    badge: "OFFICE ASSETS",
    icon: Briefcase,
    headerClass: "from-sky-500 to-blue-600",
    items: [
      { img: `${BASE_PATH}/Figure (10).png`, label: "Chair" },
      { img: `${BASE_PATH}/Figure (11).png`, label: "Desk" },
      { img: `${BASE_PATH}/Figure (12).png`, label: "Paper Stapler" },
      { img: `${BASE_PATH}/Figure (13).png`, label: "Document Folder" },
      { img: `${BASE_PATH}/Figure (14).png`, label: "Pen" },
      { img: `${BASE_PATH}/Figure (15).png`, label: "Transparent Tape" },
    ],
  },
  {
    title: "3. กลุ่มเครื่องมือแพทย์",
    badge: "MEDICAL EQUIPMENT",
    icon: Stethoscope,
    headerClass: "from-indigo-500 to-blue-600",
    items: [
      { img: `${BASE_PATH}/Image (7).png`, label: "ชุดโต๊ะวัดความดันอัตโนมัติ" },
      { img: `${BASE_PATH}/Figure (16).png`, label: "เครื่องชั่งน้ำหนักวัดส่วนสูงอัตโนมัติ" },
      { img: `${BASE_PATH}/Figure (17).png`, label: "เครื่องชั่งน้ำหนักวัดส่วนสูงดิจิทัล" },
      { img: `${BASE_PATH}/Image (8).png`, label: "เครื่องวัดความดันแบบสอดแขน" },
      { img: `${BASE_PATH}/Image (9).png`, label: "เครื่องวัดอุณหภูมิร่างกาย" },
      { img: `${BASE_PATH}/Image (10).png`, label: "หน้าจอ Touch Screen All-in-One" },
      { img: `${BASE_PATH}/Image (11).png`, label: "เครื่องวัดอุณหภูมิอินฟราเรด" },
      { img: `${BASE_PATH}/Image (12).png`, label: "เครื่องอ่านบัตร Smart Card" },
    ],
  },
];

export function MobileTrackingDetail() {
  const openContactModal = () => {
    window.dispatchEvent(new Event("top:open-contact-modal"));
  };

  return (
    <>
      <div
        id="details-deep-dive"
        className="w-full bg-white border-y border-slate-200/80 py-14 sm:py-18 my-10 sm:my-14"
      >
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-12 sm:space-y-16">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                  IT SOLUTION &amp; PRODUCT
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 inline-flex items-center gap-1">
                  <Radio className="w-3 h-3" />
                  Inventory &amp; Asset Tracking
                </span>
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  RFID &amp; Beacon
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Mobile Tracking Management
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-2xl leading-relaxed">
                ระบบบริหารคลังพัสดุ ครุภัณฑ์ และการติดตามผู้ป่วย (Inventory Management &amp; Asset - Patient Tracking)
                รองรับ RFID, Mobile Beacon และเครื่อง Handheld ตรวจนับสต็อกแบบ Real-Time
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

          {/* 1. Overview Diagram: Program Inventory Management & Asset - Patient Tracking */}
          <div className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm">
            <div className="relative bg-white p-3 sm:p-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`${BASE_PATH}/Image (5).png`}
                alt="Program Inventory Management & Asset - Patient Tracking"
                className="w-full h-auto rounded-xl object-contain"
              />
              <WatermarkOverlay />
            </div>
          </div>

          {/* 2. ระบบบริหารจัดการ Inventory Tracking & Asset */}
          <div className="space-y-7">
            <div className="rounded-2xl bg-gradient-to-r from-blue-50/90 via-sky-50/80 to-blue-50/90 border border-blue-100/90 px-5 py-4 sm:px-8 sm:py-5 text-center space-y-1">
              <span className="inline-block text-[10px] sm:text-[11px] font-mono font-semibold uppercase tracking-widest text-[#0066FF]">
                INVENTORY TRACKING &amp; ASSET
              </span>
              <h3 className="text-lg sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                ระบบบริหารจัดการ Inventory Tracking &amp; Asset
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
                รองรับการติดตามและบริหารจัดการครบทุกหมวดหมู่ ทั้งอุปกรณ์ไอที ครุภัณฑ์สำนักงาน และเครื่องมือแพทย์
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/90 bg-slate-50/60 p-3 sm:p-5 shadow-xs">
              <div className="relative rounded-2xl overflow-hidden border border-slate-200/80 bg-white p-2 sm:p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${BASE_PATH}/Image (6).png`}
                  alt="ตัวอย่างหน้าจอระบบ Mobile Tracking และรายงานผล"
                  className="w-full h-auto object-contain rounded-xl"
                />
                <WatermarkOverlay />
              </div>
            </div>

            {/* 3-Column Feature Bullets */}
            <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-5 sm:p-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {TRACKING_HIGHLIGHTS.map((text, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {text}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Three-Column Equipment & Asset Categories */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {ASSET_GROUPS.map((group, gIdx) => {
              const Icon = group.icon;
              return (
                <div
                  key={gIdx}
                  className="rounded-3xl border border-blue-100/90 bg-gradient-to-b from-blue-50/50 via-white to-white p-4 sm:p-5 shadow-xs flex flex-col gap-4"
                >
                  <div
                    className={`rounded-2xl bg-gradient-to-r ${group.headerClass} text-white px-4 py-3 text-center shadow-sm flex items-center justify-center gap-2`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="text-sm font-bold tracking-tight">
                      {group.title}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 flex-1 content-start">
                    {group.items.map((item, iIdx) => (
                      <div
                        key={iIdx}
                        className="rounded-2xl border border-slate-200/80 bg-white p-3 flex flex-col items-center justify-between text-center gap-2 shadow-2xs hover:shadow-sm hover:border-blue-200 transition-all"
                      >
                        <div className="w-full h-20 flex items-center justify-center p-1">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.img}
                            alt={item.label}
                            className="max-h-full max-w-full object-contain"
                            loading="lazy"
                          />
                        </div>
                        <span className="text-[11px] font-semibold text-slate-700 leading-snug">
                          {item.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* 4. MES : Medical Equipment System Online */}
          <div className="space-y-5">
            <div className="text-center space-y-1">
              <span className="text-[11px] font-mono font-semibold uppercase tracking-widest text-[#0066FF]">
                MEDICAL EQUIPMENT SYSTEM ONLINE
              </span>
              <h3 className="text-lg sm:text-2xl font-extrabold text-slate-900">
                ระบบบริหารครุภัณฑ์การแพทย์ ออนไลน์ (MES : Medical Equipment System Online)
              </h3>
            </div>

            <div className="rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-sm max-w-4xl mx-auto">
              <div className="relative rounded-2xl overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`${BASE_PATH}/Image (13).png`}
                  alt="ระบบบริหารครุภัณฑ์การแพทย์ ออนไลน์ (MES)"
                  className="w-full h-auto object-contain"
                />
                <WatermarkOverlay />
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

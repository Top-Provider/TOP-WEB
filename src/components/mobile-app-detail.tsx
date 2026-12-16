"use client";

import React from "react";
import { PhoneCall, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";

const BASE_PATH = "/images/software-solution/Program smart appoint mobile application patients";

const MOBILE_APP_SECTIONS = [
  {
    step: "01",
    badge: "OVERVIEW",
    title: "ภาพรวม Mobile Application สำหรับผู้ป่วย",
    subtitle:
      "รวมบริการข้อมูลการรักษา คิวและการนัดหมาย การชำระเงิน และบันทึกสุขภาพอิเล็กทรอนิกส์ไว้ในแอปเดียว",
    image: `${BASE_PATH}/Container (1).png`,
  },
  {
    step: "02",
    badge: "KIOSK SELF-REGISTER",
    title: "ตัวอย่างหน้าจอตู้ Kiosk Self-Register",
    subtitle:
      "เสียบบัตรประชาชน ยืนยันนัด เลือกห้องตรวจ เปิดสิทธิรักษา และพิมพ์ใบนัด/ใบนำทางได้ด้วยตนเอง",
    image: `${BASE_PATH}/Container (2).png`,
  },
  {
    step: "03",
    badge: "KIOSK SELF-PAYMENT",
    title: "ตัวอย่างหน้าจอตู้ Kiosk Self-Payment",
    subtitle:
      "สรุปค่ารักษา ปิดสิทธิ ชำระเงินผ่านบัตรเครดิต/เดบิต หรือ QR Code พร้อมออกใบเสร็จอัตโนมัติ",
    image: `${BASE_PATH}/Container (3).png`,
  },
  {
    step: "04",
    badge: "HEALTH RECORDS & PAYMENT",
    title: "ข้อมูลต่างๆ และการชำระเงิน",
    subtitle:
      "ตรวจสอบข้อมูลการรับบริการ ผลการตรวจ ประวัติการรักษา ประวัติการใช้ยา และช่องทางการชำระเงินผ่านมือถือ",
    image: `${BASE_PATH}/Container (4).png`,
  },
  {
    step: "05",
    badge: "QUEUE & APPOINTMENT",
    title: "คิวและการนัดหมาย",
    subtitle:
      "Check-in เมื่อถึงวันนัด แสดงเลขคิวเข้ารับบริการ จัดการนัดหมายด้วยตนเอง และรับข่าวสารประชาสัมพันธ์",
    image: `${BASE_PATH}/Container (5).png`,
  },
  {
    step: "06",
    badge: "TELEMED & PHR",
    title: "ข้อมูลเพิ่มเติมและบริการ Telemed",
    subtitle:
      "แสดงข้อมูลส่วนบุคคล บันทึกสุขภาพอิเล็กทรอนิกส์ (PHR) บริการพบแพทย์ทางไกล (Telemed) และข้อเสนอแนะ",
    image: `${BASE_PATH}/Container_margin.png`,
  },
  {
    step: "07",
    badge: "KIOSK & HIS INTEGRATION",
    title: "การทำงานร่วมกันของ Kiosk Register, Kiosk Payment และ Panacea Plus HIS",
    subtitle:
      "เชื่อมต่อตู้ Kiosk ลงทะเบียนและชำระเงินเข้ากับระบบ HIS แบบ Real-Time ลดความแออัดหน้าเคาน์เตอร์",
    image: `${BASE_PATH}/Container (6).png`,
  },
];

export function MobileAppDetail() {
  const openContactModal = () => {
    window.dispatchEvent(new Event("top:open-contact-modal"));
  };

  return (
    <>
      <div
        id="details-deep-dive"
        className="w-full bg-white border-y border-slate-200/80 py-14 sm:py-18 my-10 sm:my-14"
      >
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-10 sm:space-y-14">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                  IT SOLUTION &amp; PRODUCT
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 inline-flex items-center gap-1">
                  <Smartphone className="w-3 h-3" />
                  Mobile Application Patients
                </span>
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  Kiosk &amp; Mobile
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Program Smart Appoint Mobile Application Patients
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-2xl leading-relaxed">
                แอปพลิเคชันสำหรับผู้ป่วยและระบบตู้ Kiosk อัจฉริยะ (Self-Register &amp; Self-Payment)
                รองรับการนัดหมาย ตรวจคิว ดูผลตรวจ ชำระเงิน และเชื่อมต่อระบบ HIS แบบครบวงจร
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

          {/* 7 Stacked Visual Showcase Sections */}
          <div className="space-y-8 sm:space-y-10">
            {MOBILE_APP_SECTIONS.map((sec) => (
              <div
                key={sec.step}
                className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="px-5 py-4 sm:px-7 sm:py-4.5 bg-gradient-to-r from-blue-50/80 via-sky-50/50 to-white border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 rounded-full bg-[#0066FF] text-white text-xs font-mono font-bold flex items-center justify-center shrink-0">
                      {sec.step}
                    </span>
                    <div>
                      <h3 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                        {sec.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        {sec.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#0066FF] bg-white px-2.5 py-1 rounded-full border border-blue-100 self-start sm:self-center shrink-0">
                    {sec.badge}
                  </span>
                </div>

                <div className="relative bg-white p-3 sm:p-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={sec.image}
                    alt={sec.title}
                    className="w-full h-auto rounded-xl object-contain"
                    loading="lazy"
                  />
                  <WatermarkOverlay />
                </div>
              </div>
            ))}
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

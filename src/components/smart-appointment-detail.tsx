"use client";

import {
  BellRing,
  CheckCircle2,
  Cloud,
  PhoneCall,
  Ticket,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";
import { OptimizedImg } from "@/components/ui/optimized-img";

const KEY_PILLARS = [
  {
    icon: BellRing,
    title: "Smart Appointment & แจ้งเตือนใกล้ถึงคิว",
    desc: "แจ้งเตือนผู้รับบริการอัตโนมัติเมื่อใกล้ถึงคิว พร้อมตรวจสอบจำนวนคิวที่รอแบบ Real-Time ผ่านมือถือ",
  },
  {
    icon: Cloud,
    title: "เชื่อมต่อข้อมูลผ่าน Cloud Server & HIS",
    desc: "ซิงค์ข้อมูลผู้ป่วย ตารางนัดหมาย และสถานะคิวทุกจุดบริการเข้ากับระบบ HIS แบบไร้รอยต่อ",
  },
  {
    icon: Ticket,
    title: "One Queue for Everywhere",
    desc: "ใช้เลขคิวเดียวตั้งแต่ลงทะเบียน Check-in ตู้ Kiosk, ห้องตรวจ, ชำระเงิน จนถึงจุดรับยา",
  },
];

const BENEFITS = [
  "เพิ่มขีดความสามารถระบบบริหารจัดการคิว รองรับผู้รับบริการที่มีปริมาณเพิ่มขึ้นอย่างรวดเร็ว",
  "แยกประเภทผู้รับบริการชัดเจน ลดเวลารอคอยและลดภาระงานของเจ้าหน้าที่หน้างาน",
  "รองรับการให้บริการแบบ One Queue for Everywhere (Patient Check-in)",
  "เพิ่มความพึงพอใจในการรับบริการของผู้ป่วยและบุคลากร (Service Satisfaction)",
  "มีระบบแจ้งเตือนและติดตามสถานะการเข้ารับบริการแบบเรียลไทม์ (Track Alert Status)",
  "ช่วยบริหารเวลาระหว่างรอรับบริการและนำทางจุดบริการอย่างเป็นระบบ (Activities & Way Finding)",
];

export function SmartAppointmentDetail() {
  const openContactModal = () => {
    window.dispatchEvent(new Event("top:open-contact-modal"));
  };

  return (
    <>
      <div
        id="details-deep-dive"
        className="w-full bg-white border-y border-slate-200/80 py-14 sm:py-18 my-10 sm:my-14"
      >
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-10 sm:space-y-12">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                  IT SOLUTION &amp; PRODUCT
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                  Online Patient Booking
                </span>
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  One Queue
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Smart Appointment Online Mobile Management
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-2xl leading-relaxed">
                ระบบนัดหมายแพทย์และบริหารจัดการคิวออนไลน์อัจฉริยะ เชื่อมต่อตู้ Kiosk, แอปพลิเคชันมือถือ
                และระบบ HIS แบบไร้รอยต่อ ลดเวลารอคอยและยกระดับประสบการณ์ผู้ป่วย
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

          {/* 1. Smart Appointment Overview Diagram */}
          <div className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm">
            <div className="relative bg-white p-3 sm:p-6">
              <OptimizedImg loading="lazy" decoding="async"
                src="/images/software-solution/Smart Appointment Online/appointment-1.png"
                alt="Smart Appointment Online Mobile Management Workflow"
                className="w-full h-auto rounded-xl object-contain"
              />
              <WatermarkOverlay />
            </div>
          </div>

          {/* 2. 3 Key Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {KEY_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Card
                  key={idx}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all space-y-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#0066FF] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-slate-900">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    {item.desc}
                  </p>
                </Card>
              );
            })}
          </div>

          {/* 3. Summary Benefits */}
          <div className="rounded-2xl border border-blue-100/90 bg-blue-50/50 p-5 sm:p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {BENEFITS.map((benefit, idx) => (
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

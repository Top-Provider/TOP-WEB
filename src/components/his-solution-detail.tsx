"use client";

import React from "react";
import Image from "next/image";
import {
  Cpu,
  Headphones,
  Layers,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";

const HIS_CONCEPT_BULLETS = [
  "รองรับการทำงานแบบ One System ครอบคลุมทั้ง Front Office และ Back Office",
  "เชื่อมโยงข้อมูลการรักษาพยาบาลแบบไร้รอยต่อ ลดความซ้ำซ้อนในการบันทึกข้อมูลของบุคลากร",
  "สนับสนุนมาตรฐานความปลอดภัยผู้ป่วยและการรับรองคุณภาพโรงพยาบาล (HA, JCI, TMI, P4P)",
  "ออกแบบหน้าจอใช้งานง่าย เป็นมิตรต่อแพทย์ พยาบาล เภสัชกร และเจ้าหน้าที่ทุกแผนก",
  "รองรับการเชื่อมต่ออุปกรณ์ทางการแพทย์ ระบบห้องปฏิบัติการ (LIS), รังสีวิทยา (PACS) และระบบเคลม",
  "แสดงสถานะทางการเงิน รายรับ-รายจ่าย และต้นทุนบริการแบบเรียลไทม์สำหรับผู้บริหาร",
  "รองรับการขยายตัวสู่โรงพยาบาลอัจฉริยะ (Smart Hospital) และการใช้งานผ่านทุกอุปกรณ์",
];

const HIS_WHY_CHOOSE = [
  {
    icon: Stethoscope,
    title: "ครบวงจร Front-Back Office",
    desc: "ครอบคลุมงานบริการผู้ป่วยนอก (OPD), ผู้ป่วยใน (IPD), ER, ห้องยา, การเงิน ไปจนถึงระบบบริหารจัดการหลังบ้านในแพลตฟอร์มเดียว",
  },
  {
    icon: ShieldCheck,
    title: "เทคโนโลยีทันสมัย มาตรฐานสากล",
    desc: "พัฒนาด้วยสถาปัตยกรรมที่รองรับ HL7 / FHIR, ICD-10 และมาตรฐานความปลอดภัยข้อมูลทางการแพทย์ระดับโรงพยาบาลชั้นนำ",
  },
  {
    icon: Layers,
    title: "ปรับแต่งและเชื่อมต่อ API ยืดหยุ่น",
    desc: "รองรับการเชื่อมต่อกับเครื่องมือแพทย์ ตู้ Kiosk, ระบบคิว, แอปพลิเคชันนัดหมาย และระบบ Claim ภายนอกได้อย่างไร้รอยต่อ",
  },
  {
    icon: Headphones,
    title: "ทีมผู้เชี่ยวชาญดูแลต่อเนื่อง",
    desc: "มีทีม Implement และ Support ที่มีประสบการณ์ตรงด้านระบบโรงพยาบาล คอยให้คำปรึกษา อบรม และดูแลตลอดการใช้งาน",
  },
];

export function HisSolutionDetail() {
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
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                  IT SOLUTION &amp; PRODUCT
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                  Hospital Information System
                </span>
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  Product 02
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Panacea Plus Hospital Solution (HIS)
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-2xl leading-relaxed">
                ระบบบริหารจัดการข้อมูลและกระบวนการทำงานภายในโรงพยาบาล เชื่อมโยงข้อมูลการให้บริการและสนับสนุนการทำงานของบุคลากรทางการแพทย์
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

          {/* Section 1: Design Concept for HIS */}
          <section className="space-y-6">
            <div className="rounded-2xl bg-[#EAF3FF] border border-blue-100/90 px-6 py-4 text-center">
              <p className="text-sm sm:text-base font-bold text-slate-900">
                Design Concept for HIS
              </p>
              <p className="text-xs sm:text-sm font-medium text-teal-700 mt-0.5">
                การออกแบบระบบสารสนเทศโรงพยาบาล (Panacea Plus HIS) เพื่อยกระดับคุณภาพการบริการและการบริหารจัดการ
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <div className="lg:col-span-5">
                <div className="relative h-full min-h-[240px] sm:min-h-[280px] w-full rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-xs">
                  <Image
                    src="/images/software-solution/His/panacea-his-highlight.jpg"
                    alt="Panacea Plus Hospital Solution Highlight"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  <WatermarkOverlay />
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs flex flex-col justify-center space-y-2.5">
                {HIS_CONCEPT_BULLETS.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <span className="mt-2 h-1.5 w-1.5 rounded-full bg-[#0066FF] shrink-0" />
                    <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-6 sm:p-8 shadow-xs space-y-4 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <p>
                <strong className="text-slate-900 font-semibold">
                  คุณภาพการสนับสนุนองค์กร/ผู้บริหาร:
                </strong>{" "}
                การเข้าถึงและบริหารจัดการข้อมูลตาม Business Process ได้ทุกที่ทุกเวลา มีตัวชี้วัด Adoption Model, HA, TMI, JCI, P4P
                แสดงสถานะทางการเงิน รายรับและรายจ่าย ที่เป็นปัจจุบัน สนับสนุนการวิเคราะห์ต้นทุนระดับหน่วยงาน
                (Material Cost, Labor Cost, Capital Cost) ต้นทุนต่อครั้งในการให้บริการ และต้นทุนรายโรค
              </p>
              <p>
                <strong className="text-slate-900 font-semibold">
                  คุณภาพการสนับสนุนบุคลากร:
                </strong>{" "}
                สนับสนุนการให้บริการทางการแพทย์: ลดภาระงาน, ลดความซ้ำซ้อนในการบันทึกข้อมูล, ลดการใช้กระดาษ,
                ลดระยะเวลาการสรุปรายงานและผลดำเนินการตามตัวชี้วัด สนับสนุนระบบ Back Office ที่สอดคล้องและรองรับเชื่อมต่อ:
                เทคโนโลยีการเงินการคลัง, เทคโนโลยีด้านโลจิสติกส์ ร่วมพัฒนาต่อยอด เพื่อการบริการ บริหาร วิชาการและงานวิจัย
                มีความเป็นมิตรกับผู้ให้บริการและมีความสุขในการทำงาน
              </p>
              <p>
                <strong className="text-slate-900 font-semibold">
                  คุณภาพการสนับสนุนด้านบริการและพัฒนาระบบอย่างต่อเนื่อง:
                </strong>{" "}
                รองรับทุกระดับการให้บริการที่มาตรฐานทั้งภาครัฐและเอกชน สนับสนุนการตัดสินใจบริหารด้วยข้อมูล
                (Data Driven Organization) เพิ่มประสิทธิภาพการสื่อสารภายในองค์กรและการสื่อสารกับผู้ป่วย
                มีความยืดหยุ่นพร้อมเชื่อมต่อกับทุกระบบเทคโนโลยีสารสนเทศทั้งในปัจจุบันและอนาคต
                พัฒนาด้วยเทคโนโลยีและนวัตกรรมที่ทันสมัยรองรับการใช้งานผ่านอุปกรณ์ทุกชนิด
              </p>
            </div>
          </section>

          {/* Diagram 1: Front-Back Project Scenario Flow */}
          <section className="relative rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-sm overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/software-solution/His/panacea-his-scenario-flow.png"
              alt="Panacea Plus HIS Front-Back Project Scenario Flow"
              loading="lazy"
              decoding="async"
              className="block h-auto w-full rounded-2xl"
            />
            <WatermarkOverlay />
          </section>

          {/* Section 2: Front & Back Project (HIS) Standard Module (30 Modules) */}
          <section className="space-y-5">
            <div className="rounded-2xl bg-[#EAF3FF] border border-blue-100/90 px-6 py-4 text-center">
              <p className="text-sm sm:text-base font-bold text-slate-900">
                Front &amp; Back Project (HIS) Standard Module
              </p>
              <p className="text-xs sm:text-sm font-medium text-teal-700 mt-0.5">
                ระบบงานพื้นฐาน 30 ระบบงาน
              </p>
            </div>

            <div className="relative rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-sm overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/software-solution/His/panacea-his-standard-30.png"
                alt="Front & Back Project (HIS) Standard Module ระบบงานพื้นฐาน 30 ระบบงาน"
                loading="lazy"
                decoding="async"
                className="block h-auto w-full rounded-2xl"
              />
              <WatermarkOverlay />
            </div>
          </section>

          {/* Section 3: Program Front & Back Project (HIS) (34 Modules) */}
          <section className="space-y-5">
            <div className="rounded-2xl bg-[#EAF3FF] border border-blue-100/90 px-6 py-4 text-center">
              <p className="text-sm sm:text-base font-bold text-slate-900">
                Program Front &amp; Back Project (HIS)
              </p>
              <p className="text-xs sm:text-sm font-medium text-teal-700 mt-0.5">
                ระบบเฉพาะทาง 34 ระบบงาน
              </p>
            </div>

            <div className="relative rounded-3xl border border-slate-200/90 bg-white p-4 sm:p-6 shadow-sm overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/software-solution/His/panacea-his-special-34.png"
                alt="Program Front & Back Project (HIS) ระบบเฉพาะทาง 34 ระบบงาน"
                loading="lazy"
                decoding="async"
                className="block h-auto w-full rounded-2xl"
              />
              <WatermarkOverlay />
            </div>
          </section>
        </div>
      </div>

      {/* Section 4: Why Choose HIS + CTA Banner */}
      <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-12 sm:space-y-16">
        <div className="space-y-8 pt-2">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="text-[11px] font-bold text-blue-600 tracking-wider uppercase block">
              WHY CHOOSE PANACEA PLUS HIS
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              เทคโนโลยีที่ขับเคลื่อนโรงพยาบาลยุคใหม่อย่างครบวงจร
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              ออกแบบมาเพื่อช่วยให้โรงพยาบาลบริหารจัดการงานบริการผู้ป่วยและระบบหลังบ้านได้อย่างแม่นยำ
              <br className="hidden sm:inline" /> ลดภาระงานเอกสาร และยกระดับคุณภาพการดูแลรักษาผู้ป่วยอย่างยั่งยืน
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {HIS_WHY_CHOOSE.map((item) => {
              const Icon = item.icon || Cpu;
              return (
                <Card
                  key={item.title}
                  className="p-6 rounded-3xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md hover:border-blue-200 transition-all space-y-3"
                >
                  <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900">{item.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                </Card>
              );
            })}
          </div>
        </div>

        <SolutionCtaBanner
          description="เราพร้อมเป็นส่วนหนึ่งในการขับเคลื่อนโรงพยาบาลของคุณด้วยระบบ HIS ที่ตอบโจทย์ทุกแผนกและการบริหารจัดการ"
          secondaryText="ดูโซลูชันทั้งหมด"
          secondaryHref="/solutions"
        />
      </div>
    </>
  );
}

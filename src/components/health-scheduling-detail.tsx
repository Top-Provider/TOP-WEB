"use client";

import {
  BarChart3,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Database,
  FileSpreadsheet,
  Globe,
  PhoneCall,
  Scale,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  UserCheck,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";
import { OptimizedImg } from "@/components/ui/optimized-img";

const BASE_PATH = "/images/software-solution/Health scheduling";

const KEY_DIFFERENTIATORS = [
  {
    step: "01",
    icon: ShieldCheck,
    title: "กฎด้านสุขภาพและความปลอดภัยของบุคลากรอยู่ในตัวระบบ",
    subtitle: "Health & Safety Rules",
    bullets: [
      "ห้ามเวรดึกต่อด้วยเวรเช้าและเวรอบรมเช้า (ตรวจสอบทั้งข้ามวันและข้ามเดือน)",
      "เวรดึกติดกันไม่เกิน 3 วัน และเวรควบ 16 ชั่วโมงติดกันไม่เกิน 2 วัน",
      "หลีกเลี่ยงรูปแบบเวร ดึก → บ่าย → เช้า เพื่อลดความอ่อนล้า",
      "เพดานชั่วโมงต่อสัปดาห์แยกชัดเจน: เตือนเมื่อเกิน 48 ชม. และแจ้งข้อผิดพลาดเมื่อเกิน 60 ชม.",
    ],
  },
  {
    step: "02",
    icon: Users,
    title: "คุมระดับความชำนาญ (Expert / Competent / Novice) ต่อเวร",
    subtitle: "Skill Mix Control",
    bullets: [
      "กำหนดโควตา Expert ขั้นต่ำ และ Novice สูงสุดแยกตามแต่ละแผนกและประเภทเวร",
      "ตัวสร้างตารางจัดวาง Expert ให้ครบก่อน แล้วกระจายสัดส่วนอย่างทั่วถึงทุกเวร",
      "ตอบโจทย์งานพยาบาลและงานคลินิก ป้องกันเวรที่ขาดผู้มีประสบการณ์",
    ],
  },
  {
    step: "03",
    icon: ClipboardCheck,
    title: "ตรวจกฎให้ทั้งตอนสร้างอัตโนมัติและตอนแก้ด้วยมือ",
    subtitle: "Live Rule Check",
    bullets: [
      "เมื่อผู้จัดเวรลงหรือแก้ไขเวรด้วยมือ ระบบตรวจสอบ Constraint ก่อนบันทึกทันที",
      "แจ้งเหตุผลและรายละเอียดเป็นภาษาไทยชัดเจน ป้องกันตารางผิดกฎโดยไม่รู้ตัว",
      "แยกระดับ 'ข้อผิดพลาด' และ 'คำเตือน' เพื่อช่วยตัดสินใจปรับแก้ได้แม่นยำ",
    ],
  },
  {
    step: "04",
    icon: Calendar,
    title: "รวมเวร อบรม ลา และวันหยุดในตารางเดียวกัน",
    subtitle: "Unified Schedule",
    bullets: [
      "รองรับเวรอบรมทั้งวัน, อบรมเช้า, อบรมบ่าย, ลาพักร้อน, ลา และวันหยุดในตารางเดียว",
      "ตรวจสอบความเข้ากันของเวรอบรมกับเวรทำงานในวันเดียวกันโดยอัตโนมัติ",
      "สะท้อนหน้างานโรงพยาบาลจริง (กรณีมีลาพักร้อน ขยายเพดานวันหยุดต่อเนื่องจาก 5 เป็น 9 วัน)",
    ],
  },
  {
    step: "05",
    icon: TrendingUp,
    title: "ชี้จุดขาดคน และแนะนำจำนวนบุคลากรที่ควรเพิ่ม",
    subtitle: "Staffing Gap Insights",
    bullets: [
      "รายงานช่องว่างอัตรากำลังชัดเจนแบบรายวัน รายเวร และรายระดับความชำนาญ",
      "แสดงคำแนะนำจำนวนบุคลากรที่ควรเพิ่มเพื่อให้จัดเวรได้ครบตามเกณฑ์",
      "ใช้เป็นข้อมูลอ้างอิงประกอบการวางแผนและขอกรอบอัตรากำลังของหน่วยงานได้",
    ],
  },
  {
    step: "06",
    icon: Scale,
    title: "ความเป็นธรรมที่วัดได้และตรวจสอบย้อนหลังได้",
    subtitle: "Workload Fairness",
    bullets: [
      "ติดตามจำนวนเวรวันหยุดนักขัตฤกษ์ เวรเสาร์-อาทิตย์ เวรเช้า และเวรดึกของแต่ละคน",
      "แจ้งเตือนเมื่อภาระเวรของบุคลากรเบี่ยงเบนจากค่าเฉลี่ยของแผนก",
      "มีตัวเลขสรุปชัดเจนสำหรับชี้แจงเรื่องความยุติธรรมในการกระจายเวร",
    ],
  },
  {
    step: "07",
    icon: Globe,
    title: "ออกแบบมาเพื่อใช้กับงานสุขภาพของไทยโดยเฉพาะ",
    subtitle: "Tailored for Thai Healthcare",
    bullets: [
      "หน้าจอ เมนู และข้อความแจ้งเตือนเป็นภาษาไทยทั้งหมด เปิดใช้งานผ่านเว็บได้ทันที",
      "รองรับปฏิทินวันหยุดไทย (วันหยุดนักขัตฤกษ์ ราชการ และวันหยุดชดเชย) นำเข้าได้ทั้งปี",
      "ปรับค่าเพดานชั่วโมงทำงานและเวรขั้นต่ำรายเดือนแยกตามแต่ละแผนกได้ยืดหยุ่น",
    ],
  },
];

const CORE_CAPABILITIES = [
  {
    step: "01",
    icon: Calendar,
    title: "ตารางเวรรายเดือน (หน้าหลัก)",
    bullets: [
      "ดูและจัดตารางเวรรายเดือนแยกตามแผนกได้อย่างชัดเจน",
      "เพิ่ม แก้ไข ลบเวรได้ทีละรายการ ทีละหลายรายการ หรือล้างทั้งเดือน",
      "แยกสีตามประเภทเวร พร้อมหมายเหตุและสถานะยืนยันเวร",
    ],
  },
  {
    step: "02",
    icon: Sparkles,
    title: "Auto-Generate: สร้างตารางเวรอัตโนมัติ",
    bullets: [
      "เลือกแผนกและเดือน ระบบสร้างตารางเวรให้ทั้งเดือนในคลิกเดียว",
      "หากจัดอัตรากำลังไม่ครบ ระบบแจ้งทันทีว่าเวรใดและวันใดขาดคน",
      "ส่งออกตารางเวรเป็นไฟล์ CSV และ Excel ได้ทันที",
    ],
  },
  {
    step: "03",
    icon: ShieldAlert,
    title: "ตรวจสอบกฎอัตโนมัติ (Error / Warning)",
    bullets: [
      "ตรวจสอบเวรทำงานติดกันไม่เกิน 7 วัน และวันหยุดเสาร์-อาทิตย์ติดกันอย่างน้อย 1 ครั้ง/เดือน",
      "ตรวจสอบเวรขั้นต่ำต่อเดือน (ค่าเริ่มต้น 14 เวร) และเพดานชั่วโมงรายสัปดาห์",
      "ใช้ปุ่มตรวจสอบ Constraint ตรวจตารางที่จัดด้วยมือได้ทุกเวลา",
    ],
  },
  {
    step: "04",
    icon: Users,
    title: "อัตรากำลังต่อเวร (Staffing Rules)",
    bullets: [
      "กำหนดต่อแผนกและต่อประเภทเวร: จำนวนคนขั้นต่ำ-สูงสุดต่อเวร",
      "ตั้งเกณฑ์ Expert ขั้นต่ำ และ Novice สูงสุดเพื่อคุมคุณภาพการดูแลผู้ป่วย",
      "แบ่งระดับบุคลากรชัดเจน 3 ระดับ: Novice, Competent และ Expert",
    ],
  },
  {
    step: "05",
    icon: UserCheck,
    title: "คำขอส่วนบุคคล",
    bullets: [
      "บุคลากรส่งคำขอ 'ขอเข้าเวร' หรือ 'ขอหยุด' ล่วงหน้าได้",
      "มีสถานะติดตามชัดเจน: รออนุมัติ / อนุมัติ / ปฏิเสธ พร้อมระบุเหตุผล",
      "นำคำขอที่อนุมัติแล้วมาคำนวณร่วมตอนสร้างตารางเวรอัตโนมัติ",
    ],
  },
  {
    step: "06",
    icon: BarChart3,
    title: "สรุปการขึ้นปฏิบัติงานรายเดือน",
    bullets: [
      "สรุปการปฏิบัติงานรายบุคคลประจำเดือนครบถ้วนในตารางเดียว",
      "แสดงจำนวนเวรจริง ชั่วโมงทำงาน OT วันหยุด และสัดส่วนเวรแต่ละประเภท",
      "ช่วยหัวหน้าแผนกตรวจสอบภาระงานและเวรขั้นต่ำของบุคลากรได้ทันที",
    ],
  },
  {
    step: "07",
    icon: Database,
    title: "จัดการข้อมูลหลัก (Master Data)",
    bullets: [
      "บุคลากร: รหัสพนักงาน ตำแหน่ง ความเชี่ยวชาญ ระดับ และกะที่ปฏิบัติงานได้",
      "แผนกและประเภทเวร: ตั้งเวลาเริ่ม-เลิก สี เวรข้ามคืน และการนับวันทำงาน",
      "รองรับเวรทำงาน อบรม (ทั้งวัน/เช้า/บ่าย) ลาพักร้อน ลา และวันหยุด",
    ],
  },
  {
    step: "08",
    icon: Settings,
    title: "ตั้งค่าระบบและปฏิทินวันหยุดไทย",
    bullets: [
      "เพิ่มวันหยุดเอง เพิ่มหลายวัน หรือนำเข้าปฏิทินวันหยุดไทยรายปีได้",
      "รองรับวันหยุดนักขัตฤกษ์ วันหยุดราชการ และวันหยุดชดเชย",
      "ตั้งค่าวันทำงานรายเดือน เวรขั้นต่ำ และเพดานชั่วโมง/สัปดาห์ แยกตามแผนกและเดือน",
    ],
  },
];

const HIGHLIGHTS = [
  {
    title: "สร้างตารางเวรทั้งเดือนในคลิกเดียว",
    desc: "ลดเวลาที่หัวหน้าแผนกต้องนั่งจัดเวรเองด้วยมือ",
  },
  {
    title: "ตรวจกฎความปลอดภัยอัตโนมัติ",
    desc: "ป้องกันบุคลากรล้าจากเวรหนักติดกันและชั่วโมงเกินเกณฑ์",
  },
  {
    title: "กระจายเวรอย่างเป็นธรรม",
    desc: "เตือนเมื่อเวรเช้า เวรดึก หรือเวรวันหยุดของบุคลากรไม่สมดุล",
  },
  {
    title: "คุมสัดส่วน Expert / Novice ต่อเวร",
    desc: "มั่นใจว่าทุกเวรมีผู้มีประสบการณ์เพียงพอ",
  },
  {
    title: "ชี้จุดขาดคนพร้อมคำแนะนำ",
    desc: "ระบุตำแหน่งที่ขาดและจำนวนคนที่ควรเพิ่มเพื่อประกอบการขออัตรากำลัง",
  },
  {
    title: "รองรับคำขอส่วนบุคคล",
    desc: "ขอหยุดหรือขอเข้าเวรได้ พร้อมขั้นตอนการอนุมัติที่ชัดเจน",
  },
  {
    title: "รองรับเวรอบรมและวันลา",
    desc: "จัดเวรอบรม ลาพักร้อน และวันหยุดในตารางเดียวกัน",
  },
  {
    title: "ปรับค่ากฎได้ตามแต่ละแผนก",
    desc: "ตั้งเพดานชั่วโมงทำงานและเวรขั้นต่ำแยกตามแผนกและรายเดือน",
  },
  {
    title: "ส่งออก Excel / CSV",
    desc: "นำตารางเวรไปพิมพ์ ประกาศ หรือส่งต่อให้หน่วยงานได้ทันที",
  },
  {
    title: "ปฏิทินวันหยุดไทย ใช้งานผ่านเว็บ",
    desc: "หน้าจอภาษาไทย นำเข้าวันหยุดรายปีได้ เปิดใช้ได้โดยไม่ต้องติดตั้ง",
  },
];

function SectionHeading({
  badge,
  title,
  subtitle,
}: {
  badge: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="text-center space-y-2 max-w-2xl mx-auto">
      <span className="inline-block text-[10px] sm:text-[11px] font-mono font-semibold uppercase tracking-widest text-[#0066FF] bg-blue-50 border border-blue-100 px-3.5 py-1 rounded-full">
        {badge}
      </span>
      <h3 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
        {title}
      </h3>
      {subtitle && (
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          {subtitle}
        </p>
      )}
    </div>
  );
}

export function HealthSchedulingDetail() {
  const openContactModal = () => {
    window.dispatchEvent(new Event("top:open-contact-modal"));
  };

  return (
    <div id="details-deep-dive" className="w-full my-10 sm:my-14">
      {/* SECTION 1: Header, โปรแกรมนี้คืออะไร & Overview Infographic (White) */}
      <section className="w-full bg-white border-t border-slate-200/80 py-14 sm:py-18">
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-10">
          {/* Header Bar */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                  IT SOLUTION &amp; PRODUCT
                </span>
                <span className="text-slate-300">/</span>
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 inline-flex items-center gap-1">
                  <CalendarClock className="w-3 h-3" />
                  Healthcare Scheduling System
                </span>
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  Shift &amp; Roster Management
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Health Scheduling
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-2xl leading-relaxed font-medium">
                สร้างตารางเวรทั้งเดือน พร้อมตรวจกฎความปลอดภัยของบุคลากรให้อัตโนมัติ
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

          {/* โปรแกรมนี้คืออะไร */}
          <div className="rounded-3xl bg-gradient-to-br from-blue-50/70 via-white to-sky-50/60 border border-blue-100/90 p-6 sm:p-8 space-y-5">
            <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-widest text-[#0066FF] bg-white px-3 py-1 rounded-full border border-blue-100">
              WHAT IS HEALTHCARE SCHEDULING SYSTEM
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              โปรแกรมนี้คืออะไร?
            </h3>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-4xl">
              <strong className="text-slate-900">Healthcare Scheduling System</strong> คือระบบจัดตารางเวรบุคลากรทางการแพทย์ผ่านเว็บ
              สำหรับโรงพยาบาลและหน่วยงานสุขภาพที่มีหลายแผนก ช่วยให้หัวหน้าแผนกจัดเวรเช้า บ่าย ดึก เวรอบรม
              และวันลาให้ครบตามอัตรากำลัง พร้อมตรวจสอบกฎด้านชั่วโมงทำงาน การพักผ่อน สัดส่วนความชำนาญ (Expert / Novice)
              และความเป็นธรรมในการกระจายเวรโดยอัตโนมัติ
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center gap-3 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">ตรวจกฎความปลอดภัยเฉพาะงานสุขภาพ</p>
                  <p className="text-[11px] text-slate-500">ตรวจอัตโนมัติทั้งตอนสร้างและตอนแก้ด้วยมือ</p>
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center gap-3 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                  <Scale className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">คุมสัดส่วน Expert / Novice</p>
                  <p className="text-[11px] text-slate-500">จัดผู้มีประสบการณ์ครบทุกเวรอย่างทั่วถึง</p>
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center gap-3 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">ชี้จุดขาดคน &amp; ส่งออก Excel/CSV</p>
                  <p className="text-[11px] text-slate-500">พร้อมคำแนะนำจำนวนบุคลากรที่ควรเพิ่ม</p>
                </div>
              </div>
            </div>
          </div>

          {/* Overview Infographic */}
          <div className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm">
            <div className="relative bg-white p-3 sm:p-5">
              <OptimizedImg loading="lazy" decoding="async"
                src={`${BASE_PATH}/health-scheduling-overview.jpg`}
                alt="ภาพรวม 5 ขั้นตอนการจัดเวรหลัก และ 7 จุดเด่นของ Healthcare Scheduling System"
                className="w-full h-auto rounded-2xl object-contain"
              />
              <WatermarkOverlay />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: 7 จุดเด่นที่ต่างจากโปรแกรมจัดเวรทั่วไป (Soft Slate) */}
      <section className="w-full bg-[#F8FAFC] border-t border-slate-200/80 py-14 sm:py-18">
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-10">
          <SectionHeading
            badge="WHY HEALTHCARE SCHEDULING"
            title="7 จุดเด่นที่ออกแบบมาเฉพาะงานสุขภาพ"
            subtitle="แตกต่างจากการจัดเวรด้วย Excel หรือโปรแกรมจัดเวรทั่วไป ด้วยกฎความปลอดภัยและโจทย์หน้างานโรงพยาบาลจริง"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {KEY_DIFFERENTIATORS.map((item, idx) => {
              const Icon = item.icon;
              const isLastOdd = idx === KEY_DIFFERENTIATORS.length - 1 && KEY_DIFFERENTIATORS.length % 2 === 1;
              return (
                <Card
                  key={item.step}
                  className={`rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all space-y-3.5 ${
                    isLastOdd ? "md:col-span-2" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 text-[#0066FF] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#0066FF]">
                          {item.subtitle}
                        </span>
                        <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug mt-0.5">
                          {item.title}
                        </h4>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#0066FF] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 shrink-0">
                      {item.step}
                    </span>
                  </div>

                  <div className={`space-y-2 pt-1 ${isLastOdd ? "grid grid-cols-1 md:grid-cols-3 gap-3 space-y-0" : ""}`}>
                    {item.bullets.map((b, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                        <span className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {b}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 3: ทำอะไรได้บ้าง - 8 ความสามารถหลัก (Soft Blue) */}
      <section className="w-full bg-gradient-to-b from-blue-50/75 via-sky-50/45 to-blue-50/60 border-t border-blue-100/90 py-14 sm:py-18">
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-10">
          <SectionHeading
            badge="CORE CAPABILITIES"
            title="ทำอะไรได้บ้าง (8 ความสามารถหลัก)"
            subtitle="ครอบคลุมตั้งแต่การตั้งค่าบุคลากรและอัตรากำลัง การสร้างตารางเวรอัตโนมัติ ไปจนถึงการสรุปชั่วโมงปฏิบัติงานรายเดือน"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {CORE_CAPABILITIES.map((cap) => {
              const Icon = cap.icon;
              return (
                <Card
                  key={cap.step}
                  className="rounded-2xl border border-blue-100/90 bg-white p-5 sm:p-6 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#0066FF] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                        {cap.title}
                      </h4>
                    </div>
                    <span className="text-[11px] font-mono font-bold text-slate-400 bg-slate-50 px-2.5 py-0.5 rounded-full border border-slate-200/70 shrink-0">
                      {cap.step}
                    </span>
                  </div>
                  <div className="space-y-2 pt-1">
                    {cap.bullets.map((b, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0066FF] shrink-0" />
                        <span className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                          {b}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 4: สรุปจุดเด่น 10 ข้อ (Clean White) */}
      <section className="w-full bg-white border-y border-slate-200/80 py-14 sm:py-18">
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-10">
          <SectionHeading
            badge="KEY HIGHLIGHTS"
            title="สรุปจุดเด่นของ Healthcare Scheduling System"
            subtitle="ยกระดับการจัดตารางเวรในโรงพยาบาลให้รวดเร็ว แม่นยำ และตรวจสอบความเป็นธรรมได้"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {HIGHLIGHTS.map((item, idx) => (
              <Card
                key={idx}
                className="rounded-2xl border border-slate-200/80 bg-white p-4.5 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all space-y-2"
              >
                <div className="w-7 h-7 rounded-lg bg-[#0066FF] text-white text-xs font-mono font-bold flex items-center justify-center">
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                  {item.title}
                </h4>
                <p className="text-[11px] sm:text-xs text-slate-500 leading-relaxed">
                  {item.desc}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: CTA Banner */}
      <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 pt-12 sm:pt-16">
        <SolutionCtaBanner
          secondaryText="ดูโซลูชันทั้งหมด"
          secondaryHref="/solutions"
        />
      </div>
    </div>
  );
}

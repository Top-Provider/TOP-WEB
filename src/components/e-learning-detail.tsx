"use client";

import { Award, BarChart3, BookOpen, CheckCircle2, GraduationCap, Moon, PhoneCall, ShieldCheck, Sparkles, Type, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";
import { OptimizedImg } from "@/components/ui/optimized-img";

const LEARNER_FEATURES = [
  "สมัครสมาชิก เข้าสู่ระบบ ลืมรหัสผ่าน และรีเซ็ตรหัสผ่านได้ด้วยตนเอง",
  "ดูรายการคอร์ส (Course Catalog) รายละเอียดคอร์ส และลงทะเบียนเรียนออนไลน์",
  "เรียนเป็นบทเรียนตามลำดับ (Chapter → Lesson) รองรับวิดีโอ และติดตามความคืบหน้า (Progress)",
  "ทำแบบทดสอบหลังเรียน (Post-test) และคำถามท้ายบทเรียนเพื่อประเมินความรู้",
  "ตรวจสอบและดูใบประกาศนียบัตร (Certificate) ของตนเองเมื่อเรียนจบตามเกณฑ์",
  "มีหน้า 'คอร์สของฉัน', โปรไฟล์ส่วนตัว, ข่าวสาร, ปฏิทิน และ Q&A ถาม-ตอบในคอร์ส",
  "รองรับแบนเนอร์ประชาสัมพันธ์หน้าแรก และหน้าเกี่ยวกับองค์กร (พันธกิจ/วิสัยทัศน์)",
];

const ADMIN_INSTRUCTOR_FEATURES = [
  "จัดการคอร์สเรียนครบวงจร (Course Catalog & Course Builder แบบ Wizard) พร้อมวัตถุประสงค์และเอกสารประกอบ",
  "สร้างข้อสอบและคลังคำถามด้วย Quiz Builder",
  "ออกแบบแม่แบบใบประกาศนียบัตร (Certificate Template) และจัดการการออกใบประกาศนียบัตร",
  "จัดการผู้ใช้งาน จัดการข่าวประชาสัมพันธ์ (Rich Text Editor) และจัดการแบนเนอร์หน้าแรก",
  "รองรับระบบจองการอบรม (Training Booking) และปฏิทินกิจกรรม",
  "แดชบอร์ดภาพรวมและรายงานผลการเรียนพร้อมกราฟ ส่งออกข้อมูลเป็นไฟล์ Excel ได้ทันที",
];

const ELEARNING_HIGHLIGHTS = [
  {
    icon: Award,
    title: "ครบวงจรตั้งแต่เรียน สอบ จนถึงออกใบประกาศฯ",
    desc: "รองรับครบทั้งกระบวนการเรียนรู้ (End-to-End LMS) ตั้งแต่ลงทะเบียน เรียนวิดีโอ สอบวัดผล ไปจนถึงออกใบประกาศนียบัตร",
  },
  {
    icon: Users,
    title: "แบ่งสิทธิ์ผู้ใช้งานชัดเจนตามบทบาท",
    desc: "แยกส่วนการทำงานชัดเจนระหว่าง ผู้เรียน (Learner), ผู้สอน (Instructor) และผู้ดูแลระบบ (Admin)",
  },
  {
    icon: BarChart3,
    title: "แดชบอร์ดและรายงานพร้อมกราฟ ส่งออก Excel",
    desc: "ติดตามภาพรวมการเรียนและสถิติผู้ผ่านการอบรมผ่านกราฟ พร้อมส่งออกรายงานเป็น Excel ได้ทันที",
  },
  {
    icon: Moon,
    title: "รองรับ Dark Mode และใช้งานบนมือถือได้",
    desc: "ออกแบบ Responsive รองรับทั้งคอมพิวเตอร์ แท็บเล็ต และมือถือ พร้อมโหมดถนอมสายตา (Dark Mode)",
  },
  {
    icon: Type,
    title: "UI ภาษาไทย ใช้ฟอนต์ Sarabun อ่านง่าย",
    desc: "อินเทอร์เฟซภาษาไทยทั้งหมด เลือกใช้ฟอนต์ Sarabun เพื่อความสบายตาในการอ่านเนื้อหาและบทเรียน",
  },
  {
    icon: ShieldCheck,
    title: "ระบบยืนยันตัวตนปลอดภัย",
    desc: "จัดการการยืนยันตัวตนและสิทธิ์การเข้าถึงด้วยมาตรฐาน Supabase Auth และ JWT",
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

export function ELearningDetail() {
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
                  <GraduationCap className="w-3 h-3" />
                  Hospital E-Learning Platform
                </span>
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  Enterprise LMS
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                Hospital E-Learning Platform
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-2xl leading-relaxed font-medium">
                แพลตฟอร์มเรียนออนไลน์ (LMS) ครบวงจรสำหรับโรงพยาบาลและองค์กร — เรียน • ทดสอบ • ออกใบประกาศนียบัตร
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
              WHAT IS HOSPITAL E-LEARNING
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              โปรแกรมนี้คืออะไร?
            </h3>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-4xl">
              <strong className="text-slate-900">Hospital E-Learning</strong> เป็นแพลตฟอร์มเรียนออนไลน์ (LMS)
              สำหรับโรงพยาบาลและองค์กร ช่วยให้ผู้เรียนสามารถเข้าเรียนคอร์สออนไลน์ตามบทเรียน ทำแบบทดสอบวัดผล
              และรับใบประกาศนียบัตรได้ด้วยตนเอง ขณะที่ผู้สอนและผู้ดูแลระบบสามารถสร้างคอร์ส ออกข้อสอบ จองการอบรม
              จัดการผู้ใช้งาน และติดตามผลผ่านแดชบอร์ดพร้อมส่งออกรายงาน Excel ได้อย่างเป็นระบบ
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center gap-3 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">เรียนออนไลน์ทุกที่ทุกเวลา</p>
                  <p className="text-[11px] text-slate-500">Chapter → Lesson พร้อมวิดีโอและ Q&amp;A</p>
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center gap-3 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">Course &amp; Quiz Builder</p>
                  <p className="text-[11px] text-slate-500">สร้างคอร์สแบบ Wizard และออกข้อสอบง่าย</p>
                </div>
              </div>
              <div className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center gap-3 shadow-2xs">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-900">ใบประกาศฯ &amp; รายงาน Excel</p>
                  <p className="text-[11px] text-slate-500">ออกแบบแม่แบบและสรุปผลผ่านแดชบอร์ด</p>
                </div>
              </div>
            </div>
          </div>

          {/* Overview Infographic */}
          <div className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm">
            <div className="relative bg-white p-3 sm:p-5">
              <OptimizedImg loading="lazy" decoding="async"
                src="/images/software-solution/E-learning/E-learning.jpg"
                alt="ภาพรวมระบบการเรียนรู้ออนไลน์สำหรับโรงพยาบาล Hospital E-Learning Platform"
                className="w-full h-auto rounded-2xl object-contain"
              />
              <WatermarkOverlay />
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: ทำอะไรได้บ้าง แยกตามบทบาทผู้ใช้งาน (Soft Slate) */}
      <section className="w-full bg-[#F8FAFC] border-t border-slate-200/80 py-14 sm:py-18">
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-10">
          <SectionHeading
            badge="USER ROLES & CAPABILITIES"
            title="ทำอะไรได้บ้าง (แยกตามบทบาทผู้ใช้งาน)"
            subtitle="ออกแบบฟังก์ชันให้ตอบโจทย์ทั้งฝั่งผู้เรียนและฝั่งผู้สอน/ผู้ดูแลระบบอย่างครบถ้วน"
          />

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
            {/* Left: Learner Portal */}
            <Card className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-blue-50 border border-blue-100 text-[#0066FF] flex items-center justify-center shrink-0">
                    <GraduationCap className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#0066FF]">
                      LEARNER PORTAL
                    </span>
                    <h4 className="text-base sm:text-lg font-bold text-slate-900">
                      ฝั่งผู้เรียน
                    </h4>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                  Learner
                </span>
              </div>

              <div className="space-y-3 flex-1">
                {LEARNER_FEATURES.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            {/* Right: Admin & Instructor Portal */}
            <Card className="rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-xs flex flex-col gap-5">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-sky-600">
                      INSTRUCTOR &amp; ADMIN PORTAL
                    </span>
                    <h4 className="text-base sm:text-lg font-bold text-slate-900">
                      ฝั่งผู้สอนและผู้ดูแลระบบ
                    </h4>
                  </div>
                </div>
                <span className="text-[11px] font-semibold text-sky-700 bg-sky-50 px-3 py-1 rounded-full border border-sky-200/80">
                  Admin / Instructor
                </span>
              </div>

              <div className="space-y-3 flex-1">
                {ADMIN_INSTRUCTOR_FEATURES.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      {item}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* SECTION 3: 6 จุดเด่นสำคัญ (Soft Blue) */}
      <section className="w-full bg-gradient-to-b from-blue-50/75 via-sky-50/45 to-blue-50/60 border-t border-blue-100/90 py-14 sm:py-18">
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-10">
          <SectionHeading
            badge="KEY HIGHLIGHTS"
            title="จุดเด่นของ Hospital E-Learning Platform"
            subtitle="ครบเครื่องเรื่องการเรียนรู้และพัฒนาบุคลากรทางการแพทย์ ใช้งานง่าย ปลอดภัย และรองรับทุกอุปกรณ์"
          />

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {ELEARNING_HIGHLIGHTS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Card
                  key={idx}
                  className="rounded-2xl border border-blue-100/90 bg-white p-5 sm:p-6 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#0066FF] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#0066FF] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                    {item.title}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">
                    {item.desc}
                  </p>
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* SECTION 5: CTA Banner */}
      <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 pt-12 sm:pt-16">
        <SolutionCtaBanner
          secondaryText="ดูโซลูชันทั้งหมด"
          secondaryHref="/solutions"
        />
      </div>
    </div>
  );
}

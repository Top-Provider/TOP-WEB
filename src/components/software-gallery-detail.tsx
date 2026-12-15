"use client";

import React from "react";
import { CheckCircle2, Headphones, Layers, PhoneCall, Stethoscope, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";

export interface SoftwareGalleryConfig {
  id: string;
  title: string;
  subtitle: string;
  productBadge: string;
  description: string;
  sectionBadge: string;
  sectionTitle: string;
  sectionSubtitle: string;
  highlights: string[];
  images: Array<{
    src: string;
    title: string;
    caption: string;
  }>;
}

export const SOFTWARE_GALLERY_CONFIGS: Record<string, SoftwareGalleryConfig> = {
  "emr-smart-document": {
    id: "emr-smart-document",
    title: "EMR Smart Document",
    subtitle: "Smart Paperless EMR",
    productBadge: "Healthcare Solution",
    description:
      "ระบบจัดการเอกสารเวชระเบียนอิเล็กทรอนิกส์ (EMR Scan & Smart Document) สแกน จัดเก็บ และสืบค้นเอกสารทางการแพทย์แบบไร้กระดาษ (Paperless) เชื่อมต่อตรงกับระบบ HIS",
    sectionBadge: "PAPERLESS MEDICAL RECORDS",
    sectionTitle: "ภาพรวมการทำงานของระบบ EMR Smart Document",
    sectionSubtitle:
      "เปลี่ยนเอกสารเวชระเบียนกระดาษสู่ระบบดิจิทัลที่สืบค้นได้ทันที ลดพื้นที่จัดเก็บ และเพิ่มความปลอดภัยของข้อมูลผู้ป่วย",
    highlights: [
      "รองรับการสแกนเอกสารเวชระเบียน ใบยินยอม และเอกสารส่งตัวเข้าสู่ระบบดิจิทัลอย่างเป็นหมวดหมู่",
      "แยกประเภทเอกสารอัตโนมัติตาม HN / AN / Visit และเชื่อมโยงตรงกับประวัติการรักษาใน HIS",
      "สืบค้นและเปิดดูเอกสารย้อนหลังได้ทันทีจากห้องตรวจแพทย์และทุกจุดบริการ",
      "กำหนดสิทธิ์การเข้าถึงและการตรวจสอบย้อนหลัง (Audit Log) ตามมาตรฐาน PDPA และ HA",
    ],
    images: [
      {
        src: "/images/software-solution/EMR Smart Document/emr-scan-2.png",
        title: "ระบบสแกนและนำเข้าเอกสารเวชระเบียน",
        caption: "นำเข้าเอกสารจำนวนมากได้รวดเร็ว พร้อมจัดหมวดหมู่ตามประเภทเอกสารและหมายเลขผู้ป่วย",
      },
      {
        src: "/images/software-solution/EMR Smart Document/emr-scan-3.png",
        title: "การจัดเก็บและเชื่อมโยงข้อมูลกับระบบ HIS",
        caption: "ผูกไฟล์เอกสารเข้ากับ Visit การรักษา ช่วยให้แพทย์และพยาบาลเปิดดูได้ทันที",
      },
      {
        src: "/images/software-solution/EMR Smart Document/emr-scan-4.png",
        title: "การสืบค้นเอกสารและการตรวจสอบความครบถ้วน",
        caption: "ค้นหาเอกสารย้อนหลังได้แม่นยำ พร้อมติดตามสถานะความสมบูรณ์ของเวชระเบียน",
      },
    ],
  },
  "smart-appointment-online": {
    id: "smart-appointment-online",
    title: "Smart Appointment Online",
    subtitle: "Online Patient Booking & Queue",
    productBadge: "Healthcare Solution",
    description:
      "ระบบนัดหมายแพทย์และบริหารจัดการคิวบริการออนไลน์ (Smart Appointment & Queue) เชื่อมต่อตารางออกตรวจ HIS ช่วยลดความแออัดและลดระยะเวลารอคอยหน้างาน",
    sectionBadge: "SMART QUEUE & APPOINTMENT",
    sectionTitle: "ภาพรวมการทำงานของระบบ Smart Appointment Online",
    sectionSubtitle:
      "ยกระดับประสบการณ์ผู้ป่วยตั้งแต่การจองคิวนัดหมายล่วงหน้า การเรียกคิวหน้างาน จนถึงการติดตามสถานะแบบ Real-Time",
    highlights: [
      "จองคิวนัดหมายแพทย์และตรวจสุขภาพออนไลน์พร้อมเลือกวัน-เวลาที่สะดวกได้ทันที",
      "เชื่อมต่อตารางออกตรวจแพทย์และระบบคิว (Queue) กับ HIS แบบ Real-Time",
      "แจ้งเตือนวันนัดหมายและสถานะคิวผ่านสมาร์ตโฟนและหน้าจอบริการในโรงพยาบาล",
      "ช่วยลดความแออัดหน้าจุดลงทะเบียนและจัดสรรทรัพยากรห้องตรวจได้อย่างมีประสิทธิภาพ",
    ],
    images: [
      {
        src: "/images/software-solution/Queue/queue-2.png",
        title: "ระบบบริหารจัดการคิวและจุดบริการผู้ป่วย",
        caption: "จัดการคิวตรวจ คิวห้องยา และการเงินแยกตามจุดบริการอย่างเป็นระบบ",
      },
      {
        src: "/images/software-solution/Queue/queue-3.png",
        title: "หน้าจอแสดงผลและติดตามสถานะคิว Real-Time",
        caption: "แสดงลำดับคิวชัดเจน เข้าใจง่าย ช่วยลดความสับสนและระยะเวลารอคอย",
      },
      {
        src: "/images/software-solution/Queue/queue-4.png",
        title: "การเชื่อมต่อตารางนัดหมายและการวิเคราะห์สถิติคิว",
        caption: "ติดตามปริมาณผู้รับบริการและเวลาเฉลี่ยในการรอตรวจเพื่อปรับปรุงการให้บริการ",
      },
    ],
  },
  "ipd-round-ward": {
    id: "ipd-round-ward",
    title: "IPD Round Ward",
    subtitle: "Inpatient Care Management",
    productBadge: "Healthcare Solution",
    description:
      "ระบบสนับสนุนการตรวจเยี่ยมผู้ป่วยใน (Round Ward) สำหรับแพทย์และทีมพยาบาลหอผู้ป่วย เชื่อมต่อข้อมูลการรักษา สัญญาณชีพ และคำสั่งการรักษาแบบ Real-Time",
    sectionBadge: "SMART IPD WORKFLOW",
    sectionTitle: "ภาพรวมการทำงานของระบบ IPD Round Ward",
    sectionSubtitle:
      "ยกระดับการดูแลผู้ป่วยในบนหอผู้ป่วยด้วยข้อมูลทางการแพทย์ที่ครบถ้วน แม่นยำ และเข้าถึงได้ทันทีทุกจุดบริการ",
    highlights: [
      "แสดงข้อมูลผู้ป่วยในรายเตียง สัญญาณชีพ (Vital Signs) และประวัติการรักษาแบบ Real-Time",
      "รองรับการบันทึก Progress Note, Nurse Note และคำสั่งการรักษาของแพทย์อย่างเป็นระบบ",
      "ตรวจสอบผลตรวจทางห้องปฏิบัติการ (Lab), เอกซเรย์ (X-Ray) และรายการยาผู้ป่วยในได้ทันที",
      "เชื่อมต่อข้อมูลตรงกับระบบ Panacea Plus HIS ลดภาระงานเอกสารและลดความผิดพลาด",
    ],
    images: [
      {
        src: "/images/software-solution/IPD Round Ward/ipd-roundward-2.png",
        title: "หน้าจอติดตามข้อมูลผู้ป่วยในและสัญญาณชีพ",
        caption: "แสดงข้อมูลผู้ป่วยรายเตียง สัญญาณชีพ และสรุปอาการสำคัญสำหรับทีมแพทย์และพยาบาล",
      },
      {
        src: "/images/software-solution/IPD Round Ward/ipd-roundward-3.png",
        title: "การบันทึกคำสั่งการรักษาและเวชระเบียนผู้ป่วยใน",
        caption: "รองรับการสั่งยา ตรวจแล็บ และบันทึกทางการพยาบาลแบบดิจิทัลครบวงจร",
      },
      {
        src: "/images/software-solution/IPD Round Ward/ipd-roundward-4.png",
        title: "การติดตามผลตรวจและสรุปการดูแลต่อเนื่อง",
        caption: "เชื่อมโยงผลตรวจ Lab / X-Ray และประวัติการรักษาเพื่อการตัดสินใจที่รวดเร็ว",
      },
    ],
  },
  "back-office-sap-erp": {
    id: "back-office-sap-erp",
    title: "Back Office (SAP - ERP)",
    subtitle: "Enterprise Resource Planning",
    productBadge: "Back Office Solution",
    description:
      "ระบบบริหารจัดการหลังบ้านสำหรับองค์กร เชื่อมต่อข้อมูลรายได้ ลูกหนี้ค่ารักษาพยาบาล คลังเวชภัณฑ์ และระบบบัญชีการเงินเข้ากับ SAP / ERP อย่างเป็นระบบ",
    sectionBadge: "ENTERPRISE ERP INTEGRATION",
    sectionTitle: "ภาพรวมระบบ Back Office (SAP - ERP)",
    sectionSubtitle:
      "เชื่อมโยงงานบริการส่วนหน้า (Front Office) เข้ากับระบบบริหารทรัพยากรและบัญชีการเงินหลังบ้านอย่างไร้รอยต่อ",
    highlights: [
      "เชื่อมข้อมูลรายได้และลูกหนี้ค่ารักษาพยาบาลจากระบบโรงพยาบาลเข้าสู่ SAP / ERP อัตโนมัติ",
      "บริหารจัดการงานจัดซื้อจัดจ้าง คลังสินค้า เวชภัณฑ์ และทรัพย์สินถาวรอย่างโปร่งใส",
      "รองรับการจัดทำรายงานงบการเงิน ต้นทุนรายหน่วยงาน และการตรวจสอบย้อนหลัง (Audit Trail)",
      "ลดขั้นตอนการคีย์ข้อมูลซ้ำซ้อนระหว่างฝ่ายการเงิน บัญชี และพัสดุ",
    ],
    images: [
      {
        src: "/images/software-solution/ERP/erp-2.jpg",
        title: "ระบบบัญชีและการเงินองค์กร",
        caption: "เชื่อมโยงรายการบัญชี ลูกหนี้-เจ้าหนี้ และสรุปสถานะทางการเงินแบบ Real-Time",
      },
      {
        src: "/images/software-solution/ERP/erp-3.jpg",
        title: "ระบบจัดซื้อจัดจ้างและบริหารคลังพัสดุ",
        caption: "ควบคุมสต็อกสินค้า เวชภัณฑ์ การเบิกจ่าย และการตรวจรับอย่างแม่นยำ",
      },
      {
        src: "/images/software-solution/ERP/erp-4.jpg",
        title: "แดชบอร์ดวิเคราะห์ต้นทุนและรายงานผู้บริหาร",
        caption: "สรุปข้อมูลเชิงลึกสำหรับผู้บริหารเพื่อวางแผนงบประมาณและทรัพยากรองค์กร",
      },
    ],
  },
  "erp-back-office-sw": {
    id: "erp-back-office-sw",
    title: "ERP (Back Office) SW",
    subtitle: "Hospital Back Office Software",
    productBadge: "Back Office Solution",
    description:
      "ซอฟต์แวร์บริหารทรัพยากรหลังบ้านสำหรับโรงพยาบาล ครอบคลุมงานพัสดุ คลังเวชภัณฑ์ การเงิน บัญชี และทรัพยากรบุคคลแบบครบวงจร",
    sectionBadge: "HOSPITAL BACK OFFICE ERP",
    sectionTitle: "ภาพรวมระบบ ERP (Back Office) SW",
    sectionSubtitle:
      "ออกแบบมาเพื่อตอบโจทย์กระบวนการบริหารจัดการหลังบ้านของโรงพยาบาลและองค์กรสาธารณสุขโดยเฉพาะ",
    highlights: [
      "ครอบคลุมระบบจัดซื้อจัดจ้าง บริหารคลังพัสดุ เวชภัณฑ์ และครุภัณฑ์โรงพยาบาล",
      "เชื่อมโยงข้อมูลการเงิน บัญชี และงบประมาณกับระบบ HIS ได้แบบอัตโนมัติ",
      "มีระบบอนุมัติเอกสารอิเล็กทรอนิกส์และการตรวจสอบสิทธิ์ตามสายงานอย่างรัดกุม",
      "พร้อมรายงานวิเคราะห์ต้นทุนและสถานะทางการเงินสำหรับผู้บริหารโรงพยาบาล",
    ],
    images: [
      {
        src: "/images/software-solution/ERP/erp-2.jpg",
        title: "ระบบบัญชีและการเงินโรงพยาบาล",
        caption: "บริหารรายรับ-รายจ่าย ลูกหนี้ค่ารักษาพยาบาล และงบประมาณอย่างเป็นระบบ",
      },
      {
        src: "/images/software-solution/ERP/erp-3.jpg",
        title: "ระบบคลังพัสดุและจัดซื้อจัดจ้าง",
        caption: "ติดตามยอดคงคลัง การสั่งซื้อ และการเบิกจ่ายระดับหน่วยงานได้ทันที",
      },
      {
        src: "/images/software-solution/ERP/erp-4.jpg",
        title: "รายงานวิเคราะห์และแดชบอร์ดผู้บริหาร",
        caption: "สรุปภาพรวมการดำเนินงานหลังบ้านเพื่อการตัดสินใจที่แม่นยำ",
      },
    ],
  },
  cms: {
    id: "cms",
    title: "CMS",
    subtitle: "Content Management System",
    productBadge: "Digital Platform",
    description:
      "ระบบบริหารจัดการเนื้อหาเว็บไซต์ ข่าวสาร ประชาสัมพันธ์ บทความสุขภาพ และกิจกรรมองค์กรสำหรับโรงพยาบาล ใช้งานง่ายและปลอดภัย",
    sectionBadge: "DIGITAL CONTENT PLATFORM",
    sectionTitle: "ภาพรวมระบบจัดการเนื้อหา (CMS)",
    sectionSubtitle:
      "จัดการข้อมูลหน้าเว็บไซต์ ข่าวสาร บริการทางการแพทย์ และสื่อประชาสัมพันธ์ได้ด้วยตนเองทุกที่ทุกเวลา",
    highlights: [
      "จัดการบทความ ข่าวประชาสัมพันธ์ กิจกรรม และตารางแพทย์ออกตรวจได้สะดวก",
      "รองรับการอัปโหลดรูปภาพ แบนเนอร์ และวิดีโอ พร้อมแสดงผลรองรับทุกขนาดหน้าจอ",
      "มีระบบจัดการสิทธิ์ผู้ดูแล กำหนดสถานะเผยแพร่ และตรวจสอบความถูกต้องก่อนขึ้นเว็บจริง",
      "ออกแบบตามมาตรฐานความปลอดภัยข้อมูลและรองรับ SEO สำหรับองค์กร",
    ],
    images: [
      {
        src: "/images/software-solution/CMS/cms-2.jpg",
        title: "ระบบจัดการหน้าเว็บและเนื้อหาประชาสัมพันธ์",
        caption: "แก้ไขหัวข้อ บทความ และแบนเนอร์ได้อย่างรวดเร็วผ่านหน้าจัดการที่ใช้งานง่าย",
      },
      {
        src: "/images/software-solution/CMS/cms-3.jpg",
        title: "คลังสื่อ รูปภาพ และการจัดหมวดหมู่ข้อมูล",
        caption: "จัดระเบียบข่าวสาร กิจกรรม และสื่อประชาสัมพันธ์ของโรงพยาบาลอย่างเป็นหมวดหมู่",
      },
      {
        src: "/images/software-solution/CMS/cms-4.jpg",
        title: "การแสดงผลบนหน้าเว็บไซต์อย่างทันสมัย",
        caption: "เชื่อมต่อข้อมูลจากหลังบ้านสู่หน้าเว็บไซต์หลักแบบ Real-Time รองรับทั้งมือถือและคอมพิวเตอร์",
      },
    ],
  },
  "e-learning": {
    id: "e-learning",
    title: "E-Learning",
    subtitle: "Healthcare Training Platform",
    productBadge: "Learning Platform",
    description:
      "แพลตฟอร์มการเรียนรู้ออนไลน์และอบรมบุคลากรทางการแพทย์ สนับสนุนการจัดคอร์สเรียน คู่มือการใช้งานระบบ และการทดสอบความรู้ภายในองค์กร",
    sectionBadge: "DIGITAL LEARNING & TRAINING",
    sectionTitle: "ภาพรวมระบบ E-Learning",
    sectionSubtitle:
      "ยกระดับการพัฒนาศักยภาพบุคลากรโรงพยาบาลด้วยระบบอบรมออนไลน์ที่เข้าถึงง่ายและวัดผลได้จริง",
    highlights: [
      "จัดหมวดหมู่หลักสูตรอบรม วิดีโอสอนการใช้งานระบบ และเอกสารคู่มืออย่างเป็นระบบ",
      "มีระบบแบบทดสอบก่อน-หลังเรียน (Pre-Test / Post-Test) และประเมินผลการอบรม",
      "ติดตามความก้าวหน้าในการเรียนรู้ของบุคลากรแต่ละแผนกได้แบบ Real-Time",
      "รองรับการเรียนรู้ผ่านคอมพิวเตอร์ แท็บเล็ต และสมาร์ตโฟนทุกเวลา",
    ],
    images: [
      {
        src: "/images/software-solution/E-learning/E-learning-2.png",
        title: "คลังหลักสูตรและบทเรียนออนไลน์",
        caption: "รวบรวมคอร์สอบรมและสื่อการเรียนรู้สำหรับบุคลากรทางการแพทย์และเจ้าหน้าที่ทุกแผนก",
      },
      {
        src: "/images/software-solution/E-learning/E-learning-3.png",
        title: "หน้าจอการเรียนรู้และสื่อวิดีโอประกอบการสอน",
        caption: "เรียนรู้ได้ทุกที่ทุกเวลา พร้อมเอกสารประกอบและหัวข้อบทเรียนที่ชัดเจน",
      },
      {
        src: "/images/software-solution/E-learning/E-learning-4.png",
        title: "ระบบแบบทดสอบและติดตามผลการอบรม",
        caption: "ประเมินผลการเรียนรู้และสรุปสถิติการเข้าอบรมสำหรับผู้ดูแลและฝ่ายบุคคล",
      },
    ],
  },
};

const WHY_CHOOSE_CARDS = [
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

export function SoftwareGalleryDetail({ config }: { config: SoftwareGalleryConfig }) {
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
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                  {config.subtitle}
                </span>
                <span className="text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80">
                  {config.productBadge}
                </span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                {config.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-2xl leading-relaxed">
                {config.description}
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

          {/* Highlights Box */}
          <section className="rounded-3xl border border-slate-200/90 bg-slate-50/70 p-5 sm:p-8 space-y-6">
            <div className="mx-auto max-w-3xl text-center">
              <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                {config.sectionBadge}
              </span>
              <h3 className="mt-2 text-xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {config.sectionTitle}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-500 sm:text-sm">
                {config.sectionSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {config.highlights.map((bullet, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                  <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    {bullet}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Feature Screens Gallery */}
          <section className="space-y-8">
            {config.images.map((imgItem, idx) => (
              <div
                key={imgItem.src}
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center"
              >
                <div
                  className={`lg:col-span-7 ${
                    idx % 2 === 1 ? "lg:order-2" : "lg:order-1"
                  }`}
                >
                  <Card className="rounded-3xl border border-slate-200/90 shadow-md shadow-slate-200/50 overflow-hidden bg-slate-50 p-2 sm:p-3">
                    <div className="relative w-full rounded-2xl overflow-hidden bg-white border border-slate-200/60">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={imgItem.src}
                        alt={imgItem.title}
                        loading="lazy"
                        decoding="async"
                        className="block w-full h-auto"
                      />
                      <WatermarkOverlay />
                    </div>
                  </Card>
                </div>

                <div
                  className={`lg:col-span-5 space-y-3 ${
                    idx % 2 === 1 ? "lg:order-1" : "lg:order-2"
                  }`}
                >
                  <span className="inline-flex items-center rounded-full bg-blue-50 border border-blue-100 px-3 py-0.5 text-[11px] font-bold text-[#0066FF]">
                    FEATURE 0{idx + 1}
                  </span>
                  <h4 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug">
                    {imgItem.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    {imgItem.caption}
                  </p>
                </div>
              </div>
            ))}
          </section>
        </div>
      </div>

      {/* Why Choose + CTA Banner */}
      <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-12 sm:space-y-16">
        <div className="space-y-8 pt-2">
          <div className="text-center max-w-2xl mx-auto space-y-2.5">
            <span className="text-[11px] font-bold text-blue-600 tracking-wider uppercase block">
              ทำไมต้องเลือกโซลูชันของเรา
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
              เทคโนโลยีที่ยกระดับการบริการทางการแพทย์อย่างยั่งยืน
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              โซลูชันของเราได้รับการออกแบบมาเพื่อช่วยให้โรงพยาบาลและองค์กรด้านสุขภาพเพิ่มประสิทธิภาพการดำเนินงาน รองรับ
              <br className="hidden sm:inline" /> การทำงานแบบดิจิทัล และบริหารจัดการข้อมูลได้อย่างแม่นยำครบวงจร
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {WHY_CHOOSE_CARDS.map((card) => {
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
          description="เราพร้อมเป็นส่วนหนึ่งในการขับเคลื่อนองค์กรของคุณด้วยโซลูชันเทคโนโลยีที่ตอบโจทย์ทุกความต้องการ"
          secondaryText="ดูโซลูชันทั้งหมด"
          secondaryHref="/solutions"
        />
      </div>
    </>
  );
}

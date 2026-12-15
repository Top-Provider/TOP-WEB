"use client";

import { useId, useState, type ReactNode } from "react";
import { Pencil } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { ArchitectureCard, ModuleCard, Outcome, RelatedSolution } from "@/lib/software-program-content";

export interface SoftwareProgramPreviewData {
  name: string;
  full_description: string;
  feature_1_badge: string;
  feature_1_title: string;
  feature_1_desc: string;
  feature_1_bullets: string;
  feature_1_image: string;
  feature_2_badge: string;
  feature_2_title: string;
  feature_2_desc: string;
  feature_2_highlights: Outcome[];
  feature_2_tags: RelatedSolution[];
  feature_2_image: string;
  architecture_badge: string;
  architecture_title: string;
  architecture_description: string;
  architecture_image: string;
  architecture_cards: ArchitectureCard[];
  module_badge: string;
  module_title: string;
  module_description: string;
  module_cards: ModuleCard[];
}

export const PROGRAM_PAGE_SECTIONS = {
  intro: { number: 1, title: "ชื่อและคำอธิบายโปรแกรม", location: "ชื่อและข้อความช่วงบนของหน้าซอฟต์แวร์" },
  architecture: { number: 2, title: "ภาพรวมการเชื่อมต่อระบบ", location: "ป้าย หัวข้อ คำอธิบาย ภาพ Context Diagram และการ์ดขั้นตอนใต้ภาพ" },
  featureOne: { number: 3, title: "การทำงานของระบบ", location: "ข้อความและรายการจุดเด่นอยู่ซ้าย รูปประกอบอยู่ขวาบนจอกว้าง" },
  featureTwo: { number: 4, title: "ประโยชน์และผลลัพธ์", location: "รูปประกอบอยู่ซ้าย รายการผลลัพธ์และโซลูชันที่เกี่ยวข้องอยู่ขวาบนจอกว้าง" },
  modules: { number: 5, title: "โมดูลและความสามารถ", location: "ป้ายและหัวข้อเหนือการ์ด คำอธิบายอยู่ข้างหัวข้อบนจอกว้าง" },
} as const;

function PreviewImage({ src }: { src: string }) {
  const [failedSrc, setFailedSrc] = useState<string>();
  if (!src || src === failedSrc) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className="mb-2 h-auto w-full rounded-md" onError={() => setFailedSrc(src)} />
  );
}

function PreviewSection({ section, children }: {
  section: keyof typeof PROGRAM_PAGE_SECTIONS;
  children: ReactNode;
}) {
  const headingId = useId();
  const { number, title, location } = PROGRAM_PAGE_SECTIONS[section];
  return (
    <section aria-labelledby={headingId} className="space-y-1.5 rounded-xl border border-slate-200 bg-white p-3">
      <h4 id={headingId} className="text-sm font-semibold text-slate-900">Section {number} · {title}</h4>
      <p className="pb-1 text-xs text-slate-500">{location}</p>
      {children}
    </section>
  );
}

function PreviewField({ label, value, onClick, children }: {
  label: string;
  value?: string;
  onClick: () => void;
  children?: ReactNode;
}) {
  return (
    <button type="button" aria-label={`แก้ไข${label}`} onClick={onClick}
      className="group flex w-full items-start gap-2 rounded-lg border border-transparent bg-slate-50 p-2 text-left text-slate-800 transition hover:border-blue-200 hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-blue-500">
      <span className="min-w-0 flex-1">
        {children}
        <span className="block text-xs font-medium text-blue-800">{label}</span>
        {value && <span className="mt-0.5 block whitespace-pre-line break-words text-xs">{value}</span>}
      </span>
      <Pencil className="mt-0.5 size-3.5 shrink-0 text-slate-400 group-hover:text-blue-600" aria-hidden="true" />
    </button>
  );
}

type PreviewTab = keyof typeof PROGRAM_PAGE_SECTIONS;

export function SoftwareProgramPreview({
  data,
  onEditField,
  hasChanges,
  className = "",
}: {
  data: SoftwareProgramPreviewData;
  onEditField: (fieldId: string, tab: PreviewTab) => void;
  hasChanges: boolean;
  className?: string;
}) {
  const field = (section: PreviewTab, id: string, label: string, value?: string, image?: string) => (
    <PreviewField label={label} value={value} onClick={() => onEditField(id, section)}>
      {image && <PreviewImage src={image} />}
    </PreviewField>
  );

  const cards = (section: PreviewTab, id: string, label: string, values: string[]) => (
    <div className="grid gap-1.5 sm:grid-cols-2">
      {(values.length ? values : [""]).map((value, index) => (
        <PreviewField key={index} label={`${label} ${index + 1}`} value={value}
          onClick={() => onEditField(`${id}-card-${index + 1}`, section)} />
      ))}
    </div>
  );

  const featureFields = (section: "featureOne" | "featureTwo", feature: "feature_1" | "feature_2") => (
    <>
      {field(section, `${feature}_badge`, "ป้ายเหนือหัวข้อ", data[`${feature}_badge`])}
      {field(section, `${feature}_title`, "หัวข้อหลัก", data[`${feature}_title`])}
      {field(section, `${feature}_desc`, "ข้อความใต้หัวข้อ", data[`${feature}_desc`])}
    </>
  );

  return (
    <Card className={`space-y-3 rounded-2xl border-slate-200 bg-slate-50 p-3 shadow-sm xl:sticky xl:top-2 ${className}`}>
      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-slate-900">ตำแหน่งบนหน้าเว็บซอฟต์แวร์</h3>
        <p className="text-xs text-slate-600">กดชื่อช่องหรือรูปเพื่อไปแก้ในฟอร์ม ตัวอย่างเรียงจากบนลงล่างตามหน้าเว็บ</p>
        {hasChanges && <p className="text-xs font-medium text-amber-800">มีการแก้ไขที่ยังไม่บันทึก</p>}
      </div>

      <div className="space-y-3 xl:max-h-[65vh] xl:overflow-y-auto xl:pr-1">
        <PreviewSection section="intro">
          {field("intro", "program-name-input", "ชื่อโปรแกรม", data.name)}
          {field("intro", "program-full-description", "คำอธิบายใต้ชื่อ", data.full_description)}
        </PreviewSection>

        <PreviewSection section="architecture">
          {field("architecture", "architecture_badge", "ป้ายเหนือหัวข้อ", data.architecture_badge)}
          {field("architecture", "architecture_title", "หัวข้อหลัก", data.architecture_title)}
          {field("architecture", "architecture_description", "ข้อความใต้หัวข้อ", data.architecture_description)}
          {field("architecture", "architecture_image", "ภาพ Context Diagram", undefined, data.architecture_image)}
          {cards("architecture", "architecture-section", "ขั้นตอน", data.architecture_cards.map(({ badge, tag, title, description }) =>
            [badge, tag, title, description].filter(Boolean).join("\n")))}
        </PreviewSection>

        <PreviewSection section="featureOne">
          {featureFields("featureOne", "feature_1")}
          {field("featureOne", "feature_1_bullets", "รายการจุดเด่น", data.feature_1_bullets)}
          {field("featureOne", "feature_1_image", "รูปประกอบด้านขวา", undefined, data.feature_1_image)}
        </PreviewSection>

        <PreviewSection section="featureTwo">
          {field("featureTwo", "feature_2_image", "รูปประกอบด้านซ้าย", undefined, data.feature_2_image)}
          {featureFields("featureTwo", "feature_2")}
          {cards("featureTwo", "feature-two-highlights", "ผลลัพธ์", data.feature_2_highlights.map(({ title, desc }) => [title, desc].filter(Boolean).join("\n")))}
          {cards("featureTwo", "related-solutions", "โซลูชันที่เกี่ยวข้อง", data.feature_2_tags.map(({ label, href }) => [label, href].filter(Boolean).join("\n")))}
        </PreviewSection>

        <PreviewSection section="modules">
          {field("modules", "module_badge", "ป้ายเหนือหัวข้อ", data.module_badge)}
          {field("modules", "module_title", "หัวข้อหลัก", data.module_title)}
          {field("modules", "module_description", "คำอธิบายข้างหัวข้อ", data.module_description)}
          {cards("modules", "modules-section", "โมดูล", data.module_cards.map(({ title, subtitle, description }) =>
            [title, subtitle, description].filter(Boolean).join("\n")))}
        </PreviewSection>
      </div>
    </Card>
  );
}

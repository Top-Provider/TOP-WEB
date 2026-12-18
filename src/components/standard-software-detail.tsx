"use client";

import React from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  CloudOff,
  Cpu,
  Database,
  FileSpreadsheet,
  FileWarning,
  HeartPulse,
  MapPin,
  PhoneCall,
  Send,
  Server,
  ShieldCheck,
  Smartphone,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { SolutionCtaBanner } from "@/components/solution-cta-banner";
import { WatermarkOverlay } from "@/components/ui/watermark-overlay";
import type { StandardDetailConfig } from "@/lib/software-detail-config";
import { OptimizedImg } from "@/components/ui/optimized-img";

/** Icons that content can reference by name. Add to this map to make a new icon selectable. */
export const DETAIL_ICONS: Record<string, LucideIcon> = {
  Activity,
  AlertTriangle,
  BarChart3,
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  CloudOff,
  Cpu,
  Database,
  FileSpreadsheet,
  FileWarning,
  HeartPulse,
  MapPin,
  Send,
  Server,
  ShieldCheck,
  Smartphone,
  Users,
};

function IconByName({ name, className }: { name: string; className?: string }) {
  const Icon = DETAIL_ICONS[name] ?? CheckCircle2;
  return <Icon className={className} />;
}

function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/\*\*(.+?)\*\*/g).map((part, i) =>
        i % 2 === 1 ? (
          <strong key={i} className="text-slate-900">
            {part}
          </strong>
        ) : (
          <React.Fragment key={i}>{part}</React.Fragment>
        )
      )}
    </>
  );
}

function SectionHeading({ badge, title, subtitle }: { badge: string; title: string; subtitle?: string }) {
  return (
    <div className="text-center space-y-2 max-w-2xl mx-auto">
      <span className="inline-block text-[10px] sm:text-[11px] font-mono font-semibold uppercase tracking-widest text-[#0066FF] bg-blue-50 border border-blue-100 px-3.5 py-1 rounded-full">
        {badge}
      </span>
      <h3 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{title}</h3>
      {subtitle && <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{subtitle}</p>}
    </div>
  );
}

const CONTAINER = "w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 space-y-10";

export function StandardSoftwareDetail({ config }: { config: StandardDetailConfig }) {
  const { header, intro, capabilities, highlights, tech, cta } = config;
  const openContactModal = () => {
    window.dispatchEvent(new Event("top:open-contact-modal"));
  };

  return (
    <div id="details-deep-dive" className="w-full my-10 sm:my-14">
      {/* SECTION 1: header + intro (white) */}
      <section className="w-full bg-white border-t border-slate-200/80 py-14 sm:py-18">
        <div className={CONTAINER}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-2">
                <span className="text-[11px] font-mono font-semibold uppercase tracking-wider text-slate-400">
                  {header.breadcrumb}
                </span>
                <span className="text-slate-300">/</span>
                {header.badges.map((b, i) => (
                  <span
                    key={i}
                    className={
                      b.tone === "primary"
                        ? "text-[11px] font-semibold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100"
                        : "text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200/80"
                    }
                  >
                    {b.text}
                  </span>
                ))}
              </div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">{header.title}</h2>
              {header.subtitle && (
                <p className="text-xs sm:text-sm text-slate-600 mt-1.5 max-w-2xl leading-relaxed font-medium">
                  {header.subtitle}
                </p>
              )}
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

          {intro && (
            <div className="rounded-3xl bg-gradient-to-br from-blue-50/70 via-white to-sky-50/60 border border-blue-100/90 p-6 sm:p-8 space-y-5">
              <span className="inline-block text-[11px] font-mono font-bold uppercase tracking-widest text-[#0066FF] bg-white px-3 py-1 rounded-full border border-blue-100">
                {intro.badge}
              </span>
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">{intro.title}</h3>
              <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-4xl">
                <RichText text={intro.body} />
              </p>
              {intro.quickFacts && intro.quickFacts.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                  {intro.quickFacts.map((fact, i) => (
                    <div
                      key={i}
                      className="rounded-2xl bg-white border border-slate-200/80 p-4 flex items-center gap-3 shadow-2xs"
                    >
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#0066FF] flex items-center justify-center shrink-0">
                        <IconByName name={fact.icon} className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">{fact.title}</p>
                        <p className="text-[11px] text-slate-500">{fact.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {intro?.image && (
            <div className="rounded-3xl border border-slate-200/90 bg-white overflow-hidden shadow-sm">
              <div className="relative bg-white p-3 sm:p-5">
                <OptimizedImg loading="lazy" decoding="async" src={intro.image.src} alt={intro.image.alt} className="w-full h-auto rounded-2xl object-contain" />
                <WatermarkOverlay />
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2: capabilities (soft slate) */}
      {capabilities && capabilities.items.length > 0 && (
        <section className="w-full bg-[#F8FAFC] border-t border-slate-200/80 py-14 sm:py-18">
          <div className={CONTAINER}>
            <SectionHeading badge={capabilities.badge} title={capabilities.title} subtitle={capabilities.subtitle} />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
              {capabilities.items.map((cap, idx) => {
                const isLastOdd = idx === capabilities.items.length - 1 && capabilities.items.length % 2 === 1;
                return (
                  <Card
                    key={idx}
                    className={`rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs hover:shadow-md hover:border-blue-200 transition-all ${
                      isLastOdd ? "md:col-span-2" : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#0066FF] flex items-center justify-center shrink-0">
                          <IconByName name={cap.icon} className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">{cap.title}</h4>
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{cap.desc}</p>
                        </div>
                      </div>
                      {cap.step && (
                        <span className="text-[11px] font-mono font-bold text-slate-400 bg-slate-50 px-2.5 py-0.5 rounded-full border border-slate-200/70 shrink-0">
                          {cap.step}
                        </span>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>

            {capabilities.tagList && (
              <div className="rounded-3xl bg-white border border-slate-200/90 p-6 sm:p-7 space-y-4 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="text-sm sm:text-base font-bold text-slate-900">{capabilities.tagList.title}</h4>
                  {capabilities.tagList.badge && (
                    <span className="text-[11px] font-mono font-semibold text-[#0066FF] bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                      {capabilities.tagList.badge}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {capabilities.tagList.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-50 border border-slate-200/80 text-xs font-medium text-slate-700"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF]" />
                      {tag}
                    </span>
                  ))}
                  {capabilities.tagList.suffix && (
                    <span className="inline-flex items-center px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-xs font-semibold text-[#0066FF]">
                      {capabilities.tagList.suffix}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* SECTION 3: highlights (soft blue) */}
      {highlights && highlights.items.length > 0 && (
        <section className="w-full bg-gradient-to-b from-blue-50/75 via-sky-50/45 to-blue-50/60 border-t border-blue-100/90 py-14 sm:py-18">
          <div className={CONTAINER}>
            <SectionHeading badge={highlights.badge} title={highlights.title} subtitle={highlights.subtitle} />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {highlights.items.map((item, idx) => (
                <Card
                  key={idx}
                  className="rounded-2xl border border-blue-100/90 bg-white p-5 sm:p-6 shadow-2xs hover:shadow-md hover:border-blue-300 transition-all space-y-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#0066FF] flex items-center justify-center shrink-0">
                      <IconByName name={item.icon} className="w-5 h-5" />
                    </div>
                    <span className="text-[11px] font-mono font-bold text-[#0066FF] bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">{item.title}</h4>
                  <div className="space-y-2">
                    {item.bullets.map((b, bIdx) => (
                      <div key={bIdx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                        <span className="text-xs sm:text-[13px] text-slate-600 leading-relaxed">{b}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* SECTION 4: tech stack (white) */}
      {tech && tech.groups.length > 0 && (
        <section className="w-full bg-white border-y border-slate-200/80 py-14 sm:py-18">
          <div className={CONTAINER}>
            <SectionHeading badge={tech.badge} title={tech.title} subtitle={tech.subtitle} />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {tech.groups.map((group, idx) => (
                <Card
                  key={idx}
                  className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-5 sm:p-6 shadow-2xs space-y-4"
                >
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-200/70">
                    <div className="w-10 h-10 rounded-xl bg-white border border-blue-100 text-[#0066FF] flex items-center justify-center shrink-0 shadow-2xs">
                      <IconByName name={group.icon} className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm sm:text-base font-bold text-slate-900">{group.title}</h4>
                  </div>
                  <div className="space-y-2.5">
                    {group.items.map((item, tIdx) => (
                      <div key={tIdx} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#0066FF] shrink-0" />
                        <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">{item}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>
      )}

      {cta && (
        <div className="w-[94%] max-w-[1200px] mx-auto px-2 sm:px-4 lg:px-6 pt-12 sm:pt-16">
          <SolutionCtaBanner secondaryText={cta.secondaryText} secondaryHref={cta.secondaryHref} />
        </div>
      )}
    </div>
  );
}

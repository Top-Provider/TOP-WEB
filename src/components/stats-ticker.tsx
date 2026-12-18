"use client";

import { useEffect, useMemo, useState } from "react";
import { m } from "framer-motion";
import { Building2 } from "lucide-react";
import type { PublicCustomer } from "@/lib/public-customers";
import type { PublicPartner } from "@/lib/public-partners";
import { OptimizedImg } from "@/components/ui/optimized-img";

const stats = [
  {
    value: "10+ Years",
    label: "Industry Experience",
    subtext: "ความเชี่ยวชาญการวางระบบกว่าทศวรรษ",
  },
  {
    value: "12 Systems",
    label: "Core Software Solutions",
    subtext: "โซลูชันแพลตฟอร์มระดับองค์กรครบวงจร",
  },
  {
    value: "99.9%",
    label: "Performance & Uptime",
    subtext: "เสถียรภาพและความปลอดภัยระดับมาตรฐาน",
  },
  {
    value: "24/7",
    label: "Dedicated Support",
    subtext: "ทีมงานมืออาชีพดูแลและแก้ไขปัญหาตลอดเวลา",
  },
];

interface StatsTickerProps {
  initialCustomers?: PublicCustomer[];
  initialPartners?: PublicPartner[];
}

interface MarqueeLogoItem {
  id: string;
  name: string;
  logoUrl: string | null;
}

export function StatsTicker({ initialCustomers = [], initialPartners = [] }: StatsTickerProps) {
  const [customers, setCustomers] = useState<PublicCustomer[]>(initialCustomers);
  const [partners, setPartners] = useState<PublicPartner[]>(initialPartners);

  useEffect(() => {
    if (initialPartners.length > 0 || initialCustomers.length > 0) return;
    const controller = new AbortController();
    fetch("/api/partners", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setPartners(json.data);
        }
      })
      .catch(() => {
        // Ignore abort/network errors when initialPartners is already rendered
      });
    fetch("/api/customers", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setCustomers(json.data);
        }
      })
      .catch(() => {
        // Ignore abort/network errors when initialCustomers is already rendered
      });
    return () => controller.abort();
  }, [initialPartners.length, initialCustomers.length]);

  // Prefer Partner logos when configured in Admin; fall back to customers otherwise
  const { halfItems, durationSeconds } = useMemo(() => {
    const source: MarqueeLogoItem[] =
      partners.length > 0
        ? partners.map((p) => ({
            id: `partner-${p.partnerId}`,
            name: p.partnerName,
            logoUrl: p.logoUrl,
          }))
        : customers.map((c) => ({
            id: `customer-${c.customerId}`,
            name: c.customerName,
            logoUrl: c.logoUrl,
          }));
    if (source.length === 0) return { halfItems: [] as MarqueeLogoItem[], durationSeconds: 35 };
    const minItemsPerHalf = Math.max(source.length, 8);
    const half: MarqueeLogoItem[] = [];
    while (half.length < minItemsPerHalf) {
      half.push(...source);
    }
    return {
      halfItems: half,
      durationSeconds: Math.max(22, Math.round(half.length * 2.5)),
    };
  }, [partners, customers]);

  return (
    <section id="stats" className="bg-[#F8FAFC] px-4 py-14 sm:px-6 sm:py-18">
      <div className="mx-auto w-[94%] max-w-[1200px] overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_18px_50px_rgba(15,23,42,0.06)]">
        <div className="px-6 pb-5 pt-8 text-center sm:px-10 sm:pt-10">
          <p className="text-sm font-semibold text-slate-700 sm:text-base">
            แบรนด์และพันธมิตรที่เราร่วมงานด้วย
          </p>
        </div>

        {halfItems.length > 0 && (
          <div className="relative overflow-hidden border-b border-slate-200 px-4 py-4 sm:px-8">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent" />
            <div
              className="animate-marquee-loop flex w-max items-center"
              style={{ animation: `marquee-loop ${durationSeconds}s linear infinite`, width: "max-content" }}
            >
              {[0, 1].map((copyIdx) => (
                <div key={copyIdx} className="flex shrink-0 items-center gap-6 pr-6 sm:gap-8 sm:pr-8">
                  {halfItems.map((item, index) => (
                    <div
                      key={`${copyIdx}-${item.id}-${index}`}
                      title={item.name}
                      className="flex h-16 w-40 shrink-0 items-center justify-center transition-transform hover:scale-105 sm:w-44"
                    >
                      {item.logoUrl ? (
                        <OptimizedImg
                          src={item.logoUrl}
                          alt={item.name}
                          width={160}
                          height={56}
                          sizes="160px"
                          className="max-h-14 w-auto max-w-full object-contain"
                          loading="eager"
                          decoding="async"
                        />
                      ) : (
                        <Building2 className="h-8 w-8 text-slate-400" />
                      )}
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {stats.map((stat, idx) => {
            return (
              <m.div
                key={stat.label}
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                suppressHydrationWarning
                className="px-5 py-5 text-center sm:px-4 lg:px-6"
              >
                <div className="mt-2 whitespace-nowrap text-2xl font-bold text-[#1264F5] sm:text-4xl lg:text-[32px] xl:text-4xl">
                  {stat.value}
                </div>
                <div className="mt-0 text-sm font-bold text-slate-900">
                  {stat.label}
                </div>
                <div className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-[13px]">
                  {stat.subtext}
                </div>

              </m.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

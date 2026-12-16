"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { motion, useInView } from "framer-motion";
import { User } from "lucide-react";
import type { TeamMember } from "@/lib/team";
import { RevealText } from "./reveal-text";

export type { TeamMember };

interface TeamSectionProps {
  initialMembers?: TeamMember[];
}

export function TeamSection({ initialMembers = [] }: TeamSectionProps) {
  const [members, setMembers] = useState<TeamMember[]>(initialMembers);
  const headerRef = useRef<HTMLDivElement>(null);
  const isHeaderInView = useInView(headerRef, { once: true, amount: "some" });

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/team", { cache: "no-store", signal: controller.signal })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.success && Array.isArray(json.data)) {
          setMembers(json.data);
        }
      })
      .catch(() => {
        // Ignore abort/network errors when initialMembers is already rendered
      });
    return () => controller.abort();
  }, []);

  if (members.length === 0) return null;
  return (
    <section id="team" className="py-16 sm:py-24 bg-[#F8FAFC] border-t border-slate-200/80">
      <div className="w-[94%] max-w-[1500px] mx-auto px-2 sm:px-4 lg:px-6">
        {/* Header: Left Title & Right Subtitle matching reference image */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
          <div ref={headerRef}>
            <p className="text-[15px] sm:text-[14px] font-bold tracking-[0.2em] uppercase text-[#0066FF] mb-2">
              EXECUTIVE LEADERSHIP • MANAGEMENT TEAM
            </p>
            <motion.div
              initial={false}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
            >
              <RevealText
                as="h2"
                text="คณะผู้บริหาร"
                finalColor="#0F172A"
                isActive={isHeaderInView}
                colorize
                maxSweep={0.9}
                className="text-2xl sm:text-3xl md:text-4xl font-bold text-[#0F172A] tracking-tight"
              />
            </motion.div>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 font-normal">
            คณะผู้บริหารและผู้นำองค์กรที่ขับเคลื่อนนวัตกรรมระบบสารสนเทศโรงพยาบาลครบวงจร
          </p>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {members.map((member, idx) => (
            <motion.div
              key={member.id ?? member.name}
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              suppressHydrationWarning
              className="bg-white rounded-3xl p-4 border border-slate-200/70 shadow-sm hover:shadow-xl hover:border-blue-200 transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Photo container */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden mb-4 bg-slate-100 flex items-center justify-center">
                  {member.imageSrc ? (
                    <Image
                      src={member.imageSrc}
                      alt={member.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                      unoptimized={member.imageSrc.startsWith("/api/") || member.imageSrc.startsWith("data:")}
                    />
                  ) : (
                    <User className="w-16 h-16 text-slate-300" />
                  )}
                  <div className="absolute bottom-2.5 left-2.5 backdrop-blur-md bg-slate-950/75 text-white text-[10px] font-medium px-3 py-1 rounded-full border border-white/15 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0066FF]" />
                    <span>{member.badge}</span>
                  </div>
                </div>

                {/* Details */}
                <div className="px-1 pb-1">
                  <h3 className="text-base font-bold text-slate-900 group-hover:text-[#0066FF] transition-colors">
                    {member.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#0066FF] mt-0.5">
                    {member.role}
                  </p>
                  <p className="text-xs text-slate-500 mt-2.5 leading-relaxed">
                    {member.bio}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUp, MapPin, Phone } from "lucide-react";
import { COMPANY_CONTACT, NAV_LINKS, SOCIAL_CHANNELS } from "@/lib/site-navigation";

// ใส่ตอน build จาก git tag (ดู Dockerfile / deploy/auto-deploy.sh) ไม่มีค่า = ไม่แสดง
const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION;

export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer id="contact" className="bg-white border-t border-slate-200/80 pt-14 pb-10 overflow-hidden relative">
      <div className="w-[94%] max-w-[1500px] mx-auto px-2 sm:px-4 lg:px-6 relative z-10">
        {/* Top 4-Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-100">
          {/* Brand Info (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <div className="relative h-10 w-28">
              <Image
                src="/images/logo.png"
                alt="TOP PROVIDER SYSTEM GROUP CO., LTD."
                fill
                sizes="112px"
                className="object-contain object-left"
              />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {COMPANY_CONTACT.nameTh}
              </h3>
              <p className="text-[11px] font-medium text-slate-600 mt-0.5">
                {COMPANY_CONTACT.nameEn}
              </p>
            </div>
            <p className="text-xs text-slate-600 max-w-sm leading-relaxed">
              ผู้นำด้านเทคโนโลยี โซลูชันระบบ และการพัฒนาซอฟต์แวร์ระดับองค์กร
              <br />
              เพื่อขับเคลื่อนประสิทธิภาพและความเติบโตอย่างยั่งยืน
            </p>
            <ul className="space-y-2 pt-1 text-xs text-slate-700">
              <li>
                <a
                  href={COMPANY_CONTACT.mapHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-start gap-2 max-w-sm leading-relaxed hover:text-[#0066FF] transition-colors"
                >
                  <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0 text-[#0066FF]" aria-hidden="true" />
                  <span>{COMPANY_CONTACT.address}</span>
                </a>
              </li>
              <li>
                <a
                  href={COMPANY_CONTACT.phoneHref}
                  className="inline-flex items-center gap-2 font-semibold hover:text-[#0066FF] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 shrink-0 text-[#0066FF]" aria-hidden="true" />
                  <span>โทร {COMPANY_CONTACT.phone}</span>
                </a>
              </li>
            </ul>
          </div>

          {/* Column: Navigation */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#0052CC] mb-4">
              NAVIGATION
            </h4>
            <ul className="space-y-1 text-xs text-slate-600 font-medium">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-block py-1 hover:text-[#0066FF] transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column: Connect */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#0052CC] mb-4">
              CONNECT
            </h4>
            <ul className="space-y-1 text-xs text-slate-600 font-medium">
              {SOCIAL_CHANNELS.map((channel) => (
                <li key={channel.id}>
                  <a
                    href={channel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block py-1 hover:text-[#0066FF] transition-colors"
                  >
                    {channel.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column: Standards */}
          <div>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#0052CC] mb-4">
              STANDARDS
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-600 font-medium">
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-[#0066FF]" />
                <span>ISO 27001</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-[#0066FF]" />
                <span>Enterprise Cloud</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-[#0066FF]" />
                <span>
                  IT Solutions</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full bg-[#0066FF]" />
                <span>Technology Support</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Back to Top Button Row */}
        <div className="pt-6 flex justify-end">
          <button
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-slate-200 bg-white text-[11px] font-medium text-slate-600 hover:text-[#0066FF] hover:border-blue-200 shadow-2xs transition-all cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3 h-3" />
          </button>
        </div>

        {/* Massive Watermark Typography */}
        <div aria-hidden="true" role="presentation" className="py-6 text-center select-none overflow-hidden pointer-events-none">
          <span aria-hidden="true" className="font-black text-[44px] sm:text-[84px] lg:text-[128px] tracking-tighter text-slate-100 uppercase block whitespace-nowrap leading-none">
            TOP PROVIDER
          </span>
        </div>

        {/* Copyright */}
        <div className="border-t border-slate-100 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-600 gap-4">
          <p>
            © 2026 TOP PROVIDER SYSTEM GROUP CO., LTD. All rights reserved.
            {APP_VERSION && <span className="ml-2 text-slate-400">{APP_VERSION}</span>}
          </p>
        </div>
      </div>
    </footer>
  );
}

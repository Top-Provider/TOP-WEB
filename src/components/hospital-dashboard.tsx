"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";

function toNoCookieEmbedUrl(url: string): string {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "www.youtube.com" || parsed.hostname === "youtube.com") {
      parsed.hostname = "www.youtube-nocookie.com";
    }
    return parsed.toString();
  } catch {
    return url.replace(/^https?:\/\/(www\.)?youtube\.com\/embed\//i, "https://www.youtube-nocookie.com/embed/");
  }
}

import type { HospitalVideoSlide } from "@/lib/hospital-videos";

const REVEAL_COLORS = [
  "#22D3EE", // bright cyan
  "#A78BFA", // vivid lavender
  "#F9A8D4", // candy pink
  "#FDE047", // sunny yellow
  "#6EE7B7", // fresh mint
  "#FDBA74", // soft orange
  "#FDA4AF", // coral pink
];

function RevealText({
  as: Component = "span",
  text,
  className,
  finalColor,
  delay = 0,
  maxSweep = 1,
  colorize = false,
  isActive = true,
}: {
  as?: "h2" | "p" | "span";
  text: string;
  className?: string;
  finalColor: string;
  delay?: number;
  maxSweep?: number;
  colorize?: boolean;
  isActive?: boolean;
}) {
  return (
    <Component className={className} style={{ color: finalColor }}>
      <span className="sr-only">{text}</span>
      {Array.from(text).map((character, index) => (
        <motion.span
          key={`${character}-${index}`}
          initial={{
            opacity: 0,
            y: 8,
            color: finalColor,
          }}
          animate={
            isActive
              ? {
                  opacity: 1,
                  y: 0,
                  color: colorize
                    ? [
                        finalColor,
                        REVEAL_COLORS[index % REVEAL_COLORS.length],
                        finalColor,
                      ]
                    : finalColor,
                }
              : {
                  opacity: 0,
                  y: 8,
                  color: finalColor,
                }
          }
          transition={{
            duration: colorize ? 0.55 : 0.3,
            delay: delay + (index / Math.max(text.length - 1, 1)) * maxSweep,
            ease: "easeOut",
          }}
          className="inline-block whitespace-pre"
          aria-hidden="true"
        >
          {character}
        </motion.span>
      ))}
    </Component>
  );
}

export function HospitalDashboard({ slides }: { slides: HospitalVideoSlide[] }) {
  const [selectedIndex, setActiveSlide] = useState(0);
  const [shouldLoadIframe, setShouldLoadIframe] = useState(false);
  const headerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const isHeaderInView = useInView(headerRef, { once: false, amount: 0.35 });
  const isPlayerInView = useInView(playerRef, { once: true, amount: 0.1 });

  useEffect(() => {
    if (shouldLoadIframe) return;

    const activate = () => setShouldLoadIframe(true);
    const events: Array<keyof WindowEventMap> = ["scroll", "pointerdown", "keydown", "touchstart"];
    events.forEach((ev) => window.addEventListener(ev, activate, { once: true, passive: true }));

    // Also auto-load once the initial Hero LCP has settled and the player is in view.
    let timer: number | undefined;
    if (isPlayerInView) {
      timer = window.setTimeout(activate, 4000);
    }

    return () => {
      events.forEach((ev) => window.removeEventListener(ev, activate));
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [shouldLoadIframe, isPlayerInView]);

  if (slides.length === 0) return null;

  const activeSlide = Math.min(selectedIndex, slides.length - 1);
  // ซ่อนปุ่มเลื่อนสไลด์ชั่วคราว (เปลี่ยนเป็น slides.length > 1 เพื่อเปิดกลับมา)
  const showControls = false;

  const prevSlide = () => {
    setActiveSlide(activeSlide === 0 ? slides.length - 1 : activeSlide - 1);
  };

  const nextSlide = () => {
    setActiveSlide(activeSlide === slides.length - 1 ? 0 : activeSlide + 1);
  };

  const currentSlide = slides[activeSlide];

  return (
    <section className="py-12 sm:py-16 bg-[#F8FAFC]">
      <div className="w-[94%] max-w-[1500px] mx-auto px-2 sm:px-4 lg:px-6">
        {/* Section Header */}
        <div className="text-center mb-8 sm:mb-10">
          <p className="text-[15px] sm:text-[16px] font-bold uppercase tracking-[0.2em] text-[#0052CC] mb-3">
            TOP PROVIDER SYSTEM GROUP CO., LTD.
          </p>
          <div ref={headerRef} className="min-h-[70px] sm:min-h-[85px] flex flex-col items-center justify-center">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={`${currentSlide.id}-${isHeaderInView ? "visible" : "hidden"}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: isHeaderInView ? 1 : 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="space-y-1.5"
              >
                <RevealText
                  as="h2"
                  text="ถอดรหัส Hospital Service Solutions"
                  finalColor="#0F172A"
                  colorize
                  maxSweep={1.15}
                  isActive={isHeaderInView}
                  className="text-3xl sm:text-4xl md:text-5xl lg:text-[52px] font-bold text-[#0F172A] tracking-tight leading-[1.08]"
                />
                <RevealText
                  as="p"
                  text={currentSlide.subtitle || `ส่วนที่ ${activeSlide + 1} : ภาพรวมระบบบริการโรงพยาบาลยุคดิจิทัล`}
                  finalColor="#475569"
                  delay={0.25}
                  maxSweep={0.75}
                  isActive={isHeaderInView}
                  className="text-xs sm:text-sm md:text-base font-medium text-slate-600"
                />
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Video Carousel Wrapper */}
        <div className="relative max-w-[1320px] mx-auto flex items-center justify-center sm:px-14">
          {/* Left Arrow */}
          {showControls && (
            <button
              onClick={prevSlide}
              aria-label="Previous video slide"
              className="hidden sm:flex absolute left-0 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-slate-200 hover:border-slate-900 shadow-md items-center justify-center text-slate-700 hover:text-slate-950 transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}

          {/* Main Rounded Video Player Container */}
          <div
            ref={playerRef}
            className="w-full max-w-[1200px] rounded-[24px] sm:rounded-[32px] bg-slate-950 border border-slate-200/90 shadow-[0_25px_70px_rgba(0,102,255,0.12)] overflow-hidden relative aspect-video"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={currentSlide.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                suppressHydrationWarning
                className="w-full h-full relative"
              >
                {shouldLoadIframe ? (
                  <iframe
                    src={toNoCookieEmbedUrl(currentSlide.embedUrl)}
                    title={currentSlide.title}
                    loading="lazy"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-950 text-slate-400">
                    <Loader2 className="w-7 h-7 animate-spin text-[#0062FF]" />
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right Arrow */}
          {showControls && (
            <button
              onClick={nextSlide}
              aria-label="Next video slide"
              className="hidden sm:flex absolute right-0 z-20 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-slate-200 hover:border-slate-900 shadow-md items-center justify-center text-slate-700 hover:text-slate-950 transition-all cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Pagination Dots & Mobile Controls */}
        {showControls && <div className="flex items-center justify-center gap-3 mt-5 sm:mt-6">
          <button
            onClick={prevSlide}
            aria-label="Previous slide"
            className="sm:hidden w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-700 flex items-center justify-center shadow-xs active:bg-slate-100 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1">
            {slides.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => {
                  setActiveSlide(idx);
                }}
                aria-label={`Go to slide ${idx + 1}`}
                className="min-w-[28px] min-h-[28px] flex items-center justify-center cursor-pointer group"
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    activeSlide === idx ? "w-7 bg-[#0066FF]" : "w-2 bg-slate-300 group-hover:bg-slate-400"
                  }`}
                />
              </button>
            ))}
          </div>

          <button
            onClick={nextSlide}
            aria-label="Next slide"
            className="sm:hidden w-10 h-10 rounded-full bg-white border border-slate-200 text-slate-700 flex items-center justify-center shadow-xs active:bg-slate-100 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>}
      </div>
    </section>
  );
}

"use client";

import { m } from "framer-motion";

const REVEAL_COLORS = ["#22D3EE", "#A78BFA", "#F9A8D4", "#FDE047", "#6EE7B7", "#FDBA74"];

interface RevealTextProps {
  as?: "h2" | "p" | "span";
  text: string;
  finalColor: string;
  className?: string;
  delay?: number;
  maxSweep?: number;
  isActive: boolean;
  colorize?: boolean;
}

interface WordChunk {
  /** true = ช่องว่าง (ให้ขึ้นบรรทัดใหม่ตรงนี้ได้) */
  space: boolean;
  graphemes: string[];
}

function splitGraphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("th", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
}

/**
 * แบ่งข้อความเป็นคำก่อน แล้วค่อยแบ่งแต่ละคำเป็นตัวอักษร ตัวอักษรแต่ละตัวเป็น inline-block ซึ่งเบราว์เซอร์ตัดบรรทัด
 * ระหว่างกันได้ทุกตัว (เช่น "Sol|utions") จึงต้องห่อทั้งคำไว้ใน nowrap ให้ตัดได้เฉพาะระหว่างคำ
 * ภาษาไทยไม่มีช่องว่างระหว่างคำ จึงใช้ Intl.Segmenter แบบ word ซึ่งตัดคำไทยได้
 */
function splitWords(text: string): WordChunk[] {
  const parts =
    typeof Intl !== "undefined" && "Segmenter" in Intl
      ? Array.from(new Intl.Segmenter("th", { granularity: "word" }).segment(text), (s) => s.segment)
      : text.split(/(\s+)/).filter(Boolean);
  return parts.map((part) => ({ space: /^\s+$/.test(part), graphemes: splitGraphemes(part) }));
}

export function RevealText({
  as: Component = "span",
  text,
  finalColor,
  className,
  delay = 0,
  maxSweep = 0.9,
  isActive,
  colorize = false,
}: RevealTextProps) {
  const words = splitWords(text);
  const total = words.reduce((sum, word) => sum + word.graphemes.length, 0);
  // ลำดับตัวอักษรแรกของแต่ละคำ (นับรวมช่องว่าง) เพื่อให้จังหวะ animation/สีไล่ต่อเนื่องทั้งข้อความเหมือนเดิม
  const starts = words.map((_, w) => words.slice(0, w).reduce((sum, word) => sum + word.graphemes.length, 0));

  const renderGrapheme = (character: string, i: number) => (
    <m.span
      key={`${character}-${i}`}
      initial={{ opacity: 0, y: 8, color: finalColor }}
      animate={
        isActive
          ? {
              opacity: 1,
              y: 0,
              color: colorize
                ? [finalColor, REVEAL_COLORS[i % REVEAL_COLORS.length], finalColor]
                : finalColor,
            }
          : { opacity: 0, y: 8, color: finalColor }
      }
      transition={{
        duration: colorize ? 0.65 : 0.35,
        delay: isActive ? delay + (i / Math.max(total - 1, 1)) * maxSweep : 0,
        ease: "easeOut",
      }}
      className="inline-block whitespace-pre"
    >
      {character}
    </m.span>
  );

  return (
    <Component className={className} style={{ color: finalColor }}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((word, w) =>
          word.space ? (
            // ช่องว่างธรรมดา (ไม่ใช่ inline-block) จึงเป็นจุดที่ขึ้นบรรทัดใหม่ได้
            <span key={`space-${w}`}> </span>
          ) : (
            <span key={`word-${w}`} className="inline-block whitespace-nowrap">
              {word.graphemes.map((character, g) => renderGrapheme(character, starts[w] + g))}
            </span>
          )
        )}
      </span>
    </Component>
  );
}

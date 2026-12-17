"use client";

import { motion } from "framer-motion";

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

function splitGraphemes(text: string): string[] {
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const segmenter = new Intl.Segmenter("th", { granularity: "grapheme" });
    return Array.from(segmenter.segment(text), (s) => s.segment);
  }
  return Array.from(text);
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
  const graphemes = splitGraphemes(text);
  return (
    <Component className={className} style={{ color: finalColor }}>
      <span className="sr-only">{text}</span>
      {graphemes.map((character, index) => (
        <motion.span
          key={`${character}-${index}`}
          initial={{ opacity: 0, y: 8, color: finalColor }}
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
              : { opacity: 0, y: 8, color: finalColor }
          }
          transition={{
            duration: colorize ? 0.65 : 0.35,
            delay: isActive ? delay + (index / Math.max(graphemes.length - 1, 1)) * maxSweep : 0,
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

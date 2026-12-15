"use client";

import React from "react";

interface WatermarkOverlayProps {
  text?: string;
}

/**
 * Non-interactive diagonal watermark overlay for protecting public images and videos.
 */
export function WatermarkOverlay({
  text = "TOP PROVIDER SYSTEM GROUP",
}: WatermarkOverlayProps) {
  const encodedText = encodeURIComponent(text);
  const svgPattern = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='260' height='150' viewBox='0 0 260 150'%3E%3Ctext x='130' y='75' text-anchor='middle' dominant-baseline='middle' transform='rotate(-24 130 75)' fill='%230F172A' fill-opacity='0.09' font-family='sans-serif' font-size='13' font-weight='700' letter-spacing='1.2'%3E${encodedText}%3C/text%3E%3C/svg%3E")`;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 select-none overflow-hidden"
      style={{
        backgroundImage: svgPattern,
        backgroundRepeat: "repeat",
      }}
    />
  );
}

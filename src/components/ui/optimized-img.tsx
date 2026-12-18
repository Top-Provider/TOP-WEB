"use client";

import React, { forwardRef, useState } from "react";

/**
 * Drop-in replacement for a plain <img> that serves the image through the Next.js optimizer
 * (resized to the screen, WebP/AVIF) WITHOUT changing layout: it renders the same <img> element,
 * only src/srcSet differ. Unlike next/image it needs no width/height, so existing sizing classes keep working.
 *
 * Falls back to the original URL for anything the optimizer cannot or should not handle
 * (data:/blob: URLs, SVG/GIF, URLs with a query string, hosts outside next.config remotePatterns),
 * and if the optimized request fails (e.g. an uploaded SVG behind an /api route).
 */

// Every width must exist in next.config images.deviceSizes / imageSizes (defaults used) or the optimizer rejects it.
// Few steps on purpose: every entry is repeated in the HTML for each image, and each distinct width is a separate encode.
const WIDTHS = [96, 256, 384, 640, 828, 1080, 1920, 2048] as const;
const QUALITY = 85;
const REMOTE_HOSTS = [/^images\.unsplash\.com$/, /^i\.ytimg\.com$/, /\.supabase\.co$/];

function canOptimize(src: string): boolean {
  if (!src || /^(data|blob):/i.test(src)) return false;
  if (/\.(svg|gif)(\?|$)/i.test(src)) return false;
  if (src.startsWith("//")) return false;
  // Cache-busting ?v=hash on our own image APIs is fine (next.config localPatterns allows it); elsewhere keep raw.
  if (src.startsWith("/")) return !src.includes("?") || src.startsWith("/api/");
  try {
    const url = new URL(src);
    return url.protocol === "https:" && !url.search && REMOTE_HOSTS.some((re) => re.test(url.hostname));
  } catch {
    return false;
  }
}

const optimizerUrl = (src: string, width: number) =>
  `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${QUALITY}`;

type OptimizedImgProps = Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet"> & {
  src?: string | null;
};

export const OptimizedImg = forwardRef<HTMLImageElement, OptimizedImgProps>(function OptimizedImg(
  { src, sizes, onError, alt = "", ...rest },
  ref
) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const original = src ?? "";
  const optimize = canOptimize(original) && failedSrc !== original;

  if (!optimize) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img ref={ref} src={original || undefined} alt={alt} sizes={sizes} onError={onError} {...rest} />;
  }

  const srcSet = WIDTHS.map((w) => `${optimizerUrl(original, w)} ${w}w`).join(", ");
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      src={optimizerUrl(original, 1080)}
      srcSet={srcSet}
      sizes={sizes ?? "(max-width: 1280px) 100vw, 1280px"}
      alt={alt}
      onError={(event) => {
        // First failure: retry with the untouched original. Later failures belong to the caller.
        if (failedSrc !== original) setFailedSrc(original);
        else onError?.(event);
      }}
      {...rest}
    />
  );
});

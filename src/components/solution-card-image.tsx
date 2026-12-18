"use client";

import { useEffect, useRef, useState } from 'react';
import { OptimizedImg } from "@/components/ui/optimized-img";

export function getYoutubeEmbedSrc(url: string): string | null {
  try {
    const parsed = new URL(url.trim());
    let id: string | null | undefined;
    if (parsed.hostname === 'youtu.be') {
      id = parsed.pathname.split('/')[1];
    } else if (
      ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(
        parsed.hostname
      )
    ) {
      id =
        parsed.pathname === '/watch'
          ? parsed.searchParams.get('v')
          : parsed.pathname.match(/^\/(?:embed|shorts)\/([^/]+)\/?$/)?.[1];
    }
    if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) return null;
    return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0&loop=1&playlist=${id}`;
  } catch {
    return null;
  }
}

export function SolutionCardImage({
  src,
  alt,
  className,
  priority = false,
  width,
  height,
}: {
  src: string;
  alt: string;
  className: string;
  priority?: boolean;
  width?: number;
  height?: number;
}) {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setLoaded(Boolean(imgRef.current?.complete && imgRef.current?.naturalWidth > 0));
  }, [src]);

  return (
    <>
      {!loaded && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-slate-100 via-slate-200/70 to-slate-100 animate-pulse"
        />
      )}
      <OptimizedImg
        ref={imgRef}
        src={src}
        alt={alt}
        sizes="(max-width: 640px) 92vw, 480px"
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`${className} transition-opacity duration-500 ease-out ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
      />
    </>
  );
}

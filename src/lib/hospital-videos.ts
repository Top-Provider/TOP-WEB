export const HOSPITAL_VIDEO_CATEGORY = "hospital_video";

export interface HospitalVideoSlide {
  id: string;
  title: string;
  subtitle?: string;
  embedUrl: string;
}

export function getHospitalVideoEmbedUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const url = URL.parse(value.trim());
  if (!url || !["https:", "http:"].includes(url.protocol)) return null;

  let id: string | null | undefined;
  if (url.hostname === "youtu.be") {
    id = url.pathname.split("/")[1];
  } else if (["youtube.com", "www.youtube.com", "m.youtube.com", "www.youtube-nocookie.com"].includes(url.hostname)) {
    id = url.pathname === "/watch"
      ? url.searchParams.get("v")
      : url.pathname.match(/^\/(?:embed|shorts)\/([^/]+)\/?$/)?.[1];
  }
  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id)) return null;

  const params = new URLSearchParams({ autoplay: "1", mute: "1", playsinline: "1", rel: "0" });
  const start = url.searchParams.get("start") ?? url.searchParams.get("t");
  if (start && /^\d{1,9}s?$/.test(start)) params.set("start", start.replace(/s$/, ""));
  return `https://www.youtube-nocookie.com/embed/${id}?${params}`;
}

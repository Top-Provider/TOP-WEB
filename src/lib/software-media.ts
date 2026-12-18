/**
 * TB_PRODUCT_SOFTWARE keeps uploaded images/videos as base64 `data:` strings. Public responses must send links
 * to /api/software-image and /api/software-video instead, otherwise every page view downloads the whole file
 * (one video made the home page 3.4 MB). Admins editing a program still get the raw record from /api/software-details.
 */
const IMAGE_FIELDS = ["cover_image_url", "feature_1_image", "feature_2_image", "architecture_image"] as const;

const isDataUrl = (value: unknown): value is string => typeof value === "string" && value.startsWith("data:");

export function linkSoftwareMedia<T extends Record<string, unknown>>(row: T): T {
  const id = row.id;
  if (id === undefined || id === null || id === "") return row;
  const out: Record<string, unknown> = { ...row };
  for (const field of IMAGE_FIELDS) {
    if (isDataUrl(out[field])) {
      out[field] = field === "cover_image_url"
        ? `/api/software-image/${id}`
        : `/api/software-image/${id}?field=${field}`;
    }
  }
  if (isDataUrl(out.video_url)) out.video_url = `/api/software-video/${id}`;
  return out as T;
}

function shortVersionHash(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
}

/** TB_SOLUTION_TOPICS covers: same idea, served by /api/topic-image. */
export function linkTopicMedia<T extends Record<string, unknown>>(row: T): T {
  const id = row.id;
  if (id === undefined || id === null || id === "" || !isDataUrl(row.cover_image_url)) return row;
  return { ...row, cover_image_url: `/api/topic-image/${id}?v=${shortVersionHash(row.cover_image_url)}` };
}

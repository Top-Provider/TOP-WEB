import type { MetadataRoute } from "next";

import { listSeoOverrides } from "@/lib/seo";
import { STATIC_SOFTWARE_SOLUTIONS } from "@/lib/software-programs";

const BASE_URL = "https://topprovider.co.th";

const PUBLIC_PATHS = [
  "/",
  ...STATIC_SOFTWARE_SOLUTIONS.map((p) => `/solutions/software/${p.id}`),
  "/solutions/hardware",
  "/solutions/network",
  "/solutions/printing",
  "/service-solution",
  "/products",
  "/activities",
  "/jobs",
];

// Pages an admin marked "do not show in search" are left out. Re-generated hourly.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();
  const overrides = await listSeoOverrides();
  const hidden = new Set([...overrides.values()].filter((o) => o.no_index).map((o) => o.path));
  const custom = [...overrides.values()].filter((o) => o.is_custom).map((o) => o.path);
  return [...PUBLIC_PATHS, ...custom].filter((path) => !hidden.has(path)).map((path) => ({
    url: `${BASE_URL}${path === "/" ? "" : path}`,
    lastModified,
    changeFrequency: path === "/" || path === "/activities" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}

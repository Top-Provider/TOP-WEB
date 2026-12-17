import type { MetadataRoute } from "next";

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

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return PUBLIC_PATHS.map((path) => ({
    url: `${BASE_URL}${path === "/" ? "" : path}`,
    lastModified,
    changeFrequency: path === "/" || path === "/activities" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}

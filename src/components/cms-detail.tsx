"use client";

import { StandardSoftwareDetail } from "@/components/standard-software-detail";
import { CMS_DETAIL_CONFIG } from "@/lib/software-detail-content/cms";

export function CmsDetail() {
  return <StandardSoftwareDetail config={CMS_DETAIL_CONFIG} />;
}

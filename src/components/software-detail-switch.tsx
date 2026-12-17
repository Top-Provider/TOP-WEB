"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { DetailKey } from "@/lib/software-detail-key";

// Each detail page is its own chunk, so only the selected program's code is downloaded.
const DETAIL_COMPONENTS: Record<DetailKey, ComponentType> = {
  vitanix: dynamic(() => import("@/components/vitanix-claim-detail").then((m) => m.VitanixClaimDetail)),
  his: dynamic(() => import("@/components/his-solution-detail").then((m) => m.HisSolutionDetail)),
  "sap-erp": dynamic(() => import("@/components/sap-erp-detail").then((m) => m.SapErpDetail)),
  "ipd-round-ward": dynamic(() => import("@/components/ipd-roundward-detail").then((m) => m.IpdRoundWardDetail)),
  "emr-smart-document": dynamic(() => import("@/components/emr-smart-document-detail").then((m) => m.EmrSmartDocumentDetail)),
  "mobile-tracking": dynamic(() => import("@/components/mobile-tracking-detail").then((m) => m.MobileTrackingDetail)),
  "mobile-app": dynamic(() => import("@/components/mobile-app-detail").then((m) => m.MobileAppDetail)),
  "smart-appointment": dynamic(() => import("@/components/smart-appointment-detail").then((m) => m.SmartAppointmentDetail)),
  "health-scheduling": dynamic(() => import("@/components/health-scheduling-detail").then((m) => m.HealthSchedulingDetail)),
  cms: dynamic(() => import("@/components/cms-detail").then((m) => m.CmsDetail)),
  "e-learning": dynamic(() => import("@/components/e-learning-detail").then((m) => m.ELearningDetail)),
};

export function SoftwareDetailSwitch({ detailKey }: { detailKey: DetailKey }) {
  const Detail = DETAIL_COMPONENTS[detailKey];
  return <Detail />;
}

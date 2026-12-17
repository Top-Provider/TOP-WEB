import { Metadata } from "next";
import { SoftwareSolutionPage } from "@/components/software-solution-page";
import { STATIC_SOFTWARE_SOLUTIONS } from "@/lib/software-programs";

export const metadata: Metadata = {
  // The index shows the first program, so point search engines at that program's own URL.
  alternates: { canonical: `/solutions/software/${STATIC_SOFTWARE_SOLUTIONS[0]?.id ?? ""}` },
  title: "Software Solution | TOP PROVIDER SYSTEM GROUP",
  description:
    "โซลูชันซอฟต์แวร์บริหารจัดการโรงพยาบาลและระบบเบิกจ่ายค่ารักษาพยาบาลอัจฉริยะ (Vitanix Claim, Panacea Plus HIS, Smart Queue, EMR)",
};

export default function SoftwareSolutionIndexPage() {
  return <SoftwareSolutionPage />;
}

import { Metadata } from "next";
import { seoMetadata } from "@/lib/seo";
import { SoftwareSolutionPage } from "@/components/software-solution-page";

export async function generateMetadata(): Promise<Metadata> {
  return seoMetadata("/solutions/software");
}

export default function SoftwareSolutionIndexPage() {
  return <SoftwareSolutionPage />;
}

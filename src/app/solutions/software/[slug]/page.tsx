import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SoftwareSolutionPage } from "@/components/software-solution-page";
import { STATIC_SOFTWARE_SOLUTIONS } from "@/lib/software-programs";
import { seoMetadata } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
// Re-render periodically so SEO edited in /admin/seo shows up without a redeploy.
export const revalidate = 300;

export function generateStaticParams() {
  return STATIC_SOFTWARE_SOLUTIONS.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return seoMetadata(`/solutions/software/${slug}`);
}

export default async function SoftwareProgramPage({ params }: Props) {
  const { slug } = await params;
  if (!STATIC_SOFTWARE_SOLUTIONS.some((p) => p.id === slug)) notFound();
  return <SoftwareSolutionPage selectedId={slug} />;
}

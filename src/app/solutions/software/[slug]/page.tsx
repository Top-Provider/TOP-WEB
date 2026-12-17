import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SoftwareSolutionPage } from "@/components/software-solution-page";
import { STATIC_SOFTWARE_SOLUTIONS } from "@/lib/software-programs";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return STATIC_SOFTWARE_SOLUTIONS.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const program = STATIC_SOFTWARE_SOLUTIONS.find((p) => p.id === slug);
  if (!program) return {};
  const title = `${program.name} | TOP PROVIDER SYSTEM GROUP`;
  const path = `/solutions/software/${program.id}`;
  return {
    title,
    description: program.shortDesc,
    alternates: { canonical: path },
    openGraph: {
      title,
      description: program.shortDesc,
      url: path,
      type: "website",
      images: program.coverImage ? [{ url: program.coverImage, alt: program.name }] : undefined,
    },
  };
}

export default async function SoftwareProgramPage({ params }: Props) {
  const { slug } = await params;
  if (!STATIC_SOFTWARE_SOLUTIONS.some((p) => p.id === slug)) notFound();
  return <SoftwareSolutionPage selectedId={slug} />;
}


import type { Metadata } from "next";
import Image from "next/image";
import { seoMetadata } from "@/lib/seo";
import { pgSelect } from "@/lib/db";
import { listPublicHospitalVideos, listPublicSoftware, listPublicSolutionTopics } from "@/lib/public-catalog";
import type { HospitalVideoSlide } from "@/lib/hospital-videos";
import { Navbar } from "@/components/navbar";
import { HeroShowcase } from "@/components/hero-showcase";
import { HospitalDashboard } from "@/components/hospital-dashboard";
import { CaseStudies } from "@/components/case-studies";
import { listPublicCustomers, type PublicCustomer } from "@/lib/public-customers";
import { listPublicPartners, type PublicPartner } from "@/lib/public-partners";
import { StatsTicker } from "@/components/stats-ticker";
import { AboutSection } from "@/components/about-section";
import { Footer } from "@/components/footer";

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return seoMetadata("/");
}

export default async function Home() {
  let initialCategories: { id: number; category_id: string; name: string }[] = [];
  let initialSoftwareRecords: Record<string, unknown>[] = [];
  let initialSolutionTopics: Record<string, unknown>[] = [];
  let initialCustomers: PublicCustomer[] = [];
  let initialPartners: PublicPartner[] = [];
  let hospitalVideos: HospitalVideoSlide[] = [];

  // 1. โหลดข้อมูลจาก Local PostgreSQL (ไม่ดึง base64 blob ลงมาใน HTML)
  {
    try {
      const [catData, softData, topicsData, customerData, partnerData, videoData] = await Promise.all([
        pgSelect({ table: "TBM_PRODUCT_CATEGORIES", where: { is_active: true }, orderBy: "id", orderDir: "asc" }),
        listPublicSoftware(30),
        listPublicSolutionTopics(),
        listPublicCustomers(),
        listPublicPartners(),
        listPublicHospitalVideos(),
      ]);

      initialCategories = (catData || []).map((c) => ({
        id: Number(c.id),
        category_id: String(c.category_id),
        name: String(c.name),
      }));
      initialSoftwareRecords = (softData || []).map((item) => ({
        ...item,
        cover_image_url:
          typeof item.cover_image_url === "string" && item.cover_image_url
            ? item.cover_image_url
            : "",
      }));
      initialSolutionTopics = topicsData || [];
      initialCustomers = customerData || [];
      initialPartners = partnerData || [];
      hospitalVideos = videoData;
    } catch (pgErr) {
      // Rethrow so ISR keeps serving the last good page instead of caching an empty one. The only exception is a CI
      // build that has no database at all and opts in explicitly (see .github/workflows/check.yml).
      if (process.env.SKIP_DB_AT_BUILD !== "1") throw pgErr;
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] selection:bg-blue-600 selection:text-white">
      {/* Sticky Navigation Bar */}
      <Navbar />

      {/* Main Content Sections */}
      <main className="flex-1">
        <h1 className="sr-only">TOP PROVIDER SYSTEM GROUP: ระบบ HIS และโซลูชันไอทีสำหรับโรงพยาบาล</h1>
        {/* 1. PPHS Architecture Banner */}
        <HeroShowcase />

        {/* 2. Hospital Service Solutions Dashboard Carousel */}
        <HospitalDashboard slides={hospitalVideos} />

        {/* 2.5 IT Solution & Product Overview Diagram */}
        <section className="py-10 sm:py-14 bg-white border-b border-slate-200/80">
          <div className="w-[94%] max-w-[1440px] mx-auto px-2 sm:px-4 lg:px-6">
            <div className="overflow-hidden rounded-2xl sm:rounded-3xl border border-slate-200/80 bg-white shadow-sm">
              <Image
                src="/images/it-solution-overview.jpg"
                alt="IT Solution & Product Overview"
                width={1920}
                height={1080}
                sizes="(max-width: 1440px) 94vw, 1380px"
                className="w-full h-auto block"
              />
            </div>
          </div>
        </section>

        {/* 3. IT Solution & Product (Sticky Stacked Cards) */}
        <CaseStudies
          initialCategories={initialCategories}
          initialSoftwareRecords={initialSoftwareRecords}
          initialSolutionTopics={initialSolutionTopics}
        />

        {/* 4. Core Leadership & Specialist Team (hidden temporarily) */}
        {/* <TeamSection initialMembers={initialTeamMembers} /> */}

        {/* 5. Partner Strip & Key Enterprise Metrics */}
        <StatsTicker initialCustomers={initialCustomers} initialPartners={initialPartners} />

        {/* 6. About TOP PROVIDER SYSTEM GROUP */}
        <AboutSection />
      </main>

      {/* 7. Detailed Footer */}
      <Footer />
    </div>
  );
}

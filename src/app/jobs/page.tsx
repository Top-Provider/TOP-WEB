import { Metadata } from "next";
import { seoMetadata } from "@/lib/seo";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { JobsView } from "@/components/jobs-view";
import { listPublicJobs } from "@/lib/public-jobs";
import { turnstileSiteKey } from "@/lib/turnstile";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return seoMetadata("/jobs");
}

export default async function JobsPage() {
  const jobs = await listPublicJobs();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] selection:bg-blue-600 selection:text-white">
      <Navbar />
      <main className="flex-1">
        {/* Read at request time (page is force-dynamic), so the key comes from deploy.env, not the build. */}
        <JobsView initialJobs={jobs} turnstileSiteKey={turnstileSiteKey()} />
      </main>
      <Footer />
    </div>
  );
}

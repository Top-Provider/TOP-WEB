import { Metadata } from "next";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { JobsView } from "@/components/jobs-view";
import { listPublicJobs } from "@/lib/public-jobs";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  alternates: { canonical: "/jobs" },
  title: "Jobs | TOP PROVIDER SYSTEM GROUP",
  description:
    "ร่วมงานกับ บริษัท ท็อป โปรไวเดอร์ ซิสเท็ม กรุ๊ป จำกัด ตำแหน่งงานที่เปิดรับ สมัครงานออนไลน์ และดาวน์โหลดเอกสารสมัครงาน",
};

export default async function JobsPage() {
  const jobs = await listPublicJobs();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] selection:bg-blue-600 selection:text-white">
      <Navbar />
      <main className="flex-1">
        <JobsView initialJobs={jobs} />
      </main>
      <Footer />
    </div>
  );
}

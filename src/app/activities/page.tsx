import { Metadata } from "next";
import { seoMetadata } from "@/lib/seo";
import { listActivities } from "@/lib/activity-repository";

import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ActivitiesView } from "@/components/activities-view";


export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return seoMetadata("/activities");
}

export default async function ActivitiesPage() {
  const { data: initialActivities, total } = await listActivities();

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] selection:bg-blue-600 selection:text-white">
      {/* Sticky Navigation Bar */}
      <Navbar />

      <main className="flex-1 pb-20 sm:pb-28">
        <ActivitiesView initialActivities={initialActivities} initialTotal={total} />
      </main>
      {/* Footer */}
      <Footer />
    </div>
  );
}


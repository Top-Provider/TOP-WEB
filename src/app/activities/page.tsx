import { Metadata } from "next";
import { seoMetadata } from "@/lib/seo";
import { listActivities } from "@/lib/activity-repository";

import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ActivitiesView } from "@/components/activities-view";


// Cached and rebuilt in the background at most once a minute; admin edits show up within that window.
export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  return seoMetadata("/activities");
}

export default async function ActivitiesPage() {
  let initialActivities: Awaited<ReturnType<typeof listActivities>>["data"] = [];
  let total = 0;
  try {
    ({ data: initialActivities, total } = await listActivities());
  } catch (err) {
    // Rethrow so ISR keeps the last good page; only a database-less build (SKIP_DB_AT_BUILD=1) may continue empty.
    if (process.env.SKIP_DB_AT_BUILD !== "1") throw err;
  }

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


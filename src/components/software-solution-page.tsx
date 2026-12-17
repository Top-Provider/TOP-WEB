import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { SoftwareSolutionView } from "@/components/software-solution-view";

export function SoftwareSolutionPage({ selectedId }: { selectedId?: string }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] selection:bg-blue-600 selection:text-white">
      <Navbar />
      <main className="flex-1">
        <SoftwareSolutionView selectedId={selectedId} />
      </main>
      <Footer />
    </div>
  );
}

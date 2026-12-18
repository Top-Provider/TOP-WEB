import Image from "next/image";

export function HeroShowcase() {
  return (
    <section id="overview" className="relative pt-2 pb-6 sm:pt-3 sm:pb-8 flex items-center justify-center overflow-hidden">
      <div className="w-[94%] max-w-[1500px] mx-auto flex items-center justify-center">
        <div className="relative w-full aspect-[2560/1490] max-w-[min(100%,calc((100vh-120px)*2560/1490))] sm:max-w-[min(100%,calc((100vh-130px)*2560/1490))] rounded-2xl sm:rounded-[36px] overflow-hidden border border-slate-200/90 shadow-xl shadow-slate-200/50 bg-white">
          <Image
            src="/images/3.Solution_Software-scaled.jpg"
            alt="แผนภาพระบบ Panacea Plus Hospital Solution (PPHS): HIS, EMR, IPD Round Ward, Back Office (SAP-ERP), Smart Appointment, Mobile Application และ Mobile Tracking"
            fill
            priority
            fetchPriority="high"
            quality={85}
            sizes="(max-width: 768px) 94vw, (max-width: 1500px) 94vw, 1440px"
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}

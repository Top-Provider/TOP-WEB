import type { Metadata } from "next";
import { Inter, Noto_Sans_Thai, Geist_Mono } from "next/font/google";
import { LocatorProvider } from "@/components/locator-provider";
import { ConnectionStatusBanner } from "@/components/ui/connection-status-banner";
import { ContentProtection } from "@/components/content-protection";
import { MotionProvider } from "@/components/motion-provider";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const notoSansThai = Noto_Sans_Thai({
  variable: "--font-noto-sans-thai",
  subsets: ["thai"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://topprovider.co.th"),
  title: "ระบบบริหารโรงพยาบาล (HIS) และโซลูชันไอทีครบวงจร | TOP PROVIDER SYSTEM GROUP",
  description: "บริษัท ท็อป โปรไวเดอร์ ซิสเต็ม กรุ๊ป จำกัด ผู้พัฒนาระบบบริหารโรงพยาบาล Panacea Plus (HIS), ระบบเบิกจ่ายค่ารักษาพยาบาล, EMR พร้อมเครื่องพิมพ์ ฮาร์ดแวร์ เครือข่าย และบริการดูแลหลังการขายสำหรับโรงพยาบาลและองค์กร",
  keywords: ["TOP PROVIDER", "ท็อป โปรไวเดอร์ ซิสเต็ม กรุ๊ป", "ระบบ HIS", "ซอฟต์แวร์โรงพยาบาล", "Hospital IT Solution", "ปทุมธานี"],
  authors: [{ name: "TOP PROVIDER SYSTEM GROUP CO., LTD." }],
  alternates: { canonical: "/" },
  openGraph: {
    title: "ระบบบริหารโรงพยาบาล (HIS) และโซลูชันไอทีครบวงจร | TOP PROVIDER SYSTEM GROUP",
    description: "บริษัท ท็อป โปรไวเดอร์ ซิสเต็ม กรุ๊ป จำกัด ผู้พัฒนาระบบบริหารโรงพยาบาล Panacea Plus (HIS), ระบบเบิกจ่ายค่ารักษาพยาบาล, EMR พร้อมเครื่องพิมพ์ ฮาร์ดแวร์ เครือข่าย และบริการดูแลหลังการขายสำหรับโรงพยาบาลและองค์กร",
    url: "https://topprovider.co.th",
    siteName: "TOP PROVIDER SYSTEM",
    images: [
      {
        url: "/images/Top Office.jpg",
        width: 1200,
        height: 675,
        alt: "TOP PROVIDER Headquarter",
      },
    ],
    locale: "th_TH",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ระบบบริหารโรงพยาบาล (HIS) และโซลูชันไอทีครบวงจร | TOP PROVIDER SYSTEM GROUP",
    description: "บริษัท ท็อป โปรไวเดอร์ ซิสเต็ม กรุ๊ป จำกัด ผู้พัฒนาระบบบริหารโรงพยาบาล Panacea Plus (HIS), ระบบเบิกจ่ายค่ารักษาพยาบาล, EMR พร้อมเครื่องพิมพ์ ฮาร์ดแวร์ เครือข่าย และบริการดูแลหลังการขายสำหรับโรงพยาบาลและองค์กร",
    images: ["/images/Top Office.jpg"],
  },
  icons: {
    icon: "/images/logo.png",
    shortcut: "/images/logo.png",
    apple: "/images/logo.png",
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "TOP PROVIDER SYSTEM GROUP CO., LTD.",
  alternateName: "บริษัท ท็อป โปรไวเดอร์ ซิสเต็ม กรุ๊ป จำกัด",
  url: "https://topprovider.co.th",
  telephone: "+66-2-599-9729",
  address: {
    "@type": "PostalAddress",
    streetAddress: "129/18 หมู่ที่ 1 ตำบลบึงยี่โถ",
    addressLocality: "อำเภอธัญบุรี",
    addressRegion: "ปทุมธานี",
    postalCode: "12130",
    addressCountry: "TH",
  },
  logo: "https://topprovider.co.th/images/logo.png",
  sameAs: [
    "https://www.facebook.com/hrtopprovider",
    "https://www.instagram.com/topprovider.co.th",
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="th"
      suppressHydrationWarning
      className={`${inter.variable} ${notoSansThai.variable} ${geistMono.variable} scroll-smooth antialiased font-sans`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-slate-50/50 text-slate-900 font-sans selection:bg-blue-600 selection:text-white"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd).replace(/</g, "\\u003c") }}
        />
        {process.env.NODE_ENV === "development" && <LocatorProvider />}
        <ConnectionStatusBanner />
        <ContentProtection />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Be_Vietnam_Pro, Cormorant_Garamond, Great_Vibes } from "next/font/google";
import "./globals.css";

import { CelestialProvider } from "@/components/providers/CelestialProvider";
import CelestialCanvas from "@/components/ui/CelestialCanvas";
import Navbar from "@/components/layouts/Navbar";
import Footer from "@/components/layouts/Footer";
import AdminShortcut from "@/components/ui/AdminShortcut";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-be-vietnam",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const greatVibes = Great_Vibes({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-great-vibes",
});

export const metadata: Metadata = {
  title: "Cosmic Cat | Tản Văn & Tủ Sách Chữa Lành",
  description: "Góc nhỏ của những suy ngẫm, tản văn và sự thư thái.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      data-theme="midnight"
      suppressHydrationWarning
      className="scroll-smooth"
    >
      <body
        className={`${beVietnam.variable} ${cormorant.variable} ${greatVibes.variable} font-sans antialiased flex flex-col min-h-screen relative overflow-x-hidden`}
      >
        <CelestialProvider>
          {/* Nền bầu trời sao, chòm sao theo chuột và vân giấy màu nước */}
          <CelestialCanvas />

          <div className="relative z-10 flex flex-col min-h-screen">
            <Navbar />
            <AdminShortcut />

            <main className="flex-grow">
              {children}
            </main>

            <Footer />
          </div>
        </CelestialProvider>
      </body>
    </html>
  );
}
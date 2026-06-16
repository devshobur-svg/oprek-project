import type { Metadata } from "next";
import { Inter, Syncopate } from "next/font/google";
import "@/app/globals.css";
import Navbar from "@/components/shared/navbar";
import BottomNav from "@/components/shared/bottom-nav";
import { AuthProvider } from "@/context/auth-context"; // Import jangkar auth provider global

// Inisialisasi Google Fonts Premium
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const syncopate = Syncopate({ weight: ["400", "700"], subsets: ["latin"], variable: "--font-syncopate" });

export const metadata: Metadata = {
  title: "Oprek Projek | Premium Touring Custom Builder",
  description: "Bespoke engineering and premium body kits for NMAX, XMAX, ADV160, Aerox, and PCX in Garut, Indonesia.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${syncopate.variable}`}>
      <body className="bg-[#0A0A0A] text-white min-h-screen pb-24 md:pb-0 antialiased font-sans">
        {/* Menyuntikkan AuthProvider sebagai lapisan pembungkus pertama aplikasi */}
        <AuthProvider>
          <Navbar />
          <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
            {children}
          </main>
          <BottomNav />
        </AuthProvider>
      </body>
    </html>
  );
}
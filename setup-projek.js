const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log("⚡ Memulai Otomatisasi Generator Arsitektur Oprek Projek...");

// 1. Definisikan Struktur File & Isinya
const filesConfig = {
  "tsconfig.json": `{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}`,

  "tailwind.config.ts": `import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#FF5A1F",
        secondary: "#111111",
        background: "#0A0A0A",
        card: "#171717",
        muted: "#A1A1AA",
        accent: "#222222",
      },
      borderRadius: {
        premium: "16px",
      },
      maxWidth: {
        desktop: "1440px",
      },
      screens: {
        xs: "375px",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-syncopate)", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;`,

  "src/app/globals.css": `@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #0A0A0A;
  color: #FFFFFF;
}

::-webkit-scrollbar {
  width: 8px;
}
::-webkit-scrollbar-track {
  background: #0A0A0A;
}
::-webkit-scrollbar-thumb {
  background: #222222;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #FF5A1F;
}`,

  "src/types/index.ts": `export type BikeModel = "NMAX" | "AEROX" | "ADV160" | "PCX" | "XMAX";
export type BuildStyle = "Adventure" | "Rally" | "Dakar" | "Touring" | "Premium";
export type PartCategory = "Body Kit" | "Windshield" | "Crash Bar" | "Side Box" | "Top Box" | "Fog Lamp" | "Hand Guard" | "Seat Touring";

export interface Product {
  id: string;
  name: string;
  category: PartCategory;
  bikeModel: BikeModel[];
  price: number;
  rating: number;
  images: string[];
  specs: Record<string, string>;
  installationGuide: string;
  isAvailable: boolean;
}

export interface BuildState {
  selectedBike: BikeModel | null;
  selectedStyle: BuildStyle | null;
  selectedParts: Product[];
  subtotal: number;
  installationCost: number;
  shippingCost: number;
  total: number;
}`,

  "src/lib/utils.ts": `import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}`,

  "src/store/use-builder-store.ts": `import { create } from "zustand";
import { BuildState, BikeModel, BuildStyle, Product } from "@/types";

interface BuilderActions {
  setBike: (bike: BikeModel) => void;
  setStyle: (style: BuildStyle) => void;
  togglePart: (part: Product) => void;
  calculateCosts: () => void;
  resetBuilder: () => void;
}

const INSTALLATION_RATE_MULTIPLIER = 0.05;
const BASE_SHIPPING = 150000;

export const useBuilderStore = create<BuildState & BuilderActions>((set, get) => ({
  selectedBike: null,
  selectedStyle: null,
  selectedParts: [],
  subtotal: 0,
  installationCost: 0,
  shippingCost: 0,
  total: 0,

  setBike: (bike) => set({ selectedBike: bike }),
  setStyle: (style) => set({ selectedStyle: style }),
  togglePart: (part) => {
    const { selectedParts } = get();
    const exists = selectedParts.find((p) => p.id === part.id);
    const updated = exists
      ? selectedParts.filter((p) => p.id !== part.id)
      : [...selectedParts, part];
    
    set({ selectedParts: updated });
    get().calculateCosts();
  },
  calculateCosts: () => {
    const { selectedParts } = get();
    const subtotal = selectedParts.reduce((sum, item) => sum + item.price, 0);
    const installationCost = Math.round(subtotal * INSTALLATION_RATE_MULTIPLIER);
    const shippingCost = selectedParts.length > 0 ? BASE_SHIPPING : 0;
    const total = subtotal + installationCost + shippingCost;
    
    set({ subtotal, installationCost, shippingCost, total });
  },
  resetBuilder: () => set({ selectedBike: null, selectedStyle: null, selectedParts: [], subtotal: 0, installationCost: 0, shippingCost: 0, total: 0 }),
}));`,

  "src/components/shared/bottom-nav.tsx": `"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Compass, Sliders, Image, User } from "lucide-react";
import { cn } from "@/lib/utils";

export default function BottomNav() {
  const pathname = usePathname();

  const navItems = [
    { label: "Home", href: "/", icon: Home },
    { label: "Shop", href: "/products", icon: Compass },
    { label: "Builder", href: "/builder", icon: Sliders },
    { label: "Portfolio", href: "/portfolio", icon: Image },
    { label: "Tracking", href: "/tracking", icon: User },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-[#111111]/90 backdrop-blur-md border-t border-[#222222] md:hidden block">
      <div className="flex justify-around items-center h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full text-[10px] uppercase font-bold tracking-wider transition-colors duration-200",
                isActive ? "text-[#FF5A1F]" : "text-[#A1A1AA]"
              )}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}`,

  "src/components/shared/navbar.tsx": `"use client";
import Link from "next/link";
import { Sliders } from "lucide-react";

export default function Navbar() {
  return (
    <header className="w-full bg-[#0A0A0A] border-b border-[#222222] sticky top-0 z-50">
      <div className="max-w-[1440px] mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="font-bold text-xl tracking-widest text-white">
          OPREK <span className="text-[#FF5A1F]">PROJEK</span>
        </Link>
        <nav className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-widest text-[#A1A1AA]">
          <Link href="/products" className="hover:text-white transition">Shop</Link>
          <Link href="/builder" className="hover:text-white transition text-[#FF5A1F]">Custom Configurator</Link>
          <Link href="/portfolio" className="hover:text-white transition">Portfolio</Link>
          <Link href="/tracking" className="hover:text-white transition">Track Build</Link>
        </nav>
        <div className="flex items-center gap-4">
          <Link href="/builder" className="border border-[#FF5A1F] text-[#FF5A1F] px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-[#FF5A1F] hover:text-white transition flex items-center gap-2">
            <Sliders className="w-4 h-4" /> Build
          </Link>
        </div>
      </div>
    </header>
  );
}`,

  "src/app/layout.tsx": `import type { Metadata } from "next";
import "@/app/globals.css";
import Navbar from "@/components/shared/navbar";
import BottomNav from "@/components/shared/bottom-nav";

export const metadata: Metadata = {
  title: "Oprek Projek | Premium Touring Custom Builder",
  description: "Bespoke engineering and premium body kits for NMAX, XMAX, ADV160, Aerox, and PCX in Garut, Indonesia.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#0A0A0A] text-white min-h-screen pb-24 md:pb-0 antialiased">
        <Navbar />
        <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          {children}
        </main>
        <BottomNav />
      </body>
    </html>
  );
}`,

  "src/app/page.tsx": `"use client";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, Star, Award } from "lucide-react";

export default function HomePage() {
  return (
    <div className="space-y-24 pb-24">
      <section className="relative h-[80vh] flex items-center justify-center overflow-hidden rounded-[16px] mt-4 bg-[#111111] border border-[#222222]">
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0A] via-transparent to-transparent z-10" />
        <div className="absolute inset-0 bg-neutral-900 flex items-center justify-center opacity-40">
          <span className="text-sm font-mono tracking-widest text-[#A1A1AA]">[ CINEMATIC TOURING BACKGROUND VIDEO CONTEXT ]</span>
        </div>

        <div className="relative z-20 text-center max-w-3xl px-4 flex flex-col items-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl sm:text-6xl font-black tracking-tight uppercase leading-none"
          >
            Build Your Dream <span className="text-[#FF5A1F]">Touring</span> Motorcycle
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-6 text-sm sm:text-base text-[#A1A1AA] max-w-xl tracking-wide"
          >
            Professional custom touring body specialist for all Indonesian riders. Engineered to perform anywhere.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-10 flex flex-col sm:flex-row gap-4 w-full justify-center"
          >
            <Link href="/builder" className="bg-[#FF5A1F] text-white px-8 py-4 rounded-[16px] font-bold text-xs uppercase tracking-widest hover:bg-[#ff6c36] transition flex items-center justify-center gap-2">
              Start Custom Build <ArrowRight className="w-4 h-4" />
            </Link>
            <Link href="/portfolio" className="border border-white/20 bg-white/5 backdrop-blur-sm px-8 py-4 rounded-[16px] font-bold text-xs uppercase tracking-widest hover:bg-white/10 transition text-center">
              View Portfolio
            </Link>
          </motion.div>
        </div>
      </section>

      <section className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: "Completed Builds", val: "100+", icon: Award },
          { label: "Customer Rating", val: "4.9", icon: Star },
          { label: "Nationwide Shipping", val: "Sabang - Merauke", icon: Truck },
          { label: "Product Warranty", val: "12 Months", icon: ShieldCheck },
        ].map((stat, i) => (
          <div key={i} className="bg-[#171717] border border-[#222222] p-6 rounded-[16px] flex flex-col items-center text-center">
            <stat.icon className="w-6 h-6 text-[#FF5A1F] mb-3" />
            <h3 className="text-2xl font-bold">{stat.val}</h3>
            <p className="text-[10px] text-[#A1A1AA] uppercase tracking-widest mt-1 font-bold">{stat.label}</p>
          </div>
        ))}
      </section>
    </div>
  );
}`,

  "src/app/builder/page.tsx": `"use client";
import { useBuilderStore } from "@/store/use-builder-store";
import { BikeModel, BuildStyle } from "@/types";
import { motion } from "framer-motion";
import { Check, Send, ShoppingBag, Layers } from "lucide-react";
import React, { useState } from "react";

const BIKES: BikeModel[] = ["NMAX", "AEROX", "ADV160", "PCX", "XMAX"];
const STYLES: BuildStyle[] = ["Adventure", "Rally", "Dakar", "Touring", "Premium"];

const DUMMY_PARTS = [
  { id: "p1", name: "Carbon Fiber High Windshield", category: "Windshield", price: 750000, bikeModel: ["XMAX", "NMAX"], rating: 5, images: [], specs: {}, installationGuide: "", isAvailable: true },
  { id: "p2", name: "Crash Bar Heavy Duty V2", category: "Crash Bar", price: 1250000, bikeModel: ["ADV160", "NMAX", "XMAX"], rating: 4.8, images: [], specs: {}, installationGuide: "", isAvailable: true },
  { id: "p3", name: "Aluminum Side Box 25L", category: "Side Box", price: 3500000, bikeModel: ["ADV160", "XMAX"], rating: 4.9, images: [], specs: {}, installationGuide: "", isAvailable: true },
];

export default function BuilderPage() {
  const store = useBuilderStore();
  const [step, setStep] = useState(1);

  const formatIDR = (num: number) => "Rp " + num.toLocaleString("id-ID");

  const handleWhatsAppQuote = () => {
    const text = "Halo Oprek Projek, saya ingin memesan custom build:\\nMotor: " + store.selectedBike + "\\nStyle: " + store.selectedStyle + "\\nTotal: " + formatIDR(store.total);
    window.open("https://wa.me/628123456789?text=" + encodeURIComponent(text), "_blank");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6 pb-24">
      <div className="lg:col-span-2 space-y-8">
        <div className="flex justify-between items-center bg-[#171717] p-4 rounded-[16px] border border-[#222222]">
          {[1, 2, 3, 4].map((s) => (
            <button
              key={s}
              onClick={() => step >= s && setStep(s)}
              className={\`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition \${
                step === s ? "bg-[#FF5A1F] text-white" : "text-[#A1A1AA]"
              }\`}
            >
              Step {s}
            </button>
          ))}
        </div>

        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <h2 className="text-xl font-bold uppercase tracking-wider">Select Platform Vehicle</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BIKES.map((bike) => (
                <div
                  key={bike}
                  onClick={() => { store.setBike(bike); setStep(2); }}
                  className={\`p-6 rounded-[16px] border cursor-pointer transition flex items-center justify-between \${
                    store.selectedBike === bike ? "border-[#FF5A1F] bg-[#FF5A1F]/5" : "border-[#222222] bg-[#171717]"
                  }\`}
                >
                  <span className="text-lg font-bold">{bike}</span>
                  {store.selectedBike === bike && <Check className="text-[#FF5A1F]" />}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <h2 className="text-xl font-bold uppercase tracking-wider">Select Architectural Theme</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {STYLES.map((style) => (
                <div
                  key={style}
                  onClick={() => { store.setStyle(style); setStep(3); }}
                  className={\`p-6 rounded-[16px] border cursor-pointer transition flex items-center justify-between \${
                    store.selectedStyle === style ? "border-[#FF5A1F] bg-[#FF5A1F]/5" : "border-[#222222] bg-[#171717]"
                  }\`}
                >
                  <span className="text-lg font-bold">{style}</span>
                  {store.selectedStyle === style && <Check className="text-[#FF5A1F]" />}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <h2 className="text-xl font-bold uppercase tracking-wider">Add Performance & Styling Kits</h2>
            <div className="space-y-3">
              {DUMMY_PARTS.map((part) => {
                const isSelected = store.selectedParts.some((p) => p.id === part.id);
                return (
                  <div
                    key={part.id}
                    onClick={() => store.togglePart(part as any)}
                    className={\`p-4 rounded-[16px] border cursor-pointer transition flex items-center justify-between \${
                      isSelected ? "border-[#FF5A1F] bg-[#FF5A1F]/5" : "border-[#222222] bg-[#171717]"
                    }\`}
                  >
                    <div>
                      <h4 className="font-bold text-white text-sm">{part.name}</h4>
                      <p className="text-xs text-[#A1A1AA]">{part.category}</p>
                      <p className="text-sm text-[#FF5A1F] font-bold mt-1">{formatIDR(part.price)}</p>
                    </div>
                    <div className={\`w-5 h-5 rounded-full border flex items-center justify-center \${isSelected ? "border-[#FF5A1F] bg-[#FF5A1F]" : "border-neutral-600"}\`}>
                      {isSelected && <Check className="w-3 h-3 text-white" />}
                    </div>
                  </div>
                );
              })}
            </div>
            <button onClick={() => setStep(4)} className="w-full py-4 bg-white text-black text-xs font-bold uppercase tracking-widest rounded-[16px]">
              Proceed to Live Engineering Preview
            </button>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <h2 className="text-xl font-bold uppercase tracking-wider">Configuration Success</h2>
            <div className="relative aspect-video w-full rounded-[16px] border border-[#222222] bg-[#111111] overflow-hidden flex items-center justify-center">
              <Layers className="w-12 h-12 text-[#FF5A1F] animate-pulse" />
              <p className="absolute bottom-4 text-[10px] uppercase font-bold tracking-widest text-[#A1A1AA]">3D Asset Engine Vector Context Live</p>
            </div>
            <button onClick={() => setStep(3)} className="w-full py-4 border border-[#222222] text-white text-xs font-bold uppercase tracking-widest rounded-[16px]">
              Modify Selections
            </button>
          </motion.div>
        )}
      </div>

      <div className="bg-[#171717] border border-[#222222] p-6 rounded-[16px] h-fit sticky top-6 space-y-6">
        <h3 className="text-base font-bold uppercase tracking-wider border-b border-[#222222] pb-4">Configuration Manifest</h3>
        <div className="space-y-2 text-xs text-[#A1A1AA]">
          <div className="flex justify-between"><p>Base Variant Platform</p><span className="text-white font-bold">{store.selectedBike || "Not Selected"}</span></div>
          <div className="flex justify-between"><p>Engineering Theme</p><span className="text-white font-bold">{store.selectedStyle || "Not Selected"}</span></div>
        </div>
        <hr className="border-[#222222]" />
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA]">Selected Upgrades</p>
          {store.selectedParts.length === 0 ? (
            <p className="text-xs text-neutral-500 italic">No parts selected</p>
          ) : (
            store.selectedParts.map((part) => (
              <div key={part.id} className="flex justify-between text-xs">
                <span className="text-white line-clamp-1">{part.name}</span>
                <span className="text-[#FF5A1F] whitespace-nowrap font-bold">{formatIDR(part.price)}</span>
              </div>
            ))
          )}
        </div>
        <hr className="border-[#222222]" />
        <div className="space-y-2 text-xs">
          <div className="flex justify-between text-[#A1A1AA]"><p>Subtotal</p><span>{formatIDR(store.subtotal)}</span></div>
          <div className="flex justify-between text-[#A1A1AA]"><p>Garut Installation Labor</p><span>{formatIDR(store.installationCost)}</span></div>
          <div className="flex justify-between text-[#A1A1AA]"><p>Insured Logistics Courier</p><span>{formatIDR(store.shippingCost)}</span></div>
          <div className="flex justify-between text-sm font-bold border-t border-[#222222] pt-3 text-white"><p>Total Cost</p><span className="text-[#FF5A1F]">{formatIDR(store.total)}</span></div>
        </div>
        <div className="space-y-2 pt-2">
          <button onClick={handleWhatsAppQuote} className="w-full py-3 bg-[#25D366] text-white text-xs font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 hover:bg-[#20ba5a] transition">
            Export to WhatsApp
          </button>
          <button disabled={store.total === 0} className="w-full py-3 bg-[#FF5A1F] text-white text-xs font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 hover:bg-[#e04f1a] transition disabled:opacity-50">
            Midtrans Checkout
          </button>
        </div>
      </div>
    </div>
  );
}`,

  "src/app/portfolio/page.tsx": `"use client";
import React, { useState } from "react";
import { motion } from "framer-motion";
import { BikeModel } from "@/types";

const DUMMY_PORTFOLIO = [
  { id: "1", title: "Project Hyper Tourer ADV160", bikeModel: "ADV160", budget: 14500000, durationWeeks: 3 },
  { id: "2", title: "XMAX Dark Knight Intercity Execution", bikeModel: "XMAX", budget: 28000000, durationWeeks: 5 },
  { id: "3", title: "NMAX Interstellar Dakar Variant", bikeModel: "NMAX", budget: 12000000, durationWeeks: 2 },
];

export default function PortfolioPage() {
  const [filter, setFilter] = useState<BikeModel | "ALL">("ALL");

  const filteredItems = DUMMY_PORTFOLIO.filter(
    (item) => filter === "ALL" || item.bikeModel === filter
  );

  return (
    <div className="space-y-8 pt-6 pb-24">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold uppercase tracking-wider">Masterpiece Portfolio</h1>
          <p className="text-xs text-[#A1A1AA]">Realized custom transformations straight from Garut workshop</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {["ALL", "NMAX", "AEROX", "ADV160", "PCX", "XMAX"].map((m) => (
            <button
              key={m}
              onClick={() => setFilter(m as any)}
              className={\`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition \${
                filter === m ? "bg-[#FF5A1F] text-white" : "bg-[#171717] text-[#A1A1AA] border border-[#222222]"
              }\`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
        {filteredItems.map((item) => (
          <motion.div
            layout
            key={item.id}
            className="break-inside-avoid bg-[#171717] border border-[#222222] rounded-[16px] overflow-hidden group cursor-pointer"
          >
            <div className="relative h-48 bg-gradient-to-br from-[#222222] to-[#111111] flex items-center justify-center text-[10px] font-bold tracking-widest text-neutral-600">
              [ PREMIUM BUILD IMAGE CONTEXT ]
            </div>
            <div className="p-6 space-y-4">
              <span className="px-2.5 py-1 text-[10px] uppercase font-bold tracking-widest bg-[#FF5A1F]/10 text-[#FF5A1F] rounded-md">
                {item.bikeModel}
              </span>
              <h3 className="text-base font-bold tracking-tight text-white group-hover:text-[#FF5A1F] transition">
                {item.title}
              </h3>
              <div className="flex justify-between items-center pt-2 text-xs text-[#A1A1AA] border-t border-[#222222]">
                <div><p className="text-[10px]">Budget Allocation</p><span className="text-white font-bold">Rp {item.budget.toLocaleString("id-ID")}</span></div>
                <div className="text-right"><p className="text-[10px]">Duration Matrix</p><span className="text-white font-bold">{item.durationWeeks} Weeks</span></div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}`,

  "src/app/tracking/page.tsx": `"use client";
import React from "react";

const STAGES = [
  { step: 1, title: "Order Confirmed", desc: "Financial ledger validated via Midtrans API.", current: false, done: true },
  { step: 2, title: "Design Process", desc: "CAD blueprinted engineering matching style profile.", current: false, done: true },
  { step: 3, title: "Production Phase", desc: "Laser slicing structural component layout molding.", current: true, done: false },
  { step: 4, title: "Finishing & Coating", desc: "Premium anti-UV clear coat formulation overlay.", current: false, done: false },
  { step: 5, title: "Quality Control", desc: "Chassis connection tolerance testing parameters.", current: false, done: false },
];

export default function TrackingPage() {
  return (
    <div className="max-w-2xl mx-auto pt-6 pb-24 space-y-8">
      <div>
        <h1 className="text-2xl font-bold uppercase tracking-wider">Production Tracking</h1>
        <p className="text-xs text-[#A1A1AA]">Live workflow operations directly from the workshop floor</p>
      </div>

      <div className="bg-[#171717] border border-[#222222] p-6 rounded-[16px] space-y-1">
        <p className="text-[10px] text-[#A1A1AA] uppercase tracking-widest font-bold">Active Tracker ID</p>
        <p className="text-lg font-bold text-[#FF5A1F] font-mono">OPRK-7749-XMAX</p>
      </div>

      <div className="relative border-l-2 border-[#222222] ml-4 pl-8 space-y-12">
        {STAGES.map((stage) => (
          <div key={stage.step} className="relative">
            <div className={\`absolute -left-[43px] top-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors \${
              stage.done ? "bg-[#FF5A1F] text-white" : stage.current ? "bg-white text-black animate-pulse" : "bg-[#222222] text-neutral-500"
            }\`}>
              {stage.step}
            </div>
            <div className={\`space-y-1 \${stage.current ? "opacity-100" : stage.done ? "opacity-80" : "opacity-40"}\`}>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white">{stage.title}</h3>
                {stage.current && <span className="text-[9px] bg-[#FF5A1F]/20 text-[#FF5A1F] border border-[#FF5A1F]/30 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider animate-pulse">Live</span>}
              </div>
              <p className="text-xs text-[#A1A1AA] max-w-md">{stage.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}`,

  "src/app/products/page.tsx": `"use client";
import React from "react";

const DUMMY_PRODUCTS = [
  { id: "p1", name: "Carbon Fiber High Windshield", category: "Windshield", price: 750000 },
  { id: "p2", name: "Crash Bar Heavy Duty V2", category: "Crash Bar", price: 1250000 },
  { id: "p3", name: "Aluminum Side Box 25L", category: "Side Box", price: 3500000 },
];

export default function ProductsPage() {
  return (
    <div className="pt-6 pb-24 space-y-8">
      <div>
        <h1 className="text-2xl font-bold uppercase tracking-wider">Premium Marketplace</h1>
        <p className="text-xs text-[#A1A1AA]">High grade bolt-on Touring hardware specialist</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {DUMMY_PRODUCTS.map((p) => (
          <div key={p.id} className="bg-[#171717] border border-[#222222] p-6 rounded-[16px] space-y-4 flex flex-col justify-between">
            <div>
              <div className="h-40 w-full bg-neutral-900 rounded-lg flex items-center justify-center text-[10px] text-neutral-600 font-bold tracking-widest uppercase">[ PRODUCT IMAGE ]</div>
              <h3 className="font-bold text-white text-base mt-4">{p.name}</h3>
              <p className="text-xs text-[#A1A1AA]">{p.category}</p>
            </div>
            <div className="flex items-center justify-between pt-4 border-t border-[#222222]">
              <span className="text-sm font-bold text-[#FF5A1F]">Rp {p.price.toLocaleString("id-ID")}</span>
              <button className="bg-neutral-800 text-white px-3 py-2 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-[#FF5A1F] transition">Add</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}`,

  "next.config.js": `/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};
module.exports = nextConfig;`,

  "package.json": `{
  "name": "oprek-projek",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "clsx": "^2.1.1",
    "framer-motion": "^11.2.10",
    "lucide-react": "^0.395.0",
    "next": "15.0.3",
    "react": "19.0.0-rc-6623183c51-20241113",
    "react-dom": "19.0.0-rc-6623183c51-20241113",
    "tailwind-merge": "^2.3.0",
    "zustand": "^4.5.2"
  },
  "devDependencies": {
    "@types/node": "^20.14.2",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "postcss": "^8.4.38",
    "tailwindcss": "^3.4.4",
    "typescript": "^5.4.5"
  }
}`
};

// 2. Eksekusi Pembuatan Struktur Folder & File secara Rekursif
Object.entries(filesConfig).forEach(([filePath, content]) => {
  const fullPath = path.join(process.cwd(), filePath);
  const dirPath = path.dirname(fullPath);

  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }

  fs.writeFileSync(fullPath, content.trim(), 'utf8');
  console.log("✅ File Terbuat: " + filePath);
});

// 3. Jalankan Instalasi Package secara Otomatis
console.log("\n📦 Mengunduh dan menginstal paket dependensi node_modules (npm install)...");
try {
  execSync('npm install', { stdio: 'inherit' });
  console.log("\n🚀 Struktur Berhasil Di-generate & Dependensi Berhasil Diinstal!");
  console.log("\n👉 Langkah berikutnya, jalankan perintah ini untuk memulai server lokal:");
  console.log("   \x1b[32mnpm run dev\x1b[0m\n");
} catch (error) {
  console.error("❌ Terjadi kesalahan saat menjalankan 'npm install':", error);
}
"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { db } from "@/lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { 
  Wrench, ShoppingBag, MapPin, Clock, 
  Phone, ChevronRight, FolderHeart, Instagram,
  Flame, ShieldCheck, Loader2
} from "lucide-react";

// Fallback Data Rintisan Awal (Otomatis menyala jika database koleksi banners lo kosong murni)
const FALLBACK_SLIDES = [
  {
    title: "Premium Quality",
    description: "Solusi kustomisasi komponen motor matic premium. Presisi tinggi, material tangguh, dan pengerjaan langsung oleh mekanik berpengalaman.",
    imageUrl: "/oprek-project.png"
  },
  {
    title: "High Performance",
    description: "Upgrade visual & fungsionalitas motor matic bongsor lo dengan kit bolt-on kustom. Dirancang khusus tahan angin dan benturan keras.",
    imageUrl: "/oprek-project.png"
  }
];

export default function LandingPage() {
  const router = useRouter();

  // --- STATES FOR REALTIME UNIFIED SLIDER ---
  const [liveBanners, setLiveBanners] = useState<any[]>([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const [loadingBanners, setLoadingBanners] = useState(true);

  // Sync Data Banner dari Firestore secara real-time
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "banners"), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setLiveBanners(data.sort((a: any, b: any) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()));
      setLoadingBanners(false);
    }, () => {
      setLoadingBanners(false);
    });
    return () => unsub();
  }, []);

  // Menentukan sumber slide aktif (Live Firestore atau Fallback Static)
  const activeSlides = liveBanners.length > 0 ? liveBanners : FALLBACK_SLIDES;

  // Interval Engine: Memutar slide (Wording + Image) menjadi satu kesatuan utuh memudar
  useEffect(() => {
    if (activeSlides.length <= 1) return;

    const slideInterval = setInterval(() => {
      setIsFading(true);
      setTimeout(() => {
        setCurrentSlide((prev) => (prev === activeSlides.length - 1 ? 0 : prev + 1));
        setIsFading(false);
      }, 300); // Fading out effect buffer
    }, 5000); // Durasi stay slide total 5 detik

    return () => clearInterval(slideInterval);
  }, [activeSlides]);

  // Reset indeks pengukur jika ukuran list data berubah mendadak dari admin
  useEffect(() => {
    setCurrentSlide(0);
  }, [liveBanners]);

  const handleOpenWorkshopMaps = () => {
    window.open("https://www.google.com/maps/place/Oprek+Projek/@-7.0856812,107.8594918,12.99z/data=!4m6!3m5!1s0x2e68b7dc7cf30b49:0xc6f11b021b01a71d!8m2!3d-7.0857622!4d107.8846292!16s%2Fg%2F11lwhc93tf?entry=ttu&g_ep=EgoyMDI2MDYxMC4wIKXMDSoASAFQAw%3D%3D", "_blank");
  };

  const handleOpenWhatsApp = () => {
    const phoneNumber = "6281234567890"; 
    const message = encodeURIComponent("Halo Admin Oprek Projek, saya mau tanya seputar kustomisasi part motor matic.");
    window.open(`https://wa.me/${phoneNumber}?text=${message}`, "_blank");
  };

  const handleOpenInstagram = () => {
    window.open("https://instagram.com/oprekprojek", "_blank"); 
  };

  // NEW FEATURE: Fungsi integrasi tautan marketplace Shopee Oprek Projek
  const handleOpenShopee = () => {
    window.open("https://shopee.co.id/jeyyoprek?originalCategoryId=11043764#product_list", "_blank");
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-[#FF5A1F]/30 selection:text-white relative overflow-x-hidden">
      
      {/* IMPROVEMENT 2: Background Glow Ambient Khas Custom Garage */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-[500px] bg-radial-gradient from-[#FF5A1F]/5 to-transparent pointer-events-none blur-3xl z-0" />

      {/* 1. HERO BANNER SECTION */}
      <div className="relative max-w-4xl mx-auto pt-8 px-4 z-10">
        {/* IMPROVEMENT 2: Glassmorphism Card dengan border super tipis */}
        <div className="relative overflow-hidden bg-[#171717]/80 backdrop-blur-md border border-white/[0.04] rounded-[32px] p-6 sm:p-10 shadow-[0_0_30px_rgba(0,0,0,0.8)] flex flex-col gap-6">
          <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-[#FF5A1F]/10 to-transparent rounded-full blur-3xl pointer-events-none" />
          
          <div className="space-y-4 w-full">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#FF5A1F]/10 border border-[#FF5A1F]/20 rounded-full text-[10px] font-black uppercase tracking-widest text-[#FF5A1F]">
              <Wrench className="w-3 h-3" /> Modification Garage v1.0
            </span>
            
            {/* HANDLING TRANSTRITION CONTAINER */}
            <div className={`transition-all duration-700 transform ${isFading ? "opacity-0 scale-[0.995] filter blur-sm" : "opacity-100 scale-100 filter blur-none"} space-y-4`}>
              
              {/* IMAGE SLIDE CONTAINER RESPONSIVE */}
              <div className="w-full max-w-[260px] mx-auto sm:mx-0 flex items-center justify-center sm:justify-start min-h-[60px]">
                {loadingBanners ? (
                  <div className="w-10 h-10 flex items-center justify-center"><Loader2 className="w-4 h-4 animate-spin text-neutral-600" /></div>
                ) : (
                  <img 
                    src={activeSlides[currentSlide]?.imageUrl}
                    alt="Oprek Project Dynamic Banner Visual"
                    className="w-full h-auto max-h-[100px] object-contain sm:object-left"
                  />
                )}
              </div>

              {/* WORDING SLIDE CONTAINER */}
              <div className="min-h-[75px] sm:min-h-[55px] flex flex-col justify-center">
                <div className="space-y-1.5">
                  <span className="text-[9px] font-mono tracking-[0.2em] uppercase text-[#FF5A1F] font-black flex items-center justify-center sm:justify-start gap-1">
                    <span>•</span> {activeSlides[currentSlide]?.title}
                  </span>
                  <p className="text-xs sm:text-sm text-[#A1A1AA] max-w-2xl leading-relaxed">
                    {activeSlides[currentSlide]?.description}
                  </p>
                </div>
              </div>

            </div>

            {/* IMPROVEMENT 2: Active Dots Indicator dengan Orange Glow Effect */}
            {activeSlides.length > 1 && (
              <div className="flex items-center justify-center sm:justify-start gap-1.5 pt-1">
                {activeSlides.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      if (currentSlide === idx) return;
                      setIsFading(true);
                      setTimeout(() => {
                        setCurrentSlide(idx);
                        setIsFading(false);
                      }, 200);
                    }}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      currentSlide === idx 
                        ? "bg-[#FF5A1F] w-6 shadow-[0_0_10px_#FF5A1F]" 
                        : "bg-neutral-800 w-1.5 hover:bg-neutral-600"
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* IMPROVEMENT 1: Re-layout letak tombol aksi berada simetris di bawah teks */}
          <div className="flex flex-col sm:flex-row gap-3 w-full border-t border-white/[0.02] pt-4 mt-2">
            <button 
              onClick={() => router.push("/portfolio")}
              className="px-6 py-3.5 bg-[#1F1F1F] hover:bg-[#2A2A2A] text-white border border-[#333] text-xs font-black uppercase tracking-wider rounded-xl transition duration-200 flex items-center justify-center gap-2 sm:w-auto"
            >
              <FolderHeart className="w-4 h-4 text-[#FF5A1F]" /> Showcase
            </button>
            <button 
              onClick={() => {
                const element = document.getElementById("catalog-section");
                element?.scrollIntoView({ behavior: "smooth" });
              }}
              className="px-6 py-3.5 bg-[#FF5A1F] hover:bg-[#E04E1A] text-white text-xs font-black uppercase tracking-wider rounded-xl transition duration-200 shadow-md shadow-[#FF5A1F]/10 hover:shadow-[#FF5A1F]/30 flex items-center justify-center gap-1 sm:w-auto"
            >
              Gas Belanja <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 2. WORKSHOP HQ INFORMATION SECTION */}
      <div className="max-w-4xl mx-auto mt-6 px-4 z-10 relative">
        {/* IMPROVEMENT 2: Glassmorphic Card untuk Area Informasi Workshop */}
        <div className="bg-[#171717]/80 backdrop-blur-md border border-white/[0.04] p-6 rounded-[28px] space-y-5 shadow-[0_0_25px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/[0.04]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 bg-[#FF5A1F]/10 border border-[#FF5A1F]/20 rounded-xl flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-[#FF5A1F]" />
              </div>
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-white">Workshop HQ Location</h2>
                <p className="text-[11px] text-neutral-400 mt-0.5">Oprek Projek Garage & Modifikasi Studio</p>
              </div>
            </div>
            <span className="self-start sm:self-center text-[9px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2.5 py-1 rounded-md uppercase tracking-wider">
              Open Studio
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-xs font-bold text-neutral-300">Alamat Lengkap Workshop:</p>
            <p className="text-xs text-[#A1A1AA] leading-relaxed font-sans">
              Jl. Mandalawangi, Hegarsari, Kec. Kadungora, Kabupaten Garut, Jawa Barat 44153
            </p>
          </div>

          {/* 🛠️ IMPROVEMENT 3: GRID-SYMMETRY Sasis Kokoh (Ditambah tombol Shopee interaktif) */}
          <div className="grid grid-cols-1 gap-4 pt-1 text-[11px] font-mono">
            
            {/* Box Atas: Jam Operasional */}
            <div className="flex items-center gap-2.5 bg-black/40 border border-white/[0.03] p-3.5 rounded-xl text-neutral-300">
              <Clock className="w-4 h-4 text-[#FF5A1F] shrink-0" />
              <span>Jam Operasional: 09:00 - 18:00 WIB</span>
            </div>
            
            {/* IMPROVEMENT: Susunan Tiga Tombol Utama Pintasan Komersial & Sosial Media */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* WhatsApp Call-to-Action */}
              <button 
                type="button"
                onClick={handleOpenWhatsApp}
                className="flex items-center justify-between bg-black/40 border border-white/[0.03] hover:border-[#25D366]/30 px-4 py-3 rounded-xl text-neutral-300 group transition duration-200 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#25D366] group-hover:scale-110 transition shrink-0" />
                  <span className="font-bold text-[10px] uppercase tracking-wide group-hover:text-[#25D366] transition">WhatsApp</span>
                </div>
                <ChevronRight className="w-3 h-3 text-neutral-600 group-hover:text-white transition" />
              </button>

              {/* Instagram Channel */}
              <button 
                type="button"
                onClick={handleOpenInstagram}
                className="flex items-center justify-between bg-black/40 border border-white/[0.03] hover:border-[#E1306C]/30 px-4 py-3 rounded-xl text-neutral-300 group transition duration-200 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Instagram className="w-4 h-4 text-[#E1306C] group-hover:scale-110 transition shrink-0" />
                  <span className="font-bold text-[10px] uppercase tracking-wide group-hover:text-[#E1306C] transition">Instagram</span>
                </div>
                <ChevronRight className="w-3 h-3 text-neutral-600 group-hover:text-white transition" />
              </button>

              {/* NEW MARKETPLACE: Shopee Official Store Link */}
              <button 
                type="button"
                onClick={handleOpenShopee}
                className="flex items-center justify-between bg-black/40 border border-white/[0.03] hover:border-[#EE4D2D]/30 px-4 py-3 rounded-xl text-neutral-300 group transition duration-200 text-left"
              >
                <div className="flex items-center gap-2.5">
                  <ShoppingBag className="w-4 h-4 text-[#EE4D2D] group-hover:scale-110 transition shrink-0" />
                  <span className="font-bold text-[10px] uppercase tracking-wide group-hover:text-[#EE4D2D] transition">Shopee Store</span>
                </div>
                <ChevronRight className="w-3 h-3 text-neutral-600 group-hover:text-white transition" />
              </button>
            </div>

          </div>

          <button 
            onClick={handleOpenWorkshopMaps}
            className="w-full py-4 bg-white hover:bg-neutral-200 text-black font-black uppercase text-xs tracking-widest rounded-xl transition duration-300 flex items-center justify-center gap-2 shadow-xl shadow-black/40"
          >
            <MapPin className="w-4 h-4 text-[#FF5A1F]" /> Petunjuk Arah via Google Maps
          </button>
        </div>
      </div>

      {/* 3. COMPONENTS CATALOG LOOP SECTION */}
      <div id="catalog-section" className="max-w-4xl mx-auto mt-8 px-4 pb-24 space-y-4 z-10 relative">
        <h3 className="text-xs font-black uppercase tracking-widest text-neutral-400 flex items-center gap-1.5 px-1">
          <ShoppingBag className="w-4 h-4 text-[#FF5A1F]" /> Available Components Catalog
        </h3>
        
        <div className="bg-[#171717]/60 border border-white/[0.03] rounded-[24px] p-8 text-center border-dashed border-neutral-800 backdrop-blur-sm">
          <p className="text-xs text-neutral-400">Daftar komponen kustom lo me-looping aman di bawah ini...</p>
        </div>
      </div>

    </div>
  );
}
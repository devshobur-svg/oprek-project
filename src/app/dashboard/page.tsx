"use client";

import React from "react";
import { useAuth } from "@/context/auth-context";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { useRouter } from "next/navigation";
import { 
  User, Mail, Calendar, Bike, ShoppingBag, 
  LogOut, Wrench, ShieldCheck, ChevronRight, Gauge,
  MapPin, Clock, Phone, Award
} from "lucide-react";

export default function CustomerDashboardPage() {
  const { userData, loading } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    if (confirm("Apakah lo pengen keluar dari Cockpit Oprek Projek?")) {
      await signOut(auth);
      router.push("/login");
    }
  };

  // Fungsi navigasi menuju titik lokasi fisik workshop Oprek Projek
  const handleOpenWorkshopMaps = () => {
    window.open("https://www.google.com/maps/place/Oprek+Projek/@-7.0856812,107.8594918,12.99z/data=!4m6!3m5!1s0x2e68b7dc7cf30b49:0xc6f11b021b01a71d!8m2!3d-7.0857622!4d107.8846292!16s%2Fg%2F11lwhc93tf?entry=ttu&g_ep=EgoyMDI2MDYxMC4wIKXMDSoASAFQAw%3D%3D", "_blank"); 
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-2 text-[#A1A1AA]">
        <Gauge className="w-8 h-8 animate-spin text-[#FF5A1F]" />
        <p className="text-xs font-mono uppercase tracking-widest font-bold">Booting Rider Engine Dashboard...</p>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 text-center">
        <p className="text-sm text-[#A1A1AA]">Sesi balap lo belum terdaftar. Silakan masuk terlebih dahulu.</p>
        <button 
          onClick={() => router.push("/login")}
          className="px-6 py-2.5 bg-[#FF5A1F] text-white text-xs font-bold uppercase tracking-wider rounded-xl"
        >
          Gas Login
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto pt-4 pb-24 px-4 space-y-6 font-sans">
      
      {/* 1. RIDER LICENSE BANNER (PROFILE IDENTITY) */}
      <div className="relative overflow-hidden bg-[#171717] border border-[#222222] rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row items-center sm:items-start gap-6">
        <div className="absolute top-0 right-0 w-32 h-32 bg-radial-gradient from-[#FF5A1F]/10 to-transparent pointer-events-none" />
        
        <div className="relative w-20 h-20 bg-black rounded-2xl border border-[#333] flex items-center justify-center group shrink-0">
          <User className="w-10 h-10 text-[#FF5A1F] drop-shadow-[0_0_10px_rgba(255,90,31,0.4)]" />
          <span className="absolute -bottom-2 bg-black border border-[#222] text-[#FF5A1F] text-[8px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider">
            {userData.role || "Rider"}
          </span>
        </div>

        <div className="flex-1 text-center sm:text-left space-y-3">
          <div>
            <h1 className="text-xl font-black uppercase tracking-tight text-white">
              {userData.displayName || "Anonymous Rider"}
            </h1>
            <p className="text-xs text-[#A1A1AA] flex items-center justify-center sm:justify-start gap-1.5 mt-1">
              <Mail className="w-3.5 h-3.5 text-neutral-600" /> {userData.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-[11px] text-neutral-400 pt-1 border-t border-[#222]">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-[#FF5A1F]" /> Joined: {userData.createdAt ? new Date(userData.createdAt).toLocaleDateString("id-ID", { year: 'numeric', month: 'short' }) : "Recently"}
            </span>
            <span className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-blue-500" /> Status: Verified Member
            </span>
          </div>
        </div>

        <button 
          onClick={handleLogout}
          className="sm:absolute bottom-6 right-6 flex items-center gap-1.5 px-4 py-2 bg-black border border-[#222] hover:border-red-500/30 text-neutral-400 hover:text-red-500 text-xs font-bold rounded-xl transition duration-200"
        >
          <LogOut className="w-3.5 h-3.5" /> Out
        </button>
      </div>

      {/* 2. DETAILED INFORMATION SECTIONS (GARAGE & WORKSHOP MAPS CARD) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* VIRTUAL GARAGE FLEET CONTROL */}
        <div className="bg-[#171717] border border-[#222222] p-5 rounded-[24px] space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h3 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-1.5">
              <Bike className="w-4 h-4 text-[#FF5A1F]" /> My Garage Fleet
            </h3>
            <p className="text-[11px] text-[#A1A1AA] leading-relaxed">Basis data model motor lo digunakan oleh sistem mekanik untuk memfilter kesesuaian part modifikasi secara instan.</p>
          </div>
          
          <div className="bg-black border border-[#222] rounded-xl p-4 text-center space-y-2 mt-2">
            <div className="w-10 h-10 bg-[#FF5A1F]/5 rounded-lg border border-[#FF5A1F]/10 flex items-center justify-center mx-auto">
              <Wrench className="w-5 h-5 text-[#FF5A1F]" />
            </div>
            <div>
              <p className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider">Primary Fleet</p>
              <p className="text-sm font-black text-white mt-0.5 uppercase">{userData.bikeModel || "YAMAHA NMAX"}</p>
            </div>
          </div>
        </div>

        {/* WORKSHOP PHYSICAL LOCATION & MAPS LINK (DITAMBAHKAN DI SINI, BRO!) */}
        <div className="bg-[#171717] border border-[#222222] p-5 rounded-[24px] space-y-4 flex flex-col justify-between md:col-span-2">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#FF5A1F]" /> Workshop HQ Location
              </h3>
              <span className="text-[8px] font-black bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 rounded-md uppercase tracking-wider">Open Studio</span>
            </div>
            
            <p className="text-xs font-bold text-white leading-snug">Oprek Projek Garage & Modifikasi Studio</p>
            <p className="text-[11px] text-[#A1A1AA] leading-relaxed font-sans">Jl. Raya Bintaro No. 42, Bintaro Jaya Sektor 3, Tangerang Selatan, Banten, Indonesia (Dekat Stasiun Pondok Ranji / Bintaro Plaza).</p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2 text-[10px] font-mono border-t border-[#222]">
            <div className="flex items-center gap-2 text-neutral-400">
              <Clock className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0" />
              <span>09:00 - 18:00 WIB</span>
            </div>
            <div className="flex items-center gap-2 text-neutral-400">
              <Phone className="w-3.5 h-3.5 text-[#FF5A1F] shrink-0" />
              <span>+62 812-3456-7890</span>
            </div>
          </div>

          <button 
            onClick={handleOpenWorkshopMaps}
            className="w-full mt-2 py-3 bg-white text-black font-black uppercase text-[10px] tracking-widest rounded-xl hover:bg-[#FF5A1F] hover:text-white transition duration-300 flex items-center justify-center gap-2 shadow-xl shadow-black/40"
          >
            <MapPin className="w-3.5 h-3.5" /> Navigate via Google Maps
          </button>
        </div>

      </div>

      {/* 3. TRANS-HISTORY & MARKETPLACE LOYALTY MILEAGE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* RIDER POINTS TRACKER SLOT */}
        <div className="bg-[#171717] border border-[#222222] p-5 rounded-[24px] space-y-4 flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#FF5A1F]" /> Rider Mileage Points
            </h3>
            <p className="text-[11px] text-[#A1A1AA] leading-relaxed">Kumpulkan poin loyalitas dari setiap transaksi pembelian suku cadang kustom dan tukarkan dengan diskon mekanik.</p>
          </div>

          <div className="p-3 bg-black/40 border border-[#222] rounded-xl flex items-center justify-between">
            <span className="text-[10px] font-bold text-neutral-500 uppercase">Active Points Balance</span>
            <span className="text-base font-black text-[#FF5A1F] tracking-tight">{userData.points || 0} PTS</span>
          </div>
        </div>

        {/* COMMERSIAL MODIFICATION MANIFEST LIST */}
        <div className="bg-[#171717] border border-[#222222] p-5 rounded-[24px] space-y-4 md:col-span-2">
          <div className="flex justify-between items-center">
            <h3 className="text-xs font-black uppercase tracking-widest text-white flex items-center gap-1.5">
              <ShoppingBag className="w-4 h-4 text-[#FF5A1F]" /> Active Modification Manifest
            </h3>
            <span className="text-[9px] font-mono bg-black border border-[#222] text-neutral-500 px-2 py-0.5 rounded-md font-bold">0 Items</span>
          </div>

          <div className="border border-dashed border-[#222] rounded-xl py-10 text-center bg-black/10 space-y-2">
            <ShoppingBag className="w-6 h-6 text-neutral-800 mx-auto" />
            <div>
              <p className="text-xs font-bold text-white uppercase tracking-wide">Belum Ada Transaksi</p>
              <p className="text-[11px] text-[#A1A1AA] max-w-xs mx-auto mt-0.5">Semua riwayat checkout part komersial dan antrean rakitan modifikasi lo akan tercantum di sini.</p>
            </div>
            <div className="pt-1">
              <button 
                onClick={() => router.push("/products")}
                className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-[#FF5A1F] bg-[#FF5A1F]/5 border border-[#FF5A1F]/10 px-3 py-1.5 rounded-lg hover:bg-[#FF5A1F] hover:text-white transition duration-200"
              >
                Gas Belanja Part <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
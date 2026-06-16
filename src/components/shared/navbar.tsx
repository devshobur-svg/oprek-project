"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/auth-context";
import { auth } from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { Sliders, ShieldAlert, LogOut, User, Loader2 } from "lucide-react";

export default function Navbar() {
  const { userData, user, loading } = useAuth();
  const [mounted, setMounted] = useState(false);

  // Memaksa komponen sinkron setelah siklus hidup hidrasi client-side selesai sepenuhnya
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLogout = async () => {
    if (confirm("Apakah lo yakin ingin keluar dari jaringan sistem garage?")) {
      await signOut(auth);
      window.location.href = "/login";
    }
  };

  // Kalkulasi penentuan role dan nama menggunakan fallback objek autentikasi dasar
  const currentRole = userData?.role || (user ? "customer" : null);
  const displayName = userData?.displayName || user?.displayName || user?.email?.split("@")[0] || "Rider";

  return (
    <header className="w-full bg-[#0A0A0A] border-b border-[#222222] sticky top-0 z-50">
      <div className="max-w-[1440px] mx-auto px-6 h-20 flex items-center justify-between">
        {/* BRAND LOGO */}
        <Link href="/" className="font-bold text-xl tracking-widest text-white font-display">
          OPREK <span className="text-[#FF5A1F]">PROJEK</span>
        </Link>
        
        {/* DESKTOP NAVIGATION LINKS */}
        <nav className="hidden md:flex items-center gap-8 text-xs font-bold uppercase tracking-widest text-[#A1A1AA]">
          <Link href="/products" className="hover:text-white transition">Shop</Link>
          <Link href="/builder" className="hover:text-white transition text-[#FF5A1F]">Custom Configurator</Link>
          <Link href="/portfolio" className="hover:text-white transition">Portfolio</Link>
          <Link href="/tracking" className="hover:text-white transition">Track Build</Link>
          
          {/* SECURE GERBANG PANEL ADMIN */}
          {mounted && currentRole === "admin" && (
            <Link 
              href="/dashboard/admin" 
              className="text-amber-500 hover:text-amber-400 font-bold flex items-center gap-1.5 border border-amber-500/30 bg-amber-500/5 px-2.5 py-1 rounded-md transition animate-pulse"
            >
              <ShieldAlert className="w-3.5 h-3.5" /> Admin Panel
            </Link>
          )}
        </nav>
        
        {/* WORKSPACE PROFILE ACTIONS */}
        <div className="flex items-center gap-4">
          <Link 
            href="/builder" 
            className="hidden sm:flex border border-[#FF5A1F] text-[#FF5A1F] px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider hover:bg-[#FF5A1F] hover:text-white transition items-center gap-2"
          >
            <Sliders className="w-4 h-4" /> Build
          </Link>

          {/* DYNAMIC PROFILE AUTH LOGIC */}
          {!mounted || loading ? (
            // Tampilan loading statis aman dari tabrakan hidrasi server
            <div className="p-2 text-[#A1A1AA]">
              <Loader2 className="w-4 h-4 animate-spin text-[#FF5A1F]" />
            </div>
          ) : user ? (
            // Tampilan jika user sukses terdeteksi login di Client browser
            <div className="flex items-center gap-3 border-l border-[#222222] pl-4">
              <div className="text-right hidden sm:block">
                <p className="text-white text-xs font-bold truncate max-w-[120px]">
                  {displayName}
                </p>
                <span className={`text-[9px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded block mt-0.5 ${
                  currentRole === "admin" 
                    ? "bg-red-500/10 text-red-500 border border-red-500/20" 
                    : "bg-blue-500/10 text-blue-500 border border-blue-500/20"
                }`}>
                  {currentRole}
                </span>
              </div>

              {/* Action Button Logout */}
              <button 
                onClick={handleLogout}
                className="p-2.5 bg-[#171717] border border-[#222222] rounded-xl hover:border-red-500/40 text-neutral-400 hover:text-red-500 transition"
                title="Sign Out Garage"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            /* Tampilan Standard Guest/Belum Login */
            <Link 
              href="/login" 
              className="px-4 py-2 bg-[#171717] border border-[#222222] text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-white/5 transition flex items-center gap-2"
            >
              <User className="w-3.5 h-3.5" /> Sign In
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
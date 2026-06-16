"use client";

import React from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/context/auth-context";
import { Home, ShoppingBag, Sliders, FolderKanban, ShieldAlert, User, LogIn } from "lucide-react";

export default function BottomNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { userData, user } = useAuth();

  // Mapping Navigasi Cockpit dengan proteksi fallback route anti-404
  const navItems = [
    { label: "Garage", icon: Home, path: "/" },
    { label: "Shop", icon: ShoppingBag, path: "/products" },
    { label: "Builder", icon: Sliders, path: "/builder", isCenter: true },
    { label: "Showcase", icon: FolderKanban, path: "/portfolio" },
    { 
      // Jika admin masuk ke Command Center, jika customer masuk ke dashboard profile, jika belum login ke halaman login
      label: !user ? "Login" : (userData?.role === "admin" ? "Command" : "Account"), 
      icon: !user ? LogIn : (userData?.role === "admin" ? "ShieldAlert" : "User"), 
      path: !user ? "/login" : (userData?.role === "admin" ? "/dashboard/admin" : "/dashboard") 
    },
  ];

  return (
    <div className="fixed bottom-5 left-0 right-0 z-50 mx-auto max-w-md px-4 sm:hidden">
      {/* COCKPIT WRAPPER */}
      <div className="relative flex items-center justify-between rounded-2xl border border-neutral-800 bg-black/80 px-4 py-2.5 shadow-2xl shadow-black/80 backdrop-blur-xl">
        
        {/* RPM NEON BORDER GLOW */}
        <div className="absolute top-0 left-1/2 h-[1px] w-1/2 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#FF5A1F] to-transparent opacity-70" />

        {navItems.map((item, index) => {
          // Dynamic Icon Resolver karena kita passing string key conditional buat tombol profile
          let Icon = item.icon as React.ComponentType<any>;
          if (item.icon === "ShieldAlert") Icon = ShieldAlert;
          if (item.icon === "User") Icon = User;
          
          const isActive = pathname === item.path;

          if (item.isCenter) {
            /* THE NITRO TRIGGER: Tombol Tengah Builder */
            return (
              <div key={index} className="relative -top-6 flex flex-col items-center">
                <button
                  onClick={() => router.push(item.path)}
                  className={`group relative flex h-14 w-14 items-center justify-center rounded-full border-2 transition-all duration-300 active:scale-90 ${
                    isActive 
                      ? "border-white bg-[#FF5A1F] text-white shadow-lg shadow-[#FF5A1F]/50" 
                      : "border-neutral-800 bg-[#171717] text-[#A1A1AA] hover:text-[#FF5A1F] border-t-[#FF5A1F]/40"
                  }`}
                >
                  {isActive && (
                    <span className="absolute inset-0 animate-ping rounded-full bg-[#FF5A1F] opacity-20" />
                  )}
                  <Icon className={`h-6 w-6 transition-transform duration-300 group-hover:rotate-45 ${isActive ? "text-white" : "text-neutral-400 group-hover:text-[#FF5A1F]"}`} />
                </button>
                <span className={`mt-1 font-mono text-[9px] font-black uppercase tracking-widest transition-colors ${isActive ? "text-[#FF5A1F]" : "text-neutral-600"}`}>
                  {item.label}
                </span>
              </div>
            );
          }

          /* MENU DIGITAL SWITCHES */
          return (
            <button
              key={index}
              onClick={() => router.push(item.path)}
              className="group flex flex-col items-center justify-center px-3 py-1 transition-all duration-200 active:scale-95"
            >
              <div className="relative flex flex-col items-center">
                <Icon 
                  className={`h-5 w-5 transition-all duration-300 ${
                    isActive 
                      ? "text-[#FF5A1F] drop-shadow-[0_0_8px_rgba(255,90,31,0.5)] scale-110" 
                      : "text-neutral-500 group-hover:text-neutral-300"
                  }`} 
                />
                
                {/* Indikator Lampu RPM Gear Shift */}
                <span 
                  className={`mt-1.5 h-1 w-1 rounded-full transition-all duration-300 ${
                    isActive ? "w-4 bg-[#FF5A1F] shadow-[0_0_6px_#FF5A1F]" : "w-0 bg-transparent"
                  }`} 
                />
              </div>
              <span 
                className={`mt-0.5 font-sans text-[9px] font-bold tracking-tight transition-colors ${
                  isActive ? "text-white" : "text-neutral-500 group-hover:text-neutral-400"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
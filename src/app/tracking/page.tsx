"use client";

import React, { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/auth-context";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { 
  Wrench, 
  Package, 
  Cpu, 
  ShieldCheck, 
  Truck, 
  CheckCircle2, 
  Loader2, 
  Clock, 
  MapPin, 
  ChevronRight 
} from "lucide-react";

// Struktur data konstan status lini masa perakitan di workshop Garut
const TRACKING_STEPS = [
  { status: "Order Confirmed", label: "Ledger Confirmed", desc: "Manifes modifikasi berhasil dicatat ke dalam jaringan database.", icon: ShieldCheck },
  { status: "Preparing Parts", label: "Component Sourcing", desc: "Pengumpulan kit performa dan part estetik dari sistem inventory.", icon: Package },
  { status: "Machining & Installation", label: "Garut Live Engineering", desc: "Proses pemesinan, perakitan, dan instalasi mekanik di workshop Garut.", icon: Wrench },
  { status: "Quality Control", label: "Vector & Dyno Inspection", desc: "Pengujian kalibrasi, inspeksi presisi tinggi, dan pengetesan ketahanan build.", icon: Cpu },
  { status: "In Transit", label: "Insured Logistics", desc: "Paket motor dialihkan ke kurir logistik berasuransi menuju titik koordinat Anda.", icon: Truck },
  { status: "Delivered", label: "Build Delivered", desc: "Proses modifikasi selesai. Unit kendaraan terverifikasi mendarat di garasi Anda.", icon: CheckCircle2 },
];

export default function TrackingPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [activeOrder, setActiveOrder] = useState<any>(null);
  const [loadingOrder, setLoadingOrder] = useState(true);

  // Proteksi Halaman & Fetching Real-time Order Terakhir via Client-Side Sort
  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login");
      return;
    }

    const ordersRef = collection(db, "orders");
    
    // Query dasar yang aman dari isu Firebase Composite Index Link
    const q = query(
      ordersRef,
      where("userId", "==", user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        // Ambil seluruh dokumen pesanan terdaftar atas nama UID user aktif
        const allOrders = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));

        // Melakukan pengurutan manual berdasarkan timestamp (createdAt) terbaru di client-side
        allOrders.sort((a: any, b: any) => {
          const timeA = a.createdAt?.seconds || 0;
          const timeB = b.createdAt?.seconds || 0;
          return timeB - timeA;
        });

        // Kunci dokumen index ke-0 sebagai manifest data proyek paling baru
        setActiveOrder(allOrders[0]);
      } else {
        setActiveOrder(null);
      }
      setLoadingOrder(false);
    }, (error) => {
      console.error("Gagal sinkronisasi live tracking:", error);
      setLoadingOrder(false);
    });

    return () => unsubscribe();
  }, [user, authLoading, router]);

  const formatIDR = (num: number) => "Rp " + (num?.toLocaleString("id-ID") || "0");

  if (authLoading || loadingOrder) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-[#A1A1AA]">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF5A1F]" />
        <p className="text-xs uppercase tracking-widest font-bold font-mono">Synchronizing Live Garage Stream...</p>
      </div>
    );
  }

  if (!activeOrder) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6 border border-dashed border-[#222222] rounded-[24px] max-w-2xl mx-auto my-12 bg-[#111111]">
        <Wrench className="w-12 h-12 text-neutral-600 mb-4 animate-bounce" />
        <h3 className="text-lg font-bold text-white uppercase tracking-wider font-display">Belum Ada Proyek Aktif</h3>
        <p className="text-sm text-[#A1A1AA] max-w-md mt-2 font-sans">
          Garasi digital Anda masih kosong. Silakan masuk ke panel Builder untuk merancang arsitektur kustom motor Anda sekarang.
        </p>
        <button 
          onClick={() => router.push("/builder")}
          className="mt-6 px-6 py-3 bg-[#FF5A1F] text-white text-xs font-bold uppercase tracking-widest rounded-xl hover:bg-[#e04f1a] transition"
        >
          Buka Engine Builder
        </button>
      </div>
    );
  }

  // Mengalkulasi posisi index array untuk menyalakan node progress bar warna oranye
  const currentStepIndex = TRACKING_STEPS.findIndex(step => step.status === activeOrder.status);

  return (
    <div className="pt-4 pb-24 space-y-8 max-w-6xl mx-auto">
      {/* Header Info Ringkas Proyek */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-[#171717] p-6 rounded-[20px] border border-[#222222]">
        <div>
          <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-[#FF5A1F] font-mono">
            <span className="w-2 h-2 rounded-full bg-[#25D366] animate-ping" />
            Live Build Matrix Node
          </div>
          <h1 className="text-xl md:text-2xl font-black text-white uppercase tracking-wider font-display mt-1">
            Tracking Project: {activeOrder.bikeModel}
          </h1>
          <p className="text-xs text-neutral-500 font-mono mt-1">Order UUID: {activeOrder.id}</p>
        </div>
        <div className="text-left md:text-right">
          <p className="text-xs text-[#A1A1AA] font-sans">Engineering Style Theme</p>
          <span className="inline-block px-3 py-1 bg-[#FF5A1F]/10 border border-[#FF5A1F]/30 text-[#FF5A1F] text-xs font-bold uppercase tracking-wider rounded-md mt-1 font-sans">
            {activeOrder.styleTheme}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* PANEL KIRI: VISUAL TIMELINE PROGRESSION LINE */}
        <div className="lg:col-span-2 bg-[#171717] border border-[#222222] p-6 md:p-8 rounded-[24px] space-y-8">
          <h2 className="text-base font-bold uppercase tracking-wider text-white border-b border-[#222222] pb-4 font-display">
            Assembly Line Progression
          </h2>

          <div className="relative pl-6 md:pl-8 space-y-8 before:absolute before:left-[15px] md:before:left-[19px] before:top-2 before:bottom-2 before:w-[2px] before:bg-[#222222]">
            {TRACKING_STEPS.map((stepItem, idx) => {
              const StepIcon = stepItem.icon;
              const isCompleted = idx < currentStepIndex;
              const isActive = idx === currentStepIndex;

              return (
                <motion.div 
                  key={stepItem.status}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="relative flex gap-4 md:gap-6 items-start"
                >
                  {/* Indikator Bulatan Node */}
                  <div className={`absolute -left-[23px] md:-left-[27px] w-8 h-8 md:w-10 md:h-10 rounded-full border flex items-center justify-center transition-all z-10 ${
                    isCompleted ? "bg-[#FF5A1F] border-[#FF5A1F] text-white shadow-[0_0_15px_rgba(255,90,31,0.4)]" :
                    isActive ? "bg-[#111111] border-[#FF5A1F] text-[#FF5A1F] scale-110 shadow-[0_0_20px_rgba(255,90,31,0.2)]" :
                    "bg-[#171717] border-[#222222] text-neutral-600"
                  }`}>
                    {isActive && !isCompleted ? (
                      <Loader2 className="w-4 h-4 md:w-5 md:h-5 animate-spin" />
                    ) : (
                      <StepIcon className="w-4 h-4 md:w-5 md:h-5" />
                    )}
                  </div>

                  {/* Isian Deskripsi Fase Perakitan */}
                  <div className={`flex-1 p-4 rounded-xl border transition ${
                    isActive ? "bg-white/[0.02] border-[#FF5A1F]/30" : "border-transparent"
                  }`}>
                    <h4 className={`text-sm font-bold uppercase tracking-wider font-sans ${
                      isCompleted ? "text-[#A1A1AA]" :
                      isActive ? "text-white" : "text-neutral-500"
                    }`}>
                      {stepItem.label}
                    </h4>
                    <p className={`text-xs mt-1 font-sans leading-relaxed ${
                      isActive ? "text-[#A1A1AA]" : "text-neutral-600"
                    }`}>
                      {stepItem.desc}
                    </p>
                    
                    {isActive && (
                      <div className="mt-3 flex items-center gap-1.5 text-[10px] text-[#FF5A1F] font-mono uppercase tracking-widest font-bold">
                        <Clock className="w-3 h-3" /> Active Phase Pipeline
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* PANEL KANAN: SPESIFIKASI DAN DAFTAR BIAYA HARDWARE */}
        <div className="space-y-6">
          {/* Alamat Workshop Pusat */}
          <div className="bg-[#171717] border border-[#222222] p-6 rounded-[24px] space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-widest text-[#A1A1AA] font-sans flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#FF5A1F]" /> Central Engineering Hub
            </h3>
            <div className="space-y-1 font-sans">
              <p className="text-sm font-bold text-white">Garut Workshop Alpha</p>
              <p className="text-xs text-[#A1A1AA] leading-relaxed">
                Jalan Guntur No. 42, Kotakulon, Kec. Garut Kota, Kabupaten Garut, Jawa Barat 44112
              </p>
            </div>
          </div>

          {/* Rincian Finansial Finis Build */}
          <div className="bg-[#171717] border border-[#222222] p-6 rounded-[24px] space-y-4">
            <h3 className="text-base font-bold uppercase tracking-wider border-b border-[#222222] pb-3 font-display text-white">
              Locked Hardware Spec
            </h3>
            
            <div className="space-y-3">
              {activeOrder.parts?.map((part: any, i: number) => (
                <div key={i} className="flex justify-between items-center text-xs font-sans">
                  <div className="flex items-center gap-2">
                    <ChevronRight className="w-3 h-3 text-[#FF5A1F]" />
                    <span className="text-white line-clamp-1">{part.name}</span>
                  </div>
                  <span className="text-neutral-500 font-mono">{formatIDR(part.price)}</span>
                </div>
              ))}
            </div>

            <hr className="border-[#222222]" />

            <div className="space-y-2 text-xs font-sans text-[#A1A1AA]">
              <div className="flex justify-between">
                <p>Engineering Subtotal</p>
                <span className="font-mono text-white">{formatIDR(activeOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <p>Garut Precision Labor</p>
                <span className="font-mono text-white">{formatIDR(activeOrder.installationCost)}</span>
              </div>
              <div className="flex justify-between">
                <p>Insured Courier Logistics</p>
                <span className="font-mono text-white">{formatIDR(activeOrder.shippingCost)}</span>
              </div>
              <div className="flex justify-between text-sm font-bold border-t border-[#222222] pt-3 text-white">
                <p>Grand Total Cost</p>
                <span className="text-[#FF5A1F] font-mono">{formatIDR(activeOrder.totalCost)}</span>
              </div>
            </div>

            <div className="pt-2">
              <div className="w-full py-3 bg-white/5 border border-[#222222] text-[#A1A1AA] text-[10px] uppercase font-bold tracking-widest rounded-xl text-center font-mono">
                🔒 Ledger State Immutable
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
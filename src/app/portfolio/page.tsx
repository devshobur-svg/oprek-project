"use client";

import React, { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { Loader2, FolderKanban, Calendar, Bike } from "lucide-react";
import { BikeModel } from "@/types";

const BIKES: (BikeModel | "ALL")[] = ["ALL", "NMAX", "AEROX", "ADV160", "PCX", "XMAX"];

export default function PortfolioGaragePage() {
  const [portfolios, setPortfolios] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBike, setSelectedBike] = useState<BikeModel | "ALL">("ALL");

  // Sync Data Portfolio secara Real-time dari Firestore
  useEffect(() => {
    const portfolioRef = collection(db, "portfolio");

    const unsubscribe = onSnapshot(portfolioRef, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Urutkan berdasarkan tanggal pembuatan (terbaru di atas) jika ada field createdAt
      items.sort((a, b) => {
        const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return dateB - dateA;
      });

      setPortfolios(items);
      setLoading(false);
    }, (error) => {
      console.error("Gagal memuat galeri portofolio:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Filter Logic berdasarkan tipe motor
  const filteredPortfolios = portfolios.filter(port => {
    return selectedBike === "ALL" || port.bikeModel === selectedBike;
  });

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-2 text-[#A1A1AA]">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF5A1F]" />
        <p className="text-xs font-mono uppercase tracking-widest font-bold">Loading Oprek Projek Garage Portfolio...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pt-6 pb-24 max-w-7xl mx-auto px-4 sm:px-6">
      {/* PORTFOLIO HERO HEADER */}
      <div className="border-b border-[#222222] pb-6 space-y-2">
        <h1 className="text-2xl font-black uppercase tracking-wider text-white font-display flex items-center gap-2">
          <FolderKanban className="w-6 h-6 text-[#FF5A1F]" /> Oprek Projek Garage Portfolio
        </h1>
        <p className="text-xs text-[#A1A1AA] font-sans">Inspirasi kustomisasi nyata. Lihat hasil garapan modifikasi eksklusif dari workshop kami.</p>
      </div>

      {/* FILTER MATRIKS MOTOR */}
      <div className="space-y-2 bg-[#171717] border border-[#222222] p-4 rounded-2xl text-xs font-sans">
        <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA] flex items-center gap-1">
          <Bike className="w-3.5 h-3.5" /> Filter Berdasarkan Basis Motor
        </label>
        <div className="flex flex-wrap gap-1.5">
          {BIKES.map(bike => (
            <button
              key={bike}
              onClick={() => setSelectedBike(bike)}
              className={`px-4 py-2 border rounded-xl font-bold transition text-[10px] uppercase tracking-wider ${selectedBike === bike ? "bg-[#FF5A1F] border-[#FF5A1F] text-white" : "border-[#222222] text-[#A1A1AA] hover:border-[#333]"}`}
            >
              {bike}
            </button>
          ))}
        </div>
      </div>

      {/* PORTFOLIO DISPLAY GRID */}
      {filteredPortfolios.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-[#222222] rounded-[24px] bg-[#111]">
          <FolderKanban className="w-8 h-8 text-neutral-600 mx-auto mb-3" />
          <p className="text-sm font-bold text-white uppercase tracking-wide">Build Portfolio Kosong</p>
          <p className="text-xs text-[#A1A1AA] font-sans mt-1">Belum ada dokumentasi projek modifikasi untuk model motor ini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {filteredPortfolios.map((port) => (
            <div
              key={port.id}
              className="bg-[#171717] border border-[#222222] rounded-[32px] overflow-hidden p-5 space-y-4 flex flex-col justify-between hover:border-neutral-700 transition duration-300 group"
            >
              {/* Image Hero Build */}
              <div className="w-full h-64 sm:h-80 bg-black rounded-2xl overflow-hidden relative border border-[#222222]">
                {port.imageUrl ? (
                  <img
                    src={port.imageUrl}
                    alt={port.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-500"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-neutral-600 font-mono">
                    No Build Image Uploaded
                  </div>
                )}
                <span className="absolute top-4 left-4 bg-[#FF5A1F] text-white text-[9px] font-black uppercase px-2.5 py-1 rounded-lg tracking-wider border border-white/10 shadow-lg">
                  {port.bikeModel} Base
                </span>
              </div>

              {/* Description Content */}
              <div className="space-y-2 flex-1">
                <div className="flex items-center gap-1.5 text-[10px] text-neutral-500 font-mono">
                  <Calendar className="w-3.5 h-3.5 text-[#FF5A1F]" />
                  <span>
                    {port.createdAt ? new Date(port.createdAt).toLocaleDateString("id-ID", { year: "numeric", month: "long", day: "numeric" }) : "Recent Build"}
                  </span>
                </div>
                <h2 className="text-white font-black text-lg uppercase tracking-tight group-hover:text-[#FF5A1F] transition duration-300">
                  {port.title}
                </h2>
                <p className="text-[#A1A1AA] text-xs font-sans leading-relaxed whitespace-pre-line border-t border-[#222222] pt-3 mt-2">
                  {port.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
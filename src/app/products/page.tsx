"use client";

import React, { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, onSnapshot } from "firebase/firestore";
import { Loader2, ShoppingBag, Eye, Bike, Tag } from "lucide-react";
import { BikeModel, PartCategory } from "@/types";

const BIKES: (BikeModel | "ALL")[] = ["ALL", "NMAX", "AEROX", "ADV160", "PCX", "XMAX"];
const CATEGORIES: (PartCategory | "ALL")[] = ["ALL", "Body Kit", "Windshield", "Crash Bar", "Side Box", "Top Box", "Fog Lamp", "Hand Guard", "Seat Touring"];

export default function ProductsShopPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Filter States
  const [selectedBike, setSelectedBike] = useState<BikeModel | "ALL">("ALL");
  const [selectedCategory, setSelectedCategory] = useState<PartCategory | "ALL">("ALL");

  // Sync Data Katalog secara Real-time dari Firestore
  useEffect(() => {
    const productsRef = collection(db, "products");
    
    // Menggunakan onSnapshot agar sinkronisasi instan saat admin menambah/mengubah data
    const unsubscribe = onSnapshot(productsRef, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      
      // Filter di sisi klien berdasarkan flag showInShop agar query kebal dari error index Firestore
      const visibleItems = items.filter((item: any) => item.showInShop !== false);
      setProducts(visibleItems);
      setLoading(false);
    }, (error) => {
      console.error("Gagal memuat katalog toko dari cloud server:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Filter Logic Controller
  const filteredProducts = products.filter(product => {
    const matchBike = selectedBike === "ALL" || (product.bikeModel && product.bikeModel.includes(selectedBike));
    const matchCategory = selectedCategory === "ALL" || product.category === selectedCategory;
    return matchBike && matchCategory;
  });

  const handleOrderViaWhatsApp = (product: any) => {
    const phoneNumber = "6281930911336"; // Ganti dengan nomor WhatsApp Oprek Projek lo, Bro
    const message = `Halo Admin Oprek Projek, saya tertarik untuk memesan komponen kustom ini:\n\n*Nama Part:* ${product.name}\n*Kategori:* ${product.category}\n*Harga:* Rp ${product.price?.toLocaleString("id-ID")}\n\nMohon informasi ketersediaan stok dan proses pemasangannya. Terima kasih!`;
    const encodedMessage = encodeURIComponent(message);
    window.open(`https://wa.me/${phoneNumber}?text=${encodedMessage}`, "_blank");
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-2 text-[#A1A1AA]">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF5A1F]" />
        <p className="text-xs font-mono uppercase tracking-widest font-bold">Loading Oprek Projek Catalog...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pt-6 pb-24 max-w-7xl mx-auto px-4 sm:px-6">
      {/* SHOP HERO HEADER */}
      <div className="border-b border-[#222222] pb-6 space-y-2">
        <h1 className="text-2xl font-black uppercase tracking-wider text-white font-display flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-[#FF5A1F]" /> Oprek Projek Bolt-On Shop
        </h1>
        <p className="text-xs text-[#A1A1AA] font-sans">Upgrade visual dan fungsionalitas motor matic bongsor lo dengan kit modifikasi premium.</p>
      </div>

      {/* FILTER PANEL CONTROLLERS */}
      <div className="flex flex-col md:flex-row gap-4 bg-[#171717] border border-[#222222] p-4 rounded-2xl text-xs font-sans">
        {/* Bike Matrix Selector */}
        <div className="space-y-1.5 flex-1">
          <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA] flex items-center gap-1"><Bike className="w-3.5 h-3.5" /> Filter Model Motor</label>
          <div className="flex flex-wrap gap-1.5">
            {BIKES.map(bike => (
              <button
                key={bike}
                onClick={() => setSelectedBike(bike)}
                className={`px-3 py-1.5 border rounded-xl font-bold transition text-[10px] uppercase tracking-wider ${selectedBike === bike ? "bg-[#FF5A1F] border-[#FF5A1F] text-white" : "border-[#222222] text-[#A1A1AA] hover:border-[#333]"}`}
              >
                {bike}
              </button>
            ))}
          </div>
        </div>

        {/* Category Selector */}
        <div className="space-y-1.5 flex-1">
          <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA] flex items-center gap-1"><Tag className="w-3.5 h-3.5" /> Kategori Komponen</label>
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 border rounded-xl font-bold transition text-[10px] uppercase tracking-wider ${selectedCategory === cat ? "bg-[#FF5A1F] border-[#FF5A1F] text-white" : "border-[#222222] text-[#A1A1AA] hover:border-[#333]"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* PRODUCTS DISPLAY GRID */}
      {filteredProducts.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-[#222222] rounded-[24px] bg-[#111]">
          <ShoppingBag className="w-8 h-8 text-neutral-600 mx-auto mb-3" />
          <p className="text-sm font-bold text-white uppercase tracking-wide">Komponen Tidak Ditemukan</p>
          <p className="text-xs text-[#A1A1AA] font-sans mt-1">Belum ada item modifikasi terdaftar untuk kategori atau jenis motor ini.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product) => (
            <div
              key={product.id}
              className="bg-[#171717] border border-[#222222] rounded-[24px] overflow-hidden p-4 space-y-4 flex flex-col justify-between hover:border-neutral-700 transition duration-300 group"
            >
              {/* Image Container */}
              <div className="w-full h-48 bg-black rounded-2xl overflow-hidden relative flex items-center justify-center border border-[#222222]">
                {product.imageUrl ? (
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                ) : (
                  <span className="text-xs text-neutral-600 font-mono">No Product Image</span>
                )}
                <span className="absolute top-3 left-3 bg-black/80 backdrop-blur-md text-[#FF5A1F] text-[8px] font-black uppercase px-2 py-1 rounded-lg border border-white/5 tracking-wider">
                  {product.category}
                </span>
              </div>

              {/* Identity & Specs Brief */}
              <div className="space-y-1.5">
                <div className="flex flex-wrap gap-1">
                  {product.bikeModel?.map((b: string) => (
                    <span key={b} className="bg-black text-neutral-400 text-[8px] font-bold px-1.5 py-0.5 rounded border border-[#222222]">
                      {b}
                    </span>
                  ))}
                </div>
                <h3 className="text-white font-bold text-sm uppercase tracking-tight line-clamp-1 group-hover:text-[#FF5A1F] transition">
                  {product.name}
                </h3>
                
                {/* Display Specs Extensions if filled */}
                {product.specs && (
                  <div className="text-[9px] text-[#A1A1AA] font-sans space-y-0.5 border-t border-[#222222] pt-1.5 mt-1">
                    <p><span className="text-neutral-500">Material:</span> {product.specs.Material}</p>
                    {product.specs.Thickness !== "N/A" && <p><span className="text-neutral-500">Ketebalan:</span> {product.specs.Thickness}</p>}
                  </div>
                )}
              </div>

              {/* Price & Action Button */}
              <div className="space-y-2 border-t border-[#222222] pt-3">
                <div className="flex justify-between items-baseline">
                  <span className="text-[9px] uppercase font-bold text-neutral-500">Price Bolt-On</span>
                  <span className="text-sm font-black text-[#FF5A1F]">
                    Rp {product.price?.toLocaleString("id-ID")}
                  </span>
                </div>
                <button
                  onClick={() => handleOrderViaWhatsApp(product)}
                  className="w-full py-2.5 bg-white text-black font-bold uppercase text-[10px] tracking-widest rounded-xl hover:bg-[#FF5A1F] hover:text-white transition duration-300 flex items-center justify-center gap-1.5"
                >
                  Order via WA
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
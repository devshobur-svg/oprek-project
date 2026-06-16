"use client";

import React, { useState, useEffect } from "react";
import { useBuilderStore } from "@/store/use-builder-store";
import { BikeModel, BuildStyle, Product } from "@/types";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/auth-context";
import { collection, onSnapshot, query, where, addDoc, serverTimestamp } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Check, Send, ShoppingBag, Layers, Loader2 } from "lucide-react";

const BIKES: BikeModel[] = ["NMAX", "AEROX", "ADV160", "PCX", "XMAX"];
const STYLES: BuildStyle[] = ["Adventure", "Rally", "Dakar", "Touring", "Premium"];

export default function BuilderPage() {
  const store = useBuilderStore();
  const { user } = useAuth();
  const router = useRouter();
  
  const [step, setStep] = useState(1);
  const [dbParts, setDbParts] = useState<Product[]>([]);
  const [loadingParts, setLoadingParts] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Real-time Fetching Komponen Berdasarkan Motor Yang Dipilih
  useEffect(() => {
    if (!store.selectedBike) return;
    
    setLoadingParts(true);
    const partsRef = collection(db, "products");
    
    // Query part yang tersedia dan cocok dengan tipe motor aktif
    const q = query(
      partsRef, 
      where("isAvailable", "==", true), 
      where("bikeModel", "array-contains", store.selectedBike)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Product[];
      
      setDbParts(items);
      setLoadingParts(false);
    }, (error) => {
      console.error("Gagal sinkronisasi part builder:", error);
      setLoadingParts(false);
    });

    return () => unsubscribe();
  }, [store.selectedBike]);

  const formatIDR = (num: number) => "Rp " + num.toLocaleString("id-ID");

  const handleWhatsAppQuote = () => {
    const text = `Halo Oprek Projek, saya ingin memesan custom build:\n\n` +
                 `• Motor: ${store.selectedBike}\n` +
                 `• Tema Gaya: ${store.selectedStyle}\n` +
                 `• Upgrade Part:\n${store.selectedParts.map(p => `  - ${p.name} (${formatIDR(p.price)})`).join("\n")}\n\n` +
                 `• Total Estimasi: ${formatIDR(store.total)}`;
    window.open(`https://wa.me/628123456789?text=${encodeURIComponent(text)}`, "_blank");
  };

  const handleCheckout = async () => {
    if (!store.selectedBike || !store.selectedStyle) return;
    
    // Validasi Gerbang Autentikasi Pengguna
    if (!user) {
      alert("🔒 Otentikasi Diperlukan! Silakan login untuk mengunci manifest modifikasi Anda ke sistem garage.");
      router.push("/login");
      return;
    }
    
    setIsSaving(true);
    try {
      // Menyimpan manifest order modifikasi langsung ke Firestore terikat dengan UID User
      const docRef = await addDoc(collection(db, "orders"), {
        userId: user.uid,
        userEmail: user.email,
        bikeModel: store.selectedBike,
        styleTheme: store.selectedStyle,
        parts: store.selectedParts.map(p => ({ id: p.id, name: p.name, price: p.price })),
        subtotal: store.subtotal,
        installationCost: store.installationCost,
        shippingCost: store.shippingCost,
        totalCost: store.total,
        status: "Order Confirmed",
        createdAt: serverTimestamp(),
      });
      
      alert(`🔥 Build Order Berhasil Masuk Ledger!\nOrder ID: ${docRef.id}\n\nSistem mengalihkan jaringan menuju penelusuran live build timeline...`);
      router.push("/tracking");
    } catch (error) {
      console.error("Gagal mencatat transaksi ke database:", error);
      alert("Terjadi kendala saat memproses simpan manifes.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-6 pb-24">
      {/* Configuration Wizard Panel */}
      <div className="lg:col-span-2 space-y-8">
        <div className="flex justify-between items-center bg-[#171717] p-4 rounded-[16px] border border-[#222222]">
          {[1, 2, 3, 4].map((s) => (
            <button
              key={s}
              onClick={() => step >= s && setStep(s)}
              className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition ${
                step === s ? "bg-[#FF5A1F] text-white" : "text-[#A1A1AA] hover:text-white"
              }`}
            >
              Step {s}
            </button>
          ))}
        </div>

        {/* STEP 1: PILIH MOTOR */}
        {step === 1 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <h2 className="text-xl font-bold uppercase tracking-wider font-display">Select Platform Vehicle</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {BIKES.map((bike) => (
                <div
                  key={bike}
                  onClick={() => { store.setBike(bike); setStep(2); }}
                  className={`p-6 rounded-[16px] border cursor-pointer transition duration-200 flex items-center justify-between ${
                    store.selectedBike === bike ? "border-[#FF5A1F] bg-[#FF5A1F]/5" : "border-[#222222] bg-[#171717] hover:border-neutral-600"
                  }`}
                >
                  <span className="text-lg font-bold font-sans">{bike}</span>
                  {store.selectedBike === bike && <Check className="text-[#FF5A1F]" />}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* STEP 2: PILIH GAYA ARSITEKTUR */}
        {step === 2 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <h2 className="text-xl font-bold uppercase tracking-wider font-display">Select Architectural Theme</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {STYLES.map((style) => (
                <div
                  key={style}
                  onClick={() => { store.setStyle(style); setStep(3); }}
                  className={`p-6 rounded-[16px] border cursor-pointer transition duration-200 flex items-center justify-between ${
                    store.selectedStyle === style ? "border-[#FF5A1F] bg-[#FF5A1F]/5" : "border-[#222222] bg-[#171717] hover:border-neutral-600"
                  }`}
                >
                  <span className="text-lg font-bold font-sans">{style}</span>
                  {store.selectedStyle === style && <Check className="text-[#FF5A1F]" />}
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* STEP 3: PILIH PARTS DARI FIRESTORE */}
        {step === 3 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <h2 className="text-xl font-bold uppercase tracking-wider font-display">Add Performance & Styling Kits</h2>
            
            {loadingParts ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-[#A1A1AA]">
                <Loader2 className="w-6 h-6 animate-spin text-[#FF5A1F]" />
                <p className="text-xs uppercase tracking-widest font-bold">Querying Compatible Hardware...</p>
              </div>
            ) : dbParts.length === 0 ? (
              <div className="p-8 text-center border border-dashed border-[#222222] rounded-[16px] text-xs text-neutral-500 italic">
                Belum ada komponen terdaftar di database untuk varian motor {store.selectedBike}.
              </div>
            ) : (
              <div className="space-y-3">
                {dbParts.map((part) => {
                  const isSelected = store.selectedParts.some((p) => p.id === part.id);
                  return (
                    <div
                      key={part.id}
                      onClick={() => store.togglePart(part)}
                      className={`p-4 rounded-[16px] border cursor-pointer transition duration-200 flex items-center justify-between ${
                        isSelected ? "border-[#FF5A1F] bg-[#FF5A1F]/5" : "border-[#222222] bg-[#171717] hover:border-neutral-700"
                      }`}
                    >
                      <div>
                        <h4 className="font-bold text-white text-sm font-sans">{part.name}</h4>
                        <p className="text-xs text-[#A1A1AA] font-sans">{part.category}</p>
                        <p className="text-sm text-[#FF5A1F] font-bold mt-1 font-sans">{formatIDR(part.price)}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors ${
                        isSelected ? "border-[#FF5A1F] bg-[#FF5A1F]" : "border-neutral-600"
                      }`}>
                        {isSelected && <Check className="w-3 h-3 text-white" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
            
            <button 
              onClick={() => setStep(4)} 
              disabled={store.selectedParts.length === 0}
              className="w-full py-4 bg-white text-black text-xs font-bold uppercase tracking-widest rounded-[16px] transition duration-200 hover:bg-neutral-200 disabled:opacity-40"
            >
              Proceed to Live Engineering Preview
            </button>
          </motion.div>
        )}

        {/* STEP 4: LIVE PREVIEW MATRIX */}
        {step === 4 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            <h2 className="text-xl font-bold uppercase tracking-wider font-display">Configuration Success</h2>
            <div className="relative aspect-video w-full rounded-[16px] border border-[#222222] bg-[#111111] overflow-hidden flex items-center justify-center">
              <Layers className="w-12 h-12 text-[#FF5A1F] animate-pulse" />
              <p className="absolute bottom-4 text-[10px] uppercase font-bold tracking-widest text-[#A1A1AA] font-mono">
                3D Asset Engine Vector Context Live • {store.selectedBike} {store.selectedStyle}
              </p>
            </div>
            <button onClick={() => setStep(3)} className="w-full py-4 border border-[#222222] text-white text-xs font-bold uppercase tracking-widest rounded-[16px] hover:bg-white/5 transition">
              Modify Selections
            </button>
          </motion.div>
        )}
      </div>

      {/* Realtime Bill of Materials Sidebar */}
      <div className="bg-[#171717] border border-[#222222] p-6 rounded-[16px] h-fit sticky top-6 space-y-6">
        <h3 className="text-base font-bold uppercase tracking-wider border-b border-[#222222] pb-4 font-display text-white">Configuration Manifest</h3>
        
        <div className="space-y-2 text-xs text-[#A1A1AA] font-sans">
          <div className="flex justify-between"><p>Base Variant Platform</p><span className="text-white font-bold">{store.selectedBike || "Not Selected"}</span></div>
          <div className="flex justify-between"><p>Engineering Theme</p><span className="text-white font-bold">{store.selectedStyle || "Not Selected"}</span></div>
        </div>
        
        <hr className="border-[#222222]" />
        
        <div className="space-y-3">
          <p className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA] font-sans">Selected Upgrades</p>
          {store.selectedParts.length === 0 ? (
            <p className="text-xs text-neutral-500 italic font-sans">No parts selected</p>
          ) : (
            store.selectedParts.map((part) => (
              <div key={part.id} className="flex justify-between text-xs font-sans">
                <span className="text-white line-clamp-1">{part.name}</span>
                <span className="text-[#FF5A1F] whitespace-nowrap font-bold">{formatIDR(part.price)}</span>
              </div>
            ))
          )}
        </div>
        
        <hr className="border-[#222222]" />
        
        <div className="space-y-2 text-xs font-sans">
          <div className="flex justify-between text-[#A1A1AA]"><p>Subtotal</p><span>{formatIDR(store.subtotal)}</span></div>
          <div className="flex justify-between text-[#A1A1AA]"><p>Garut Installation Labor</p><span>{formatIDR(store.installationCost)}</span></div>
          <div className="flex justify-between text-[#A1A1AA]"><p>Insured Logistics Courier</p><span>{formatIDR(store.shippingCost)}</span></div>
          <div className="flex justify-between text-sm font-bold border-t border-[#222222] pt-3 text-white">
            <p>Total Cost</p><span className="text-[#FF5A1F]">{formatIDR(store.total)}</span>
          </div>
        </div>
        
        <div className="space-y-2 pt-2">
          <button 
            onClick={handleWhatsAppQuote} 
            disabled={!store.selectedBike}
            className="w-full py-3 bg-[#25D366] text-white text-xs font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 hover:bg-[#20ba5a] transition disabled:opacity-40"
          >
            <Send className="w-4 h-4" /> Export to WhatsApp
          </button>
          <button 
            onClick={handleCheckout}
            disabled={store.total === 0 || isSaving} 
            className="w-full py-3 bg-[#FF5A1F] text-white text-xs font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 hover:bg-[#e04f1a] transition disabled:opacity-50"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShoppingBag className="w-4 h-4" />} 
            {isSaving ? "Processing Ledger..." : "Secure Midtrans Checkout"}
          </button>
        </div>
      </div>
    </div>
  );
}
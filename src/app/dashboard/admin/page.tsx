"use client";

import React, { useState, useEffect, useRef } from "react";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/auth-context";
import { collection, onSnapshot, addDoc, updateDoc, deleteDoc, doc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { 
  Plus, Trash2, Edit3, Loader2, ShieldAlert, 
  FolderKanban, ShoppingBag, Sliders, Image as ImageIcon,
  CheckCircle2, XCircle, LayoutDashboard
} from "lucide-react";
import { BikeModel, PartCategory } from "@/types";

const BIKES: BikeModel[] = ["NMAX", "AEROX", "ADV160", "PCX", "XMAX"];
const CATEGORIES: PartCategory[] = ["Body Kit", "Windshield", "Crash Bar", "Side Box", "Top Box", "Fog Lamp", "Hand Guard", "Seat Touring"];

// Menambahkan opsi tab "banners" ke dalam sistem navigasi admin
type AdminTab = "products" | "portfolio" | "banners";

export default function AdminDashboardPage() {
  const { userData, loading: authLoading } = useAuth();
  const router = useRouter();
  const formSectionRef = useRef<HTMLDivElement>(null);

  // Navigation state
  const [activeTab, setActiveTab] = useState<AdminTab>("products");

  // Databases States
  const [products, setProducts] = useState<any[]>([]);
  const [portfolios, setPortfolios] = useState<any[]>([]);
  const [banners, setBanners] = useState<any[]>([]); // State penampung list banner realtime
  const [loadingData, setLoadingData] = useState(true);
  const [uploading, setUploading] = useState(false);

  // FORM STATES: PRODUCT & CUSTOM BUILDER
  const [isEditingProduct, setIsEditingProduct] = useState(false);
  const [currentProductId, setCurrentProductId] = useState("");
  const [prodName, setProdName] = useState("");
  const [prodCategory, setProdCategory] = useState<PartCategory>("Windshield");
  const [prodPrice, setProdPrice] = useState(100000); 
  const [prodBikes, setProdBikes] = useState<string[]>([]); 
  const [prodImagePreview, setProdImagePreview] = useState<string>("");
  const [prodExistingUrl, setProdExistingUrl] = useState<string>("");
  const [showInShop, setShowInShop] = useState(true);
  const [showInBuilder, setShowInBuilder] = useState(true);
  const [customBikeInput, setCustomBikeInput] = useState("");
  const [specMaterial, setSpecMaterial] = useState("");
  const [specThickness, setSpecThickness] = useState("");
  const [specFinish, setSpecFinish] = useState("");

  // FORM STATES: PORTFOLIO
  const [isEditingPortfolio, setIsEditingPortfolio] = useState(false);
  const [currentPortfolioId, setCurrentPortfolioId] = useState("");
  const [portTitle, setPortTitle] = useState("");
  const [portBike, setPortBike] = useState<string>("NMAX");
  const [portDesc, setPortDesc] = useState("");
  const [portImagePreview, setPortImagePreview] = useState<string>("");
  const [portExistingUrl, setPortExistingUrl] = useState<string>("");

  // NEW FORM STATES: MANAJEMEN BANNER UTAMAA
  const [bannerTitle, setBannerTitle] = useState("");
  const [bannerDesc, setBannerDesc] = useState("");
  const [bannerImagePreview, setBannerImagePreview] = useState<string>("");

  // Security Gatekeeper Level Admin
  useEffect(() => {
    if (authLoading) return;
    if (!userData || userData.role !== "admin") {
      alert("⛔ Akses Ditolak! Halaman khusus Command Center Admin Oprek Projek.");
      router.push("/");
    }
  }, [userData, authLoading, router]);

  // Sync Data Real-time (Products, Portfolio, & Banners)
  useEffect(() => {
    if (!userData || userData.role !== "admin") return;

    const unsubProducts = onSnapshot(collection(db, "products"), (snapshot) => {
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubPortfolio = onSnapshot(collection(db, "portfolio"), (snapshot) => {
      setPortfolios(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    });

    const unsubBanners = onSnapshot(collection(db, "banners"), (snapshot) => {
      setBanners(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      setLoadingData(false);
    });

    return () => {
      unsubProducts();
      unsubPortfolio();
      unsubBanners();
    };
  }, [userData]);

  // --- LOGIC UTALITAS: FORMAT RUPIAH MASKING ---
  const formatRupiahDisplay = (value: number): string => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      minimumFractionDigits: 0,
    }).format(value);
  };

  const handlePriceInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleanNumber = e.target.value.replace(/\D/g, "");
    setProdPrice(cleanNumber ? Number(cleanNumber) : 0);
  };

  // --- LOGIC UTALITAS: TAMBAH MATRIKS MOTOR MANUAL ---
  const handleAddCustomBike = () => {
    const cleanInput = customBikeInput.trim().toUpperCase();
    if (!cleanInput) return;

    if (!prodBikes.includes(cleanInput)) {
      setProdBikes((prev) => [...prev, cleanInput]);
    }
    setCustomBikeInput("");
  };

  const handleBikeToggle = (bike: string) => {
    setProdBikes(prev => prev.includes(bike) ? prev.filter(b => b !== bike) : [...prev, bike]);
  };

  const handleProductImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setProdImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetProductForm = () => {
    setIsEditingProduct(false);
    setCurrentProductId("");
    setProdName("");
    setProdCategory("Windshield");
    setProdPrice(100000); 
    setProdBikes([]);
    setProdImagePreview("");
    setProdExistingUrl("");
    setShowInShop(true);
    setShowInBuilder(true);
    setSpecMaterial("");
    setSpecThickness("");
    setSpecFinish("");
    setCustomBikeInput("");
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prodName.trim() || prodPrice <= 0 || prodBikes.length === 0) {
      alert("Mohon lengkapi seluruh parameter kit modifikasi!");
      return;
    }

    setUploading(true);
    try {
      const finalImageUrl = prodImagePreview || prodExistingUrl;

      const payload = {
        name: prodName.trim(),
        category: prodCategory,
        price: Number(prodPrice),
        bikeModel: prodBikes,
        imageUrl: finalImageUrl,
        showInShop,
        showInBuilder,
        isAvailable: true,
        rating: 5.0,
        specs: {
          Material: specMaterial || "Premium Grade ABS",
          Thickness: specThickness || "N/A",
          Finish: specFinish || "Standard Matte/Glossy"
        }
      };

      if (isEditingProduct) {
        await updateDoc(doc(db, "products", currentProductId), payload);
        alert("✨ Komponen berhasil diperbarui di sistem!");
      } else {
        await addDoc(collection(db, "products"), payload);
        alert("🚀 Komponen baru sukses disuntikkan ke database!");
      }
      resetProductForm();
    } catch (err) {
      alert("Gagal memproses manajemen produk.");
    } finally {
      setUploading(false);
    }
  };

  const handlePrepareEditProduct = (product: any) => {
    setIsEditingProduct(true);
    setCurrentProductId(product.id);
    setProdName(product.name);
    setProdCategory(product.category);
    setProdPrice(product.price || 100000);
    setProdBikes(product.bikeModel || []);
    setProdExistingUrl(product.imageUrl || "");
    setProdImagePreview(product.imageUrl || "");
    setShowInShop(product.showInShop !== false);
    setShowInBuilder(product.showInBuilder !== false);
    setSpecMaterial(product.specs?.Material || "");
    setSpecThickness(product.specs?.Thickness || "");
    setSpecFinish(product.specs?.Finish || "");

    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // --- LOGIC PORTFOLIO CRUD ---
  const handlePortfolioImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setPortImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetPortfolioForm = () => {
    setIsEditingPortfolio(false);
    setCurrentPortfolioId("");
    setPortTitle("");
    setPortBike("NMAX");
    setPortDesc("");
    setPortImagePreview("");
    setPortExistingUrl("");
  };

  const handleSavePortfolio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!portTitle.trim() || !portDesc.trim()) {
      alert("Mohon lengkapi judul dan deskripsi portofolio!");
      return;
    }

    setUploading(true);
    try {
      const finalImageUrl = portImagePreview || portExistingUrl;

      const payload = {
        title: portTitle.trim(),
        bikeModel: portBike,
        description: portDesc.trim(),
        imageUrl: finalImageUrl,
        createdAt: new Date().toISOString()
      };

      if (isEditingPortfolio) {
        await updateDoc(doc(db, "portfolio", currentPortfolioId), payload);
        alert("📊 Portofolio modifikasi berhasil diperbarui!");
      } else {
        await addDoc(collection(db, "portfolio"), payload);
        alert("🔥 Projek portofolio baru sukses dipublikasikan!");
      }
      resetPortfolioForm();
    } catch (err) {
      alert("Gagal memproses manajemen portofolio.");
    } finally {
      setUploading(false);
    }
  };

  const handlePrepareEditPortfolio = (port: any) => {
    setIsEditingPortfolio(true);
    setCurrentPortfolioId(port.id);
    setPortTitle(port.title);
    setPortBike(port.bikeModel || "NMAX");
    setPortDesc(port.description || "");
    setPortExistingUrl(port.imageUrl || "");
    setPortImagePreview(port.imageUrl || "");

    formSectionRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // --- NEW ENGINE: LOGIC MANAJEMEN SLIDER BANNER ---
  const handleBannerImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const resetBannerForm = () => {
    setBannerTitle("");
    setBannerDesc("");
    setBannerImagePreview("");
  };

  const handleSaveBanner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerTitle.trim() || !bannerDesc.trim() || !bannerImagePreview) {
      alert("Mohon lengkapi judul, teks deskripsi, dan unggah foto banner!");
      return;
    }

    setUploading(true);
    try {
      const payload = {
        title: bannerTitle.trim(),
        description: bannerDesc.trim(),
        imageUrl: bannerImagePreview,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, "banners"), payload);
      alert("📸 Banner baru berhasil digabungkan ke sistem slider depan!");
      resetBannerForm();
    } catch (err) {
      alert("Gagal menyuntikkan data banner.");
    } finally {
      setUploading(false);
    }
  };

  const isProductSubmitDisabled = !prodName.trim() || prodPrice <= 0 || prodBikes.length === 0 || uploading;
  const isBannerSubmitDisabled = !bannerTitle.trim() || !bannerDesc.trim() || !bannerImagePreview || uploading;

  if (authLoading || loadingData) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-2 text-[#A1A1AA]">
        <Loader2 className="w-8 h-8 animate-spin text-[#FF5A1F]" />
        <p className="text-xs font-mono uppercase tracking-widest font-bold">Synchronizing Command Center Modules...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pt-6 pb-24">
      {/* HEADER CONTROLLER MODULES */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-[#222222] pb-4 gap-4">
        <div>
          <h1 className="text-xl font-bold uppercase tracking-wider text-white font-display flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#FF5A1F]" /> Oprek Projek Command Center
          </h1>
          <p className="text-xs text-[#A1A1AA] font-sans">Kendalikan opsi katalog toko, item kustomisasi builder, dan etalase galeri modifikasi.</p>
        </div>

        {/* TAB CONTROLLERS UPGRADE */}
        <div className="flex bg-[#111] border border-[#222222] p-1 rounded-xl text-xs font-bold uppercase tracking-wider flex-wrap gap-1">
          <button
            onClick={() => { setActiveTab("products"); resetProductForm(); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition ${activeTab === "products" ? "bg-[#FF5A1F] text-white" : "text-[#A1A1AA] hover:text-white"}`}
          >
            <ShoppingBag className="w-4 h-4" /> Parts & Builder
          </button>
          <button
            onClick={() => { setActiveTab("portfolio"); resetPortfolioForm(); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition ${activeTab === "portfolio" ? "bg-[#FF5A1F] text-white" : "text-[#A1A1AA] hover:text-white"}`}
          >
            <FolderKanban className="w-4 h-4" /> Garage Portfolio
          </button>
          {/* Tombol Tab Manajemen Slider Baru */}
          <button
            onClick={() => { setActiveTab("banners"); resetBannerForm(); }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-lg transition ${activeTab === "banners" ? "bg-[#FF5A1F] text-white" : "text-[#A1A1AA] hover:text-white"}`}
          >
            <LayoutDashboard className="w-4 h-4" /> Slider Banners
          </button>
        </div>
      </div>

      {/* --- CONTENT TAB 1: PRODUCTS & BUILDER --- */}
      {activeTab === "products" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div ref={formSectionRef} className="bg-[#171717] border border-[#222222] p-6 rounded-[24px] space-y-6 scroll-mt-24">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white font-display border-b border-[#222222] pb-3">
              {isEditingProduct ? "Modify Active Component" : "Register New Component"}
            </h2>

            <form onSubmit={handleSaveProduct} className="space-y-4 font-sans text-xs">
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA]">Nama Komponen *</label>
                <input
                  type="text"
                  required
                  value={prodName}
                  onChange={(e) => setProdName(e.target.value)}
                  placeholder="Misal: Carbon High Windshield V4"
                  className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA]">Kategori</label>
                  <select
                    value={prodCategory}
                    onChange={(e) => setProdCategory(e.target.value as PartCategory)}
                    className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl py-3 px-4 text-white focus:outline-none"
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA]">Harga Komponen *</label>
                  <input
                    type="text"
                    required
                    value={formatRupiahDisplay(prodPrice)}
                    onChange={handlePriceInputChange}
                    className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl py-3 px-4 text-[#FF5A1F] font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div className="border border-[#222222] p-3 rounded-xl space-y-3 bg-black/30">
                <span className="text-[9px] uppercase tracking-widest font-bold text-[#FF5A1F]">Technical Specs Parameter</span>
                <div className="grid grid-cols-3 gap-2">
                  <input type="text" placeholder="Material" value={specMaterial} onChange={(e) => setSpecMaterial(e.target.value)} className="bg-black border border-[#222222] rounded-lg p-2 text-white placeholder:text-neutral-600" />
                  <input type="text" placeholder="Tebal (mm)" value={specThickness} onChange={(e) => setSpecThickness(e.target.value)} className="bg-black border border-[#222222] rounded-lg p-2 text-white placeholder:text-neutral-600" />
                  <input type="text" placeholder="Finishing" value={specFinish} onChange={(e) => setSpecFinish(e.target.value)} className="bg-black border border-[#222222] rounded-lg p-2 text-white placeholder:text-neutral-600" />
                </div>
              </div>

              <div className="flex gap-4 p-3 border border-[#222222] rounded-xl bg-black/20">
                <label className="flex items-center gap-2 cursor-pointer text-[#A1A1AA] font-bold text-[10px] select-none">
                  <input type="checkbox" checked={showInShop} onChange={(e) => setShowInShop(e.target.checked)} className="accent-[#FF5A1F] w-3.5 h-3.5" />
                  MUNCUL DI SHOP
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-[#A1A1AA] font-bold text-[10px] select-none">
                  <input type="checkbox" checked={showInBuilder} onChange={(e) => setShowInBuilder(e.target.checked)} className="accent-[#FF5A1F] w-3.5 h-3.5" />
                  MUNCUL DI BUILDER
                </label>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA]">Kesesuaian Matriks Motor *</label>
                <div className="grid grid-cols-3 gap-2">
                  {BIKES.map(bike => (
                    <div
                      key={bike}
                      onClick={() => handleBikeToggle(bike)}
                      className={`py-2 px-1 border rounded-xl text-center cursor-pointer transition font-bold text-[9px] ${prodBikes.includes(bike) ? "border-[#FF5A1F] bg-[#FF5A1F]/5 text-[#FF5A1F]" : "border-[#222222] text-[#A1A1AA] hover:border-neutral-700"}`}
                    >
                      {bike}
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-1">
                  <input 
                    type="text"
                    value={customBikeInput}
                    onChange={(e) => setCustomBikeInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddCustomBike(); } }}
                    placeholder="Tambah Motor Manual (Misal: VARIO160)"
                    className="flex-1 bg-black border border-[#222222] rounded-xl px-3 py-2 text-white text-[10px] focus:outline-none focus:border-neutral-600 placeholder:text-neutral-600 uppercase"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomBike}
                    className="px-3 bg-neutral-800 hover:bg-[#FF5A1F] text-white font-bold rounded-xl transition flex items-center justify-center"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA] block">Foto Komponen</label>
                <div className="border border-dashed border-[#333] p-4 rounded-xl text-center relative bg-black/20">
                  {prodImagePreview ? (
                    <div className="space-y-2">
                      <img src={prodImagePreview} alt="Preview" className="w-full h-32 object-contain rounded-lg bg-neutral-900" />
                      <button type="button" onClick={() => { setProdImagePreview(""); setProdExistingUrl(""); }} className="text-[10px] text-red-500 font-bold uppercase tracking-wider">Hapus Gambar</button>
                    </div>
                  ) : (
                    <label className="cursor-pointer flex flex-col items-center justify-center py-4 text-[#A1A1AA] hover:text-white transition">
                      <ImageIcon className="w-6 h-6 mb-2 text-neutral-500" />
                      <span>Pilih Berkas Citra</span>
                      <input type="file" accept="image/*" onChange={handleProductImageChange} className="hidden" />
                    </label>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={isProductSubmitDisabled}
                  className={`w-full py-3 bg-[#FF5A1F] text-white font-bold uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 ${
                    isProductSubmitDisabled 
                      ? "opacity-30 cursor-not-allowed bg-neutral-800 text-neutral-500" 
                      : "hover:bg-[#e04f1a] active:scale-[0.99]"
                  }`}
                >
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : (isEditingProduct ? "Apply Modification" : "Deploy Component")}
                </button>
                {isEditingProduct && (
                  <button type="button" onClick={resetProductForm} className="py-3 px-4 border border-[#222222] text-[#A1A1AA] rounded-xl hover:bg-white/5 font-bold uppercase">Cancel</button>
                )}
              </div>
            </form>
          </div>

          {/* TABLE DISPLAY AREA */}
          <div className="lg:col-span-2 bg-[#171717] border border-[#222222] p-6 rounded-[24px] space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white font-display border-b border-[#222222] pb-3">
              Live Hardware Inventory Manifest ({products.length})
            </h2>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-sans">
                <thead>
                  <tr className="border-b border-[#222222] text-[#A1A1AA] uppercase text-[9px] tracking-widest">
                    <th className="pb-3">Visual</th>
                    <th className="pb-3">Detail Part</th>
                    <th className="pb-3">Matriks Base</th>
                    <th className="pb-3">Visibility</th>
                    <th className="pb-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#222222] text-white">
                  {products.map(product => (
                    <tr key={product.id} className="hover:bg-white/[0.01] transition">
                      <td className="py-3">
                        {product.imageUrl ? (
                          <img src={product.imageUrl} alt="Part" className="w-10 h-10 object-cover rounded-lg bg-black animate-fade-in" />
                        ) : (
                          <div className="w-10 h-10 bg-black rounded-lg border border-[#222222] flex items-center justify-center text-[9px] text-neutral-600">No Img</div>
                        )}
                      </td>
                      <td className="py-3 font-bold max-w-[150px] truncate">
                        <p>{product.name}</p>
                        <span className="text-[10px] font-bold text-[#FF5A1F]">{formatRupiahDisplay(product.price || 0)}</span>
                        <span className="text-[9px] text-neutral-500 uppercase font-normal block">{product.category}</span>
                      </td>
                      <td className="py-3">
                        <div className="flex flex-wrap gap-1 max-w-[180px]">
                          {product.bikeModel?.map((b: string) => (
                            <span key={b} className="bg-black text-[#FF5A1F] text-[8px] font-black px-1 py-0.5 rounded border border-[#FF5A1F]/10 uppercase">{b}</span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center gap-2">
                          <div className="flex flex-col gap-1 text-[8px] font-black tracking-wider uppercase">
                            <span className="flex items-center gap-1">{product.showInShop !== false ? <CheckCircle2 className="w-3 h-3 text-emerald-500" /> : <XCircle className="w-3 h-3 text-neutral-600" />} Shop</span>
                            <span className="flex items-center gap-1">{product.showInBuilder !== false ? <CheckCircle2 className="w-3 h-3 text-blue-500" /> : <XCircle className="w-3 h-3 text-neutral-600" />} Builder</span>
                          </div>
                        </div>
                      </td>
                      <td className="py-3">
                        <div className="flex items-center justify-center gap-1.5">
                          <button onClick={() => handlePrepareEditProduct(product)} className="p-2 border border-[#222222] text-neutral-400 hover:text-white rounded-lg transition"><Edit3 className="w-3.5 h-3.5" /></button>
                          <button onClick={async () => { if(confirm("Hapus part ini dari seluruh manifes?")) await deleteDoc(doc(db, "products", product.id)); }} className="p-2 border border-[#222222] text-neutral-500 hover:text-red-500 rounded-lg transition"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* --- CONTENT TAB 2: GARAGE PORTFOLIO --- */}
      {activeTab === "portfolio" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          <div ref={formSectionRef} className="bg-[#171717] border border-[#222222] p-6 rounded-[24px] space-y-6 scroll-mt-24">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white font-display border-b border-[#222222] pb-3">
              {isEditingPortfolio ? "Modify Showcase Entry" : "Publish New Showcase Build"}
            </h2>

            <form onSubmit={handleSavePortfolio} className="space-y-4 font-sans text-xs">
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA]">Judul Modifikasi Projek</label>
                <input
                  type="text"
                  required
                  value={portTitle}
                  onChange={(e) => setPortTitle(e.target.value)}
                  placeholder="Misal: Aerox Alstare Touring Edition"
                  className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA]">Rangka Basis Motor</label>
                <input
                  type="text"
                  required
                  value={portBike}
                  onChange={(e) => setPortBike(e.target.value.toUpperCase())}
                  placeholder="Misal: NMAX, AEROX, VARIO160"
                  className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#FF5A1F] uppercase"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA]">Spesifikasi Modifikasi & Cerita Projek</label>
                <textarea
                  required
                  rows={4}
                  value={portDesc}
                  onChange={(e) => setPortDesc(e.target.value)}
                  placeholder="Deskripsikan list komponen terpasang serta konsep modifikasinya secara detail..."
                  className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl py-3 px-4 text-white focus:outline-none font-sans leading-relaxed resize-none focus:border-[#FF5A1F]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA] block">Foto Utama Modifikasi</label>
                <div className="border border-dashed border-[#333] p-4 rounded-xl text-center relative bg-black/20">
                  {portImagePreview ? (
                    <div className="space-y-2">
                      <img src={portImagePreview} alt="Preview Portfolio" className="w-full h-32 object-cover rounded-lg bg-neutral-900" />
                      <button type="button" onClick={() => { setPortImagePreview(""); setPortExistingUrl(""); }} className="text-[10px] text-red-500 font-bold uppercase tracking-wider">Hapus Gambar</button>
                    </div>
                  ) : (
                    <label className="cursor-pointer flex flex-col items-center justify-center py-4 text-[#A1A1AA] hover:text-white transition">
                      <ImageIcon className="w-6 h-6 mb-2 text-neutral-500" />
                      <span>Pilih Berkas Foto Hasil Oprekan</span>
                      <input type="file" accept="image/*" onChange={handlePortfolioImageChange} className="hidden" />
                    </label>
                  )}
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  disabled={uploading || !portTitle.trim() || !portDesc.trim()}
                  className={`w-full py-3 bg-[#FF5A1F] text-white font-bold uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 ${
                    uploading || !portTitle.trim() || !portDesc.trim()
                      ? "opacity-30 cursor-not-allowed bg-neutral-800 text-neutral-500"
                      : "hover:bg-[#e04f1a]"
                  }`}
                >
                  {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : (isEditingPortfolio ? "Apply Update" : "Publish Showcase")}
                </button>
                {isEditingPortfolio && (
                  <button type="button" onClick={resetPortfolioForm} className="py-3 px-4 border border-[#222222] text-[#A1A1AA] rounded-xl hover:bg-white/5 font-bold uppercase">Cancel</button>
                )}
              </div>
            </form>
          </div>

          <div className="lg:col-span-2 bg-[#171717] border border-[#222222] p-6 rounded-[24px] space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white font-display border-b border-[#222222] pb-3">
              Live Showcase Portfolio Matrix ({portfolios.length})
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {portfolios.map(port => (
                <div key={port.id} className="bg-[#0A0A0A] border border-[#222222] rounded-2xl overflow-hidden p-4 space-y-3 flex flex-col justify-between hover:border-neutral-800 transition duration-300">
                  <div className="space-y-2">
                    {port.imageUrl ? (
                      <img src={port.imageUrl} alt="Portfolio" className="w-full h-32 object-cover rounded-xl bg-neutral-900" />
                    ) : (
                      <div className="w-full h-32 bg-neutral-900 rounded-xl flex items-center justify-center text-xs text-neutral-600 font-mono">No Hero Image Built</div>
                    )}
                    <div>
                      <span className="bg-[#FF5A1F]/10 text-[#FF5A1F] border border-[#FF5A1F]/20 text-[8px] font-black px-1.5 py-0.5 rounded uppercase">{port.bikeModel}</span>
                      <h4 className="text-white font-bold text-sm mt-1 uppercase tracking-tight">{port.title}</h4>
                      <p className="text-[#A1A1AA] text-xs line-clamp-2 mt-1 font-sans leading-relaxed">{port.description}</p>
                    </div>
                  </div>

                  <div className="flex gap-2 border-t border-[#222222] pt-3 mt-1">
                    <button onClick={() => handlePrepareEditPortfolio(port)} className="flex-1 py-2 border border-[#222222] hover:border-neutral-700 text-neutral-300 font-bold uppercase text-[10px] tracking-wider rounded-xl transition flex items-center justify-center gap-1.5"><Edit3 className="w-3.5 h-3.5" /> Edit</button>
                    <button onClick={async () => { if(confirm("Mutilasi portofolio ini secara permanen?")) await deleteDoc(doc(db, "portfolio", port.id)); }} className="p-2 border border-[#222222] text-neutral-500 hover:text-red-500 rounded-xl transition"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* --- 🛠️ NEW BACKEND TAB: MANAJEMEN SLIDER BANNERS --- */}
      {activeTab === "banners" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          {/* FORM INPUT BANNER BARU */}
          <div className="bg-[#171717] border border-[#222222] p-6 rounded-[24px] space-y-6">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white font-display border-b border-[#222222] pb-3">
              Deploy New Hero Banner
            </h2>

            <form onSubmit={handleSaveBanner} className="space-y-4 font-sans text-xs">
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA]">Judul/Tag Promo *</label>
                <input
                  type="text"
                  required
                  value={bannerTitle}
                  onChange={(e) => setBannerTitle(e.target.value)}
                  placeholder="Misal: Premium Quality atau Diskon Ramadhan"
                  className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl py-3 px-4 text-white focus:outline-none focus:border-[#FF5A1F]"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA]">Wording/Deskripsi Pendek Banner *</label>
                <textarea
                  required
                  rows={3}
                  value={bannerDesc}
                  onChange={(e) => setBannerDesc(e.target.value)}
                  placeholder="Ketik deskripsi atau detail promo utama yang menyatu utuh dengan visual..."
                  className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl py-3 px-4 text-white focus:outline-none font-sans leading-relaxed resize-none focus:border-[#FF5A1F]"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA] block">Foto Banner Utama *</label>
                <div className="border border-dashed border-[#333] p-4 rounded-xl text-center relative bg-black/20">
                  {bannerImagePreview ? (
                    <div className="space-y-2">
                      <img src={bannerImagePreview} alt="Preview Banner" className="w-full h-32 object-contain rounded-lg bg-neutral-900" />
                      <button type="button" onClick={() => setBannerImagePreview("")} className="text-[10px] text-red-500 font-bold uppercase tracking-wider">Hapus Gambar</button>
                    </div>
                  ) : (
                    <label className="cursor-pointer flex flex-col items-center justify-center py-4 text-[#A1A1AA] hover:text-white transition">
                      <ImageIcon className="w-6 h-6 mb-2 text-neutral-500" />
                      <span>Pilih Gambar Asset Banner</span>
                      <input type="file" accept="image/*" onChange={handleBannerImageChange} className="hidden" />
                    </label>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={isBannerSubmitDisabled}
                className={`w-full py-3 bg-[#FF5A1F] text-white font-bold uppercase tracking-widest rounded-xl transition flex items-center justify-center gap-2 ${
                  isBannerSubmitDisabled 
                    ? "opacity-30 cursor-not-allowed bg-neutral-800 text-neutral-500" 
                    : "hover:bg-[#e04f1a]"
                }`}
              >
                {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Deploy Live Banner"}
              </button>
            </form>
          </div>

          {/* DISPLAY MATRIX BANNER LIVE DATA */}
          <div className="lg:col-span-2 bg-[#171717] border border-[#222222] p-6 rounded-[24px] space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-wider text-white font-display border-b border-[#222222] pb-3">
              Live Slider Manifest Database ({banners.length})
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {banners.length === 0 ? (
                <div className="col-span-2 text-center py-12 border border-dashed border-[#222] rounded-2xl text-neutral-600 font-mono text-xs">
                  Tidak ada banner kustom. Sistem depan otomatis mengunci slide default rintisan awal.
                </div>
              ) : (
                banners.map(b => (
                  <div key={b.id} className="bg-[#0A0A0A] border border-[#222222] rounded-2xl overflow-hidden p-4 flex flex-col justify-between hover:border-neutral-800 transition duration-300">
                    <div className="space-y-3">
                      <img src={b.imageUrl} alt="Banner" className="w-full h-28 object-contain rounded-xl bg-neutral-900" />
                      <div>
                        <span className="text-[#FF5A1F] text-[9px] font-black tracking-widest uppercase block">• {b.title}</span>
                        <p className="text-neutral-400 text-xs mt-1 font-sans line-clamp-2 leading-relaxed">{b.description}</p>
                      </div>
                    </div>
                    <div className="border-t border-[#222222] pt-3 mt-3">
                      <button 
                        onClick={async () => { if(confirm("Mutilasi banner ini dari beranda utama depan?")) await deleteDoc(doc(db, "banners", b.id)); }} 
                        className="w-full py-2 border border-[#222222] hover:border-red-500/20 text-neutral-500 hover:text-red-500 text-[10px] font-black uppercase tracking-wider rounded-xl transition flex items-center justify-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Remove Banner
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
import { db } from "./firebase";
import { collection, addDoc, getDocs } from "firebase/firestore";

const PREMIUM_PRODUCTS = [
  {
    name: "Carbon Fiber High Windshield V4",
    category: "Windshield",
    bikeModel: ["XMAX", "NMAX", "ADV160"],
    price: 850000,
    rating: 5.0,
    isAvailable: true,
    specs: { Material: "Prepreg Carbon Fiber", Thickness: "4mm", Coating: "Anti-UV Glossy" }
  },
  {
    name: "Aerox Aerodynamic Front Winglet V2",
    category: "Body Kit",
    bikeModel: ["AEROX"],
    price: 450000,
    rating: 4.8,
    isAvailable: true,
    specs: { Material: "ABS Injection", Finish: "Matte Black", Fitting: "Bolt-On PnP" }
  },
  {
    name: "Crash Bar Heavy Duty Stainless Steel",
    category: "Crash Bar",
    bikeModel: ["ADV160", "NMAX", "PCX", "AEROX"],
    price: 1350000,
    rating: 4.9,
    isAvailable: true,
    specs: { Material: "Seamless Stainless Steel", Diameter: "25mm", Weight: "4.2kg" }
  },
  {
    name: "Aluminum Expedition Side Box 25L (Pair)",
    category: "Side Box",
    price: 3800000,
    bikeModel: ["ADV160", "XMAX", "NMAX", "PCX"],
    rating: 4.9,
    isAvailable: true,
    specs: { Capacity: "25L x 2", Material: "Aircraft Grade Aluminum", Waterproof: "IP67 Certified" }
  },
  {
    name: "Touring Comfort Ergonomic Gel Seat",
    category: "Seat Touring",
    bikeModel: ["NMAX", "XMAX", "PCX", "AEROX"],
    price: 1200000,
    rating: 4.8,
    isAvailable: true,
    specs: { Foam: "High-Density Injection Gel", Cover: "Synthetic Leather Matte", Stitching: "Orange Thread" }
  },
  {
    name: "Dual Projector Fog Lamp Ultra Bright",
    category: "Fog Lamp",
    bikeModel: ["NMAX", "XMAX", "ADV160", "PCX", "AEROX"],
    price: 950000,
    rating: 5.0,
    isAvailable: true,
    specs: { Power: "60W Dual Color", Lumens: "6000lm", Waterproof: "IP68" }
  }
];

export async function seedProductsToFirestore() {
  try {
    const productsRef = collection(db, "products");
    const querySnapshot = await getDocs(productsRef);
    
    // Jika database kosong total, eksekusi penyuntikan data katalog baru
    if (querySnapshot.empty) {
      console.log("🚀 Menemukan database kosong. Menyuntikkan katalog komponen premium ke Firestore...");
      for (const product of PREMIUM_PRODUCTS) {
        await addDoc(productsRef, product);
      }
      console.log("✨ Seeding Data Sukses Dimasukkan!");
    } else {
      console.log("📊 Database sudah terisi data. Skrip seeding dilewati aman.");
    }
  } catch (error) {
    console.error("❌ Gagal melakukan seeding database:", error);
  }
}
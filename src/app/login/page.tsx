"use client";

import React, { useState } from "react";
import { auth, db } from "@/lib/firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  GoogleAuthProvider, 
  signInWithPopup 
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Loader2, Key, Mail } from "lucide-react";

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Fungsi sinkronisasi manifes identitas pengguna baru ke database Firestore
  const syncUserToFirestore = async (currentUser: any) => {
    try {
      const docRef = doc(db, "users", currentUser.uid);
      const docSnap = await getDoc(docRef);

      if (!docSnap.exists()) {
        await setDoc(docRef, {
          uid: currentUser.uid,
          email: currentUser.email,
          displayName: currentUser.displayName || email.split("@")[0] || "Rider Oprek",
          role: "customer",
          points: 0,
          badge: "Bronze Rider",
          createdAt: new Date().toISOString()
        });
      }
    } catch (err) {
      console.error("Gagal sinkronisasi data user baru ke Firestore:", err);
    }
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isRegister) {
        const credential = await createUserWithEmailAndPassword(auth, email, password);
        await syncUserToFirestore(credential.user);
        alert("🔥 Akun Rider berhasil dibuat! Menghubungkan ke dashboard pusat.");
      } else {
        const credential = await signInWithEmailAndPassword(auth, email, password);
        await syncUserToFirestore(credential.user);
      }
      // IMPROVEMENT: Setelah berhasil login, diarahkan langsung ke halaman beranda depan (root /)
      router.push("/");
    } catch (error: any) {
      console.error("Auth Error log:", error.code);
      if (error.code === "auth/invalid-credential") {
        alert("❌ Kredensial rahasia salah atau akun belum terdaftar di ledger.");
      } else if (error.code === "auth/email-already-in-use") {
        alert("⚠️ Alamat email ini sudah terdaftar di sistem garasi.");
      } else if (error.code === "auth/weak-password") {
        alert("🔒 Komposisi password terlalu lemah. Gunakan minimal 6 karakter.");
      } else {
        alert(error.message || "Terjadi gangguan otoritas masuk.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    
    try {
      setLoading(true);
      const result = await signInWithPopup(auth, provider);
      if (result.user) {
        await syncUserToFirestore(result.user);
        // IMPROVEMENT: Otoritas popup sukses, langsung arahkan ke beranda depan (root /)
        router.push("/");
      }
    } catch (error: any) {
      console.error("Google Auth Error:", error);
      if (error.code !== "auth/popup-closed-by-user") {
        alert(`Gagal otentikasi Google Engine: ${error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} 
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full space-y-8 bg-[#171717] border border-[#222222] p-8 rounded-[16px]"
      >
        <div className="text-center">
          <h2 className="text-2xl font-bold uppercase tracking-wider font-display text-white">
            {isRegister ? "Join The Community" : "Rider Authentication"}
          </h2>
          <p className="mt-2 text-xs text-[#A1A1AA] font-sans">
            Access your secure garage workspace and live order pipelines
          </p>
        </div>

        <form className="mt-8 space-y-4" onSubmit={handleAuth}>
          <div className="space-y-1 relative">
            <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA]">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 w-4 h-4 text-neutral-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-[#FF5A1F] transition"
                placeholder="rider@oprekprojek.com"
              />
            </div>
          </div>

          <div className="space-y-1 relative">
            <label className="text-[10px] uppercase tracking-widest font-bold text-[#A1A1AA]">Secret Key Password</label>
            <div className="relative">
              <Key className="absolute left-4 top-3.5 w-4 h-4 text-neutral-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0A0A0A] border border-[#222222] rounded-xl py-3 pl-11 pr-4 text-sm text-white focus:outline-none focus:border-[#FF5A1F] transition"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 bg-[#FF5A1F] text-white text-xs font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 hover:bg-[#e04f1a] transition disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
            {isRegister ? "Create Credentials" : "Authorize Access"}
          </button>
        </form>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-[#222222]"></div>
          <span className="flex-shrink mx-4 text-[10px] text-neutral-600 uppercase font-bold tracking-widest">OR</span>
          <div className="flex-grow border-t border-[#222222]"></div>
        </div>

        <button
          onClick={handleGoogleLogin}
          disabled={loading}
          className="w-full py-3 bg-transparent border border-[#222222] text-white text-xs font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 hover:bg-white/5 transition disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Continue With Google Engine"}
        </button>

        <p className="text-center text-xs text-[#A1A1AA] pt-2">
          {isRegister ? "Already standard registry member?" : "New variant vehicle rider?"}{" "}
          <span 
            onClick={() => setIsRegister(!isRegister)} 
            className="text-[#FF5A1F] font-bold cursor-pointer hover:underline"
          >
            {isRegister ? "Sign In Here" : "Register Account"}
          </span>
        </p>
      </motion.div>
    </div>
  );
}
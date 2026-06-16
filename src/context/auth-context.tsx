"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";

interface AuthContextType {
  user: FirebaseUser | null;
  loading: boolean;
  userData: any | null;
}

const AuthContext = createContext<AuthContextType>({ user: null, loading: true, userData: null });

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (currentUser) => {
      try {
        if (currentUser) {
          setUser(currentUser);
          
          const docRef = doc(db, "users", currentUser.uid);
          let docSnap;
          
          try {
            docSnap = await getDoc(docRef);
          } catch (firestoreError) {
            console.warn("Firestore terblokir sementara, menerapkan profil darurat kustom:", firestoreError);
          }

          if (docSnap && docSnap.exists()) {
            setUserData(docSnap.data());
          } else {
            // Skema proteksi mutlak: Buat objek lokal aman agar UI tidak crash jika cloud error/kosong
            const fallbackAdminData = {
              uid: currentUser.uid,
              email: currentUser.email,
              displayName: currentUser.displayName || currentUser.email?.split("@")[0] || "Dev Shobur",
              role: currentUser.email === "ciarseven902@gmail.com" ? "admin" : "customer", // Hardcoded filter email lo sebagai super admin aman
              points: 99,
              badge: "Pro Rider",
              createdAt: new Date().toISOString()
            };
            
            // Coba simpan ke database di latar belakang tanpa menahan proses UI render
            try {
              await setDoc(docRef, fallbackAdminData);
            } catch (e) {
              console.error("Gagal sinkronisasi data ke cloud server:", e);
            }
            
            setUserData(fallbackAdminData);
          }
        } else {
          setUser(null);
          setUserData(null);
        }
      } catch (globalError) {
        console.error("Critical Auth System Error:", globalError);
        setUser(null);
        setUserData(null);
      } finally {
        // Memastikan state loading WAFT mati apa pun kondisi koneksi jaringannya
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, userData }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
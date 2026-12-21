"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  User, onAuthStateChanged, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut, updateProfile,
  GoogleAuthProvider, GithubAuthProvider, signInWithPopup,
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { auth, db } from "./firebase";

export interface StudentProfile {
  uid: string; name: string; email: string; department: string; createdAt: string;
}

interface AuthContextType {
  user: User | null;
  profile: StudentProfile | null;
  loading: boolean;
  login:           (email: string, password: string) => Promise<void>;
  register:        (name: string, email: string, password: string, department: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithGithub: () => Promise<void>;
  logout:          () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

async function upsertProfile(user: User, extra?: Partial<StudentProfile>) {
  const ref  = doc(db, "students", user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    const data: StudentProfile = {
      uid:       user.uid,
      name:      extra?.name      || user.displayName || "Student",
      email:     extra?.email     || user.email       || "",
      department:extra?.department || "",
      createdAt: new Date().toISOString(),
    };
    await setDoc(ref, data);
    return data;
  }
  return snap.data() as StudentProfile;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user,    setUser]    = useState<User | null>(null);
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const ref  = doc(db, "students", u.uid);
        const snap = await getDoc(ref);
        setProfile(snap.exists() ? (snap.data() as StudentProfile) : null);
      } else { setProfile(null); }
      setLoading(false);
    });
  }, []);

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const register = async (name: string, email: string, password: string, department: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    const p = await upsertProfile(cred.user, { name, email, department });
    setProfile(p);
  };

  const loginWithGoogle = async () => {
    const cred = await signInWithPopup(auth, new GoogleAuthProvider());
    const p = await upsertProfile(cred.user);
    setProfile(p);
  };

  const loginWithGithub = async () => {
    const cred = await signInWithPopup(auth, new GithubAuthProvider());
    const p = await upsertProfile(cred.user);
    setProfile(p);
  };

  const logout = async () => { await signOut(auth); setProfile(null); };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, register, loginWithGoogle, loginWithGithub, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be inside AuthProvider");
  return ctx;
}

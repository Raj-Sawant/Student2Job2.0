"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, Shield } from "lucide-react";
import Link from "next/link";
import dynamic from "next/dynamic";
import AppLogo from "@/components/AppLogo";

const WebGL3DWaves = dynamic(() => import("@/components/WebGL3DWaves"), { ssr: false });

export default function AdminLoginPage() {
  const router = useRouter();
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState("");
  const [showPw,   setShowPw]   = useState(false);

  const handle = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const d = await res.json();
      if (!res.ok) { setError(d.error ?? "Invalid credentials."); return; }
      router.push("/admin/dashboard");
    } catch { setError("Network error. Please try again."); }
    finally   { setLoading(false); }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4 overflow-hidden">
      <WebGL3DWaves />
      <div className="fixed inset-0 z-[1] bg-black/50 backdrop-blur-[2px]" />

      <Link href="/" className="fixed top-6 left-6 z-50 flex items-center gap-1.5 text-[13px] text-zinc-400 hover:text-white transition-colors">
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m7-7-7 7 7 7" />
        </svg>
        Back
      </Link>

      <div className="relative z-10 w-full max-w-[400px]">
        {/* Header */}
        <div className="text-center mb-7">
          <div className="inline-flex flex-col items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 rounded-2xl bg-violet-600/40 blur-xl" />
              <div className="relative w-14 h-14 rounded-2xl bg-indigo-700 border border-indigo-600/40
                              flex items-center justify-center shadow-lg">
                <Shield className="w-7 h-7 text-white" strokeWidth={1.5} />
              </div>
            </div>
            <div>
              <h1 className="text-[22px] font-bold text-white tracking-tight">Admin Portal</h1>
              <p className="text-[13px] text-zinc-500 mt-0.5">Placement management system</p>
            </div>
          </div>
        </div>

        {/* Card */}
        <div className="rounded-2xl border border-white/[0.1] bg-[#08061a]/85 backdrop-blur-2xl p-6
                        shadow-[0_0_0_1px_rgba(124,58,237,0.18),0_24px_80px_-20px_rgba(0,0,0,0.8)]">
          {error && (
            <div className="flex items-center gap-2 mb-4 p-3 rounded-xl bg-red-500/[0.1] border border-red-500/25 text-red-300 text-[13px]">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          <form onSubmit={handle} className="space-y-3">
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                placeholder="Admin email"
                className="s2j-input s2j-input-icon" />
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
              <input type={showPw ? "text" : "password"} required value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Password"
                className="s2j-input s2j-input-icon pr-11" />
              <button type="button" onClick={() => setShowPw(!showPw)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-600 hover:text-zinc-300 transition-colors">
                {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <button type="submit" disabled={loading}
              className="btn-primary w-full mt-1"
              style={{ background: "linear-gradient(135deg,#6d28d9,#4338ca)" }}>
              {loading
                ? <><Loader2 className="w-4 h-4 animate-spin" /> Verifying…</>
                : "Sign In to Admin"}
            </button>
          </form>

          <div className="mt-5 pt-4 border-t border-white/[0.06] text-center">
            <p className="text-[11px] text-zinc-700">
              Credentials set in <code className="text-zinc-500">.env.local</code> — ADMIN_EMAIL / ADMIN_PASSWORD
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

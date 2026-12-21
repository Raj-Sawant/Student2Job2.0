"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, User, Building2, Eye, EyeOff, AlertCircle, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import AppLogo from "@/components/AppLogo";

const DEPARTMENTS = [
  "Computer Science","Information Technology",
  "Electronics & CS","ENTC","Mechanical","Civil",
];

/* ── Social provider button ───────────────────── */
function SocialBtn({ icon, label, onClick, disabled }: { icon: React.ReactNode; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      type="button"
      className="flex items-center justify-center gap-3 w-full px-4 py-3 rounded-xl
                 border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08]
                 text-[14px] font-medium text-zinc-200 disabled:opacity-50"
      style={{ transition: "background 160ms var(--ease-out), transform 120ms var(--ease-out)" }}
    >
      {icon}
      {label}
    </button>
  );
}

export default function AuthPage() {
  const router = useRouter();
  const { login, register, loginWithGoogle, loginWithGithub } = useAuth();

  const [tab,    setTab]    = useState<"login"|"register">("login");
  const [error,  setError]  = useState("");
  const [loading,setLoading]= useState(false);
  const [showPw, setShowPw] = useState(false);

  /* Login state */
  const [lEmail, setLEmail] = useState("");
  const [lPass,  setLPass]  = useState("");

  /* Register state */
  const [rName,  setRName]  = useState("");
  const [rEmail, setREmail] = useState("");
  const [rPass,  setRPass]  = useState("");
  const [rDept,  setRDept]  = useState("");

  const go = () => router.push("/dashboard");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setLoading(true);
    try { await login(lEmail, lPass); go(); }
    catch { setError("Invalid email or password."); }
    finally { setLoading(false); }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault(); setError(""); setLoading(true);
    if (!rName||!rEmail||!rPass||!rDept) { setError("Fill all fields."); setLoading(false); return; }
    if (rPass.length < 8)               { setError("Password needs 8+ characters."); setLoading(false); return; }
    try { await register(rName, rEmail, rPass, rDept); go(); }
    catch (err: unknown) {
      const m = err instanceof Error ? err.message : "";
      setError(m.includes("email-already-in-use") ? "Email already registered." : "Registration failed.");
    }
    finally { setLoading(false); }
  };

  const handleGoogle = async () => {
    setError(""); setLoading(true);
    try { await loginWithGoogle(); go(); }
    catch (err: unknown) {
      const m = err instanceof Error ? err.message : "";
      setError(m.includes("popup-closed") ? "" : "Google sign-in failed.");
    }
    finally { setLoading(false); }
  };

  const handleGithub = async () => {
    setError(""); setLoading(true);
    try { await loginWithGithub(); go(); }
    catch (err: unknown) {
      const m = err instanceof Error ? err.message : "";
      setError(m.includes("popup-closed") ? "" : "GitHub sign-in failed.");
    }
    finally { setLoading(false); }
  };

  const inp = (extra = "") =>
    `s2j-input s2j-input-icon ${extra}`;

  return (
    <div className="min-h-screen relative flex items-center justify-center px-4" style={{ background: "var(--bg)", overflow: "hidden" }}>
      {/* Warm ambient bg — matches the rest of the app */}
      <div className="fixed inset-0 z-0 pointer-events-none" style={{
        background: "radial-gradient(ellipse 60% 50% at 50% -10%, rgba(217,119,6,0.07) 0%, transparent 55%)"
      }} />

      {/* Subtle wave lines — purely decorative SVG, no WebGL */}
      <svg className="fixed inset-0 w-full h-full z-0 opacity-[0.04] pointer-events-none" aria-hidden="true" preserveAspectRatio="none">
        <defs>
          <linearGradient id="wl" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="transparent"/>
            <stop offset="30%" stopColor="rgba(245,158,11,1)"/>
            <stop offset="70%" stopColor="rgba(245,158,11,1)"/>
            <stop offset="100%" stopColor="transparent"/>
          </linearGradient>
        </defs>
        {[40, 48, 54, 60, 66].map((y, i) => (
          <path key={i}
            d={`M-10 ${y} Q 25 ${y - 6 + i} 50 ${y} T 110 ${y}`}
            fill="none" stroke="url(#wl)" strokeWidth="0.3"
            vectorEffect="non-scaling-stroke"
            style={{ transform: `scaleX(${100 / 100})` }}
          />
        ))}
      </svg>

      {/* Back link */}
      <Link href="/"
        className="fixed top-6 left-6 z-50 flex items-center gap-1.5 text-[13px] hover:text-white"
        style={{ color: "var(--text-secondary)", transition: "color 150ms var(--ease-out)" }}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 12H5m7-7-7 7 7 7"/>
        </svg>
        Back
      </Link>

      {/* ── Card ──────────────────────────────────────────── */}
      <div className="relative z-10 w-full max-w-[420px]">

        {/* Logo header */}
        <div className="text-center mb-7">
          <div className="inline-flex flex-col items-center gap-3">
            <AppLogo size={48} />
            <div>
              <h1 className="text-[22px] font-bold text-white tracking-tight"
                style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.025em" }}>Student Portal</h1>
              <p className="text-[13px] mt-0.5" style={{ color: "var(--text-secondary)" }}>Access your AI placement dashboard</p>
            </div>
          </div>
        </div>

        {/* Glass card */}
        <div className="rounded-2xl border p-5 sm:p-6"
          style={{
            background: "rgba(20,20,22,0.95)",
            border: "1px solid rgba(255,255,255,0.08)",
            backdropFilter: "blur(24px)",
            boxShadow: "0 24px 80px -20px rgba(0,0,0,0.7), 0 0 0 1px rgba(255,255,255,0.04)",
          }}>

          {/* Tab toggle */}
          <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white/[0.04] border border-white/[0.06] mb-5">
          {(["login","register"] as const).map(t => (
              <button key={t}
                onClick={() => { setTab(t); setError(""); }}
                className={`py-3 min-h-[44px] text-[14px] font-semibold rounded-lg`}
                style={{
                  transition: "background 150ms var(--ease-out), color 150ms var(--ease-out)",
                  background: tab === t ? "rgba(255,255,255,0.08)" : "transparent",
                  color: tab === t ? "var(--text-primary)" : "var(--text-muted)",
                  border: tab === t ? "1px solid rgba(255,255,255,0.08)" : "1px solid transparent",
                }}>
                {t === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          {/* Error banner */}
          {error && (
            <div className="flex items-center gap-2 mb-4 p-3 rounded-xl bg-red-500/[0.1] border border-red-500/25 text-red-300 text-[13px]">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          {/* ── Social login ── */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            <SocialBtn disabled={loading} onClick={handleGoogle}
              label="Google"
              icon={
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                </svg>
              }
            />
            <SocialBtn disabled={loading} onClick={handleGithub}
              label="GitHub"
              icon={
                <svg className="w-4 h-4 shrink-0 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"/>
                </svg>
              }
            />
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-4">
            <span className="flex-1 h-px bg-white/[0.08]" />
            <span className="text-[12px] text-zinc-600">or continue with email</span>
            <span className="flex-1 h-px bg-white/[0.08]" />
          </div>

          {/* ── Login form ── */}
          {tab === "login" ? (
            <form onSubmit={handleLogin} className="space-y-3">
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                <input type="email" required value={lEmail} onChange={e => setLEmail(e.target.value)}
                  placeholder="Email address" className={inp()} />
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                <input type={showPw ? "text":"password"} required value={lPass} onChange={e => setLPass(e.target.value)}
                  placeholder="Password" className={inp("pr-11")} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-zinc-600 hover:text-zinc-300" style={{ touchAction: 'manipulation' }}>
                  {showPw ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                </button>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                {loading ? <span className="spinner"/> : <>Sign In <ArrowRight className="w-4 h-4"/></>}
              </button>
            </form>
          ) : (
            /* ── Register form ── */
            <form onSubmit={handleRegister} className="space-y-3">
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                <input type="text" required value={rName} onChange={e => setRName(e.target.value)}
                  placeholder="Full name" className={inp()} />
              </div>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                <input type="email" required value={rEmail} onChange={e => setREmail(e.target.value)}
                  placeholder="Email address" className={inp()} />
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                <input type={showPw ? "text":"password"} required value={rPass} onChange={e => setRPass(e.target.value)}
                  placeholder="Password (8+ chars)" className={inp("pr-11")} />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-zinc-600 hover:text-zinc-300" style={{ touchAction: 'manipulation' }}>
                  {showPw ? <EyeOff className="w-4 h-4"/> : <Eye className="w-4 h-4"/>}
                </button>
              </div>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                <select required value={rDept} onChange={e => setRDept(e.target.value)}
                  className={`${inp()} appearance-none pr-4`}
                  style={{ background: "rgba(255,255,255,0.03)" }}>
                  <option value="">Select department</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d} style={{ background:"#08061a" }}>{d}</option>)}
                </select>
              </div>
              <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
                {loading ? <span className="spinner"/> : <>Create Account <ArrowRight className="w-4 h-4"/></>}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-[11px] text-zinc-700 mt-5">
          © 2025 Student2Job · Secure Firebase Authentication
        </p>
      </div>
    </div>
  );
}

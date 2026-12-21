"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Building2, Mail, Calendar, LogOut, TrendingUp, Award, BookOpen } from "lucide-react";
import Navbar from "@/components/Navbar";
import { useAuth } from "@/lib/auth-context";
import AppLogo from "@/components/AppLogo";

export default function ProfilePage() {
  const { user, profile, logout, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.push("/auth");
  }, [user, loading, router]);

  const handleLogout = async () => { await logout(); router.push("/auth"); };

  if (loading) return (
    <div className="page-root flex items-center justify-center">
      <div className="spinner" />
    </div>
  );

  const joinDate = profile?.createdAt
    ? new Date(profile.createdAt).toLocaleDateString("en-US", { year:"numeric", month:"long", day:"numeric" })
    : "—";

  const avatar = (profile?.name || user?.displayName || "S").charAt(0).toUpperCase();

  return (
    <div className="page-root">
      <div className="page-grid" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[280px] bg-violet-900/[0.06] rounded-full blur-[100px] pointer-events-none z-0" />
      <Navbar />

      <main className="z10 pt-28 pb-20 px-4 sm:px-6 max-w-3xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-white tracking-tight" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.025em" }}>My Profile</h1>
          <p className="text-zinc-500 text-[14px] mt-1">Manage your account and placement journey.</p>
        </div>

        <div className="grid gap-5 lg:grid-cols-3">
          {/* Avatar card */}
          <div className="s2j-card p-6 flex flex-col items-center text-center gap-4 lg:col-span-1">
            {/* Avatar */}
            <div className="relative">
              <div className="absolute inset-0 rounded-2xl bg-violet-600/40 blur-xl" />
              <div className="relative w-20 h-20 rounded-2xl bg-indigo-700
                              flex items-center justify-center text-[28px] font-bold text-white shadow-lg">
                {avatar}
              </div>
            </div>

            <div>
              <h2 className="text-[17px] font-semibold text-white">
                {profile?.name || user?.displayName || "Student"}
              </h2>
              <p className="text-[13px] text-zinc-500 mt-0.5">{profile?.department || "No department selected"}</p>
            </div>

            {/* Status */}
            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full
                            bg-emerald-500/[0.1] border border-emerald-500/20 text-emerald-400 text-[12px] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Active Student
            </div>

            <button onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl
                         border border-red-500/20 bg-red-500/[0.07] text-red-400
                         text-[14px] font-medium hover:bg-red-500/[0.12]"
              style={{ transition: "background 160ms var(--ease-out), transform 120ms var(--ease-out)" }}>
              <LogOut className="w-4 h-4" /> Sign Out
            </button>
          </div>

          {/* Details */}
          <div className="lg:col-span-2 space-y-4">
            {/* Account info */}
            <div className="s2j-card p-5">
              <h3 className="text-[15px] font-semibold text-white mb-4 flex items-center gap-2">
                <User className="w-4 h-4 text-violet-400" /> Account Information
              </h3>
              <div className="divide-y divide-white/[0.05]">
                {[
                  { icon: User,       label: "Full Name",    value: profile?.name || user?.displayName || "—" },
                  { icon: Mail,       label: "Email",        value: profile?.email || user?.email || "—" },
                  { icon: Building2,  label: "Department",   value: profile?.department || "Not selected" },
                  { icon: Calendar,   label: "Member Since", value: joinDate },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3 py-3.5">
                    <div className="w-8 h-8 rounded-lg bg-violet-500/[0.1] flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5 text-violet-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] text-zinc-600 uppercase tracking-wider">{label}</p>
                      <p className="text-[14px] text-zinc-200 font-medium truncate mt-0.5">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Mini stats */}
            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              {[
                { icon: TrendingUp, label: "Tools Used",  value: "6",   color: "var(--text-secondary)" },
                { icon: Award,      label: "Top Match",   value: "SWE", color: "var(--text-secondary)" },
                { icon: BookOpen,   label: "In Progress", value: "2",   color: "var(--text-secondary)" },
              ].map(({ icon: Icon, label, value, color }) => (
                <div key={label} className="s2j-card p-2.5 sm:p-3.5 text-center">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center mx-auto mb-2"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <Icon className="w-4 h-4" style={{ color }} />
                  </div>
                  <p className="text-[18px] font-bold text-white">{value}</p>
                  <p className="text-[10px] text-zinc-600 mt-0.5">{label}</p>
                </div>
              ))}
            </div>

            {/* Quick links */}
            <div className="s2j-card p-5">
              <h3 className="text-[15px] font-semibold text-white mb-3">Quick Actions</h3>
              <div className="grid grid-cols-1 xs:grid-cols-2 sm:grid-cols-2 gap-2">
                {[
                  { label: "Analyze Resume",    href: "/resume",      color: "var(--accent-hi)" },
                  { label: "Mock Interview",    href: "/mock",        color: "var(--accent-hi)" },
                  { label: "Career Suggestion", href: "/suggestion",  color: "var(--accent-hi)" },
                  { label: "Check Eligibility", href: "/eligibility", color: "var(--accent-hi)" },
                ].map(({ label, href, color }) => (
                  <a key={href} href={href}
                    className="flex items-center gap-2.5 px-3 py-3 rounded-xl border border-white/[0.07]
                               bg-white/[0.02] text-[13px] font-medium text-zinc-300
                               hover:text-white hover:bg-white/[0.05]"
                    style={{ transition: "background 160ms var(--ease-out), color 160ms var(--ease-out)" }}>
                    <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

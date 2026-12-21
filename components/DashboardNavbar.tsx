"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useState } from "react";
import {
  ScanLine, Mic2, Sparkles, CheckCircle2, Network,
  BrainCircuit, User, LogOut, ChevronDown, Bell, Search,
} from "lucide-react";

const navItems = [
  { href: "/resume",      icon: ScanLine,      label: "Resume" },
  { href: "/mock",        icon: Mic2,           label: "Interview" },
  { href: "/suggestion",  icon: Sparkles,       label: "Career AI" },
  { href: "/eligibility", icon: CheckCircle2,   label: "Eligibility" },
  { href: "/alumni",      icon: Network,        label: "Alumni" },
  { href: "/career-fit",  icon: BrainCircuit,   label: "Career Fit" },
];

export default function DashboardNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, logout } = useAuth();
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.push("/auth");
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-[#0a0a12]/80 backdrop-blur-xl">
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 flex items-center h-14 gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 mr-4 shrink-0">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
            <rect width="22" height="22" rx="6" fill="url(#dashLogoGrad)"/>
            <path d="M7 15C7 15 9 17 11 17C13 17 14.5 15.5 14.5 14C14.5 12.2 12.5 11.5 11 11C9.5 10.5 7.5 9.8 7.5 8C7.5 6.4 9 5 11 5C12.8 5 14.5 6 14.5 6" stroke="white" strokeWidth="1.4" strokeLinecap="round"/>
            <defs>
              <linearGradient id="dashLogoGrad" x1="0" y1="0" x2="22" y2="22">
                <stop stopColor="#7c3aed"/>
                <stop offset="1" stopColor="#4f46e5"/>
              </linearGradient>
            </defs>
          </svg>
          <span className="font-heading text-sm font-bold text-white tracking-tight hidden sm:block">
            Student2Job
          </span>
        </Link>

        {/* Nav links — scrollable on small screens */}
        <nav className="flex items-center gap-0.5 overflow-x-auto no-scrollbar flex-1">
          {navItems.map(({ href, icon: Icon, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? "bg-purple-500/15 text-purple-300 border border-purple-500/20"
                    : "text-zinc-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                {label}
              </Link>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Search */}
          <button className="hidden lg:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/8 text-zinc-500 hover:text-zinc-300 text-xs transition-all">
            <Search className="w-3.5 h-3.5" />
            <span>Search...</span>
          </button>

          {/* Notification */}
          <button className="flex items-center justify-center w-8 h-8 rounded-lg bg-white/5 border border-white/8 text-zinc-400 hover:text-white transition-all relative">
            <Bell className="w-3.5 h-3.5" />
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-purple-500" />
          </button>

          {/* Profile dropdown */}
          <div className="relative">
            <button
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/5 border border-white/8 hover:bg-white/10 transition-all"
            >
              <div className="w-5 h-5 rounded-full bg-indigo-700 flex items-center justify-center">
                <User className="w-3 h-3 text-white" />
              </div>
              <span className="hidden sm:block text-xs text-zinc-300 font-medium max-w-[80px] truncate">
                {profile?.name || user?.displayName || "Account"}
              </span>
              <ChevronDown className="w-3 h-3 text-zinc-500" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-white/10 bg-[#0f0f1a] shadow-2xl py-1.5 z-50">
                <div className="px-3 py-2 border-b border-white/5 mb-1">
                  <p className="text-xs font-medium text-white truncate">{profile?.name || "Student"}</p>
                  <p className="text-[10px] text-zinc-500 truncate">{profile?.email || user?.email}</p>
                </div>
                <Link
                  href="/profile"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <User className="w-3.5 h-3.5" /> My Profile
                </Link>
                <Link
                  href="/admin/login"
                  onClick={() => setProfileOpen(false)}
                  className="flex items-center gap-2 px-3 py-2 text-xs text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/></svg>
                  Admin Panel
                </Link>
                <div className="border-t border-white/5 mt-1 pt-1">
                  <button
                    onClick={() => { handleLogout(); setProfileOpen(false); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 transition-colors"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Sign Out
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

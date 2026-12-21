"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Grid2X2, Menu, X } from "lucide-react";

// Home-page-only floating pill navbar — matches the screenshot exactly
export default function HomeNavbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const links = [
    { href: "/", label: "Home" },
    { href: "/department", label: "Department" },
    { href: "/dashboard", label: "Dashboard" },
    { href: "/alumni", label: "Alumni" },
  ];

  return (
    <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 float-nav w-auto">
      <nav className="flex items-center gap-1 px-2 py-1.5 rounded-full border border-white/10 bg-black/60 backdrop-blur-2xl shadow-[0_0_40px_-8px_rgba(139,92,246,0.3)]">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 pl-3 pr-4">
          {/* Custom S2J SVG icon */}
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <circle cx="9" cy="9" r="8.5" stroke="url(#logoGrad)" strokeWidth="1"/>
            <path d="M5.5 11.5C5.5 11.5 7 13 9 13C11 13 12 11.8 12 10.5C12 9 10.5 8.5 9 8C7.5 7.5 6 7 6 5.5C6 4.2 7 3 9 3C10.8 3 12 4 12 4" stroke="url(#logoGrad2)" strokeWidth="1.3" strokeLinecap="round"/>
            <defs>
              <linearGradient id="logoGrad" x1="0" y1="0" x2="18" y2="18">
                <stop stopColor="#a855f7"/>
                <stop offset="1" stopColor="#6366f1"/>
              </linearGradient>
              <linearGradient id="logoGrad2" x1="5" y1="3" x2="13" y2="13">
                <stop stopColor="#c084fc"/>
                <stop offset="1" stopColor="#818cf8"/>
              </linearGradient>
            </defs>
          </svg>
          <span className="font-heading text-sm font-semibold text-white tracking-tight whitespace-nowrap">
            Student2Job
          </span>
        </Link>

        {/* Desktop links */}
        <div className="hidden md:flex items-center">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`px-4 py-1.5 text-xs font-medium rounded-full transition-all duration-200 ${
                pathname === link.href
                  ? "bg-white/10 text-white border border-white/10"
                  : "text-zinc-400 hover:text-white hover:bg-white/8"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Grid icon button */}
        <Link
          href="/dashboard"
          className="ml-1 mr-1 flex items-center justify-center w-8 h-8 rounded-full bg-white/8 border border-white/10 hover:bg-white/15 text-zinc-400 hover:text-white transition-all"
        >
          <Grid2X2 className="w-3.5 h-3.5" />
        </Link>

        {/* Mobile toggle */}
        <button
          className="md:hidden flex items-center justify-center w-8 h-8 rounded-full bg-white/8 border border-white/10 text-zinc-400 hover:text-white mr-1"
          onClick={() => setMobileOpen(!mobileOpen)}
        >
          {mobileOpen ? <X className="w-3.5 h-3.5" /> : <Menu className="w-3.5 h-3.5" />}
        </button>
      </nav>

      {/* Mobile dropdown */}
      {mobileOpen && (
        <div className="md:hidden mt-2 rounded-2xl border border-white/10 bg-black/80 backdrop-blur-2xl p-2 flex flex-col gap-1 min-w-[180px]">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                pathname === link.href
                  ? "bg-purple-500/15 text-purple-300"
                  : "text-zinc-400 hover:text-white hover:bg-white/5"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

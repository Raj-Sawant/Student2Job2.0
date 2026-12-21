"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, LogOut, User, Shield, Menu, X } from "lucide-react";
import AppLogo from "./AppLogo";

const NAV = [
  { href: "/",           label: "Home"       },
  { href: "/department", label: "Department" },
  { href: "/dashboard",  label: "Dashboard"  },
  { href: "/resume",     label: "Resume"     },
  { href: "/mock",       label: "Interview"  },
  { href: "/suggestion", label: "Career AI"  },
  { href: "/alumni",     label: "Alumni"     },
];

export default function Navbar() {
  const pathname = usePathname();
  const router   = useRouter();
  const { user, profile, logout } = useAuth();
  const [drop,   setDrop]   = useState(false);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  // Scroll-aware opacity — craft-floor: scroll edge effect, not a hard border
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!drop) return;
    const fn = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest("[data-dd]")) setDrop(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [drop]);

  const handleLogout = async () => {
    setDrop(false); setMobile(false);
    await logout();
    router.push("/auth");
  };

  return (
    <header
      className="fixed top-0 inset-x-0 z-50 flex justify-center"
      style={{ paddingTop: "14px" }}
    >
      <motion.nav
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
        className="flex items-center rounded-full"
        style={{
          background: scrolled
            ? "rgba(13,13,15,0.92)"
            : "rgba(13,13,15,0.76)",
          backdropFilter: "blur(24px) saturate(140%)",
          WebkitBackdropFilter: "blur(24px) saturate(140%)",
          border: "1px solid rgba(255,255,255,0.065)",
          boxShadow: scrolled
            ? "0 1px 0 rgba(255,255,255,0.03), 0 8px 32px -8px rgba(0,0,0,0.7)"
            : "0 1px 0 rgba(255,255,255,0.03)",
          transition: "background 220ms ease, box-shadow 220ms ease",
          padding: "5px 6px 5px 10px",
          gap: "2px",
          maxWidth: "calc(100vw - 24px)",
        }}
      >
        {/* Logo — subtle amber hover on the dot */}
        <Link href="/" className="flex items-center gap-2 pr-3 shrink-0 group">
          <div className="relative">
            <div
              className="absolute inset-0 rounded-xl opacity-0 group-hover:opacity-100 blur-md"
              style={{ background: "rgba(245,158,11,0.18)", transition: "opacity 200ms var(--ease-out)" }}
            />
            <AppLogo size={26} className="relative" />
          </div>
          <span
            className="hidden sm:block text-[13px] font-semibold text-white/85"
            style={{ fontFamily: "var(--font-body)", letterSpacing: "-0.02em" }}
          >
            Student2Job
          </span>
        </Link>

        {/* Divider */}
        <span className="hidden md:block w-px h-3.5 bg-white/[0.1] shrink-0 mx-2" />

        {/* Nav links — sliding amber underline active indicator */}
        <div className="hidden md:flex items-center gap-0.5">
          {NAV.map(({ href, label }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className="relative px-3 py-1.5 text-[12.5px] font-medium whitespace-nowrap"
                style={{
                  fontFamily: "var(--font-body)",
                  color: active ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.4)",
                  transition: "color 130ms var(--ease-out)",
                  letterSpacing: "-0.005em",
                }}
              >
                {label}
                {active && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-x-2 bottom-0 h-px rounded-full"
                    style={{ background: "var(--accent-hi)" }}
                    transition={{ type: "spring", bounce: 0.15, duration: 0.38 }}
                  />
                )}
              </Link>
            );
          })}
        </div>

        {/* Divider */}
        <span className="hidden md:block w-px h-3.5 bg-white/[0.1] shrink-0 mx-2" />

        {/* Auth */}
        <div className="flex items-center gap-1.5 shrink-0">
          {user ? (
            <div className="relative" data-dd>
              <button
                onClick={() => setDrop(!drop)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full"
                style={{
                  background: "rgba(255,255,255,0.055)",
                  border: "1px solid rgba(255,255,255,0.09)",
                  transition: "background 140ms var(--ease-out)",
                }}
              >
                <div
                  className="w-6 h-6 rounded-full bg-indigo-700 flex items-center justify-center text-[11px] font-bold text-white shrink-0"
                  style={{ fontFamily: "var(--font-body)" }}
                >
                  {(profile?.name || user.displayName || "S").charAt(0).toUpperCase()}
                </div>
                <span className="hidden sm:block text-[12px] text-white/70 font-medium max-w-[60px] truncate">
                  {profile?.name?.split(" ")[0] || user.displayName?.split(" ")[0] || "Me"}
                </span>
                <motion.div
                  animate={{ rotate: drop ? 180 : 0 }}
                  transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                >
                  <ChevronDown className="w-3 h-3 text-white/40" />
                </motion.div>
              </button>

              <AnimatePresence>
                {drop && (
                  <motion.div
                    key="dropdown"
                    initial={{ opacity: 0, scale: 0.95, y: -4 }}
                    animate={{ opacity: 1, scale: 1,    y: 0  }}
                    exit={{    opacity: 0, scale: 0.95, y: -4 }}
                    transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
                    className="absolute right-0 top-full mt-2 w-48 rounded-xl overflow-hidden z-50"
                    style={{
                      background: "rgba(10,10,20,0.98)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      backdropFilter: "blur(20px)",
                      boxShadow: "0 16px 48px -8px rgba(0,0,0,0.8)",
                      transformOrigin: "top right",
                    }}
                  >
                    <div className="px-3.5 py-3 border-b border-white/[0.06]">
                      <p className="text-[13px] font-semibold text-white truncate">{profile?.name || "Student"}</p>
                      <p className="text-[11px] text-white/35 truncate mt-0.5">{profile?.email || user.email}</p>
                    </div>
                    <div className="py-1">
                      {[
                        { href: "/profile",     icon: User,   label: "My Profile" },
                        { href: "/admin/login", icon: Shield, label: "Admin Panel" },
                      ].map(({ href, icon: Icon, label }) => (
                        <Link
                          key={href}
                          href={href}
                          onClick={() => setDrop(false)}
                          className="flex items-center gap-2.5 px-3.5 py-2.5 text-[12.5px] text-white/55 hover:text-white hover:bg-white/[0.05]"
                          style={{ transition: "background 130ms ease, color 130ms ease" }}
                        >
                          <Icon className="w-3.5 h-3.5 shrink-0 text-white/30" /> {label}
                        </Link>
                      ))}
                    </div>
                    <div className="border-t border-white/[0.06] py-1">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-3.5 py-2.5 text-[12.5px] text-red-400/80 hover:text-red-300 hover:bg-red-500/[0.07]"
                        style={{ transition: "background 130ms ease, color 130ms ease" }}
                      >
                        <LogOut className="w-3.5 h-3.5 shrink-0" /> Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <>
              <Link
                href="/auth"
                className="px-3.5 py-1.5 rounded-full text-[12.5px] font-medium text-white/50 hover:text-white/80 whitespace-nowrap"
                style={{ transition: "color 140ms ease" }}
              >
                Sign In
              </Link>
              <Link
                href="/auth"
                className="px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold whitespace-nowrap"
                style={{
                  background: "var(--accent-hi)",
                  color: "#0d0d0f",
                  fontFamily: "var(--font-body)",
                  transition: "background 130ms var(--ease-out), transform 110ms var(--ease-out)",
                }}
              >
                Get Started
              </Link>
            </>
          )}

          {/* Mobile burger — min 44px touch target */}
          <button
            onClick={() => setMobile(!mobile)}
            className="md:hidden flex items-center justify-center rounded-full text-white/40 hover:text-white/80 hover:bg-white/[0.06]"
            style={{ width: 44, height: 44, marginLeft: "2px", transition: "background 130ms ease, color 130ms ease" }}
            aria-label="Toggle menu"
          >
            <AnimatePresence mode="wait">
              {mobile ? (
                <motion.div
                  key="x"
                  initial={{ rotate: -45, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 45, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <X className="w-4 h-4" />
                </motion.div>
              ) : (
                <motion.div
                  key="menu"
                  initial={{ rotate: 45, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -45, opacity: 0 }}
                  transition={{ duration: 0.15 }}
                >
                  <Menu className="w-4 h-4" />
                </motion.div>
              )}
            </AnimatePresence>
          </button>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobile && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0,  scale: 1    }}
            exit={{    opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            className="md:hidden absolute top-[58px] inset-x-3 rounded-xl p-2 flex flex-col gap-0.5 overflow-y-auto no-scrollbar"
            style={{
              background: "rgba(13,13,15,0.98)",
              border: "1px solid rgba(255,255,255,0.08)",
              backdropFilter: "blur(24px)",
              boxShadow: "0 20px 60px -12px rgba(0,0,0,0.8)",
              maxHeight: "calc(100svh - 76px)",
            }}
          >
            {NAV.map(({ href, label }, i) => (
              <motion.div
                key={href}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03, duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
              >
                <Link
                  href={href}
                  onClick={() => setMobile(false)}
                  className="block px-4 py-2.5 rounded-lg text-[14px] font-medium"
                  style={{
                    color: pathname === href ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.45)",
                    background: pathname === href ? "rgba(217,119,6,0.09)" : "transparent",
                    transition: "background 130ms ease, color 130ms ease",
                  }}
                >
                  {label}
                </Link>
              </motion.div>
            ))}
            <div className="mt-1 pt-2 border-t border-white/[0.06] flex gap-2">
              <Link href="/auth" onClick={() => setMobile(false)}
                className="flex-1 block px-3 py-2.5 rounded-lg text-center text-[13px] font-medium text-white/50 border border-white/[0.08]">
                Sign In
              </Link>
              <Link href="/auth" onClick={() => setMobile(false)}
                className="flex-1 block px-3 py-2.5 rounded-lg text-center text-[13px] font-semibold"
                style={{ background: "var(--accent-hi)", color: "#0d0d0f" }}>
                Get Started
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

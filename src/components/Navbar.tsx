"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiMenu, HiX } from "react-icons/hi";
import { FaGooglePlay } from "react-icons/fa6";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.ybconnect.app";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Pricing", href: "/pricing" },
  { label: "Video Guide", href: "/zoom-guide" },
  { label: "Contact", href: "/contact" },
];

// Razor-sharp YBC Bridge + Waving Dots + [Y][B][C] Logo Mark
function YbcNavLogo() {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex flex-col items-center">
        {/* Bridge Arch + Waving Dots */}
        <svg
          width="48"
          height="18"
          viewBox="0 0 80 30"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="navBridgeGrad" x1="0" y1="15" x2="80" y2="15" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F15628" />
              <stop offset="50%" stopColor="#F78E23" />
              <stop offset="100%" stopColor="#FBAE28" />
            </linearGradient>
          </defs>
          <path
            d="M6 27 C 20 8, 60 8, 74 27"
            stroke="url(#navBridgeGrad)"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <motion.circle
            cx="21"
            cy="9"
            r="4.2"
            fill="#F15A29"
            animate={{ y: [0, -2.5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.circle
            cx="59"
            cy="9"
            r="4.2"
            fill="#FAA928"
            animate={{ y: [0, -2.5, 0] }}
            transition={{
              duration: 1.8,
              delay: 0.45,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </svg>

        {/* Y B C Tiles */}
        <div className="flex items-center gap-[2.5px] -mt-0.5">
          {["Y", "B", "C"].map((letter) => (
            <span
              key={letter}
              className="w-[15px] h-[15px] rounded-[3.5px] bg-[#FBC11A] text-black text-[10px] font-black flex items-center justify-center leading-none"
            >
              {letter}
            </span>
          ))}
        </div>
      </div>

      <div className="hidden sm:flex flex-col leading-tight">
        <span className="text-[15px] font-extrabold tracking-tight text-slate-900">
          YBC
        </span>
        <span className="text-[10px] font-semibold text-slate-500 tracking-wide">
          Your Bridge to Connect
        </span>
      </div>
    </div>
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  return (
    <header
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? "bg-white/90 backdrop-blur-xl border-b border-slate-200/80 shadow-[0_4px_24px_rgba(15,23,42,0.05)]"
          : "bg-white/80 backdrop-blur-md border-b border-slate-100"
      }`}
    >
      <nav className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 h-[72px] flex items-center justify-between">
        {/* Brand Logo */}
        <Link href="/" className="group flex items-center focus:outline-none">
          <YbcNavLogo />
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden lg:flex items-center gap-1 bg-slate-100/80 p-1 rounded-full border border-slate-200/70">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative px-4 py-1.5 rounded-full text-[13px] font-semibold transition-colors duration-200 ${
                  isActive
                    ? "text-slate-950"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="navActivePill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-white shadow-sm border border-slate-200/80 -z-10"
                  />
                )}
                {link.label}
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 bg-slate-950 text-white px-5 py-2.5 rounded-full text-[13px] font-bold hover:bg-slate-800 active:scale-[0.98] transition-all shadow-sm"
          >
            <FaGooglePlay className="text-[#FBC11A] text-xs" />
            <span>Get YBC App</span>
          </a>

          <button
            type="button"
            aria-label="Toggle Menu"
            onClick={() => setIsOpen((prev) => !prev)}
            className="lg:hidden w-10 h-10 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-900 flex items-center justify-center text-xl transition-colors"
          >
            {isOpen ? <HiX /> : <HiMenu />}
          </button>
        </div>
      </nav>

      {/* Mobile Dropdown Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="lg:hidden overflow-hidden bg-white border-b border-slate-200 shadow-lg"
          >
            <div className="px-5 py-4 flex flex-col gap-1.5">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className={`px-4 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                      isActive
                        ? "bg-slate-950 text-white"
                        : "text-slate-700 hover:bg-slate-100"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}

              <div className="pt-2 mt-2 border-t border-slate-100 flex flex-wrap gap-3 px-2 text-xs font-medium text-slate-500">
                <Link href="/legal" onClick={() => setIsOpen(false)} className="hover:text-slate-900">
                  Privacy Policy
                </Link>
                <span>•</span>
                <Link href="/terms" onClick={() => setIsOpen(false)} className="hover:text-slate-900">
                  Terms
                </Link>
                <span>•</span>
                <Link href="/refund" onClick={() => setIsOpen(false)} className="hover:text-slate-900">
                  Refund Policy
                </Link>
              </div>

              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 w-full inline-flex items-center justify-center gap-2 bg-slate-950 text-white py-3 rounded-xl text-sm font-bold"
              >
                <FaGooglePlay className="text-[#FBC11A]" />
                <span>Download YBC App</span>
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
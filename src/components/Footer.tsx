"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  FaInstagram,
  FaLinkedin,
  FaTwitter,
  FaYoutube,
  FaGooglePlay,
  FaApple,
  FaEnvelope,
} from "react-icons/fa6";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.ybconnect.app";

function YbcFooterLogo() {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="flex flex-col items-center bg-black px-2.5 py-2 rounded-xl border border-slate-800 shadow-sm">
        <svg
          width="48"
          height="17"
          viewBox="0 0 80 30"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="footerBridgeGrad" x1="0" y1="15" x2="80" y2="15" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F15628" />
              <stop offset="50%" stopColor="#F78E23" />
              <stop offset="100%" stopColor="#FBAE28" />
            </linearGradient>
          </defs>
          <path
            d="M6 27 C 20 8, 60 8, 74 27"
            stroke="url(#footerBridgeGrad)"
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

      <div>
        <div className="text-lg font-extrabold tracking-tight text-slate-950">
          YBC
        </div>
        <div className="text-xs font-semibold text-slate-500">
          Your Bridge to Connect
        </div>
      </div>
    </div>
  );
}

export default function Footer() {
  const socials = [
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/yashwanth-bondapalli-37b6a7255",
      Icon: FaLinkedin,
    },
    { label: "Instagram", href: "#", Icon: FaInstagram },
    { label: "Twitter", href: "#", Icon: FaTwitter },
    { label: "YouTube", href: "#", Icon: FaYoutube },
  ];

  return (
    <footer className="bg-slate-50 border-t border-slate-200 pt-16 pb-10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        {/* Top Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link href="/" className="inline-block mb-5">
              <YbcFooterLogo />
            </Link>

            <p className="text-sm text-slate-600 leading-relaxed max-w-sm mb-6">
              1:1 video mentorship, jobs, events, and career clarity—connecting
              learners directly with verified professionals across 30 domains.
            </p>

            <a
              href="mailto:yashwanthbondapalli@ybconnect.in"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-slate-950 mb-6 transition-colors"
            >
              <FaEnvelope className="text-[#0A66C2]" />
              <span>yashwanthbondapalli@ybconnect.in</span>
            </a>

            <div className="flex items-center gap-2.5">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
                  aria-label={label}
                  className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-slate-950 hover:text-[#FBC11A] hover:border-slate-950 transition-all duration-200 shadow-xs"
                >
                  <Icon className="text-[15px]" />
                </a>
              ))}
            </div>
          </div>

          {/* Platform Links */}
          <div className="md:col-span-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-4">
              Platform
            </h4>
            <ul className="flex flex-col gap-3 text-sm font-medium text-slate-600">
              <li>
                <Link href="/about" className="hover:text-slate-950 transition-colors">
                  About YBC
                </Link>
              </li>
              <li>
                <Link href="/pricing" className="hover:text-slate-950 transition-colors">
                  Pricing & Fees
                </Link>
              </li>
              <li>
                <Link href="/zoom-guide" className="hover:text-slate-950 transition-colors">
                  1:1 Video Guide
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-slate-950 transition-colors">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Links */}
          <div className="md:col-span-2">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-4">
              Trust & Legal
            </h4>
            <ul className="flex flex-col gap-3 text-sm font-medium text-slate-600">
              <li>
                <Link href="/legal" className="hover:text-slate-950 transition-colors">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-slate-950 transition-colors">
                  Terms & Rules
                </Link>
              </li>
              <li>
                <Link href="/refund" className="hover:text-slate-950 transition-colors">
                  Refund Protection
                </Link>
              </li>
            </ul>
          </div>

          {/* Download Column */}
          <div className="md:col-span-3">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 mb-4">
              Get the App
            </h4>
            <div className="flex flex-col gap-3">
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="bg-slate-950 text-white rounded-xl px-4 py-3 flex items-center gap-3 hover:bg-slate-800 transition-all shadow-sm"
              >
                <FaGooglePlay className="text-lg text-[#FBC11A] shrink-0" />
                <div className="text-left leading-tight">
                  <div className="text-[10px] text-slate-400 font-medium">
                    Get it on
                  </div>
                  <div className="text-sm font-bold">Google Play</div>
                </div>
              </a>

              <div className="bg-white border border-slate-200 rounded-xl px-4 py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <FaApple className="text-xl text-slate-900 shrink-0" />
                  <div className="text-left leading-tight">
                    <div className="text-[10px] text-slate-500 font-medium">
                      iOS App
                    </div>
                    <div className="text-sm font-bold text-slate-900">
                      App Store
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                  Soon
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-slate-200 pt-6 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-slate-500 font-medium">
          <p>
            © {new Date().getFullYear()}{" "}
            <span className="text-slate-900 font-bold">YBC</span> (ybconnect.in).
            All rights reserved.
          </p>
          <p>Built in Hyderabad, India • Your Bridge to Connect</p>
        </div>
      </div>
    </footer>
  );
}
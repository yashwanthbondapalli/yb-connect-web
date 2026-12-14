"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, Variants } from "framer-motion";
import {
  FaVideo,
  FaMobileScreen,
  FaLaptop,
  FaClock,
  FaShieldHalved,
  FaDesktop,
  FaComments,
  FaVideoSlash,
  FaCircleCheck,
  FaHourglassHalf,
  FaWifi,
  FaMicrophone,
  FaGooglePlay,
  FaArrowRight,
  FaEnvelope,
} from "react-icons/fa6";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.ybconnect.app";
const SUPPORT_EMAIL = "yashwanthbondapalli@ybconnect.in";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_SMOOTH },
  },
};

const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const STUDIO_HIGHLIGHTS = [
  {
    icon: FaVideo,
    label: "No External Apps Needed",
    bg: "bg-blue-50",
    color: "text-[#0A66C2]",
  },
  {
    icon: FaLaptop,
    label: "Phone & Laptop Ready",
    bg: "bg-amber-50",
    color: "text-amber-700",
  },
  {
    icon: FaVideoSlash,
    label: "Private & Never Recorded",
    bg: "bg-emerald-50",
    color: "text-emerald-700",
  },
];

const CALL_TIMELINE = [
  {
    badge: "5 MIN BEFORE",
    title: "Your Private Room Unlocks",
    desc: "Head to the Bookings tab in YBC. Your Join Call button unlocks 5 minutes before your scheduled IST start time so you can test audio and camera calmly.",
    icon: FaClock,
  },
  {
    badge: "LIVE 1:1 CALL",
    title: "Talk, Share Screen & Chat",
    desc: "Enjoy clear 1:1 video with screen sharing for resumes, code, or pitch decks, plus built-in live chat for links and notes.",
    icon: FaDesktop,
  },
  {
    badge: "50% FAIR-PLAY",
    title: "Automatic Attendance Protection",
    desc: "Once both sides spend at least 50% of the booked time together, the session counts as completed. If a mentor misses, 100% returns to your Refund Wallet.",
    icon: FaShieldHalved,
  },
  {
    badge: "+10 MIN GRACE",
    title: "Extra Reconnect Window",
    desc: "If your internet blinks or you need a few extra minutes to wrap up, your room stays open for 10 extra minutes past the scheduled end time.",
    icon: FaHourglassHalf,
  },
];

const DEVICE_GUIDES = {
  mobile: {
    title: "Joining from the YBC Mobile App",
    subtitle: "Best for quick 10–30 minute career talks anywhere.",
    steps: [
      {
        title: "Open your Bookings tab",
        desc: "Tap the confirmed session card inside the YBC app 5 minutes before your scheduled IST time.",
      },
      {
        title: "Tap “Join 1:1 Video Call”",
        desc: "No third-party apps or separate meeting passwords needed—the video room opens right inside YBC.",
      },
      {
        title: "Allow Camera & Microphone",
        desc: "When prompted the first time, allow Camera and Microphone access so your mentor can see and hear you clearly.",
      },
      {
        title: "Use In-Call Controls",
        desc: "Toggle mute, switch front/rear camera, open live chat, or share your screen directly from the bottom bar.",
      },
    ],
  },
  laptop: {
    title: "Joining from Your Laptop Browser",
    subtitle: "Ideal for resume walkthroughs, coding reviews, and screen sharing.",
    steps: [
      {
        title: "Open your confirmed booking link",
        desc: "Use your personal YBC call link from your confirmation email or the app’s Join on Laptop option.",
      },
      {
        title: "Sign in to confirm it’s you",
        desc: "Every YBC room is strictly locked to the booked learner and mentor—nobody else can enter even with a link.",
      },
      {
        title: "Check Camera & Mic in Chrome / Edge / Safari",
        desc: "Click Allow on the browser camera and microphone prompt and pick your headset if connected.",
      },
      {
        title: "Share Full Screen or a Single Window",
        desc: "Present your resume, portfolio, slides, or code editor cleanly in HD while keeping live chat open beside you.",
      },
    ],
  },
};

const STUDIO_FEATURES = [
  {
    icon: FaDesktop,
    title: "One-Tap Screen Sharing",
    desc: "Walk through resumes, portfolios, code, or startup decks together without switching windows or pasting messy links.",
  },
  {
    icon: FaComments,
    title: "Built-In Live Chat",
    desc: "Drop portfolio URLs, job links, book recommendations, or action notes right inside the call.",
  },
  {
    icon: FaVideoSlash,
    title: "Zero Recording, Strict Privacy",
    desc: "YBC never records or stores your calls. Every room is strictly 1:1 between the booked learner and verified mentor.",
  },
];

const QUICK_TIPS = [
  {
    icon: FaWifi,
    title: "If your network drops mid-call",
    desc: "Simply tap Join Call again. Your room stays active throughout the session plus a 10-minute grace window after the scheduled end time.",
  },
  {
    icon: FaMicrophone,
    title: "If audio or camera isn’t working",
    desc: "Check that Camera and Microphone permissions are turned on for YBC (or your browser) and close any other app currently using your camera.",
  },
  {
    icon: FaShieldHalved,
    title: "If the other person doesn’t show up",
    desc: "Stay in the room during the wait window so attendance is tracked fairly. If a mentor misses, 100% of your fee goes back to your Refund Wallet.",
  },
];

export default function VideoCallGuide() {
  const [deviceTab, setDeviceTab] = useState<"mobile" | "laptop">("mobile");
  const currentGuide = DEVICE_GUIDES[deviceTab];

  return (
    <div className="bg-white min-h-screen text-slate-900 font-sans overflow-x-hidden selection:bg-[#FBC11A] selection:text-black">
      {/* ====================================================================
          1. HERO HEADER
      ==================================================================== */}
      <section className="relative bg-slate-50 border-b border-slate-200 pt-14 pb-12 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.35]"
          style={{
            backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />

        <div className="max-w-5xl mx-auto px-5 sm:px-8 relative z-10">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-[0_10px_35px_rgba(15,23,42,0.05)]"
          >
            <div className="bg-slate-950 text-white px-6 sm:px-9 py-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-[#FBC11A] mb-2">
                  <FaVideo />
                  <span>YBC Built-In Video Studio</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                  How 1:1 Video Calls Work on YBC
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-2 max-w-2xl font-medium leading-relaxed">
                  No third-party apps, no expired meeting links, and no awkward
                  setup. Every mentorship session runs privately right inside
                  YBC—on your phone or laptop browser.
                </p>
              </div>

              <div className="flex items-center gap-1.5 self-start sm:self-center shrink-0">
                {["Y", "B", "C"].map((letter) => (
                  <span
                    key={letter}
                    className="w-9 h-9 rounded-lg bg-[#FBC11A] text-black text-lg font-black flex items-center justify-center"
                  >
                    {letter}
                  </span>
                ))}
              </div>
            </div>

            <div className="h-1 bg-[#FBC11A]" />

            <div className="px-6 sm:px-9 py-5 flex flex-wrap gap-3">
              {STUDIO_HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full ${item.bg} ${item.color} text-xs font-bold`}
                  >
                    <Icon />
                    <span>{item.label}</span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          2. CALL TIMELINE (4 KEY MILESTONES)
      ==================================================================== */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="mb-10"
          >
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#0A66C2]">
              Session Timeline
            </span>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 mt-1.5">
              What happens from booking to wrap-up
            </h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={stagger}
            className="grid grid-cols-1 sm:grid-cols-2 gap-5"
          >
            {CALL_TIMELINE.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  className="bg-slate-50/70 hover:bg-white border border-slate-200 rounded-2xl p-6 transition-all hover:shadow-md"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-950 text-[#FBC11A] flex items-center justify-center text-base">
                      <Icon />
                    </div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-950 mb-1.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">
                    {item.desc}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          3. INTERACTIVE JOIN GUIDE (MOBILE APP vs LAPTOP BROWSER)
      ==================================================================== */}
      <section className="py-16 bg-slate-50/80 border-y border-slate-200/80">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-5 mb-8">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#0A66C2]">
                Step-by-Step Guide
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 mt-1.5">
                How to join your 1:1 session
              </h2>
            </div>

            <div className="inline-flex items-center bg-white p-1.5 rounded-2xl border border-slate-200 self-start sm:self-auto shadow-xs">
              <button
                type="button"
                onClick={() => setDeviceTab("mobile")}
                className={`relative px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-colors ${
                  deviceTab === "mobile"
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {deviceTab === "mobile" && (
                  <motion.span
                    layoutId="videoDevicePill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-slate-950 -z-0"
                  />
                )}
                <FaMobileScreen className="relative z-10" />
                <span className="relative z-10">Mobile App</span>
              </button>

              <button
                type="button"
                onClick={() => setDeviceTab("laptop")}
                className={`relative px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-colors ${
                  deviceTab === "laptop"
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {deviceTab === "laptop" && (
                  <motion.span
                    layoutId="videoDevicePill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-slate-950 -z-0"
                  />
                )}
                <FaLaptop className="relative z-10" />
                <span className="relative z-10">Laptop Browser</span>
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={deviceTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EASE_SMOOTH }}
              className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs"
            >
              <div className="mb-6 pb-5 border-b border-slate-100">
                <h3 className="text-lg sm:text-xl font-black text-slate-950">
                  {currentGuide.title}
                </h3>
                <p className="text-sm text-slate-500 font-medium mt-1">
                  {currentGuide.subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {currentGuide.steps.map((st, idx) => (
                  <div
                    key={st.title}
                    className="flex items-start gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-200/70"
                  >
                    <span className="w-7 h-7 rounded-lg bg-slate-950 text-[#FBC11A] text-xs font-black flex items-center justify-center shrink-0">
                      0{idx + 1}
                    </span>
                    <div>
                      <h4 className="text-sm font-extrabold text-slate-950 mb-1">
                        {st.title}
                      </h4>
                      <p className="text-xs sm:text-[13px] text-slate-600 leading-relaxed font-medium">
                        {st.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ====================================================================
          4. BUILT-IN TOOLS & QUICK TROUBLESHOOTING
      ==================================================================== */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-12">
          {/* 3 Studio Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {STUDIO_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <motion.div
                  key={feat.title}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.2 }}
                  variants={fadeUp}
                  className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 text-[#0A66C2] flex items-center justify-center mb-4">
                    <Icon />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-950 mb-1.5">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">
                    {feat.desc}
                  </p>
                </motion.div>
              );
            })}
          </div>

          {/* Quick Troubleshooting */}
          <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#0A66C2] mb-2">
              <FaCircleCheck />
              <span>Quick Troubleshooting</span>
            </div>
            <h3 className="text-xl font-black text-slate-950 mb-6">
              Smooth call checklist
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {QUICK_TIPS.map((tip) => {
                const Icon = tip.icon;
                return (
                  <div
                    key={tip.title}
                    className="bg-white border border-slate-200 rounded-2xl p-5"
                  >
                    <div className="w-9 h-9 rounded-xl bg-slate-950 text-[#FBC11A] flex items-center justify-center text-sm mb-3">
                      <Icon />
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-950 mb-1.5">
                      {tip.title}
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      {tip.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bottom Support / Download Card */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="bg-slate-950 text-white rounded-3xl p-7 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div>
              <div className="text-xs font-extrabold uppercase tracking-widest text-[#FBC11A] mb-1.5">
                Need Help Joining a Call?
              </div>
              <h3 className="text-xl sm:text-2xl font-black mb-2">
                Our support desk is ready to help
              </h3>
              <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-lg">
                Having trouble with audio, permissions, or a booked slot? Reach
                out directly or download the latest YBC app for the smoothest
                1:1 video experience.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 shrink-0">
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#FBC11A] text-black px-5 py-3.5 rounded-xl text-xs font-black hover:bg-[#eab308] transition-colors"
              >
                <FaGooglePlay />
                <span>Get YBC App</span>
              </a>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white px-5 py-3.5 rounded-xl text-xs font-bold transition-colors"
              >
                <FaEnvelope />
                <span>Contact Support</span>
                <FaArrowRight className="text-[10px]" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
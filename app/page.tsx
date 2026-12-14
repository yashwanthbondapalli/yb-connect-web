"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, Variants } from "framer-motion";
import {
  FaArrowRight,
  FaVideo,
  FaShieldHalved,
  FaBriefcase,
  FaCalendarCheck,
  FaFileLines,
  FaCircleCheck,
  FaClock,
  FaGooglePlay,
  FaLinkedin,
  FaInstagram,
  FaEnvelope,
  FaLaptop,
  FaWallet,
  FaUsers,
  FaBolt,
} from "react-icons/fa6";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.ybconnect.app";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE_SMOOTH },
  },
};

const stagger: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const PLATFORM_METRICS = [
  { value: "30", label: "Career & Life Domains" },
  { value: "10–60m", label: "Flexible 1:1 Sessions" },
  { value: "100%", label: "No-Show Refund Safe" },
  { value: "90%", label: "Mentor Payout Share" },
];

const FEATURE_CARDS = [
  {
    icon: FaVideo,
    badge: "NO ZOOM NEEDED",
    title: "Built-In 1:1 HD Video Studio",
    desc: "Join private video calls directly inside the YBC app or on your laptop browser with screen sharing and live chat—zero external links.",
    accent: "text-[#0A66C2]",
    bg: "bg-blue-50",
    border: "border-blue-100",
  },
  {
    icon: FaShieldHalved,
    badge: "FAIR-PLAY",
    title: "50% Rule & 100% Refund Safety",
    desc: "If a mentor cancels or misses a paid call, 100% of your fee returns to your Refund Wallet. Mentors are equally protected on learner no-shows.",
    accent: "text-emerald-700",
    bg: "bg-emerald-50",
    border: "border-emerald-100",
  },
  {
    icon: FaFileLines,
    badge: "NEYO AI",
    title: "Smart ATS Resume Checker",
    desc: "Upload your resume against any job description for an instant ATS score, missing skill breakdown, and matched 1:1 mentors to close gaps.",
    accent: "text-violet-700",
    bg: "bg-violet-50",
    border: "border-violet-100",
  },
  {
    icon: FaBriefcase,
    badge: "EXPLORE HUB",
    title: "Jobs, Events & Verified Clubs",
    desc: "Browse internships, referrals, hackathons, meetups, and student communities—with one-tap branded poster sharing and downloads.",
    accent: "text-amber-700",
    bg: "bg-amber-50",
    border: "border-amber-100",
  },
  {
    icon: FaUsers,
    badge: "VERIFIED",
    title: "Real Builders & Industry Mentors",
    desc: "Every mentor goes through a real verification review so you get honest, practical guidance from founders, engineers, CAs, and leaders.",
    accent: "text-rose-700",
    bg: "bg-rose-50",
    border: "border-rose-100",
  },
  {
    icon: FaClock,
    badge: "IST SLOTS",
    title: "Bookable 10 to 60 Min Slots",
    desc: "Pick the exact session length you need. Rooms unlock 5 minutes early and stay open 10 minutes past end time for smooth wrap-ups.",
    accent: "text-cyan-700",
    bg: "bg-cyan-50",
    border: "border-cyan-100",
  },
];

const DOMAIN_GROUPS: Record<string, string[]> = {
  "Tech & AI": [
    "Software & Apps",
    "AI & Data",
    "Engineering & Robotics",
    "Science & Research",
    "Gaming & Esports",
  ],
  "Business & Jobs": [
    "Startups & Business",
    "Jobs & HR",
    "Business Management",
    "Sales & Online Stores",
    "Marketing & Social Media",
    "Money, Tax & Finance",
    "Law, Legal & Visa",
    "Shipping & Delivery",
    "Real Estate & Home",
  ],
  "Study & Careers": [
    "Teachers & Study",
    "Govt Jobs & Defence",
    "Languages & Speaking",
  ],
  "Creative & Media": [
    "Video & Film",
    "Design & Creative",
    "Music, Dance & Culture",
    "Writing & Books",
    "Beauty, Fashion & Events",
  ],
  "Health & Life": [
    "Health & Doctors",
    "Fitness & Sports",
    "Mental Health & Peace",
    "Parenting & Family",
    "Food & Farming",
    "Travel & Hotels",
    "Cars, Bikes & Repairs",
    "Pets, Nature & Social Work",
  ],
};

const APP_TOUR_SCREENS = [
  {
    id: "home",
    label: "Home Feed",
    title: "Discover Live Mentors Instantly",
    desc: "See who is live right now, filter by budget or city, and explore mentors across 30 real-world domains.",
    img: "/img/screen1.png",
  },
  {
    id: "categories",
    label: "30 Domains",
    title: "Every Skill & Need Organized",
    desc: "From AI and Startups to CA Tax Advice, Design, and Study Abroad—find specialists in seconds.",
    img: "/img/screen2.png",
  },
  {
    id: "experts",
    label: "Mentor Profiles",
    title: "Transparent Ratings & Packages",
    desc: "Inspect real experience, skills, reviews, and flexible 10–60 minute pricing before you request.",
    img: "/img/screen3.png",
  },
  {
    id: "request",
    label: "Book 1:1",
    title: "Pick Your Exact IST Slot",
    desc: "Send your topic and preferred time in a few taps—no endless back-and-forth DMs.",
    img: "/img/screenreq.jpg",
  },
  {
    id: "bookings",
    label: "Built-In Calls",
    title: "Join Right Inside YBC",
    desc: "Track upcoming sessions and tap Join Call inside the app or on laptop—no external meeting apps.",
    img: "/img/screenapp.jpg",
  },
  {
    id: "profile",
    label: "Your Hub",
    title: "Grow as a Learner or Mentor",
    desc: "Showcase projects, switch to Verified Mentor mode, and manage your wallet from one clean hub.",
    img: "/img/screenedt.jpg",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Find Your Verified Mentor",
    desc: "Search across 30 domains by skill, company, city, or budget—or check who is live right now.",
    icon: FaUsers,
  },
  {
    step: "02",
    title: "Lock Your IST Time Slot",
    desc: "Choose a 10, 20, 30, 40, or 60-minute session and confirm securely once your mentor accepts.",
    icon: FaCalendarCheck,
  },
  {
    step: "03",
    title: "Talk 1:1 on Built-In Video",
    desc: "Join right inside YBC on mobile or laptop with HD video, screen sharing, and live chat.",
    icon: FaVideo,
  },
];

export default function Home() {
  const [activeDomainTab, setActiveDomainTab] = useState<string>("Tech & AI");
  const [activeScreenIdx, setActiveScreenIdx] = useState<number>(0);

  const activeScreen = APP_TOUR_SCREENS[activeScreenIdx];

  return (
    <div className="bg-white min-h-screen text-slate-900 font-sans overflow-x-hidden selection:bg-[#FBC11A] selection:text-black">
      {/* ====================================================================
          1. HERO SECTION — CRISP WHITE + SUBTLE GRID + LIVE VIDEO MOCKUP
      ==================================================================== */}
      <section className="relative pt-12 pb-20 lg:pt-16 lg:pb-28 overflow-hidden">
        {/* Subtle Dot Grid Background */}
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.45]"
          style={{
            backgroundImage:
              "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Copy */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="lg:col-span-6 flex flex-col items-start text-left"
            >
              <motion.div
                variants={fadeUp}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950 text-white text-xs font-bold tracking-wide mb-6 shadow-sm"
              >
                <span className="w-2 h-2 rounded-full bg-[#FBC11A] animate-pulse" />
                <span>YBC • Your Bridge to Connect</span>
              </motion.div>

              <motion.h1
                variants={fadeUp}
                className="text-4xl sm:text-5xl lg:text-[58px] font-black tracking-tight text-slate-950 leading-[1.08] mb-5"
              >
                Right advice,{" "}
                <span className="relative inline-block">
                  <span className="relative z-10">one 1:1 call</span>
                  <span className="absolute left-0 bottom-1.5 w-full h-3 bg-[#FBC11A]/55 -z-0 rounded-sm" />
                </span>{" "}
                away.
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl mb-8 font-medium"
              >
                Connect directly with verified mentors across 30 domains, run
                smart ATS resume checks, and discover jobs & community
                events—all inside one clean app with built-in 1:1 video calls.
              </motion.p>

              {/* CTA Row */}
              <motion.div
                variants={fadeUp}
                className="flex flex-wrap items-center gap-3.5 mb-8"
              >
                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 bg-slate-950 text-white px-7 py-3.5 rounded-2xl text-sm font-extrabold hover:bg-slate-800 hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-[0_10px_25px_rgba(15,23,42,0.18)]"
                >
                  <FaGooglePlay className="text-[#FBC11A] text-base" />
                  <span>Download YBC App</span>
                  <FaArrowRight className="text-xs text-[#FBC11A]" />
                </a>

                <Link
                  href="/zoom-guide"
                  className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-800 px-6 py-3.5 rounded-2xl text-sm font-bold hover:border-slate-300 hover:bg-slate-50 transition-all shadow-xs"
                >
                  <FaVideo className="text-[#0A66C2]" />
                  <span>How 1:1 Calls Work</span>
                </Link>
              </motion.div>

              {/* Trust Strip */}
              <motion.div
                variants={fadeUp}
                className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600"
              >
                <span className="inline-flex items-center gap-1.5">
                  <FaCircleCheck className="text-emerald-600" />
                  Built-in HD Video (No Zoom)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FaCircleCheck className="text-emerald-600" />
                  100% No-Show Refund
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FaCircleCheck className="text-emerald-600" />
                  App + Laptop Ready
                </span>
              </motion.div>
            </motion.div>

            {/* Right Interactive Showcase: Clean Device + Floating Telemetry Cards */}
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.8, ease: EASE_SMOOTH }}
              className="lg:col-span-6 relative flex justify-center items-center py-4"
            >
              {/* Soft Ambient Card Halo */}
              <div className="absolute w-[320px] h-[320px] sm:w-[420px] sm:h-[420px] rounded-full bg-gradient-to-tr from-[#FBC11A]/20 via-blue-100/50 to-orange-100/30 blur-3xl pointer-events-none" />

              {/* Main Sleek Phone Mockup Playing App Demo */}
              <div className="relative z-10 w-[260px] sm:w-[290px] h-[535px] sm:h-[585px] rounded-[2.6rem] bg-slate-950 p-[10px] shadow-[0_25px_70px_rgba(15,23,42,0.18)] border border-slate-800">
                <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-20 h-4 bg-black rounded-full z-20" />
                <div className="w-full h-full rounded-[2rem] overflow-hidden bg-slate-900 relative">
                  <video
                    className="w-full h-full object-cover"
                    autoPlay
                    loop
                    muted
                    playsInline
                    poster="/img/screen1.png"
                  >
                    <source src="/img/demo.mp4" type="video/mp4" />
                  </video>
                </div>
              </div>

              {/* Floating Card 1: Built-In 1:1 Call */}
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
                className="hidden sm:flex items-center gap-3 absolute left-0 xl:-left-4 top-14 z-20 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl px-4 py-3 shadow-[0_12px_32px_rgba(15,23,42,0.08)]"
              >
                <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                  <FaVideo />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-slate-900">
                    In-App 1:1 Video
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">
                    Mobile & Laptop • Private Room
                  </div>
                </div>
              </motion.div>

              {/* Floating Card 2: NeYo AI ATS */}
              <motion.div
                animate={{ y: [0, 8, 0] }}
                transition={{
                  duration: 5,
                  delay: 0.6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="hidden sm:flex items-center gap-3 absolute right-0 xl:-right-4 top-44 z-20 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-2xl px-4 py-3 shadow-[0_12px_32px_rgba(15,23,42,0.08)]"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-600">
                  <FaBolt />
                </div>
                <div>
                  <div className="text-xs font-extrabold text-slate-900">
                    NeYo AI ATS Scan
                  </div>
                  <div className="text-[11px] font-medium text-slate-500">
                    Resume Score + Skill Gaps
                  </div>
                </div>
              </motion.div>

              {/* Floating Card 3: Refund Wallet */}
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{
                  duration: 4.8,
                  delay: 1.1,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="hidden sm:flex items-center gap-3 absolute left-2 xl:left-0 bottom-14 z-20 bg-slate-950 text-white rounded-2xl px-4 py-3 shadow-[0_14px_34px_rgba(15,23,42,0.2)]"
              >
                <div className="w-9 h-9 rounded-xl bg-[#FBC11A] text-black flex items-center justify-center">
                  <FaWallet className="text-sm" />
                </div>
                <div>
                  <div className="text-xs font-extrabold">
                    100% Refund Protected
                  </div>
                  <div className="text-[11px] text-slate-400 font-medium">
                    Zero risk if a mentor misses
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Clean Executive Metric Strip */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={fadeUp}
            className="mt-14 bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-[0_8px_30px_rgba(15,23,42,0.04)] grid grid-cols-2 lg:grid-cols-4 gap-6 lg:divide-x divide-slate-200/80"
          >
            {PLATFORM_METRICS.map((m) => (
              <div key={m.label} className="text-center lg:px-4">
                <div className="text-2xl sm:text-3xl font-black text-slate-950 tracking-tight">
                  {m.value}
                </div>
                <div className="text-xs sm:text-sm font-semibold text-slate-500 mt-1">
                  {m.label}
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          2. BENTO FEATURE GRID (ADMIN-GRADE CLEAN ANIMATED CARDS)
      ==================================================================== */}
      <section className="py-20 bg-slate-50/80 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="max-w-2xl mb-12"
          >
            <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-[#0A66C2] mb-2">
              Everything Inside YBC
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950 mb-3">
              Built for clarity, speed, and real conversations.
            </h2>
            <p className="text-slate-600 text-base font-medium leading-relaxed">
              Every tool students, builders, and verified mentors need—without
              jumping between five different apps.
            </p>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {FEATURE_CARDS.map((card) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  variants={fadeUp}
                  whileHover={{ y: -5 }}
                  transition={{ type: "spring", stiffness: 320, damping: 24 }}
                  className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-[0_4px_20px_rgba(15,23,42,0.03)] hover:shadow-[0_14px_36px_rgba(15,23,42,0.08)] hover:border-slate-300 transition-shadow"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-11 h-11 rounded-xl ${card.bg} ${card.border} border flex items-center justify-center ${card.accent} text-lg`}
                    >
                      <Icon />
                    </div>
                    <span className="text-[10px] font-extrabold tracking-wider uppercase px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
                      {card.badge}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-950 mb-2 tracking-tight">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">
                    {card.desc}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          3. INTERACTIVE 30 DOMAINS EXPLORER
      ==================================================================== */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10"
          >
            <div className="max-w-2xl">
              <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-[#0A66C2] mb-2">
                30 Real-World Domains
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
                Mentors for every skill, career & life question.
              </h2>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap gap-2">
              {Object.keys(DOMAIN_GROUPS).map((group) => {
                const isActive = activeDomainTab === group;
                return (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setActiveDomainTab(group)}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all ${
                      isActive
                        ? "bg-slate-950 text-[#FBC11A] shadow-sm"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200/80 hover:text-slate-900"
                    }`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeDomainTab}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: EASE_SMOOTH }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            >
              {DOMAIN_GROUPS[activeDomainTab].map((domain) => (
                <div
                  key={domain}
                  className="group bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-slate-300 rounded-2xl px-5 py-4 flex items-center justify-between transition-all hover:shadow-md"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#FBC11A] ring-4 ring-amber-100" />
                    <span className="text-sm font-bold text-slate-900">
                      {domain}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-400 group-hover:text-[#0A66C2] transition-colors">
                    1:1 Calls →
                  </span>
                </div>
              ))}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      {/* ====================================================================
          4. INTERACTIVE APP SCREEN TOUR (SMOOTH TABBED PREVIEW)
      ==================================================================== */}
      <section className="py-20 bg-slate-50/80 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="text-center max-w-2xl mx-auto mb-12"
          >
            <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-[#0A66C2] mb-2">
              Inside the App
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950 mb-3">
              Clean, fast, and built for everyday use.
            </h2>
            <p className="text-slate-600 text-sm sm:text-base font-medium">
              Tap through the core screens of YBC to see how booking a 1:1
              mentor works from discovery to call.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Selector List */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {APP_TOUR_SCREENS.map((item, idx) => {
                const isSelected = activeScreenIdx === idx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveScreenIdx(idx)}
                    className={`text-left rounded-2xl p-4 border transition-all duration-200 ${
                      isSelected
                        ? "bg-white border-slate-950 shadow-[0_10px_28px_rgba(15,23,42,0.08)]"
                        : "bg-white/70 border-slate-200/80 hover:bg-white hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span
                        className={`text-xs font-extrabold uppercase tracking-wider ${
                          isSelected ? "text-[#0A66C2]" : "text-slate-400"
                        }`}
                      >
                        0{idx + 1} • {item.label}
                      </span>
                      {isSelected && (
                        <span className="w-2 h-2 rounded-full bg-[#FBC11A]" />
                      )}
                    </div>
                    <div className="text-sm sm:text-[15px] font-extrabold text-slate-950">
                      {item.title}
                    </div>
                    {isSelected && (
                      <p className="text-xs sm:text-[13px] text-slate-600 mt-1.5 leading-relaxed font-medium">
                        {item.desc}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Right Animated Phone Preview */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="relative w-[270px] sm:w-[300px] h-[550px] sm:h-[600px] rounded-[2.6rem] bg-slate-950 p-[10px] shadow-[0_24px_65px_rgba(15,23,42,0.16)] border border-slate-800">
                <div className="absolute top-3.5 left-1/2 -translate-x-1/2 w-20 h-4 bg-black rounded-full z-20" />
                <div className="w-full h-full rounded-[2rem] overflow-hidden bg-white relative">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={activeScreen.id}
                      src={activeScreen.img}
                      alt={activeScreen.title}
                      initial={{ opacity: 0, scale: 1.03 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      transition={{ duration: 0.3, ease: EASE_SMOOTH }}
                      className="w-full h-full object-cover"
                    />
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          5. HOW IT WORKS (3 SIMPLE STEPS)
      ==================================================================== */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="text-center max-w-2xl mx-auto mb-14"
          >
            <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-[#0A66C2] mb-2">
              How YBC Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950">
              From question to clarity in 3 steps.
            </h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {HOW_IT_WORKS.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.step}
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className="relative bg-white border border-slate-200 rounded-2xl p-7 shadow-[0_4px_20px_rgba(15,23,42,0.03)] hover:shadow-lg transition-all"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-12 h-12 rounded-2xl bg-slate-950 text-[#FBC11A] flex items-center justify-center text-lg">
                      <Icon />
                    </div>
                    <span className="text-3xl font-black text-slate-100 select-none">
                      {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-950 mb-2">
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
          6. FOUNDER NOTE CARD (CLEAN WHITE EDITORIAL DESIGN)
      ==================================================================== */}
      <section className="py-16 bg-slate-50/80 border-t border-slate-200/70">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={fadeUp}
            className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 shadow-[0_12px_40px_rgba(15,23,42,0.05)] grid grid-cols-1 lg:grid-cols-12 gap-10 items-center"
          >
            <div className="lg:col-span-7">
              <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-[#0A66C2] mb-2">
                Founder&apos;s Note
              </span>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950 mb-4 leading-tight">
                Let&apos;s connect on YBC.
              </h2>
              <p className="text-slate-600 text-base leading-relaxed font-medium mb-6 max-w-xl">
                We built YBC so students, founders, and early professionals
                never feel stuck waiting on cold DMs. Whether you need career
                clarity, want to mentor others, or have feedback for us—we are
                always one message away.
              </p>

              <div className="mb-6">
                <div className="text-sm font-extrabold text-slate-950">
                  Yashwanth Bondapalli
                </div>
                <div className="text-xs font-semibold text-slate-500">
                  Founder, YBC • Hyderabad, India
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5">
                <a
                  href="https://www.linkedin.com/in/yashwanth-bondapalli-37b6a7255"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-950 text-slate-800 hover:text-white text-xs font-bold transition-colors"
                >
                  <FaLinkedin className="text-sm" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href="mailto:yashwanthbondapalli@ybconnect.in"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-950 text-slate-800 hover:text-white text-xs font-bold transition-colors"
                >
                  <FaEnvelope className="text-sm" />
                  <span>Email Us</span>
                </a>
                <a
                  href="#"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-950 text-slate-800 hover:text-white text-xs font-bold transition-colors"
                >
                  <FaInstagram className="text-sm" />
                  <span>Instagram</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-5 flex justify-center">
              <div className="relative">
                <div className="absolute inset-4 rounded-3xl bg-gradient-to-tr from-[#FBC11A]/25 to-blue-100 blur-2xl pointer-events-none" />
                <img
                  src="/img/yash.png"
                  alt="Yashwanth Bondapalli — Founder of YBC"
                  className="relative z-10 w-[230px] sm:w-[270px] lg:w-[300px] object-contain drop-shadow-[0_18px_35px_rgba(15,23,42,0.14)]"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          7. SIGNATURE YBC BLACK & GOLD BOTTOM CTA BANNER
      ==================================================================== */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="relative overflow-hidden rounded-3xl bg-slate-950 text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-[0_20px_60px_rgba(15,23,42,0.18)]"
          >
            <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#FBC11A]/15 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-xl">
              <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FBC11A] mb-3">
                <FaLaptop />
                <span>Mobile App + Laptop Calls</span>
              </div>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight mb-3">
                Ready to bridge your next big step?
              </h2>
              <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed">
                Download YBC today to book verified 1:1 mentors, run free ATS
                resume scans, and explore live jobs & events.
              </p>
            </div>

            <div className="relative z-10 flex flex-wrap gap-3 w-full lg:w-auto">
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2.5 bg-[#FBC11A] text-black px-7 py-4 rounded-2xl text-sm font-black hover:bg-[#eab308] hover:scale-[1.02] transition-all"
              >
                <FaGooglePlay />
                <span>Download YBC App</span>
              </a>
              <Link
                href="/pricing"
                className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white px-6 py-4 rounded-2xl text-sm font-bold transition-all"
              >
                <span>View Pricing</span>
                <FaArrowRight className="text-xs" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
"use client";

import Link from "next/link";
import { motion, Variants } from "framer-motion";
import {
  FaMagnifyingGlass,
  FaCalendarCheck,
  FaVideo,
  FaArrowTrendUp,
  FaArrowRight,
  FaShieldHalved,
  FaClock,
  FaWallet,
  FaGooglePlay,
  FaCircleCheck,
  FaUsers,
  FaGlobe,
} from "react-icons/fa6";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.ybconnect.app";
const BACKTOBASE_LINKEDIN = "https://www.linkedin.com/company/backtobase";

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

const STATS = [
  { value: "30", label: "Real-World Domains", icon: FaGlobe },
  { value: "10–60m", label: "Flexible 1:1 Calls", icon: FaClock },
  { value: "100%", label: "No-Show Refund Safe", icon: FaShieldHalved },
  { value: "90%", label: "Mentor Payout Share", icon: FaWallet },
];

const CORE_PILLARS = [
  {
    icon: FaCircleCheck,
    title: "Verified Mentors Only",
    desc: "Every mentor on YBC goes through a verification review so you talk to real builders, founders, engineers, doctors, and professionals.",
    bg: "bg-blue-50",
    border: "border-blue-100",
    color: "text-[#0A66C2]",
  },
  {
    icon: FaVideo,
    title: "Built-In 1:1 Video Studio",
    desc: "Join private HD video calls directly inside the YBC app or on your laptop browser with screen sharing and chat—no external meeting apps required.",
    bg: "bg-emerald-50",
    border: "border-emerald-100",
    color: "text-emerald-700",
  },
  {
    icon: FaShieldHalved,
    title: "Fair-Play Protection",
    desc: "Our 50% talk-time rule and 100% Refund Wallet protect learners if a mentor misses, while equally protecting a mentor’s time on learner no-shows.",
    bg: "bg-amber-50",
    border: "border-amber-100",
    color: "text-amber-700",
  },
  {
    icon: FaUsers,
    title: "More Than Just Calls",
    desc: "Explore jobs, internships, campus events, verified clubs, and instant ATS resume reviews—all connected in one clean platform.",
    bg: "bg-violet-50",
    border: "border-violet-100",
    color: "text-violet-700",
  },
];

const PROCESS_STEPS = [
  {
    num: "01",
    title: "Discover",
    icon: FaMagnifyingGlass,
    desc: "Browse 30 domains by skill, city, or budget to find the right verified mentor for your goal.",
  },
  {
    num: "02",
    title: "Book a Slot",
    icon: FaCalendarCheck,
    desc: "Pick a 10 to 60-minute IST slot that fits your schedule and confirm securely.",
  },
  {
    num: "03",
    title: "Connect 1:1",
    icon: FaVideo,
    desc: "Join your private video call directly inside YBC on mobile or laptop 5 minutes before start time.",
  },
  {
    num: "04",
    title: "Grow Faster",
    icon: FaArrowTrendUp,
    desc: "Turn honest, practical advice into clearer career decisions, sharper skills, and real progress.",
  },
];

// Signature YBC Bridge + Waving Dots + [Y][B][C] Centerpiece Card
function YbcHeroEmblemCard() {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.94, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.75, ease: EASE_SMOOTH }}
      className="relative flex items-center justify-center py-6"
    >
      {/* Subtle Ambient Glow */}
      <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-[#FBC11A]/25 via-blue-100/50 to-orange-100/30 blur-3xl pointer-events-none" />

      {/* Main Executive Brand Card */}
      <motion.div
        whileHover={{ y: -6 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="relative z-10 w-full max-w-[360px] rounded-[2rem] bg-slate-950 text-white p-8 sm:p-10 border border-slate-800 shadow-[0_24px_65px_rgba(15,23,42,0.18)] flex flex-col items-center text-center"
      >
        <div className="w-full flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-8">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-slate-200">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FBC11A]" />
            Built in India
          </span>
          <span className="text-[#FBC11A]">1:1 Network</span>
        </div>

        {/* Animated YBC Bridge + Tiles */}
        <svg
          width="136"
          height="50"
          viewBox="0 0 136 50"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="overflow-visible mb-1"
        >
          <defs>
            <linearGradient id="aboutBridgeGrad" x1="0" y1="25" x2="136" y2="25" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F15628" />
              <stop offset="50%" stopColor="#F78E23" />
              <stop offset="100%" stopColor="#FBAE28" />
            </linearGradient>
          </defs>
          <path
            d="M12 45 C 34 12, 102 12, 124 45"
            stroke="url(#aboutBridgeGrad)"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <motion.circle
            cx="37"
            cy="15"
            r="7.2"
            fill="#F15A29"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
          <motion.circle
            cx="99"
            cy="15"
            r="7.2"
            fill="#FAA928"
            animate={{ y: [0, -5, 0] }}
            transition={{
              duration: 1.8,
              delay: 0.45,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          />
        </svg>

        <div className="flex items-center gap-2 mb-3">
          {["Y", "B", "C"].map((letter) => (
            <span
              key={letter}
              className="w-11 h-11 rounded-xl bg-[#FBC11A] text-black text-2xl font-black flex items-center justify-center shadow-md"
            >
              {letter}
            </span>
          ))}
        </div>

        <div className="w-36 h-[2.5px] rounded-full bg-[#FBC11A] mb-3" />

        <p className="text-sm font-bold text-white tracking-wide">
          Your Bridge to Connect
        </p>
        <p className="text-xs text-slate-400 mt-2 leading-relaxed">
          Connecting ambitious learners directly with verified industry experts
          across India.
        </p>
      </motion.div>
    </motion.div>
  );
}

export default function About() {
  return (
    <div className="bg-white min-h-screen text-slate-900 font-sans overflow-x-hidden selection:bg-[#FBC11A] selection:text-black">
      {/* ====================================================================
          1. HERO SECTION
      ==================================================================== */}
      <section className="relative pt-14 pb-20 lg:pt-20 lg:pb-24 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none opacity-[0.4]"
          style={{
            backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="lg:col-span-7 flex flex-col items-start"
            >
              <motion.span
                variants={fadeUp}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-6"
              >
                <span className="w-2 h-2 rounded-full bg-[#FBC11A]" />
                About YBC
              </motion.span>

              <motion.h1
                variants={fadeUp}
                className="text-4xl sm:text-5xl lg:text-[54px] font-black tracking-tight text-slate-950 leading-[1.08] mb-5"
              >
                One honest conversation can change your{" "}
                <span className="relative inline-block">
                  <span className="relative z-10">entire trajectory.</span>
                  <span className="absolute left-0 bottom-1.5 w-full h-3 bg-[#FBC11A]/55 -z-0 rounded-sm" />
                </span>
              </motion.h1>

              <motion.p
                variants={fadeUp}
                className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mb-8 font-medium"
              >
                YBC is a 1:1 mentorship and career community built in Hyderabad,
                India. We bridge the gap between students, early builders, and
                verified professionals across 30 real-world domains—making real
                guidance simple, transparent, and accessible.
              </motion.p>

              <motion.div variants={fadeUp} className="flex flex-wrap gap-3.5">
                <a
                  href={PLAY_STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 bg-slate-950 text-white px-6 py-3.5 rounded-2xl text-sm font-extrabold hover:bg-slate-800 transition-all shadow-sm"
                >
                  <FaGooglePlay className="text-[#FBC11A]" />
                  <span>Download YBC App</span>
                </a>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-800 px-6 py-3.5 rounded-2xl text-sm font-bold hover:bg-slate-50 hover:border-slate-300 transition-all"
                >
                  <span>Contact Our Team</span>
                  <FaArrowRight className="text-xs" />
                </Link>
              </motion.div>
            </motion.div>

            <div className="lg:col-span-5">
              <YbcHeroEmblemCard />
            </div>
          </div>

          {/* Metrics Row */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
            className="mt-14 grid grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {STATS.map((item) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.label}
                  variants={fadeUp}
                  whileHover={{ y: -3 }}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-[0_4px_18px_rgba(15,23,42,0.03)] flex items-center gap-4"
                >
                  <div className="w-11 h-11 rounded-xl bg-slate-950 text-[#FBC11A] flex items-center justify-center text-base shrink-0">
                    <Icon />
                  </div>
                  <div>
                    <div className="text-xl sm:text-2xl font-black text-slate-950 leading-none">
                      {item.value}
                    </div>
                    <div className="text-xs font-semibold text-slate-500 mt-1">
                      {item.label}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          2. OUR STORY & CORE PILLARS
      ==================================================================== */}
      <section className="py-20 bg-slate-50/80 border-y border-slate-200/70">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Origin Story */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.25 }}
              variants={fadeUp}
              className="lg:col-span-5 bg-white border border-slate-200 rounded-3xl p-7 sm:p-8 shadow-xs"
            >
              <span className="text-xs font-extrabold uppercase tracking-widest text-[#0A66C2]">
                Our Story
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-950 mt-2 mb-4">
                Why we built YBC
              </h2>
              <div className="space-y-4 text-sm sm:text-[15px] text-slate-600 leading-relaxed font-medium">
                <p>
                  Every day, thousands of talented students and early founders
                  struggle to get honest answers about their careers, skills,
                  and ideas. Cold DMs rarely get replies, and generic videos
                  cannot solve personal roadblocks.
                </p>
                <p>
                  Born out of the <strong className="text-slate-900">BacktoBase</strong>{" "}
                  community, <strong className="text-slate-900">YBC</strong> was
                  built on a simple belief: real growth happens when you talk
                  1:1 with someone who has already walked the path you want to
                  take.
                </p>
                <p>
                  Whether you want a 10-minute career sanity check, a resume
                  review, or a 60-minute deep dive into startups or engineering,
                  YBC gives you a clean, fair, and reliable bridge to the right
                  person.
                </p>
              </div>
            </motion.div>

            {/* 4 Pillars */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={stagger}
              className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              {CORE_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <motion.div
                    key={pillar.title}
                    variants={fadeUp}
                    whileHover={{ y: -4 }}
                    className="bg-white border border-slate-200 rounded-2xl p-6 shadow-[0_4px_18px_rgba(15,23,42,0.03)] hover:shadow-md transition-all"
                  >
                    <div
                      className={`w-11 h-11 rounded-xl ${pillar.bg} ${pillar.border} border flex items-center justify-center ${pillar.color} text-lg mb-4`}
                    >
                      <Icon />
                    </div>
                    <h3 className="text-base font-extrabold text-slate-950 mb-1.5">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed font-medium">
                      {pillar.desc}
                    </p>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ====================================================================
          3. HOW IT WORKS (4 CLEAN STEPS)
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
            <span className="text-xs font-extrabold uppercase tracking-widest text-[#0A66C2]">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-950 mt-2">
              Simple from discovery to 1:1 call.
            </h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {PROCESS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.num}
                  variants={fadeUp}
                  whileHover={{ y: -5 }}
                  className="bg-slate-50/70 hover:bg-white border border-slate-200 rounded-2xl p-6 transition-all hover:shadow-md"
                >
                  <div className="flex items-center justify-between mb-5">
                    <div className="w-11 h-11 rounded-xl bg-slate-950 text-[#FBC11A] flex items-center justify-center text-base">
                      <Icon />
                    </div>
                    <span className="text-2xl font-black text-slate-200">
                      {step.num}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-950 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-slate-600 leading-relaxed font-medium">
                    {step.desc}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          4. MISSION & COMMUNITY BANNER
      ==================================================================== */}
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="relative overflow-hidden rounded-3xl bg-slate-950 text-white p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-[0_20px_60px_rgba(15,23,42,0.16)]"
          >
            <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#FBC11A]/15 blur-3xl pointer-events-none" />

            <div className="relative z-10 max-w-2xl">
              <span className="inline-block text-xs font-extrabold uppercase tracking-widest text-[#FBC11A] mb-2">
                Our Mission
              </span>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-3">
                A world where anyone can access the right guidance and grow
                beyond boundaries.
              </h2>
              <p className="text-sm sm:text-base text-slate-300 font-medium">
                Join the BacktoBase & YBC community for meetups, founders
                sessions, and student events.
              </p>
            </div>

            <a
              href={BACKTOBASE_LINKEDIN}
              target="_blank"
              rel="noopener noreferrer"
              className="relative z-10 inline-flex items-center gap-2.5 bg-[#FBC11A] text-black px-7 py-4 rounded-2xl text-sm font-black hover:bg-[#eab308] hover:scale-[1.02] transition-all whitespace-nowrap"
            >
              <span>Join the Community</span>
              <FaArrowRight className="text-xs" />
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
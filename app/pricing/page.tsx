"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence, Variants } from "framer-motion";
import {
  FaCircleCheck,
  FaShieldHalved,
  FaVideo,
  FaWallet,
  FaClock,
  FaGooglePlay,
  FaArrowRight,
  FaFileLines,
  FaBriefcase,
  FaUserCheck,
  FaHourglassHalf,
  FaCalculator,
} from "react-icons/fa6";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.ybconnect.app";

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

const LEARNER_CARDS = [
  {
    badge: "ALWAYS FREE",
    title: "YBC Community & Tools",
    price: "₹0",
    unit: "forever",
    desc: "Join YBC at zero cost. Explore mentors, check your resume, and browse live opportunities.",
    featured: false,
    ctaLabel: "Download Free",
    ctaHref: PLAY_STORE_URL,
    external: true,
    features: [
      "Browse verified mentors across 30 domains",
      "Free NeYo AI ATS resume checks & skill gap reports",
      "Explore Jobs, Internships, Events & Student Clubs",
      "Download & share branded event and job posters",
      "No hidden subscription or monthly lock-in",
    ],
  },
  {
    badge: "PAY PER SESSION",
    title: "1:1 Video Mentorship",
    price: "Pay Per Call",
    unit: "10–60 min slots",
    desc: "Only pay for the exact 1:1 session you book. Mentors set their own transparent rates.",
    featured: true,
    ctaLabel: "Book on YBC App",
    ctaHref: PLAY_STORE_URL,
    external: true,
    features: [
      "Choose 10, 20, 30, 40, or 60-minute IST sessions",
      "Built-in 1:1 HD video calls on phone or laptop",
      "Call unlocks 5 min early + 10 min rejoin grace window",
      "100% Refund Wallet protection if a mentor misses",
      "Rate & review every session after completion",
    ],
  },
];

const SESSION_LENGTHS = [
  {
    duration: "10 Min",
    tag: "Quick Clarity",
    desc: "Fast career check, quick doubt solving, or direction check before making a decision.",
  },
  {
    duration: "20–30 Min",
    tag: "Most Popular",
    desc: "Resume walkthrough, mock interview Q&A, startup pitch feedback, or skill roadmap.",
  },
  {
    duration: "40–60 Min",
    tag: "Deep Dive",
    desc: "Full code or design review, detailed startup advisory, or end-to-end career planning.",
  },
];

const MENTOR_BENEFITS = [
  {
    icon: FaWallet,
    title: "Keep 90% of Every Session",
    desc: "Set your own rates for 10 to 60-minute slots. YBC keeps just a flat 10% service fee to run video calls, alerts, and payments.",
  },
  {
    icon: FaUserCheck,
    title: "₹0 Joining or Listing Fee",
    desc: "Applying for Verified Mentor status and listing your profile across 30 domains is completely free—we earn only when you earn.",
  },
  {
    icon: FaHourglassHalf,
    title: "Mentor Wait Protection",
    desc: "If you join on time and wait for at least 50% of the booked call while a learner never shows up, your 90% payout stays protected.",
  },
  {
    icon: FaVideo,
    title: "Built-In Calls & Simple Payouts",
    desc: "Host sessions directly inside YBC on mobile or laptop and withdraw completed earnings straight to your bank account or UPI.",
  },
];

export default function Pricing() {
  const [audience, setAudience] = useState<"learner" | "mentor">("learner");
  const [sessionPrice, setSessionPrice] = useState<number>(499);
  const [weeklyCalls, setWeeklyCalls] = useState<number>(4);

  const mentorPerCall = Math.round(sessionPrice * 0.9);
  const mentorMonthly = mentorPerCall * weeklyCalls * 4;

  return (
    <div className="bg-white min-h-screen text-slate-900 font-sans overflow-x-hidden selection:bg-[#FBC11A] selection:text-black">
      {/* ====================================================================
          HERO + AUDIENCE TOGGLE
      ==================================================================== */}
      <section className="relative pt-14 pb-16 lg:pt-20 overflow-hidden">
        <div
          className="absolute inset-x-0 top-0 h-[380px] pointer-events-none opacity-[0.38]"
          style={{
            backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className="absolute inset-x-0 top-[260px] h-32 bg-gradient-to-t from-white to-transparent pointer-events-none" />

        <div className="max-w-6xl mx-auto px-5 sm:px-8 relative z-10 text-center">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="max-w-2xl mx-auto"
          >
            <motion.span
              variants={fadeUp}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950 text-white text-xs font-extrabold uppercase tracking-wider mb-5"
            >
              <span className="w-2 h-2 rounded-full bg-[#FBC11A]" />
              Simple, Transparent Pricing
            </motion.span>

            <motion.h1
              variants={fadeUp}
              className="text-4xl sm:text-5xl font-black tracking-tight text-slate-950 leading-[1.08] mb-4"
            >
              No subscriptions.{" "}
              <span className="relative inline-block">
                <span className="relative z-10">Pay only when you book.</span>
                <span className="absolute left-0 bottom-1.5 w-full h-3 bg-[#FBC11A]/55 -z-0 rounded-sm" />
              </span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-base sm:text-lg text-slate-600 font-medium leading-relaxed mb-9"
            >
              Joining YBC is free for everyone. Learners pay only for the 1:1
              sessions they book, and verified mentors keep 90% of every
              completed call.
            </motion.p>

            {/* Interactive Switcher */}
            <motion.div
              variants={fadeUp}
              className="inline-flex items-center bg-slate-100 p-1.5 rounded-2xl border border-slate-200 shadow-inner"
            >
              <button
                type="button"
                onClick={() => setAudience("learner")}
                className={`relative px-6 py-2.5 rounded-xl text-sm font-extrabold transition-colors ${
                  audience === "learner"
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {audience === "learner" && (
                  <motion.span
                    layoutId="pricingAudiencePill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-slate-950 shadow-sm -z-0"
                  />
                )}
                <span className="relative z-10">For Learners</span>
              </button>

              <button
                type="button"
                onClick={() => setAudience("mentor")}
                className={`relative px-6 py-2.5 rounded-xl text-sm font-extrabold transition-colors ${
                  audience === "mentor"
                    ? "text-white"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {audience === "mentor" && (
                  <motion.span
                    layoutId="pricingAudiencePill"
                    transition={{ type: "spring", stiffness: 360, damping: 28 }}
                    className="absolute inset-0 rounded-xl bg-slate-950 shadow-sm -z-0"
                  />
                )}
                <span className="relative z-10">For Mentors (90% Payout)</span>
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ====================================================================
          DYNAMIC CONTENT AREA (LEARNERS vs MENTORS)
      ==================================================================== */}
      <section className="pb-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          <AnimatePresence mode="wait">
            {audience === "learner" ? (
              <motion.div
                key="learner-view"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: EASE_SMOOTH }}
                className="space-y-12"
              >
                {/* 2 Clean Learner Cards */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {LEARNER_CARDS.map((card) => (
                    <motion.div
                      key={card.title}
                      whileHover={{ y: -4 }}
                      transition={{ type: "spring", stiffness: 300, damping: 24 }}
                      className={`rounded-3xl p-7 sm:p-9 flex flex-col justify-between border transition-shadow ${
                        card.featured
                          ? "bg-slate-950 text-white border-slate-800 shadow-[0_20px_55px_rgba(15,23,42,0.16)]"
                          : "bg-white text-slate-900 border-slate-200 shadow-[0_6px_24px_rgba(15,23,42,0.04)]"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-5">
                          <span
                            className={`text-[10.5px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full ${
                              card.featured
                                ? "bg-[#FBC11A] text-black"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {card.badge}
                          </span>
                          <span
                            className={`text-xs font-bold ${
                              card.featured ? "text-slate-400" : "text-slate-500"
                            }`}
                          >
                            {card.unit}
                          </span>
                        </div>

                        <h2 className="text-2xl font-black tracking-tight mb-2">
                          {card.title}
                        </h2>
                        <p
                          className={`text-sm font-medium leading-relaxed mb-6 ${
                            card.featured ? "text-slate-300" : "text-slate-600"
                          }`}
                        >
                          {card.desc}
                        </p>

                        <div
                          className={`pb-6 mb-6 border-b ${
                            card.featured
                              ? "border-white/10"
                              : "border-slate-100"
                          }`}
                        >
                          <span
                            className={`text-4xl font-black tracking-tight ${
                              card.featured ? "text-[#FBC11A]" : "text-slate-950"
                            }`}
                          >
                            {card.price}
                          </span>
                        </div>

                        <ul className="space-y-3.5 mb-8">
                          {card.features.map((feat) => (
                            <li
                              key={feat}
                              className="flex items-start gap-3 text-sm font-medium"
                            >
                              <FaCircleCheck
                                className={`mt-0.5 shrink-0 ${
                                  card.featured
                                    ? "text-[#FBC11A]"
                                    : "text-emerald-600"
                                }`}
                              />
                              <span
                                className={
                                  card.featured
                                    ? "text-slate-200"
                                    : "text-slate-700"
                                }
                              >
                                {feat}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <a
                        href={card.ctaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`w-full py-3.5 rounded-2xl text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
                          card.featured
                            ? "bg-[#FBC11A] text-black hover:bg-[#eab308]"
                            : "bg-slate-950 text-white hover:bg-slate-800"
                        }`}
                      >
                        <FaGooglePlay className="text-xs" />
                        <span>{card.ctaLabel}</span>
                      </a>
                    </motion.div>
                  ))}
                </div>

                {/* Flexible Slot Guide */}
                <div className="bg-slate-50 border border-slate-200 rounded-3xl p-7 sm:p-8">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
                    <div>
                      <span className="text-xs font-extrabold uppercase tracking-widest text-[#0A66C2]">
                        Flexible Call Lengths
                      </span>
                      <h3 className="text-xl sm:text-2xl font-black text-slate-950 mt-1">
                        Pick only the time you actually need
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-full self-start sm:self-center">
                      <FaClock className="text-[#0A66C2]" />
                      All times in IST
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {SESSION_LENGTHS.map((slot) => (
                      <div
                        key={slot.duration}
                        className="bg-white border border-slate-200 rounded-2xl p-5"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-lg font-black text-slate-950">
                            {slot.duration}
                          </span>
                          <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                            {slot.tag}
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-600 font-medium leading-relaxed">
                          {slot.desc}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="mentor-view"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3, ease: EASE_SMOOTH }}
                className="space-y-8"
              >
                {/* Interactive Mentor Earnings Estimator + 90/10 Split Card */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
                  <div className="lg:col-span-7 bg-slate-950 text-white rounded-3xl p-7 sm:p-9 border border-slate-800 shadow-[0_20px_55px_rgba(15,23,42,0.16)] flex flex-col justify-between">
                    <div>
                      <div className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-[#FBC11A] mb-3">
                        <FaCalculator />
                        <span>90 / 10 Transparent Split</span>
                      </div>
                      <h2 className="text-2xl sm:text-3xl font-black tracking-tight mb-2">
                        Estimate your monthly mentor earnings
                      </h2>
                      <p className="text-sm text-slate-300 font-medium mb-7">
                        Mentors keep <strong className="text-white">90%</strong>{" "}
                        of every completed call. YBC retains{" "}
                        <strong className="text-white">10%</strong> to cover
                        built-in video calls, booking alerts, and payment
                        handling.
                      </p>

                      {/* Sliders */}
                      <div className="space-y-6 mb-8">
                        <div>
                          <div className="flex justify-between text-xs font-bold mb-2">
                            <span className="text-slate-300">
                              Your Session Rate
                            </span>
                            <span className="text-[#FBC11A] text-sm font-black">
                              ₹{sessionPrice} / call
                            </span>
                          </div>
                          <input
                            type="range"
                            min={199}
                            max={2500}
                            step={50}
                            value={sessionPrice}
                            onChange={(e) =>
                              setSessionPrice(Number(e.target.value))
                            }
                            className="w-full accent-[#FBC11A] cursor-pointer"
                          />
                        </div>

                        <div>
                          <div className="flex justify-between text-xs font-bold mb-2">
                            <span className="text-slate-300">
                              Completed Calls per Week
                            </span>
                            <span className="text-[#FBC11A] text-sm font-black">
                              {weeklyCalls} calls / week
                            </span>
                          </div>
                          <input
                            type="range"
                            min={1}
                            max={20}
                            step={1}
                            value={weeklyCalls}
                            onChange={(e) =>
                              setWeeklyCalls(Number(e.target.value))
                            }
                            className="w-full accent-[#FBC11A] cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-6 border-t border-white/10">
                      <div className="bg-white/5 border border-white/10 rounded-2xl p-4">
                        <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          You Keep Per Call (90%)
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-white mt-1">
                          ₹{mentorPerCall.toLocaleString("en-IN")}
                        </div>
                      </div>
                      <div className="bg-[#FBC11A]/15 border border-[#FBC11A]/40 rounded-2xl p-4">
                        <div className="text-[11px] font-bold text-[#FBC11A] uppercase tracking-wider">
                          Est. Monthly Payout
                        </div>
                        <div className="text-2xl sm:text-3xl font-black text-[#FBC11A] mt-1">
                          ₹{mentorMonthly.toLocaleString("en-IN")}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Summary Card */}
                  <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-3xl p-7 sm:p-8 flex flex-col justify-between">
                    <div>
                      <span className="inline-block text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 mb-4">
                        Zero Upfront Cost
                      </span>
                      <h3 className="text-2xl font-black text-slate-950 mb-2">
                        Apply as a Verified Mentor
                      </h3>
                      <p className="text-sm text-slate-600 font-medium leading-relaxed mb-6">
                        Share your real-world experience on your own schedule,
                        accept only the requests you want, and get paid directly
                        to your bank or UPI.
                      </p>

                      <ul className="space-y-3 text-sm font-medium text-slate-700 mb-8">
                        <li className="flex items-start gap-2.5">
                          <FaCircleCheck className="text-emerald-600 mt-0.5 shrink-0" />
                          <span>Free mentor profile & verification review</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <FaCircleCheck className="text-emerald-600 mt-0.5 shrink-0" />
                          <span>Full control over availability & pricing</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <FaCircleCheck className="text-emerald-600 mt-0.5 shrink-0" />
                          <span>Post jobs, referrals & community events</span>
                        </li>
                        <li className="flex items-start gap-2.5">
                          <FaCircleCheck className="text-emerald-600 mt-0.5 shrink-0" />
                          <span>50% learner no-show payout protection</span>
                        </li>
                      </ul>
                    </div>

                    <a
                      href={PLAY_STORE_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full py-3.5 rounded-2xl bg-slate-950 text-white text-sm font-extrabold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                    >
                      <span>Apply Inside YBC App</span>
                      <FaArrowRight className="text-xs text-[#FBC11A]" />
                    </a>
                  </div>
                </div>

                {/* 4 Mentor Benefits Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {MENTOR_BENEFITS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.title}
                        className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs"
                      >
                        <div className="w-10 h-10 rounded-xl bg-slate-950 text-[#FBC11A] flex items-center justify-center mb-4">
                          <Icon />
                        </div>
                        <h4 className="text-sm font-extrabold text-slate-950 mb-1.5">
                          {item.title}
                        </h4>
                        <p className="text-xs text-slate-600 leading-relaxed font-medium">
                          {item.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ================================================================
              FAIR-PLAY & PAYMENT TRUST BANNER
          ================================================================ */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.25 }}
            variants={fadeUp}
            className="mt-12 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
          >
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center text-xl shrink-0">
                <FaShieldHalved />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-950">
                  100% Protected Payments & Fair-Play Rules
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-medium mt-1 max-w-2xl leading-relaxed">
                  All payments are processed securely through regulated Indian
                  payment partners. If a mentor misses or cancels your paid
                  call, 100% of your booking fee goes straight back to your
                  Refund Wallet.
                </p>
              </div>
            </div>

            <Link
              href="/refund"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-950 text-slate-900 hover:text-white text-xs font-extrabold transition-colors whitespace-nowrap"
            >
              <span>Read Refund Protection</span>
              <FaArrowRight className="text-[10px]" />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
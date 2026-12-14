"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import {
  FaShieldHalved,
  FaWallet,
  FaHourglassHalf,
  FaClock,
  FaChevronDown,
  FaEnvelope,
  FaArrowRight,
  FaCircleCheck,
  FaCircleXmark,
} from "react-icons/fa6";

const EFFECTIVE_DATE = "December 14, 2026";
const SUPPORT_EMAIL = "yashwanthbondapalli@ybconnect.in";

const EASE_SMOOTH: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE_SMOOTH },
  },
};

interface RefundSection {
  id: string;
  num: string;
  shortLabel: string;
  title: string;
  summary: string;
  paragraphs?: string[];
  bullets?: { lead: string; text: string }[];
}

const HIGHLIGHTS = [
  {
    icon: FaWallet,
    label: "100% Refund Wallet on Mentor No-Show",
    bg: "bg-emerald-50",
    color: "text-emerald-700",
  },
  {
    icon: FaClock,
    label: "50% Fair Talk-Time Rule",
    bg: "bg-blue-50",
    color: "text-[#0A66C2]",
  },
  {
    icon: FaHourglassHalf,
    label: "48-Hour Dispute Window",
    bg: "bg-amber-50",
    color: "text-amber-700",
  },
];

const QUICK_SCENARIOS = [
  {
    eligible: true,
    title: "Mentor cancels or misses your call",
    outcome: "100% credited to your Refund Wallet for Bank or UPI withdrawal.",
  },
  {
    eligible: true,
    title: "Verified platform issue blocks the call",
    outcome: "Booking is automatically protected with a full refund or free reschedule.",
  },
  {
    eligible: false,
    title: "Learner doesn’t join (Mentor waits 50%+)",
    outcome: "Marked as Learner No-Show — mentor’s 90% payout stays protected.",
  },
  {
    eligible: false,
    title: "Session completed (50%+ time together)",
    outcome: "Session is verified completed and non-refundable unless a valid dispute is filed within 48 hours.",
  },
];

const REFUND_SECTIONS: RefundSection[] = [
  {
    id: "how-protection-works",
    num: "01",
    shortLabel: "How Protection Works",
    title: "How YBC Protects Your Payment",
    summary:
      "Your payment stays protected until your 1:1 session is fairly completed inside YBC.",
    paragraphs: [
      "When you pay for a booked 1:1 session on YBC, your payment is held safely until the session finishes. Mentors are only paid after the call is verified as completed under our fair-play rules.",
      "This system protects learners from missed sessions and protects mentors from unpaid bookings.",
    ],
  },
  {
    id: "mentor-miss",
    num: "02",
    shortLabel: "Mentor Cancels / Misses",
    title: "100% Refund When a Mentor Cancels or Misses",
    summary:
      "If a mentor declines, cancels, or fails to attend your paid session, 100% of your fee returns to your Refund Wallet.",
    bullets: [
      {
        lead: "Mentor Cancellation:",
        text: "If a mentor cancels a confirmed paid session at any time before the call, 100% of your session fee is credited back to your Refund Wallet.",
      },
      {
        lead: "Mentor No-Show:",
        text: "If you join your scheduled 1:1 call on time and the mentor fails to show up, the session is marked as a Mentor No-Show and 100% of your fee is returned to your Refund Wallet.",
      },
    ],
  },
  {
    id: "completion-rule",
    num: "03",
    shortLabel: "50% Completion Rule",
    title: "50% Talk-Time Completion & +10 Min Grace Window",
    summary:
      "Calls unlock 5 minutes early, stay open 10 minutes past end time, and count as completed once both sides talk for at least 50% of the booked time.",
    paragraphs: [
      "Every YBC video room unlocks 5 minutes before the scheduled start time and stays open for 10 extra minutes after the scheduled end time so you can easily reconnect if your internet blinks.",
      "A session is verified as Completed once both the learner and mentor have spent at least 50% of the booked duration together in the call (for example, at least 5 minutes on a 10-minute call, or 15 minutes on a 30-minute call).",
    ],
  },
  {
    id: "learner-cancel",
    num: "04",
    shortLabel: "Learner Cancellations",
    title: "Learner Cancellations & No-Shows",
    summary:
      "Cancel early through the Bookings tab; if a mentor waits for 50% of the booked time while a learner never joins, the call is non-refundable.",
    bullets: [
      {
        lead: "Cancel Inside Bookings:",
        text: "If your plans change before a session starts, cancel directly inside the Bookings tab so our rules apply transparently.",
      },
      {
        lead: "Learner No-Show (50% Wait Rule):",
        text: "If your mentor joins the scheduled 1:1 call on time and waits for at least 50% of the booked call duration while you do not join, the session is marked as a Learner No-Show. No refund is issued because the mentor reserved and waited for that slot.",
      },
    ],
  },
  {
    id: "technical",
    num: "05",
    shortLabel: "Technical Issues",
    title: "Technical Interruptions & Connectivity",
    summary:
      "Platform-side errors are 100% protected; please ensure a stable internet connection on your own device.",
    bullets: [
      {
        lead: "Platform Interruptions:",
        text: "In the rare case of a verified YBC platform issue that prevents your call from connecting, your booking is automatically protected with a full refund so neither party is penalized.",
      },
      {
        lead: "Personal Network Issues:",
        text: "If your personal internet drops mid-call, use the +10-minute grace window to rejoin immediately. Sessions missed solely due to personal device or internet outages are not eligible for refunds.",
      },
    ],
  },
  {
    id: "withdrawals",
    num: "06",
    shortLabel: "Refund Wallet & Timing",
    title: "Withdrawing From Your Refund Wallet",
    summary:
      "Refunds land in your YBC Refund Wallet and can be withdrawn directly to your bank account or UPI.",
    paragraphs: [
      "Once a refund is approved or triggered automatically, 100% of the session amount appears in your YBC Refund Wallet inside the app.",
      "You can withdraw your Refund Wallet balance to your bank account (Account Number + IFSC) or UPI ID. Once requested, transfers typically reflect within 3 to 7 business days depending on your bank.",
    ],
  },
  {
    id: "disputes",
    num: "07",
    shortLabel: "Reporting Issues",
    title: "48-Hour Dispute & Support Window",
    summary:
      "If something went wrong during your session, report it within 48 hours so our team can review and help.",
    paragraphs: [
      "If you believe a session was unfairly marked as completed or ended early without proper guidance, please report it via Settings → Report a Problem in the app (or email our support team with your Booking ID) within 48 hours of the scheduled session.",
      "Our support team reviews call attendance records and resolves verified refund requests fairly.",
    ],
  },
];

export default function RefundPolicy() {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() =>
    REFUND_SECTIONS.reduce((acc, s) => ({ ...acc, [s.id]: true }), {})
  );
  const [activeId, setActiveId] = useState<string>(REFUND_SECTIONS[0].id);

  const toggleSection = (id: string) => {
    setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const jumpTo = (id: string) => {
    setActiveId(id);
    setOpenMap((prev) => ({ ...prev, [id]: true }));
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="bg-white min-h-screen text-slate-900 font-sans overflow-x-hidden selection:bg-[#FBC11A] selection:text-black">
      {/* Top Brand Hero */}
      <section className="bg-slate-50 border-b border-slate-200 pt-14 pb-12">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeUp}
            className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-[0_10px_35px_rgba(15,23,42,0.05)]"
          >
            <div className="bg-slate-950 text-white px-6 sm:px-9 py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-[#FBC11A] mb-2">
                  <FaShieldHalved />
                  <span>YBC Fair-Play Protection</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                  Refund & Cancellation Policy
                </h1>
                <p className="text-xs sm:text-sm text-slate-300 mt-1.5 font-medium">
                  Effective {EFFECTIVE_DATE} • Platform: YBC (ybconnect.in)
                </p>
              </div>

              <div className="flex items-center gap-1.5 self-start sm:self-center">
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
              {HIGHLIGHTS.map((item) => {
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

          {/* At-a-Glance Scenario Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mt-6">
            {QUICK_SCENARIOS.map((sc) => (
              <div
                key={sc.title}
                className="bg-white border border-slate-200 rounded-2xl p-4 flex items-start gap-3"
              >
                {sc.eligible ? (
                  <FaCircleCheck className="text-emerald-600 text-base mt-0.5 shrink-0" />
                ) : (
                  <FaCircleXmark className="text-slate-400 text-base mt-0.5 shrink-0" />
                )}
                <div>
                  <div className="text-xs sm:text-sm font-extrabold text-slate-950">
                    {sc.title}
                  </div>
                  <p className="text-xs text-slate-600 font-medium mt-0.5 leading-relaxed">
                    {sc.outcome}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content + Sticky TOC */}
      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-3 px-2">
                Jump to Section
              </div>
              <nav className="flex flex-col gap-1">
                {REFUND_SECTIONS.map((sec) => {
                  const active = activeId === sec.id;
                  return (
                    <button
                      key={sec.id}
                      type="button"
                      onClick={() => jumpTo(sec.id)}
                      className={`text-left px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 ${
                        active
                          ? "bg-slate-950 text-[#FBC11A]"
                          : "text-slate-600 hover:bg-white hover:text-slate-950"
                      }`}
                    >
                      <span className="opacity-75">{sec.num}</span>
                      <span>{sec.shortLabel}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
          </aside>

          <div className="lg:col-span-8 flex flex-col gap-4">
            {REFUND_SECTIONS.map((sec) => {
              const isOpen = !!openMap[sec.id];
              return (
                <motion.section
                  key={sec.id}
                  id={sec.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  variants={fadeUp}
                  className="scroll-mt-24 bg-white border border-slate-200 rounded-2xl p-6 shadow-[0_3px_14px_rgba(15,23,42,0.02)]"
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    className="w-full flex items-center justify-between gap-3 text-left"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-lg bg-slate-950 text-[#FBC11A] text-xs font-black flex items-center justify-center shrink-0">
                        {sec.num}
                      </span>
                      <h2 className="text-base sm:text-lg font-extrabold text-slate-950">
                        {sec.title}
                      </h2>
                    </div>
                    <FaChevronDown
                      className={`text-slate-400 text-xs transition-transform duration-200 shrink-0 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <div className="mt-3.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border-l-[3px] border-[#FBC11A] text-xs sm:text-[13px] text-slate-700 font-medium leading-relaxed">
                    <span className="font-extrabold text-slate-950">
                      In short:{" "}
                    </span>
                    {sec.summary}
                  </div>

                  {isOpen && (
                    <div className="mt-4 pt-4 border-t border-slate-100 space-y-3 text-sm text-slate-600 leading-relaxed font-medium">
                      {sec.paragraphs?.map((para, i) => (
                        <p key={i}>{para}</p>
                      ))}

                      {sec.bullets && (
                        <ul className="space-y-2.5">
                          {sec.bullets.map((b, i) => (
                            <li key={i} className="flex items-start gap-2.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-[#0A66C2] mt-2 shrink-0" />
                              <span>
                                <strong className="text-slate-900 font-bold">
                                  {b.lead}{" "}
                                </strong>
                                {b.text}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}
                </motion.section>
              );
            })}

            {/* Support CTA */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              className="mt-4 bg-slate-950 text-white rounded-3xl p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
            >
              <div>
                <div className="text-xs font-extrabold uppercase tracking-widest text-[#FBC11A] mb-1.5">
                  Need Refund Help?
                </div>
                <h3 className="text-xl font-black mb-2">
                  Report a session issue within 48 hours
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-md">
                  Include your Booking ID when emailing{" "}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="text-white underline font-bold"
                  >
                    {SUPPORT_EMAIL}
                  </a>{" "}
                  and our team will review it quickly.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=YBC%20Refund%20Support`}
                  className="inline-flex items-center gap-2 bg-[#FBC11A] text-black px-5 py-3 rounded-xl text-xs font-black hover:bg-[#eab308] transition-colors"
                >
                  <FaEnvelope />
                  <span>Email Support</span>
                </a>
                <Link
                  href="/terms"
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white px-5 py-3 rounded-xl text-xs font-bold transition-colors"
                >
                  <span>Terms & Rules</span>
                  <FaArrowRight className="text-[10px]" />
                </Link>
              </div>
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}
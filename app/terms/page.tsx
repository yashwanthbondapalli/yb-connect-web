"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import {
  FaScaleBalanced,
  FaShieldHalved,
  FaWallet,
  FaClock,
  FaChevronDown,
  FaEnvelope,
  FaArrowRight,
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

interface TermSection {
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
    icon: FaShieldHalved,
    label: "100% No-Show Refund",
    bg: "bg-emerald-50",
    color: "text-emerald-700",
  },
  {
    icon: FaWallet,
    label: "90% Mentor Payout",
    bg: "bg-blue-50",
    color: "text-[#0A66C2]",
  },
  {
    icon: FaClock,
    label: "50% Fair-Play Rule",
    bg: "bg-amber-50",
    color: "text-amber-700",
  },
];

const TERMS_SECTIONS: TermSection[] = [
  {
    id: "role",
    num: "01",
    shortLabel: "Platform Role",
    title: "Using YBC & Our Role",
    summary:
      "YBC connects learners with independent, verified mentors for 1:1 guidance.",
    paragraphs: [
      "By creating an account or using YBC (mobile app or ybconnect.in), you agree to follow these Terms & Conditions and our Privacy Policy. If you do not agree, please stop using the platform.",
      "YBC is a platform that connects learners with verified professionals. Mentors on YBC are independent individuals—they are not employees or legal representatives of YBC.",
    ],
  },
  {
    id: "accounts",
    num: "02",
    shortLabel: "Accounts",
    title: "Accounts & Mentor Verification",
    summary:
      "Use honest details on your profile; Mentor status unlocks only after passing our verification check.",
    bullets: [
      {
        lead: "Who Can Join:",
        text: "You must be at least 18 years old (or using YBC with a parent or guardian’s permission) and share honest, accurate details.",
      },
      {
        lead: "Account Safety:",
        text: "Keep your password and one-time verification codes private. You are responsible for activity under your account.",
      },
      {
        lead: "Mentor Approval:",
        text: "To become a verified mentor, you must share real work details and complete our review process. YBC may approve, decline, or remove mentor status if details are misleading or inaccurate.",
      },
    ],
  },
  {
    id: "bookings",
    num: "03",
    shortLabel: "Bookings",
    title: "Booking 1:1 Sessions",
    summary:
      "Book 10 to 60-minute calls in IST; calls unlock 5 minutes early and stay open 10 minutes past end time.",
    bullets: [
      {
        lead: "Flexible Call Lengths:",
        text: "Learners can request 10, 20, 30, 40, or 60-minute sessions scheduled in India Standard Time (IST).",
      },
      {
        lead: "Confirmation Flow:",
        text: "Once you request an open slot, it is held while the mentor reviews it. Your booking is confirmed once the mentor accepts and you complete payment.",
      },
      {
        lead: "Joining & Grace Window:",
        text: "Your 1:1 call unlocks 5 minutes before the scheduled start time and stays open for 10 extra minutes after the scheduled end time so both sides can reconnect if needed.",
      },
      {
        lead: "Cancellations:",
        text: "Any cancellation before a call must be done inside the Bookings tab so refund rules apply properly.",
      },
    ],
  },
  {
    id: "fees",
    num: "04",
    shortLabel: "Fees & Payouts",
    title: "Pricing, Service Fee & Mentor Payouts",
    summary:
      "Mentors keep 90% of every completed call; YBC retains a 10% platform service fee.",
    bullets: [
      {
        lead: "Clear Split:",
        text: "Mentors choose their own session fees above platform minimums. For every verified completed call, 90% goes to the mentor’s withdrawable balance and 10% goes to YBC to run the platform, video calls, and payment services.",
      },
      {
        lead: "Withdrawals:",
        text: "Mentors must enter valid bank or UPI details to withdraw earnings. Payouts are processed for completed sessions with no open disputes.",
      },
      {
        lead: "Taxes:",
        text: "Mentors are responsible for reporting and paying any personal income tax or applicable taxes on their earnings.",
      },
    ],
  },
  {
    id: "completion",
    num: "05",
    shortLabel: "50% Rule",
    title: "50% Talk-Time Completion Rule",
    summary:
      "A session counts as completed once both sides have talked together for at least 50% of the booked time.",
    paragraphs: [
      "To protect both learners and mentors from short or disconnected calls, YBC tracks combined time spent together in the call.",
      "A session is marked Completed once both the learner and mentor have been together in the 1:1 call for at least 50% of the booked duration (for example, at least 5 minutes on a 10-minute call, or 15 minutes on a 30-minute call).",
    ],
  },
  {
    id: "refunds",
    num: "06",
    shortLabel: "Refunds",
    title: "100% Learner Refund Protection",
    summary:
      "If a mentor cancels or misses your paid call, 100% of your fee goes back to your Refund Wallet.",
    bullets: [
      {
        lead: "Mentor Misses or Cancels:",
        text: "If a mentor declines, cancels, or fails to attend a paid session, 100% of your payment is credited to your Refund Wallet so you can withdraw it to your bank or UPI.",
      },
      {
        lead: "Technical Interruptions:",
        text: "In the rare case of a platform issue that prevents a call from connecting, your booking is automatically protected so neither the learner’s payment nor the mentor’s standing is unfairly affected.",
      },
      {
        lead: "Reporting an Issue:",
        text: "If something goes wrong during a session, please let us know through Report a Problem within 48 hours of the call.",
      },
    ],
  },
  {
    id: "noshow",
    num: "07",
    shortLabel: "Wait Rule",
    title: "Mentor Wait Protection (Learner No-Show)",
    summary:
      "If a mentor joins on time and waits for at least 50% of the booked duration while the learner never joins, the mentor still gets paid.",
    paragraphs: [
      "A mentor’s time is valuable. If a mentor joins the scheduled 1:1 call on time and stays for at least 50% of the booked call time (for example, 5 minutes for a 10-minute call, or 15 minutes for a 30-minute call) while the learner does not show up, the session is marked as a learner no-show and the mentor’s 90% payout remains protected.",
    ],
  },
  {
    id: "conduct",
    num: "08",
    shortLabel: "Conduct",
    title: "Privacy, Safety & Respect Rules",
    summary:
      "Keep calls private and respectful—no link sharing, recording without permission, harassment, or off-platform payments.",
    bullets: [
      {
        lead: "Private 1:1 Calls Only:",
        text: "Every call is strictly for the booked learner and mentor. Sharing your call link or login with anyone else is not allowed.",
      },
      {
        lead: "No Unauthorized Recording:",
        text: "Do not record, screenshot, or share private calls without clear permission from the other person.",
      },
      {
        lead: "Respect Everyone:",
        text: "Harassment, hate speech, abusive language, spam, fraud, or fake identity will lead to account suspension.",
      },
      {
        lead: "Stay Inside YBC:",
        text: "Asking someone to pay outside YBC cancels all refund and payout protections and may lead to permanent account removal.",
      },
    ],
  },
  {
    id: "content",
    num: "09",
    shortLabel: "Posts & ATS",
    title: "Your Posts, Events & Resume Checker",
    summary:
      "You own what you post, YBC may remove rule-breaking content, and resume scores are for guidance only.",
    bullets: [
      {
        lead: "Your Content:",
        text: "You keep ownership of your profile, portfolio, job posts, and event listings. By posting on YBC, you allow us to display that content to other users in the app.",
      },
      {
        lead: "Community Safety:",
        text: "Users can report misleading or inappropriate posts. YBC may remove content that breaks these rules or Indian law.",
      },
      {
        lead: "Resume Checker:",
        text: "Our ATS resume checker gives helpful feedback to improve your resume, but it does not guarantee interview calls or job offers.",
      },
    ],
  },
  {
    id: "liability",
    num: "10",
    shortLabel: "Limits",
    title: "Guidance Disclaimer & Limits",
    summary:
      "Mentor advice reflects personal experience and does not guarantee specific job, funding, legal, or medical results.",
    paragraphs: [
      "Advice shared during 1:1 calls is based on each mentor’s personal experience and is meant for learning and career guidance only. Unless separately agreed with a licensed professional, calls are not formal legal, tax, investment, or medical advice.",
      "To the extent allowed by Indian law, YBC’s maximum responsibility for any issue related to a booking is limited to the fee paid for that specific session.",
    ],
  },
];

export default function TermsOfService() {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() =>
    TERMS_SECTIONS.reduce((acc, s) => ({ ...acc, [s.id]: true }), {})
  );
  const [activeId, setActiveId] = useState<string>(TERMS_SECTIONS[0].id);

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
                  <FaScaleBalanced />
                  <span>YBC User Agreement</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                  Terms & Rules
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
                {TERMS_SECTIONS.map((sec) => {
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
            {TERMS_SECTIONS.map((sec) => {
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
                  Questions About These Rules?
                </div>
                <h3 className="text-xl font-black mb-2">
                  Our team is happy to clarify
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-md">
                  Reach out for booking help, mentor onboarding questions, or
                  policy clarifications anytime.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=YBC%20Terms%20Inquiry`}
                  className="inline-flex items-center gap-2 bg-[#FBC11A] text-black px-5 py-3 rounded-xl text-xs font-black hover:bg-[#eab308] transition-colors"
                >
                  <FaEnvelope />
                  <span>Contact Team</span>
                </a>
                <Link
                  href="/legal"
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/15 text-white px-5 py-3 rounded-xl text-xs font-bold transition-colors"
                >
                  <span>Privacy Policy</span>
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
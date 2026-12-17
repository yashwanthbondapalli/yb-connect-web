"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import {
  FaShieldHalved,
  FaLock,
  FaVideoSlash,
  FaUserCheck,
  FaChevronDown,
  FaEnvelope,
  FaArrowRight,
} from "react-icons/fa6";

const EFFECTIVE_DATE = "December 17, 2026";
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

interface PolicySection {
  id: string;
  num: string;
  shortLabel: string;
  title: string;
  summary: string;
  paragraphs?: string[];
  bullets?: { lead: string; text: string }[];
  externalLink?: { prefix: string; label: string; href: string; suffix: string };
}

const HIGHLIGHTS = [
  { icon: FaLock, label: "Your Data Is Never Sold", bg: "bg-blue-50", color: "text-[#0A66C2]" },
  { icon: FaVideoSlash, label: "1:1 Calls Are Never Recorded", bg: "bg-emerald-50", color: "text-emerald-700" },
  { icon: FaUserCheck, label: "Delete Account Anytime", bg: "bg-amber-50", color: "text-amber-700" },
];

const POLICY_SECTIONS: PolicySection[] = [
  {
    id: "overview",
    num: "01",
    shortLabel: "Overview",
    title: "Welcome & Your Consent",
    summary: "Explains in plain English how YBC handles and protects your personal details.",
    paragraphs: [
      "This Privacy Policy explains how YBC (“we”, “our”, or “us”) collects, uses, and protects your information when you use the YBC mobile app and website (ybconnect.in).",
      "We follow Indian privacy laws, including the Digital Personal Data Protection Act, 2023. By creating an account or using YBC, you agree to the practices described on this page.",
    ],
  },
  {
    id: "collected",
    num: "02",
    shortLabel: "What We Collect",
    title: "Information You Share With Us",
    summary: "We only collect what is needed to run your profile, bookings, payouts, and alerts.",
    bullets: [
      {
        lead: "Account Details:",
        text: "Your name, email address, phone number, password, and one-time verification codes.",
      },
      {
        lead: "Public Profile Details:",
        text: "Details you choose to add to your profile—such as your photo, city, bio, skills, college or work background, portfolio, social links, and mentor session pricing.",
      },
      {
        lead: "Mentor Verification Details:",
        text: "Work and profile links you share when applying to become a verified mentor. These are reviewed privately and never shown publicly.",
      },
      {
        lead: "Payout & Refund Details:",
        text: "Bank account or UPI details entered when withdrawing mentor earnings or refunds. These stay strictly private and are never visible on your public profile.",
      },
      {
        lead: "Posts, Reviews & Resume Checker:",
        text: "Jobs, events, likes, session topics, ratings, support messages, and resumes you choose to upload for resume feedback.",
      },
      {
        lead: "App Alerts & Status:",
        text: "Basic device preferences needed to send booking reminders, session alerts, and show when a mentor is live.",
      },
    ],
  },
  {
    id: "usage",
    num: "03",
    shortLabel: "How We Use It",
    title: "How We Use Your Information",
    summary: "Used strictly to help you connect with mentors, complete calls, and stay safe.",
    bullets: [
      {
        lead: "Account & Discovery:",
        text: "Create your learner or mentor account, display your chosen profile details, and help learners find verified mentors across 30 domains.",
      },
      {
        lead: "Bookings & Fair Protection:",
        text: "Manage IST session slots and verify call attendance duration so mentor payouts and learner no-show refunds work fairly.",
      },
      {
        lead: "Important Updates:",
        text: "Send verification codes, booking confirmations, call reminders, and verification status updates.",
      },
      {
        lead: "Community Safety:",
        text: "Stop spam, fake accounts, unsafe links, and misuse across the platform.",
      },
    ],
  },
  {
    id: "video",
    num: "04",
    shortLabel: "1:1 Video Calls",
    title: "Camera, Microphone & Private 1:1 Calls",
    summary: "Camera and mic are used only while you are in a live call. We never record your sessions.",
    paragraphs: [
      "YBC requests Camera and Microphone permissions strictly so you can join live 1:1 video and voice mentorship calls inside the YBC app or on your laptop browser.",
      "We do not record, save, listen to, or watch your video or audio calls. Every call room is private to the two booked participants. We only note join and leave times to confirm our 50% completion and no-show refund protections.",
    ],
  },
  {
    id: "media",
    num: "05",
    shortLabel: "Photos & Resume",
    title: "Photos, Posters & Resume Checker",
    summary: "Gallery access is used only when you choose an image, and resumes are never sold.",
    bullets: [
      {
        lead: "Photo & Gallery Access:",
        text: "Requested only when you upload a profile picture, event banner, portfolio image, or save a poster to your phone.",
      },
      {
        lead: "Automatic Cleanup:",
        text: "When you replace or delete your profile photo or portfolio picture, the older image is removed automatically.",
      },
      {
        lead: "ATS Resume Checker:",
        text: "Resumes uploaded for ATS feedback are used solely to generate your score and mentor suggestions. We never sell or share your resume with outside recruiters.",
      },
    ],
  },
  {
    id: "payments",
    num: "06",
    shortLabel: "Payments",
    title: "Payments & Financial Safety",
    summary: "Payments are processed by trusted, regulated Indian payment partners—YBC never sees your card or UPI PIN.",
    paragraphs: [
      "All session payments are handled securely through trusted, regulated Indian payment partners. YBC never sees or stores your card number, CVV, bank password, or UPI PIN.",
      "We retain only basic booking and payment references (such as session amount, receipt reference, and payout or refund status) to manage wallets, process refunds, and follow Indian accounting rules.",
    ],
  },
  {
    id: "sharing",
    num: "07",
    shortLabel: "Sharing",
    title: "When Information Is Shared",
    summary: "We never sell, rent, or trade your personal information to advertisers or data brokers.",
    paragraphs: [
      "Your personal information belongs to you. We only share minimal details when strictly necessary:",
    ],
    bullets: [
      {
        lead: "Essential Service Partners:",
        text: "Trusted partners that help us process payments, send verification emails, and deliver app notifications strictly on YBC’s behalf.",
      },
      {
        lead: "Legal Requirements:",
        text: "Only if required by Indian law, a valid court order, or to prevent fraud and protect user safety.",
      },
    ],
  },
  {
    id: "security",
    num: "08",
    shortLabel: "Safety & Retention",
    title: "How We Protect & Keep Your Data",
    summary: "Protected with strong security practices and kept only while your account is active.",
    bullets: [
      {
        lead: "Strong Safeguards:",
        text: "Your account details and sign-in sessions are protected using modern security practices to help prevent unauthorized access.",
      },
      {
        lead: "Retention Period:",
        text: "We keep your profile active only while your account remains open. Basic payment or payout history may be kept in minimal form only as required by Indian tax and accounting laws.",
      },
    ],
  },
  {
    id: "rights",
    num: "09",
    shortLabel: "Your Rights",
    title: "Your Choices & Permanent Account Deletion",
    summary: "You can edit your profile or permanently delete your account anytime inside the YBC app.",
    bullets: [
      {
        lead: "View & Edit Anytime:",
        text: "Update your name, photo, bio, email, password, portfolio, or payout details directly inside the app.",
      },
      {
        lead: "Permanent Account Deletion:",
        text: "Go to Settings → Account Settings → Delete Account inside the YBC app to permanently close your account. Your public profile and login access are removed immediately. If you have a paid upcoming session, please complete or cancel it first so no funds are left pending.",
      },
    ],
  },
  {
    id: "age",
    num: "10",
    shortLabel: "Age & Updates",
    title: "Age Requirement & Policy Updates",
    summary: "YBC is built for learners and professionals aged 18+ (or with guardian consent).",
    paragraphs: [
      "YBC is intended for users aged 18 years and older. Users under 18 may use YBC only with permission from a parent or legal guardian. If we learn that details from a child were collected without consent, we will promptly remove them.",
     "We may update this Privacy Policy as YBC grows. Any important updates will be reflected by the Effective Date at the top of this page.",
    ],
  },
  {
    id: "google-calendar",
    num: "11",
    shortLabel: "Google Calendar",
    title: "Google Calendar Integration & Limited Use",
    summary:
      "Optional two-way calendar sync for mentors. We only check busy times and manage YBC call events—never reading private titles or selling data.",
    paragraphs: [
      "YBC (YB Connect) offers optional two-way Google Calendar integration for mentors to prevent double-bookings and automatically schedule confirmed 1:1 mentorship calls.",
    ],
    bullets: [
      {
        lead: "Data Accessed:",
        text: "When you connect Google Calendar, YBC accesses only (1) your Google email address (userinfo.email) to show which account is linked, (2) your free/busy time intervals (calendar.freebusy) without reading private event titles or descriptions, and (3) calendar events created by YBC (calendar.events.owned) to add, reschedule, or delete confirmed YBC calls.",
      },
      {
        lead: "How Data Is Used:",
        text: "Free/busy intervals are checked in real time solely to hide conflicting booking slots on your YBC profile. Events are created, updated, or deleted strictly when a mentorship session is booked, rescheduled, or cancelled on YBC.",
      },
      {
        lead: "Storage & Revocation:",
        text: "OAuth tokens are stored encrypted on our servers solely to maintain your calendar sync. We never sell, share, or use Google user data for advertising or AI/ML training. You can disconnect anytime inside the YBC app (Edit Profile → Free Time for Calls → Disconnect Calendar), which immediately revokes and deletes your stored tokens.",
      },
    ],
    externalLink: {
      prefix:
        "YBC’s use and transfer of information received from Google APIs to any other app adheres to the ",
      label: "Google API Services User Data Policy",
      href: "https://developers.google.com/terms/api-services-user-data-policy",
      suffix: ", including the Limited Use requirements.",
    },
  },
];

export default function PrivacyPolicy() {
  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() =>
    POLICY_SECTIONS.reduce((acc, s) => ({ ...acc, [s.id]: true }), {})
  );
  const [activeId, setActiveId] = useState<string>(POLICY_SECTIONS[0].id);

  const toggleSection = (id: string) => {
    setOpenMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const jumpTo = (id: string) => {
    setActiveId(id);
    setOpenMap((prev) => ({ ...prev, [id]: true }));
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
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
            {/* Dark YBC Brand Ribbon */}
            <div className="bg-slate-950 text-white px-6 sm:px-9 py-7 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-widest text-[#FBC11A] mb-2">
                  <FaShieldHalved />
                  <span>YBC Privacy Promise</span>
                </div>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
                  Privacy Policy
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

            {/* Highlights Strip */}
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

      {/* Main Content + Sticky Sidebar */}
      <main className="max-w-5xl mx-auto px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Sticky Table of Contents (Desktop) */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5">
              <div className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 mb-3 px-2">
                Jump to Section
              </div>
              <nav className="flex flex-col gap-1">
                {POLICY_SECTIONS.map((sec) => {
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

          {/* Policy Clauses */}
          <div className="lg:col-span-8 flex flex-col gap-4">
            {POLICY_SECTIONS.map((sec) => {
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

                  {/* Plain-English Summary Callout */}
                  <div className="mt-3.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border-l-[3px] border-[#FBC11A] text-xs sm:text-[13px] text-slate-700 font-medium leading-relaxed">
                    <span className="font-extrabold text-slate-950">In short: </span>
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

                      {sec.externalLink && (
                        <p className="pt-1">
                          {sec.externalLink.prefix}
                          <a
                            href={sec.externalLink.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#0A66C2] underline font-bold hover:text-slate-950"
                          >
                            {sec.externalLink.label}
                          </a>
                          {sec.externalLink.suffix}
                        </p>
                      )}
                    </div>
                  )}
                </motion.section>
              );
            })}

            {/* Privacy Desk Contact Card */}
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              variants={fadeUp}
              className="mt-4 bg-slate-950 text-white rounded-3xl p-7 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6"
            >
              <div>
                <div className="text-xs font-extrabold uppercase tracking-widest text-[#FBC11A] mb-1.5">
                  YBC Privacy Desk
                </div>
                <h3 className="text-xl font-black mb-2">
                  Questions about your privacy?
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 font-medium max-w-md">
                  Email us at{" "}
                  <a
                    href={`mailto:${SUPPORT_EMAIL}`}
                    className="text-white underline font-bold"
                  >
                    {SUPPORT_EMAIL}
                  </a>{" "}
                  or reach our support team anytime. We reply within 48 business
                  hours.
                </p>
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <a
                  href={`mailto:${SUPPORT_EMAIL}?subject=YBC%20Privacy%20Inquiry`}
                  className="inline-flex items-center gap-2 bg-[#FBC11A] text-black px-5 py-3 rounded-xl text-xs font-black hover:bg-[#eab308] transition-colors"
                >
                  <FaEnvelope />
                  <span>Email Desk</span>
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
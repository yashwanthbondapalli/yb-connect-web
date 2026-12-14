"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, Variants } from "framer-motion";
import {
  FaLocationDot,
  FaEnvelope,
  FaPhone,
  FaArrowRight,
  FaLinkedinIn,
  FaYoutube,
  FaInstagram,
  FaClock,
  FaCircleCheck,
} from "react-icons/fa6";

const SUPPORT_EMAIL = "yashwanthbondapalli@ybconnect.in";
const SUPPORT_PHONE = "+91 7207255542";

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

const INQUIRY_TOPICS = [
  "General Support",
  "Booking / Refund Help",
  "Become a Mentor",
  "Partnerships & Events",
];

export default function Contact() {
  const [formState, setFormState] = useState({
    name: "",
    email: "",
    topic: INQUIRY_TOPICS[0],
    message: "",
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { name, email, topic, message } = formState;

    const emailSubject = encodeURIComponent(`YBC [${topic}] — Inquiry from ${name}`);
    const emailBody = encodeURIComponent(
      `Name: ${name}\nEmail: ${email}\nTopic: ${topic}\n\nMessage:\n${message}`
    );

    setSubmitted(true);
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${emailSubject}&body=${emailBody}`;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setSubmitted(false);
    setFormState({ ...formState, [e.target.name]: e.target.value });
  };

  return (
    <div className="bg-white min-h-screen text-slate-900 font-sans overflow-x-hidden selection:bg-[#FBC11A] selection:text-black">
      {/* Subtle Top Grid */}
      <section className="relative pt-14 pb-24 lg:pt-20">
        <div
          className="absolute inset-x-0 top-0 h-[360px] pointer-events-none opacity-[0.38]"
          style={{
            backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
            backgroundSize: "26px 26px",
          }}
        />
        <div className="absolute inset-x-0 top-[240px] h-32 bg-gradient-to-t from-white to-transparent pointer-events-none" />

        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 relative z-10">
          {/* Header */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className="max-w-2xl mb-14"
          >
            <motion.span
              variants={fadeUp}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-950 text-white text-xs font-extrabold uppercase tracking-wider mb-5"
            >
              <span className="w-2 h-2 rounded-full bg-[#FBC11A]" />
              YBC Support Desk
            </motion.span>

            <motion.h1
              variants={fadeUp}
              className="text-4xl sm:text-5xl font-black tracking-tight text-slate-950 leading-[1.08] mb-4"
            >
              Let&apos;s start a conversation.
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="text-base sm:text-lg text-slate-600 font-medium leading-relaxed"
            >
              Need help with a session, refund, mentor verification, or campus
              partnership? Reach out directly and our team will get back to you
              promptly.
            </motion.p>
          </motion.div>

          {/* Main Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Info Panel */}
            <motion.div
              initial="hidden"
              animate="visible"
              variants={stagger}
              className="lg:col-span-5 flex flex-col gap-5"
            >
              <motion.div
                variants={fadeUp}
                className="bg-slate-50 border border-slate-200 rounded-3xl p-7 sm:p-8 flex flex-col gap-6"
              >
                {/* Email */}
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="group flex items-start gap-4 p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 hover:shadow-sm transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-slate-950 text-[#FBC11A] flex items-center justify-center text-base shrink-0">
                    <FaEnvelope />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                      Email Support
                    </div>
                    <div className="text-sm font-bold text-slate-950 group-hover:text-[#0A66C2] break-all mt-0.5 transition-colors">
                      {SUPPORT_EMAIL}
                    </div>
                  </div>
                </a>

                {/* Phone */}
                <a
                  href="tel:+917207255542"
                  className="group flex items-start gap-4 p-4 rounded-2xl bg-white border border-slate-200/90 hover:border-slate-300 hover:shadow-sm transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-50 border border-blue-100 text-[#0A66C2] flex items-center justify-center text-base shrink-0">
                    <FaPhone />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                      Support Line
                    </div>
                    <div className="text-sm font-bold text-slate-950 group-hover:text-[#0A66C2] mt-0.5 transition-colors">
                      {SUPPORT_PHONE}
                    </div>
                  </div>
                </a>

                {/* Location */}
                <div className="flex items-start gap-4 p-4 rounded-2xl bg-white border border-slate-200/90">
                  <div className="w-11 h-11 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center text-base shrink-0">
                    <FaLocationDot />
                  </div>
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                      Location
                    </div>
                    <div className="text-sm font-bold text-slate-950 mt-0.5">
                      Hyderabad, Telangana, India
                    </div>
                    <div className="text-xs text-slate-500 font-medium mt-0.5">
                      Serving learners & mentors across India
                    </div>
                  </div>
                </div>

                {/* Response SLA */}
                <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                  <FaClock className="shrink-0" />
                  <span>Typical reply time: within 24–48 business hours</span>
                </div>
              </motion.div>

              {/* Social Links Card */}
              <motion.div
                variants={fadeUp}
                className="bg-white border border-slate-200 rounded-3xl p-6 flex items-center justify-between gap-4"
              >
                <div>
                  <div className="text-sm font-extrabold text-slate-950">
                    Follow YBC & BacktoBase
                  </div>
                  <div className="text-xs text-slate-500 font-medium">
                    Community events, updates & sessions
                  </div>
                </div>
                <div className="flex items-center gap-2.5">
                  <a
                    href="https://www.linkedin.com/in/yashwanth-bondapalli-37b6a7255"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn"
                    className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-[#0A66C2] text-slate-700 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <FaLinkedinIn />
                  </a>
                  <a
                    href="https://youtube.com/@backtobase_xyz?si=g4mXC2idHaZvq3OE"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="YouTube"
                    className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-red-600 text-slate-700 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <FaYoutube />
                  </a>
                  <a
                    href="https://www.instagram.com/backtobase_xyz?igsh=OTF2NzJld3pyNzU2"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram"
                    className="w-10 h-10 rounded-xl bg-slate-100 hover:bg-pink-600 text-slate-700 hover:text-white flex items-center justify-center transition-colors"
                  >
                    <FaInstagram />
                  </a>
                </div>
              </motion.div>
            </motion.div>

            {/* Right Direct Message Form */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.15, ease: EASE_SMOOTH }}
              className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-7 sm:p-10 shadow-[0_12px_40px_rgba(15,23,42,0.05)]"
            >
              <h2 className="text-2xl font-black text-slate-950 mb-1.5">
                Send a message
              </h2>
              <p className="text-sm text-slate-500 font-medium mb-6">
                Pick a topic and write your message below. Submitting opens your
                email app pre-filled to our support desk.
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-5">
                {/* Topic Selector */}
                <div>
                  <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-500 mb-2.5">
                    Topic
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {INQUIRY_TOPICS.map((topic) => {
                      const active = formState.topic === topic;
                      return (
                        <button
                          key={topic}
                          type="button"
                          onClick={() =>
                            setFormState((prev) => ({ ...prev, topic }))
                          }
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all ${
                            active
                              ? "bg-slate-950 text-[#FBC11A] border-slate-950 shadow-xs"
                              : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                          }`}
                        >
                          {topic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      name="name"
                      required
                      value={formState.name}
                      onChange={handleChange}
                      placeholder="Your full name"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-950 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={formState.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-950 transition-all"
                    />
                  </div>
                </div>

                {/* Message */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Message
                  </label>
                  <textarea
                    name="message"
                    required
                    rows={5}
                    value={formState.message}
                    onChange={handleChange}
                    placeholder="Tell us how we can help..."
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-950 transition-all resize-none"
                  />
                </div>

                {submitted && (
                  <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
                    <FaCircleCheck className="shrink-0" />
                    <span>
                      Your email draft is ready! If your mail app didn&apos;t
                      open, write directly to {SUPPORT_EMAIL}.
                    </span>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full bg-slate-950 text-white py-4 rounded-2xl text-sm font-extrabold hover:bg-slate-800 active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 shadow-sm"
                >
                  <span>Send Message</span>
                  <FaArrowRight className="text-xs text-[#FBC11A]" />
                </button>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 font-medium">
                  <span>Looking for booking or refund policies?</span>
                  <div className="flex items-center gap-3 font-bold text-slate-800">
                    <Link href="/refund" className="hover:text-[#0A66C2]">
                      Refund Policy
                    </Link>
                    <span>•</span>
                    <Link href="/terms" className="hover:text-[#0A66C2]">
                      Terms
                    </Link>
                  </div>
                </div>
              </form>
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
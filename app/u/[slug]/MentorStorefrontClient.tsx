"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  FaStar,
  FaBriefcase,
  FaCircleCheck,
  FaLocationDot,
  FaVideo,
  FaBolt,
  FaMessage,
  FaShieldHalved,
  FaClock,
  FaLock,
  FaArrowRight,
  FaBuilding,
  FaGlobe,
  FaLinkedin,
  FaXmark,
  FaCheck,
  FaGooglePlay,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa6";
import DeepLinkButton from "./DeepLinkButton";
import {
  ENDPOINTS,
  WebAuthUser,
  formatINR,
  formatISTDateTime,
  getStoredWebSession,
  loadRazorpayScript,
  previewZeroLossPricing,
  saveWebSession,
  clearWebSession,
  webApiFetch,
} from "../../../src/lib/webApi";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.ybconnect.app";

type AuthStep =
  | "email"
  | "password"
  | "forgot_otp"
  | "register_otp"
  | "confirm";

const cleanImg = (raw?: string | null) => {
  if (!raw || raw === "default-avatar.png" || !/^https?:\/\//i.test(raw)) {
    return "";
  }
  return raw.replace(/^http:\/\/res\.cloudinary\.com/i, "https://res.cloudinary.com");
};

const getIstDayKey = (iso: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));

const formatDayChip = (dayKey: string) => {
  const [y, m, d] = dayKey.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 6, 0, 0));
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(dt);
};

const formatTimeChip = (iso: string) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));

export default function MentorStorefrontClient({
  profile,
  slug,
}: {
  profile: any;
  slug: string;
}) {
  const mentorUserId = String(profile?.user?._id || "");
  const name = profile?.user?.name || "YB Connect Mentor";
  const isExpert = profile?.role === "expert";
  const avatar = cleanImg(profile?.profileImage);
  const cover = cleanImg(profile?.coverImage);
  const stats = profile?.mentorStats || {};

  const enabledTiers = useMemo(() => {
    const raw = Array.isArray(profile?.sessionPricing) ? profile.sessionPricing : [];
    const filtered = raw.filter((t: any) => t.isEnabled !== false && Number(t.price) > 0);
    return filtered.length > 0
      ? filtered.sort((a: any, b: any) => Number(a.duration) - Number(b.duration))
      : [{ duration: 30, price: Number(profile?.hourlyRate) || 499, isEnabled: true }];
  }, [profile]);

  const quickQEnabled = Boolean(isExpert && profile?.quickQuestion?.isEnabled);
  const quickQPrice = Number(profile?.quickQuestion?.price) || 99;
  const quickQHours = Number(profile?.quickQuestion?.replyWindowHours) || 48;

  const [showAppBanner, setShowAppBanner] = useState(true);
  const [webUser, setWebUser] = useState<WebAuthUser | null>(null);
  const [justRegistered, setJustRegistered] = useState(false);

  // Booking Widget State
  const [mode, setMode] = useState<"video" | "quick_question">("video");
  const [selectedDuration, setSelectedDuration] = useState<number>(
    Number(enabledTiers[0]?.duration) || 30
  );
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [autoAccept, setAutoAccept] = useState<boolean>(
    Boolean(profile?.autoAcceptBookings)
  );
  const [rawSlots, setRawSlots] = useState<any[]>([]);
  const [selectedDayKey, setSelectedDayKey] = useState("");
  const [selectedSlotIso, setSelectedSlotIso] = useState("");

  // Form inputs
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [attachmentUrl, setAttachmentUrl] = useState("");

  // Reviews
  const [reviews, setReviews] = useState<any[]>([]);

  // Checkout + Smart 2-Path Auth Modal State
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [authStep, setAuthStep] = useState<AuthStep>("email");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [showAuthPassword, setShowAuthPassword] = useState(false);
  const [authOtp, setAuthOtp] = useState("");
  const [authName, setAuthName] = useState("");
  const [authPhone, setAuthPhone] = useState("");
  const [resetNewPassword, setResetNewPassword] = useState("");
  const [busyAction, setBusyAction] = useState("");
  const [modalError, setModalError] = useState("");
  const [modalInfo, setModalInfo] = useState("");
  const [receipt, setReceipt] = useState<{
    type: "paid_video" | "paid_qq" | "pending_request";
    bookingId: string;
    amountPaid?: number;
    scheduledAt?: string;
    topic: string;
  } | null>(null);

  useEffect(() => {
    const sess = getStoredWebSession();
    if (sess.token && sess.user) setWebUser(sess.user);
    loadRazorpayScript();
  }, []);

  useEffect(() => {
    if (!mentorUserId || !isExpert) return;
    webApiFetch(ENDPOINTS.mentorReviews(mentorUserId), {}, null)
      .then((res) => {
        if (res.ok && Array.isArray(res.data?.data)) {
          setReviews(res.data.data.slice(0, 6));
        }
      })
      .catch(() => {});
  }, [mentorUserId, isExpert]);

  useEffect(() => {
    if (!mentorUserId || !isExpert) return;
    let cancelled = false;
    setSlotsLoading(true);
    setSelectedSlotIso("");

    webApiFetch(ENDPOINTS.mentorSlots(mentorUserId, selectedDuration))
      .then((res) => {
        if (cancelled) return;
        const list = Array.isArray(res.data?.slots)
          ? res.data.slots.filter((s: any) => s.status === "available")
          : [];
        setRawSlots(list);
        if (typeof res.data?.autoAcceptBookings === "boolean") {
          setAutoAccept(res.data.autoAcceptBookings);
        }
        if (list.length > 0) setSelectedDayKey(getIstDayKey(list[0].time));
        else setSelectedDayKey("");
      })
      .catch(() => {
        if (!cancelled) setRawSlots([]);
      })
      .finally(() => {
        if (!cancelled) setSlotsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [mentorUserId, isExpert, selectedDuration]);

  const slotsByDay = useMemo(() => {
    const grouped: Record<string, any[]> = {};
    for (const s of rawSlots) {
      const key = getIstDayKey(s.time);
      if (!grouped[key]) grouped[key] = [];
      grouped[key].push(s);
    }
    return grouped;
  }, [rawSlots]);

  const dayKeys = useMemo(() => Object.keys(slotsByDay).sort(), [slotsByDay]);
  const activeDaySlots = selectedDayKey ? slotsByDay[selectedDayKey] || [] : [];

  const activeTier =
    enabledTiers.find((t: any) => Number(t.duration) === selectedDuration) ||
    enabledTiers[0];

  const pricing = useMemo(() => {
    if (mode === "quick_question") {
      return previewZeroLossPricing(quickQPrice, true, 0);
    }
    return previewZeroLossPricing(
      Number(activeTier?.price) || 499,
      false,
      selectedDuration
    );
  }, [mode, quickQPrice, activeTier, selectedDuration]);

  const handleStartCheckout = () => {
    setModalError("");
    setModalInfo("");
    setReceipt(null);
    loadRazorpayScript();

    if (mode === "video") {
      if (!selectedSlotIso) {
        setModalError("Please select an available IST time slot first.");
        return;
      }
      if (!topic.trim()) {
        setModalError("Please enter a short topic for your 1:1 session.");
        return;
      }
    } else {
      if (!topic.trim()) {
        setModalError("Please enter a short title for your question.");
        return;
      }
      if (message.trim().length < 10) {
        setModalError("Please write at least 10 characters explaining your question.");
        return;
      }
      if (attachmentUrl.trim() && !/^https:\/\//i.test(attachmentUrl.trim())) {
        setModalError("Attachment URL must start with https://");
        return;
      }
    }

    const current = getStoredWebSession();
    if (current.token && current.user) {
      setWebUser(current.user);
      setAuthStep("confirm");
    } else {
      setAuthStep("email");
    }
    setCheckoutOpen(true);
  };

  // STEP 1: Check if email exists (Existing -> Password, New -> Auto OTP + Register)
  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError("");
    setModalInfo("");
    setBusyAction("check_email");
    try {
      const res = await webApiFetch(
        ENDPOINTS.checkEmail,
        {
          method: "POST",
          body: JSON.stringify({ email: authEmail.trim(), mode: "checkout" }),
        },
        null
      );
      if (!res.ok || !res.data?.success) {
        setModalError(res.data?.error || "Could not verify email.");
        return;
      }

      if (res.data.exists) {
        setAuthPassword("");
        setAuthStep("password");
      } else {
        setAuthOtp("");
        setAuthPassword("");
        setModalInfo(
          res.data.message || `6-digit verification code sent to ${authEmail.trim()}.`
        );
        setAuthStep("register_otp");
      }
    } catch {
      setModalError("Network error. Please try again.");
    } finally {
      setBusyAction("");
    }
  };

  // STEP 2A: Existing User Fast Password Login
  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError("");
    setBusyAction("login_pw");
    try {
      const res = await webApiFetch(
        ENDPOINTS.loginPassword,
        {
          method: "POST",
          body: JSON.stringify({
            email: authEmail.trim(),
            password: authPassword,
          }),
        },
        null
      );
      if (!res.ok || !res.data?.success) {
        setModalError(res.data?.error || "Incorrect password.");
        return;
      }
      saveWebSession(res.data.token, res.data.user);
      setWebUser(res.data.user);
      setJustRegistered(false);
      setAuthPassword("");
      setAuthStep("confirm");
    } catch {
      setModalError("Network error while signing in.");
    } finally {
      setBusyAction("");
    }
  };

  // STEP 2B: Trigger Forgot Password OTP (Existing User) or Resend OTP
  const handleTriggerOtp = async (nextStep: AuthStep) => {
    setModalError("");
    setModalInfo("");
    setBusyAction("send_otp");
    try {
      const res = await webApiFetch(
        ENDPOINTS.sendOtp,
        {
          method: "POST",
          body: JSON.stringify({
            email: authEmail.trim(),
            mode: nextStep === "forgot_otp" ? "forgot" : "checkout",
          }),
        },
        null
      );
      if (!res.ok || !res.data?.success) {
        setModalError(res.data?.error || "Could not send code.");
        return;
      }
      setAuthOtp("");
      setModalInfo(`6-digit code sent to ${authEmail.trim()}.`);
      setAuthStep(nextStep);
    } catch {
      setModalError("Network error sending code.");
    } finally {
      setBusyAction("");
    }
  };

  // STEP 2C: Verify OTP (Direct New Registration OR Forgot Password Login)
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalError("");

    const isRegistering = authStep === "register_otp";
    if (isRegistering && authPassword.length < 6) {
      setModalError("Please create a password with at least 6 characters.");
      return;
    }
    if (!isRegistering && resetNewPassword && resetNewPassword.length < 6) {
      setModalError("New password must be at least 6 characters (or leave blank).");
      return;
    }

    setBusyAction("verify_otp");
    try {
      const payload = isRegistering
        ? {
            email: authEmail.trim(),
            otp: authOtp.trim(),
            name: authName.trim(),
            phoneNumber: authPhone.trim(),
            password: authPassword,
          }
        : {
            email: authEmail.trim(),
            otp: authOtp.trim(),
            ...(resetNewPassword ? { newPassword: resetNewPassword } : {}),
          };

      const res = await webApiFetch(
        ENDPOINTS.verifyOtp,
        {
          method: "POST",
          body: JSON.stringify(payload),
        },
        null
      );
      if (!res.ok || !res.data?.success) {
        setModalError(res.data?.error || "Verification failed.");
        return;
      }
      saveWebSession(res.data.token, res.data.user);
      setWebUser(res.data.user);
      setJustRegistered(Boolean(res.data.isNewUser));
      setAuthPassword("");
      setResetNewPassword("");
      setAuthStep("confirm");
    } catch {
      setModalError("Network error while verifying code.");
    } finally {
      setBusyAction("");
    }
  };

  const handleCompleteBooking = async () => {
    setModalError("");
    const session = getStoredWebSession();
    if (!session.token || !session.user) {
      setAuthStep("email");
      return;
    }

    if (String(session.user._id) === mentorUserId) {
      setModalError("You cannot book a session with your own mentor profile.");
      return;
    }

    setBusyAction("booking");
    try {
      const createRes =
        mode === "quick_question"
          ? await webApiFetch(ENDPOINTS.quickQuestion, {
              method: "POST",
              body: JSON.stringify({
                recipientId: mentorUserId,
                topic: topic.trim(),
                questionText: message.trim(),
                attachmentUrl: attachmentUrl.trim(),
                bookingSource: "web",
              }),
            })
          : await webApiFetch(ENDPOINTS.instantHold, {
              method: "POST",
              body: JSON.stringify({
                recipientId: mentorUserId,
                topic: topic.trim(),
                message: message.trim(),
                scheduledAt: selectedSlotIso,
                durationMinutes: selectedDuration,
                bookingSource: "web",
              }),
            });

      if (!createRes.ok || !createRes.data?.success) {
        setModalError(
          createRes.data?.error ||
            `Could not reserve this booking (HTTP ${createRes.status}).`
        );
        setBusyAction("");
        return;
      }

      const createdBooking = createRes.data.data;
      const isInstantPay =
        mode === "quick_question" ||
        Boolean(createRes.data.instantBooking) ||
        createdBooking?.status === "holding";

      if (!isInstantPay) {
        setReceipt({
          type: "pending_request",
          bookingId: String(createdBooking._id),
          scheduledAt: selectedSlotIso,
          topic: topic.trim(),
        });
        setBusyAction("");
        return;
      }

      const orderRes = await webApiFetch(ENDPOINTS.createOrder, {
        method: "POST",
        body: JSON.stringify({ requestId: createdBooking._id }),
      });

      if (!orderRes.ok || !orderRes.data?.success || !orderRes.data?.order?.id) {
        console.error("Create Order Failed:", orderRes);
        setModalError(
          orderRes.data?.error ||
            `Failed to initialize Razorpay order (HTTP ${orderRes.status}).`
        );
        setBusyAction("");
        return;
      }

      const { order, key, pricing: serverPricing } = orderRes.data;
      if (!key) {
        setModalError("Payment gateway key is missing on the server.");
        setBusyAction("");
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || typeof (window as any).Razorpay !== "function") {
        setModalError(
          "Razorpay checkout was blocked by your browser/ad-blocker. Disable ad-block shields for ybconnect.in and click Pay again."
        );
        setBusyAction("");
        return;
      }

      const rzp = new (window as any).Razorpay({
        key,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "YB Connect",
        description:
          mode === "quick_question"
            ? `Quick Q&A with ${name}`
            : `${selectedDuration}m 1:1 Session with ${name}`,
        order_id: order.id,
        prefill: {
          name: session.user.name || "",
          email: session.user.email || "",
          contact: session.user.phoneNumber || "",
        },
        theme: { color: "#0A66C2" },
        handler: async (rzpResponse: any) => {
          setBusyAction("verifying_payment");
          try {
            const verifyRes = await webApiFetch(ENDPOINTS.verifyPayment, {
              method: "POST",
              body: JSON.stringify({
                requestId: createdBooking._id,
                razorpay_order_id: rzpResponse.razorpay_order_id,
                razorpay_payment_id: rzpResponse.razorpay_payment_id,
                razorpay_signature: rzpResponse.razorpay_signature,
              }),
            });

            if (!verifyRes.ok || !verifyRes.data?.success) {
              setModalError(
                verifyRes.data?.error ||
                  "Payment received — syncing confirmation. Check My Bookings in 30 seconds."
              );
            } else {
              setReceipt({
                type: mode === "quick_question" ? "paid_qq" : "paid_video",
                bookingId: String(createdBooking._id),
                amountPaid: serverPricing?.totalAmount || pricing.totalAmount,
                scheduledAt: selectedSlotIso,
                topic: topic.trim(),
              });
            }
          } catch {
            setModalError("Verification took too long. Check My Bookings.");
          } finally {
            setBusyAction("");
          }
        },
        modal: {
          ondismiss: () => setBusyAction(""),
        },
      });

      rzp.on("payment.failed", (resp: any) => {
        setModalError(
          resp?.error?.description ||
            resp?.error?.reason ||
            "Payment failed. Please try again."
        );
        setBusyAction("");
      });

      rzp.open();
    } catch (err: any) {
      setModalError(
        err?.message ? `Checkout error: ${err.message}` : "Checkout failed. Please retry."
      );
      setBusyAction("");
    }
  };

  const initials = name
    .split(" ")
    .map((w: string) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-slate-50/70 pb-16 pt-6">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Non-blocking App Download Growth Strip */}
        {showAppBanner && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-slate-950 text-white px-4 py-3 shadow-sm">
            <div className="flex items-center gap-2.5 text-xs">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-[#FBC11A] text-[10px] font-black text-black shrink-0">
                YB
              </span>
              <span className="font-medium text-slate-200">
                Want <strong className="text-white">instant push call alerts</strong>,{" "}
                <strong className="text-[#FBC11A]">free NeYo AI ATS Resume Scans</strong> &amp; 1-tap mobile calls?
              </span>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#FBC11A] hover:bg-[#eab308] text-black px-3 py-1.5 text-[11px] font-black transition"
              >
                <FaGooglePlay /> Download YBC App
              </a>
              <button
                type="button"
                aria-label="Dismiss"
                onClick={() => setShowAppBanner(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <FaXmark />
              </button>
            </div>
          </div>
        )}

        {/* Top Quick Utility Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <Link
            href="/"
            className="text-xs font-bold text-slate-500 hover:text-slate-900"
          >
            ← Back to YB Connect
          </Link>
          <div className="flex items-center gap-2.5">
            {webUser ? (
              <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-full px-3 py-1.5 text-xs">
                <span className="font-bold text-slate-800">{webUser.name}</span>
                <Link
                  href="/bookings"
                  className="font-extrabold text-[#0A66C2] hover:underline"
                >
                  My Bookings
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    clearWebSession();
                    setWebUser(null);
                    setJustRegistered(false);
                  }}
                  className="text-slate-400 hover:text-red-600 font-bold ml-1 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Link
                href="/bookings"
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-full px-3.5 py-1.5 text-xs font-bold text-slate-700"
              >
                My Web Bookings →
              </Link>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* LEFT COLUMN: VERIFIED MENTOR PROFILE DOSSIER */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
              <div className="h-36 sm:h-44 bg-gradient-to-r from-slate-900 via-[#0A66C2] to-slate-900 relative">
                {cover && (
                  <img
                    src={cover}
                    alt={`${name} cover`}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>

              <div className="px-6 pb-6">
                <div className="-mt-12 flex flex-wrap items-end justify-between gap-4">
                  <div className="relative">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={name}
                        className="w-24 h-24 rounded-2xl object-cover border-4 border-white shadow-md bg-slate-100"
                      />
                    ) : (
                      <div className="w-24 h-24 rounded-2xl border-4 border-white shadow-md bg-slate-950 text-[#FBC11A] font-black text-2xl flex items-center justify-center">
                        {initials}
                      </div>
                    )}
                    {isExpert && (
                      <span
                        title="Verified YB Connect Mentor"
                        className="absolute -bottom-1.5 -right-1.5 bg-[#0A66C2] text-white p-1.5 rounded-full border-2 border-white"
                      >
                        <FaCircleCheck className="text-xs" />
                      </span>
                    )}
                  </div>

                  {isExpert && stats.averageRating > 0 && (
                    <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-2xl px-3.5 py-2 text-xs">
                      <span className="font-black text-amber-700 flex items-center gap-1">
                        <FaStar className="text-amber-500" /> {stats.averageRating}
                      </span>
                      <span className="text-slate-600 font-semibold">
                        {stats.totalReviews} review{stats.totalReviews === 1 ? "" : "s"}
                      </span>
                      {stats.completedCalls > 0 && (
                        <span className="text-slate-600 font-semibold border-l border-amber-200 pl-3">
                          {stats.completedCalls} calls
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="mt-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-2xl font-black text-slate-950 tracking-tight">
                      {name}
                    </h1>
                    {profile.isLive && (
                      <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full">
                        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        Live Now
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm font-semibold text-slate-700 flex items-center gap-2">
                    <FaBriefcase className="text-[#0A66C2] shrink-0" />
                    <span>
                      {profile.designation || "Mentor"}
                      {profile.companyName ? ` @ ${profile.companyName}` : ""}
                    </span>
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-semibold text-slate-600">
                    {profile.category && (
                      <span className="bg-blue-50 text-[#0A66C2] border border-blue-100 px-3 py-1 rounded-lg font-bold">
                        {profile.category}
                      </span>
                    )}
                    {profile.city && (
                      <span className="bg-slate-100 px-3 py-1 rounded-lg inline-flex items-center gap-1">
                        <FaLocationDot className="text-slate-400" /> {profile.city}
                      </span>
                    )}
                    {Number(profile.yearsOfExperience) > 0 && (
                      <span className="bg-slate-100 px-3 py-1 rounded-lg">
                        {profile.yearsOfExperience}+ yrs exp
                      </span>
                    )}
                    {stats.showUpRate > 0 && (
                      <span className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-lg font-bold">
                        {stats.showUpRate}% Show-Up Rate
                      </span>
                    )}
                  </div>
                </div>

                {profile.bio && (
                  <div className="mt-5 pt-5 border-t border-slate-100">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                      About
                    </h2>
                    <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {profile.bio}
                    </p>
                  </div>
                )}

                {profile.whyBookMe && (
                  <div className="mt-4 bg-blue-50/50 border border-blue-100 rounded-2xl p-4">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#0A66C2] mb-1">
                      How I Can Help You
                    </h2>
                    <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                      {profile.whyBookMe}
                    </p>
                  </div>
                )}

                {Array.isArray(profile.skills) && profile.skills.length > 0 && (
                  <div className="mt-5">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                      Expertise &amp; Skills
                    </h2>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.skills.map((skill: string, i: number) => (
                        <span
                          key={`${skill}-${i}`}
                          className="bg-slate-100 text-slate-700 border border-slate-200/80 px-2.5 py-1 rounded-lg text-xs font-semibold"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {(profile.socialLinks?.linkedin || profile.socialLinks?.website) && (
                  <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
                    {profile.socialLinks?.linkedin && (
                      <a
                        href={
                          /^https?:\/\//i.test(profile.socialLinks.linkedin)
                            ? profile.socialLinks.linkedin
                            : `https://${profile.socialLinks.linkedin}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-800 px-3 py-1.5 rounded-xl text-xs font-bold transition"
                      >
                        <FaLinkedin /> LinkedIn
                      </a>
                    )}
                    {profile.socialLinks?.website && (
                      <a
                        href={
                          /^https?:\/\//i.test(profile.socialLinks.website)
                            ? profile.socialLinks.website
                            : `https://${profile.socialLinks.website}`
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-800 px-3 py-1.5 rounded-xl text-xs font-bold transition"
                      >
                        <FaGlobe /> Website
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>

            {Array.isArray(profile.ownedOrganizations) &&
              profile.ownedOrganizations.length > 0 && (
                <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-1.5">
                    <FaBuilding className="text-[#0A66C2]" /> Verified Communities &amp; Orgs
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {profile.ownedOrganizations.map((org: any) => (
                      <div
                        key={org._id}
                        className="border border-slate-200 rounded-2xl p-3.5 bg-slate-50/70"
                      >
                        <p className="font-extrabold text-slate-900 text-sm">{org.name}</p>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                          {org.tagline || org.category}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {reviews.length > 0 && (
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm space-y-3">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                  Verified Learner Reviews ({reviews.length})
                </h2>
                <div className="space-y-3">
                  {reviews.map((rv: any) => (
                    <div
                      key={rv._id}
                      className="border border-slate-100 bg-slate-50/70 rounded-2xl p-3.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-extrabold text-slate-900">
                          {rv.requester?.name || "Learner"}
                        </span>
                        <span className="text-xs font-black text-amber-600 flex items-center gap-1">
                          <FaStar /> {rv.review?.rating || 5}/5
                        </span>
                      </div>
                      {rv.review?.feedback && (
                        <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                          &ldquo;{rv.review.feedback}&rdquo;
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: STICKY PAY-FIRST WEB BOOKING STUDIO */}
          <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
            {isExpert ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-md space-y-5">
                <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => {
                      setMode("video");
                      setModalError("");
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      mode === "video"
                        ? "bg-slate-950 text-[#FBC11A] shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <FaVideo /> 1:1 Video Call
                  </button>
                  <button
                    type="button"
                    disabled={!quickQEnabled}
                    onClick={() => {
                      setMode("quick_question");
                      setModalError("");
                    }}
                    className={`py-2.5 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      mode === "quick_question"
                        ? "bg-slate-950 text-[#FBC11A] shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <FaMessage /> Quick Q&amp;A{" "}
                    {quickQEnabled ? formatINR(quickQPrice) : "(Off)"}
                  </button>
                </div>

                {mode === "video" ? (
                  <div className="space-y-4">
                    <div
                      className={`rounded-2xl px-3.5 py-2.5 text-xs font-bold flex items-center gap-2 border ${
                        autoAccept
                          ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                          : "bg-blue-50 border-blue-200 text-[#0A66C2]"
                      }`}
                    >
                      {autoAccept ? (
                        <>
                          <FaBolt className="text-emerald-600 shrink-0" />
                          <span>
                            Instant Confirmation — Pay &amp; get your browser video link right away!
                          </span>
                        </>
                      ) : (
                        <>
                          <FaClock className="shrink-0" />
                          <span>
                            Free Slot Request — Pay only after {name.split(" ")[0]} approves!
                          </span>
                        </>
                      )}
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                        1. Choose Session Duration
                      </label>
                      <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-3 gap-2">
                        {enabledTiers.map((tier: any) => {
                          const active = Number(tier.duration) === selectedDuration;
                          return (
                            <button
                              key={tier.duration}
                              type="button"
                              onClick={() => setSelectedDuration(Number(tier.duration))}
                              className={`rounded-xl border p-2.5 text-center transition cursor-pointer ${
                                active
                                  ? "border-slate-950 bg-slate-950 text-white shadow-sm"
                                  : "border-slate-200 bg-slate-50 hover:border-slate-300 text-slate-800"
                              }`}
                            >
                              <div className="text-[11px] font-bold opacity-80">
                                {tier.duration} min
                              </div>
                              <div
                                className={`text-sm font-black mt-0.5 ${
                                  active ? "text-[#FBC11A]" : "text-slate-950"
                                }`}
                              >
                                {formatINR(tier.price)}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-2">
                        2. Pick an Available Slot (IST)
                      </label>

                      {slotsLoading ? (
                        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-center text-xs font-semibold text-slate-500">
                          Checking live calendar availability...
                        </div>
                      ) : dayKeys.length === 0 ? (
                        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs font-semibold text-amber-900">
                          No open slots in the next 14 days.{" "}
                          {quickQEnabled
                            ? "Try sending a Quick Question instead!"
                            : "Check back soon or download the YBC app."}
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <div className="flex gap-1.5 overflow-x-auto hide-scrollbar pb-1">
                            {dayKeys.slice(0, 7).map((dk) => (
                              <button
                                key={dk}
                                type="button"
                                onClick={() => {
                                  setSelectedDayKey(dk);
                                  setSelectedSlotIso("");
                                }}
                                className={`shrink-0 px-3 py-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                                  selectedDayKey === dk
                                    ? "bg-[#0A66C2] border-[#0A66C2] text-white"
                                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50"
                                }`}
                              >
                                {formatDayChip(dk)}
                              </button>
                            ))}
                          </div>

                          <div className="grid grid-cols-3 gap-2 max-h-44 overflow-y-auto pr-1">
                            {activeDaySlots.map((slot: any) => {
                              const picked = selectedSlotIso === slot.time;
                              return (
                                <button
                                  key={slot.time}
                                  type="button"
                                  onClick={() => setSelectedSlotIso(slot.time)}
                                  className={`py-2 px-2 rounded-xl border text-xs font-bold transition cursor-pointer ${
                                    picked
                                      ? "bg-[#FBC11A] border-slate-950 text-black font-black"
                                      : "bg-slate-50 border-slate-200 text-slate-800 hover:border-[#0A66C2]"
                                  }`}
                                >
                                  {formatTimeChip(slot.time)}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="space-y-2.5">
                      <div>
                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">
                          3. What do you want to discuss? *
                        </label>
                        <input
                          type="text"
                          maxLength={100}
                          value={topic}
                          onChange={(e) => setTopic(e.target.value)}
                          placeholder="e.g. Resume review & SDE-1 interview prep"
                          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs text-slate-900 focus:border-[#0A66C2] focus:outline-none"
                        />
                      </div>
                      <textarea
                        rows={2}
                        maxLength={500}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Optional context or goals for this call..."
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-slate-900 focus:border-[#0A66C2] focus:outline-none"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3.5">
                    <div className="rounded-2xl bg-purple-50 border border-purple-200 p-3.5 text-xs text-purple-900 space-y-1">
                      <p className="font-extrabold">
                        💬 Quick Question / Resume Check • Guaranteed Reply in {quickQHours}h
                      </p>
                      <p className="text-[11px] text-purple-800/90">
                        {profile.quickQuestion?.promptHint ||
                          `Ask ${name.split(" ")[0]} a specific career, startup, or resume question—no call scheduling needed. Auto base-fee refund + email alert if unanswered within ${quickQHours}h.`}
                      </p>
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                        Question Title *
                      </label>
                      <input
                        type="text"
                        maxLength={100}
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder="e.g. Feedback on my Product Manager resume"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-[#0A66C2] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                        Your Detailed Question *
                      </label>
                      <textarea
                        rows={4}
                        maxLength={1500}
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Share full context so the mentor can give you an actionable reply..."
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-[#0A66C2] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-extrabold uppercase text-slate-500 mb-1">
                        Resume / Portfolio Link (Optional — https:// only)
                      </label>
                      <input
                        type="url"
                        value={attachmentUrl}
                        onChange={(e) => setAttachmentUrl(e.target.value)}
                        placeholder="https://drive.google.com/..."
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-[#0A66C2] focus:outline-none"
                      />
                    </div>
                  </div>
                )}

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>
                      {mode === "quick_question"
                        ? "Quick Question Fee"
                        : `${selectedDuration}m Session Fee`}
                    </span>
                    <span className="font-bold text-slate-900">
                      {formatINR(pricing.baseAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-500 text-[11px]">
                    <span>
                      {mode === "quick_question"
                        ? "Platform Fee (non-refundable)"
                        : "Platform & HD Video Fee (non-refundable)"}
                    </span>
                    <span className="font-semibold">
                      +{formatINR(pricing.serviceAndVideoFee)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-1.5 text-sm font-black text-slate-950">
                    <span>Total Payable</span>
                    <span>{formatINR(pricing.totalAmount)}</span>
                  </div>
                </div>

                {modalError && !checkoutOpen && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                    {modalError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleStartCheckout}
                  className="w-full bg-[#FBC11A] hover:bg-[#eab308] text-black font-black py-3.5 px-5 rounded-2xl text-sm shadow-md transition flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>
                    {mode === "quick_question"
                      ? `Ask & Pay ${formatINR(pricing.totalAmount)}`
                      : autoAccept
                      ? `Book & Pay ${formatINR(pricing.totalAmount)}`
                      : `Request Slot Free (${formatINR(pricing.baseAmount)} after approval)`}
                  </span>
                  <FaArrowRight className="text-xs" />
                </button>

                <div className="flex items-center justify-center gap-4 text-[11px] font-semibold text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <FaShieldHalved className="text-emerald-600" /> Base-Fee No-Show Refund
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FaLock className="text-[#0A66C2]" /> Razorpay Secured
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <DeepLinkButton slug={slug} />
                  <p className="text-[10px] text-center font-semibold text-slate-400">
                    Tip: Download the YBC mobile app for instant call reminders &amp; free NeYo AI ATS scans.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-3xl p-6 text-center space-y-4 shadow-sm">
                <p className="text-sm font-extrabold text-slate-900">
                  {name} is a YB Connect Community Member
                </p>
                <p className="text-xs text-slate-500">
                  Download the YB Connect mobile app to connect with verified mentors across 30 domains.
                </p>
                <DeepLinkButton slug={slug} />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ====================================================================
          CHECKOUT + SMART 2-PATH AUTH MODAL
      ==================================================================== */}
      {checkoutOpen && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 relative max-h-[90vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => !busyAction && setCheckoutOpen(false)}
              className="absolute right-4 top-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 cursor-pointer"
            >
              <FaXmark />
            </button>

            {receipt ? (
              <div className="text-center space-y-4 py-2">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-2xl">
                  <FaCheck />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-950">
                    {receipt.type === "pending_request"
                      ? "Slot Request Sent!"
                      : receipt.type === "paid_qq"
                      ? "Quick Question Sent!"
                      : "1:1 Session Confirmed!"}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                    {receipt.type === "pending_request"
                      ? `${name} has been notified. The moment they accept, we will email you a 1-click payment link.`
                      : receipt.type === "paid_qq"
                      ? `Payment of ${formatINR(
                          receipt.amountPaid || 0
                        )} received! ${name} will reply within ${quickQHours} hours and we'll email you immediately.`
                      : `Payment of ${formatINR(
                          receipt.amountPaid || 0
                        )} confirmed! Your browser video link + Google Calendar reminder have been emailed to ${
                          webUser?.email
                        }, and we'll also email you 5 mins before start.`}
                  </p>
                </div>

                {justRegistered && (
                  <div className="rounded-2xl border border-blue-200 bg-blue-50 px-3.5 py-2.5 text-left text-[11px] text-[#0A66C2] font-semibold">
                    Account registered! Log straight into the YB Connect mobile app anytime using{" "}
                    <strong>{webUser?.email}</strong> and the password you just created.
                  </div>
                )}

                {receipt.scheduledAt && (
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-left space-y-1">
                    <p className="font-extrabold text-slate-900">{receipt.topic}</p>
                    <p className="text-slate-600">
                      Time: {formatISTDateTime(receipt.scheduledAt)} (IST)
                    </p>
                  </div>
                )}

                <div className="space-y-2 pt-1">
                  <Link
                    href="/bookings"
                    className="block w-full bg-slate-950 hover:bg-slate-800 text-[#FBC11A] font-black py-3 rounded-xl text-xs transition"
                  >
                    Open My Bookings &amp; Join Call →
                  </Link>
                  <a
                    href={PLAY_STORE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-2.5 rounded-xl text-xs transition"
                  >
                    <FaGooglePlay /> Download YBC App for Push Alerts &amp; AI Resume Scan
                  </a>
                </div>
              </div>
            ) : authStep === "email" ? (
              <form onSubmit={handleCheckEmail} className="space-y-4">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0A66C2]">
                    Step 1 of 2 • Continue With Email
                  </span>
                  <h3 className="text-lg font-black text-slate-950 mt-0.5">
                    Enter your email address
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Existing YB Connect users sign in with their password. New visitors get an instant 6-digit code to register in seconds.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0A66C2] focus:outline-none"
                  />
                </div>

                {modalError && (
                  <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
                    {modalError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busyAction === "check_email"}
                  className="w-full bg-[#0A66C2] hover:bg-[#084E96] text-white font-extrabold py-3 rounded-xl text-xs disabled:opacity-60 cursor-pointer"
                >
                  {busyAction === "check_email" ? "Checking..." : "Continue →"}
                </button>
              </form>
            ) : authStep === "password" ? (
              <form onSubmit={handlePasswordLogin} className="space-y-4">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                    Welcome Back • Existing YB Connect Account
                  </span>
                  <h3 className="text-lg font-black text-slate-950 mt-0.5">
                    Enter your password
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Signing in as <strong>{authEmail}</strong>{" "}
                    <button
                      type="button"
                      onClick={() => {
                        setModalError("");
                        setAuthStep("email");
                      }}
                      className="text-[#0A66C2] font-bold hover:underline ml-1 cursor-pointer"
                    >
                      Change
                    </button>
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showAuthPassword ? "text" : "password"}
                      required
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="Enter your YB Connect password"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm focus:border-[#0A66C2] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showAuthPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                {modalError && (
                  <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
                    {modalError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busyAction === "login_pw"}
                  className="w-full bg-slate-950 hover:bg-slate-800 text-[#FBC11A] font-black py-3 rounded-xl text-xs disabled:opacity-60 cursor-pointer"
                >
                  {busyAction === "login_pw" ? "Signing In..." : "Sign In & Continue"}
                </button>

                <button
                  type="button"
                  disabled={busyAction === "send_otp"}
                  onClick={() => handleTriggerOtp("forgot_otp")}
                  className="w-full text-center text-xs font-bold text-[#0A66C2] hover:underline py-1 cursor-pointer"
                >
                  {busyAction === "send_otp"
                    ? "Sending OTP..."
                    : "Forgot Password? Login with Email OTP →"}
                </button>
              </form>
            ) : authStep === "forgot_otp" ? (
              <form onSubmit={handleVerifyOtp} className="space-y-3.5">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0A66C2]">
                    Password Recovery &amp; Login
                  </span>
                  <h3 className="text-lg font-black text-slate-950 mt-0.5">
                    Enter 6-digit code
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {modalInfo || `Check ${authEmail} for your verification code.`}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    6-Digit Email Code *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={authOtp}
                    onChange={(e) => setAuthOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-center text-lg font-black tracking-[0.35em] focus:border-[#0A66C2] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Set New Password (Optional — leave blank to keep current)
                  </label>
                  <input
                    type={showAuthPassword ? "text" : "password"}
                    minLength={6}
                    value={resetNewPassword}
                    onChange={(e) => setResetNewPassword(e.target.value)}
                    placeholder="Optional new password (min 6 chars)"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs focus:border-[#0A66C2] focus:outline-none"
                  />
                </div>

                {modalError && (
                  <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
                    {modalError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busyAction === "verify_otp"}
                  className="w-full bg-slate-950 hover:bg-slate-800 text-[#FBC11A] font-black py-3 rounded-xl text-xs disabled:opacity-60 cursor-pointer"
                >
                  {busyAction === "verify_otp" ? "Verifying..." : "Verify & Sign In"}
                </button>
              </form>
            ) : authStep === "register_otp" ? (
              <form onSubmit={handleVerifyOtp} className="space-y-3">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#0A66C2]">
                    Step 2 of 2 • Quick Registration
                  </span>
                  <h3 className="text-lg font-black text-slate-950 mt-0.5">
                    Create your YB Connect account
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {modalInfo || `We sent a 6-digit code to ${authEmail}.`}
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    6-Digit Email Code *
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={authOtp}
                    onChange={(e) => setAuthOtp(e.target.value.replace(/\D/g, ""))}
                    placeholder="123456"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-center text-lg font-black tracking-[0.35em] focus:border-[#0A66C2] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    maxLength={80}
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-[#0A66C2] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    10-Digit Mobile Number *
                  </label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    required
                    value={authPhone}
                    onChange={(e) =>
                      setAuthPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
                    }
                    placeholder="9876543210"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-[#0A66C2] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Create Password (min 6 chars — works on Mobile App too) *
                  </label>
                  <div className="relative">
                    <input
                      type={showAuthPassword ? "text" : "password"}
                      required
                      minLength={6}
                      maxLength={128}
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="Create a secure password"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2 pr-10 text-xs focus:border-[#0A66C2] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowAuthPassword((v) => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      {showAuthPassword ? <FaEyeSlash /> : <FaEye />}
                    </button>
                  </div>
                </div>

                {modalError && (
                  <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
                    {modalError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={busyAction === "verify_otp"}
                  className="w-full bg-slate-950 hover:bg-slate-800 text-[#FBC11A] font-black py-3 rounded-xl text-xs disabled:opacity-60 cursor-pointer"
                >
                  {busyAction === "verify_otp"
                    ? "Creating Account..."
                    : "Register & Continue to Payment"}
                </button>

                <button
                  type="button"
                  disabled={busyAction === "send_otp"}
                  onClick={() => handleTriggerOtp("register_otp")}
                  className="w-full text-center text-[11px] font-bold text-slate-500 hover:text-[#0A66C2] cursor-pointer"
                >
                  Didn&apos;t receive code? Resend OTP
                </button>
              </form>
            ) : (
              /* FINAL CONFIRM & PAY STEP */
              <div className="space-y-4">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                    Signed in as {webUser?.name} ({webUser?.email})
                  </span>
                  <h3 className="text-lg font-black text-slate-950 mt-0.5">
                    Confirm Your Booking
                  </h3>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs space-y-1.5">
                  <p className="font-extrabold text-slate-900">
                    {mode === "quick_question"
                      ? `Quick Question with ${name}`
                      : `${selectedDuration}m 1:1 Call with ${name}`}
                  </p>
                  <p className="text-slate-600">Topic: {topic}</p>
                  {mode === "video" && selectedSlotIso && (
                    <p className="text-slate-600">
                      Slot: {formatISTDateTime(selectedSlotIso)} (IST)
                    </p>
                  )}
                  <div className="pt-2 border-t border-slate-200 flex justify-between font-black text-slate-950 text-sm">
                    <span>
                      {mode === "video" && !autoAccept
                        ? "Due After Approval"
                        : "Payable Now"}
                    </span>
                    <span>
                      {mode === "video" && !autoAccept
                        ? `${formatINR(pricing.baseAmount)} + fee`
                        : formatINR(pricing.totalAmount)}
                    </span>
                  </div>
                </div>

                {modalError && (
                  <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
                    {modalError}
                  </p>
                )}

                <button
                  type="button"
                  disabled={Boolean(busyAction)}
                  onClick={handleCompleteBooking}
                  className="w-full bg-[#FBC11A] hover:bg-[#eab308] text-black font-black py-3.5 rounded-xl text-sm disabled:opacity-60 cursor-pointer"
                >
                  {busyAction === "verifying_payment"
                    ? "Confirming Payment..."
                    : busyAction === "booking"
                    ? "Opening Razorpay..."
                    : mode === "video" && !autoAccept
                    ? "Submit Free Slot Request"
                    : `Pay ${formatINR(pricing.totalAmount)} Securely`}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
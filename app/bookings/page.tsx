"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FaVideo,
  FaMessage,
  FaStar,
  FaWallet,
  FaArrowRight,
  FaCheck,
  FaLock,
  FaRightFromBracket,
  FaRotate,
  FaGooglePlay,
  FaEye,
  FaEyeSlash,
} from "react-icons/fa6";
import {
  ENDPOINTS,
  WebAuthUser,
  clearWebSession,
  formatINR,
  formatISTDateTime,
  getStoredWebSession,
  loadRazorpayScript,
  saveWebSession,
  webApiFetch,
} from "../../src/lib/webApi";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.ybconnect.app";

type LoginStep = "email" | "password" | "forgot_otp";

function BookingsHubContent() {
  const searchParams = useSearchParams();
  const payHighlightId = searchParams.get("pay") || "";

  const [user, setUser] = useState<WebAuthUser | null>(null);
  const [checkedAuth, setCheckedAuth] = useState(false);

  // Smart 2-Path Login State
  const [loginStep, setLoginStep] = useState<LoginStep>("email");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");

  // Bookings & Refund Wallet State
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState<any[]>([]);
  const [refundStats, setRefundStats] = useState<{
    refundableAmount: number;
    cancelledCount: number;
  }>({ refundableAmount: 0, cancelledCount: 0 });
  const [upiInput, setUpiInput] = useState("");
  const [actionBusyId, setActionBusyId] = useState("");
  const [banner, setBanner] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Inline Rating State
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [ratingVal, setRatingVal] = useState(5);
  const [feedbackText, setFeedbackText] = useState("");

  const fetchHubData = useCallback(async () => {
    const sess = getStoredWebSession();
    if (!sess.token) return;
    setLoading(true);
    try {
      const [reqRes, refRes] = await Promise.all([
        webApiFetch(ENDPOINTS.myRequests),
        webApiFetch(ENDPOINTS.refundStats),
      ]);
      if (reqRes.status === 401) {
        setUser(null);
        return;
      }
      if (reqRes.ok && Array.isArray(reqRes.data?.data)) {
        setBookings(reqRes.data.data);
      }
      if (refRes.ok && refRes.data?.data) {
        setRefundStats(refRes.data.data);
      }
    } catch {
      setBanner({ type: "error", text: "Failed to load your bookings." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const sess = getStoredWebSession();
    if (sess.token && sess.user) setUser(sess.user);
    setCheckedAuth(true);
    loadRazorpayScript();
  }, []);

  useEffect(() => {
    if (user) fetchHubData();
  }, [user, fetchHubData]);

  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const res = await webApiFetch(
        ENDPOINTS.checkEmail,
        {
          method: "POST",
          body: JSON.stringify({ email: email.trim(), mode: "login" }),
        },
        null
      );
      if (!res.ok || !res.data?.success) {
        setAuthError(res.data?.error || "Account not found for this email.");
        return;
      }
      setPassword("");
      setLoginStep("password");
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const res = await webApiFetch(
        ENDPOINTS.loginPassword,
        {
          method: "POST",
          body: JSON.stringify({ email: email.trim(), password }),
        },
        null
      );
      if (!res.ok || !res.data?.success) {
        setAuthError(res.data?.error || "Incorrect password.");
        return;
      }
      saveWebSession(res.data.token, res.data.user);
      setUser(res.data.user);
      setPassword("");
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendForgotOtp = async () => {
    setAuthError("");
    setAuthBusy(true);
    try {
      const res = await webApiFetch(
        ENDPOINTS.sendOtp,
        {
          method: "POST",
          body: JSON.stringify({ email: email.trim(), mode: "forgot" }),
        },
        null
      );
      if (!res.ok || !res.data?.success) {
        setAuthError(res.data?.error || "Could not send recovery code.");
        return;
      }
      setOtp("");
      setLoginStep("forgot_otp");
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerifyForgotOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const res = await webApiFetch(
        ENDPOINTS.verifyOtp,
        {
          method: "POST",
          body: JSON.stringify({
            email: email.trim(),
            otp: otp.trim(),
            ...(newPassword ? { newPassword } : {}),
          }),
        },
        null
      );
      if (!res.ok || !res.data?.success) {
        setAuthError(res.data?.error || "Invalid code.");
        return;
      }
      saveWebSession(res.data.token, res.data.user);
      setUser(res.data.user);
      setNewPassword("");
    } catch {
      setAuthError("Network error. Please try again.");
    } finally {
      setAuthBusy(false);
    }
  };

  const handlePayBooking = async (booking: any) => {
    setBanner(null);
    setActionBusyId(`pay-${booking._id}`);
    try {
      const orderRes = await webApiFetch(ENDPOINTS.createOrder, {
        method: "POST",
        body: JSON.stringify({ requestId: booking._id }),
      });
      if (!orderRes.ok || !orderRes.data?.order?.id) {
        setBanner({
          type: "error",
          text: orderRes.data?.error || "Failed to start payment.",
        });
        setActionBusyId("");
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || typeof (window as any).Razorpay !== "function") {
        setBanner({
          type: "error",
          text: "Razorpay checkout was blocked by an ad-blocker. Disable shields and retry.",
        });
        setActionBusyId("");
        return;
      }

      const { order, key } = orderRes.data;
      const rzp = new (window as any).Razorpay({
        key,
        amount: order.amount,
        currency: order.currency || "INR",
        name: "YB Connect",
        description: booking.topic || "1:1 Session",
        order_id: order.id,
        prefill: {
          name: user?.name || "",
          email: user?.email || "",
          contact: user?.phoneNumber || "",
        },
        theme: { color: "#0A66C2" },
        handler: async (resp: any) => {
          const verifyRes = await webApiFetch(ENDPOINTS.verifyPayment, {
            method: "POST",
            body: JSON.stringify({
              requestId: booking._id,
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
            }),
          });
          if (verifyRes.ok && verifyRes.data?.success) {
            setBanner({
              type: "success",
              text: "Payment confirmed! Your 1:1 browser video call link is ready.",
            });
            fetchHubData();
          } else {
            setBanner({
              type: "error",
              text: verifyRes.data?.error || "Verification pending — refresh in 15s.",
            });
          }
          setActionBusyId("");
        },
        modal: { ondismiss: () => setActionBusyId("") },
      });
      rzp.open();
    } catch {
      setBanner({ type: "error", text: "Payment error. Please retry." });
      setActionBusyId("");
    }
  };

  const handleJoinBrowserCall = async (bookingId: string) => {
    setBanner(null);
    setActionBusyId(`join-${bookingId}`);
    try {
      const res = await webApiFetch(ENDPOINTS.createWebCallLink, {
        method: "POST",
        body: JSON.stringify({ requestId: bookingId }),
      });
      if (!res.ok || !res.data?.data?.webUrl) {
        setBanner({
          type: "error",
          text: res.data?.error || "Could not open video studio link.",
        });
        return;
      }
      window.location.href = res.data.data.webUrl;
    } catch {
      setBanner({ type: "error", text: "Network error generating secure call link." });
    } finally {
      setActionBusyId("");
    }
  };

  const handleSubmitReview = async (bookingId: string) => {
    setActionBusyId(`rev-${bookingId}`);
    try {
      const res = await webApiFetch(ENDPOINTS.submitReview(bookingId), {
        method: "POST",
        body: JSON.stringify({ rating: ratingVal, feedback: feedbackText.trim() }),
      });
      if (!res.ok || !res.data?.success) {
        setBanner({ type: "error", text: res.data?.error || "Could not submit review." });
        return;
      }
      setReviewingId(null);
      setFeedbackText("");
      setBanner({ type: "success", text: "Thank you! Your review has been submitted." });
      fetchHubData();
    } finally {
      setActionBusyId("");
    }
  };

  const handleClaimRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setActionBusyId("refund");
    try {
      const res = await webApiFetch(ENDPOINTS.requestRefund, {
        method: "POST",
        body: JSON.stringify({
          upiId: upiInput.trim(),
          email: user?.email,
          phoneNumber: user?.phoneNumber,
        }),
      });
      if (!res.ok || !res.data?.success) {
        setBanner({ type: "error", text: res.data?.error || "Could not request refund." });
        return;
      }
      setUpiInput("");
      setBanner({
        type: "success",
        text: res.data.message || "Refund requested! Our finance team will transfer to your UPI.",
      });
      fetchHubData();
    } finally {
      setActionBusyId("");
    }
  };

  if (!checkedAuth) return null;

  if (!user) {
    return (
      <div className="min-h-[75vh] bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-7 shadow-sm space-y-5">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0A66C2]">
              <FaLock /> YB Connect Learner Portal
            </span>
            <h1 className="text-2xl font-black text-slate-950 mt-1">
              Access Your Bookings
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Sign in with your YB Connect email &amp; password (or recover with Email OTP) to join browser calls, read Q&amp;A replies, or claim refunds.
            </p>
          </div>

          {loginStep === "email" ? (
            <form onSubmit={handleCheckEmail} className="space-y-3.5">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-[#0A66C2] focus:outline-none"
              />
              {authError && (
                <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full bg-slate-950 hover:bg-slate-800 text-[#FBC11A] font-black py-3 rounded-xl text-xs cursor-pointer disabled:opacity-60"
              >
                {authBusy ? "Checking..." : "Continue →"}
              </button>
            </form>
          ) : loginStep === "password" ? (
            <form onSubmit={handlePasswordLogin} className="space-y-3.5">
              <p className="text-xs text-slate-600">
                Signing in as <strong>{email}</strong>{" "}
                <button
                  type="button"
                  onClick={() => {
                    setAuthError("");
                    setLoginStep("email");
                  }}
                  className="text-[#0A66C2] font-bold hover:underline ml-1 cursor-pointer"
                >
                  Change
                </button>
              </p>
              <div className="relative">
                <input
                  type={showPw ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 pr-10 text-sm focus:border-[#0A66C2] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                >
                  {showPw ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
              {authError && (
                <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full bg-slate-950 hover:bg-slate-800 text-[#FBC11A] font-black py-3 rounded-xl text-xs cursor-pointer disabled:opacity-60"
              >
                {authBusy ? "Signing In..." : "Sign In"}
              </button>
              <button
                type="button"
                disabled={authBusy}
                onClick={handleSendForgotOtp}
                className="w-full text-center text-xs font-bold text-[#0A66C2] hover:underline py-1 cursor-pointer"
              >
                Forgot Password? Login with Email OTP →
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyForgotOtp} className="space-y-3.5">
              <p className="text-xs font-semibold text-slate-600">
                Enter the 6-digit recovery code sent to <strong>{email}</strong>
              </p>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-center text-lg font-black tracking-[0.35em] focus:border-[#0A66C2] focus:outline-none"
              />
              <input
                type="password"
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Optional: set a new password (min 6 chars)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-[#0A66C2] focus:outline-none"
              />
              {authError && (
                <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-xs font-bold text-red-700">
                  {authError}
                </p>
              )}
              <button
                type="submit"
                disabled={authBusy}
                className="w-full bg-[#0A66C2] hover:bg-[#084E96] text-white font-extrabold py-3 rounded-xl text-xs cursor-pointer disabled:opacity-60"
              >
                {authBusy ? "Verifying..." : "Verify & Open My Bookings"}
              </button>
            </form>
          )}

          <div className="pt-3 border-t border-slate-100 text-center">
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-950"
            >
              <FaGooglePlay className="text-[#0A66C2]" /> Better on Mobile: Download YBC App →
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-3xl p-5 shadow-sm">
          <div>
            <h1 className="text-xl font-black text-slate-950">My YB Connect Bookings</h1>
            <p className="text-xs text-slate-500">
              Signed in as <strong>{user.name}</strong> ({user.email}) • Auto-logs out when tab closes
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchHubData}
              className="inline-flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              <FaRotate className={loading ? "animate-spin" : ""} /> Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                clearWebSession();
                setUser(null);
              }}
              className="inline-flex items-center gap-1.5 border border-slate-200 hover:bg-red-50 hover:text-red-700 text-slate-600 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer"
            >
              <FaRightFromBracket /> Sign Out
            </button>
          </div>
        </div>

        {/* Non-blocking App Upgrade Banner */}
        <div className="rounded-3xl bg-slate-950 text-white p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
          <div className="space-y-1 max-w-xl">
            <span className="inline-block text-[10px] font-extrabold uppercase tracking-widest text-[#FBC11A]">
              Better Experience on Mobile
            </span>
            <p className="text-sm font-extrabold">
              Get instant push call reminders, free NeYo AI ATS Resume Scans &amp; live mentors.
            </p>
            <p className="text-xs text-slate-300">
              Sign in on the app with <strong>{user.email}</strong> — all your web bookings &amp; refund wallet sync automatically.
            </p>
          </div>
          <a
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-[#FBC11A] hover:bg-[#eab308] text-black font-black px-5 py-3 rounded-2xl text-xs transition shrink-0"
          >
            <FaGooglePlay /> Download YBC App
          </a>
        </div>

        {banner && (
          <div
            className={`rounded-2xl border px-4 py-3 text-xs font-bold ${
              banner.type === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                : "border-red-200 bg-red-50 text-red-700"
            }`}
          >
            {banner.text}
          </div>
        )}

        {/* Base-Fee Refund Wallet Card */}
        {refundStats.refundableAmount > 0 && (
          <form
            onSubmit={handleClaimRefund}
            className="bg-purple-50 border-2 border-purple-200 rounded-3xl p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-purple-900">
                <FaWallet />
                <span className="text-sm font-black">
                  Refund Wallet Balance: {formatINR(refundStats.refundableAmount)}
                </span>
              </div>
              <span className="text-[11px] font-bold text-purple-700">
                {refundStats.cancelledCount} eligible session(s) • Base fee refunded
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                required
                value={upiInput}
                onChange={(e) => setUpiInput(e.target.value)}
                placeholder="Enter your UPI ID (e.g. 9876543210@ybl)"
                className="flex-1 min-w-[210px] bg-white border border-purple-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                disabled={actionBusyId === "refund"}
                className="bg-purple-700 hover:bg-purple-800 text-white font-extrabold px-4 py-2 rounded-xl text-xs cursor-pointer disabled:opacity-60"
              >
                {actionBusyId === "refund" ? "Submitting..." : "Claim Refund to UPI"}
              </button>
            </div>
          </form>
        )}

        {/* Bookings List */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center text-xs font-bold text-slate-500">
            Loading your sessions &amp; Quick Q&amp;As...
          </div>
        ) : bookings.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-3">
            <p className="text-sm font-extrabold text-slate-900">No bookings yet</p>
            <p className="text-xs text-slate-500">
              Open any mentor&apos;s `ybconnect.in/u/...` link to book a 1:1 session or ask a Quick Question.
            </p>
            <Link
              href="/"
              className="inline-block bg-slate-950 text-[#FBC11A] px-5 py-2.5 rounded-xl text-xs font-black"
            >
              Explore YB Connect
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => {
              const isQQ = b.requestType === "quick_question";
              const isRequester = String(b.requester?._id) === String(user._id);
              const peer = isRequester ? b.recipient : b.requester;
              const isPaid = ["paid", "payout_ready", "payout_processing"].includes(
                b.paymentStatus
              );
              const needsPay =
                isRequester && b.status === "accepted" && b.paymentStatus === "pending";
              const canJoinVideo = !isQQ && b.status === "accepted" && isPaid;
              const canReview =
                isRequester && b.status === "completed" && !b.review?.rating;
              const highlighted = payHighlightId === String(b._id);

              return (
                <div
                  key={b._id}
                  className={`bg-white rounded-3xl p-5 shadow-sm border space-y-3 ${
                    highlighted
                      ? "border-[#FBC11A] ring-2 ring-[#FBC11A]/40"
                      : "border-slate-200"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                            isQQ
                              ? "bg-purple-50 text-purple-700 border border-purple-200"
                              : "bg-blue-50 text-[#0A66C2] border border-blue-200"
                          }`}
                        >
                          {isQQ ? <FaMessage /> : <FaVideo />}
                          {isQQ ? "Quick Q&A" : `${b.durationMinutes || 30}m Video Call`}
                        </span>
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-extrabold uppercase text-slate-700">
                          {b.status}
                        </span>
                        <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-500">
                          {b.paymentStatus}
                        </span>
                      </div>

                      <h3 className="text-base font-extrabold text-slate-950 mt-2">
                        {b.topic}
                      </h3>
                      <p className="text-xs text-slate-600 mt-0.5">
                        With <strong>{peer?.name || "Mentor"}</strong>
                        {b.scheduledAt ? ` • ${formatISTDateTime(b.scheduledAt)} (IST)` : ""}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-base font-black text-slate-950">
                        {formatINR(b.amount || 0)}
                      </p>
                    </div>
                  </div>

                  {isQQ && b.quickQuestion?.replyText && (
                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 text-xs space-y-1.5">
                      <p className="font-extrabold text-emerald-800 uppercase text-[10px]">
                        Mentor&apos;s Reply
                      </p>
                      <p className="text-slate-800 leading-relaxed whitespace-pre-wrap">
                        {b.quickQuestion.replyText}
                      </p>
                      {b.quickQuestion.replyLink &&
                        /^https:\/\//i.test(b.quickQuestion.replyLink) && (
                          <a
                            href={b.quickQuestion.replyLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 font-extrabold text-[#0A66C2] hover:underline pt-1"
                          >
                            Open Resource Link <FaArrowRight className="text-[10px]" />
                          </a>
                        )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {needsPay && (
                      <button
                        type="button"
                        disabled={actionBusyId === `pay-${b._id}`}
                        onClick={() => handlePayBooking(b)}
                        className="bg-[#FBC11A] hover:bg-[#eab308] text-black font-black px-4 py-2 rounded-xl text-xs cursor-pointer"
                      >
                        {actionBusyId === `pay-${b._id}`
                          ? "Opening Razorpay..."
                          : "Pay Now & Confirm Call →"}
                      </button>
                    )}

                    {canJoinVideo && (
                      <button
                        type="button"
                        disabled={actionBusyId === `join-${b._id}`}
                        onClick={() => handleJoinBrowserCall(b._id)}
                        className="inline-flex items-center gap-1.5 bg-slate-950 hover:bg-slate-800 text-[#FBC11A] font-black px-4 py-2 rounded-xl text-xs cursor-pointer"
                      >
                        <FaVideo />
                        {actionBusyId === `join-${b._id}`
                          ? "Opening Studio..."
                          : "Join 1:1 Video Studio"}
                      </button>
                    )}

                    {canReview && reviewingId !== b._id && (
                      <button
                        type="button"
                        onClick={() => {
                          setReviewingId(b._id);
                          setRatingVal(5);
                          setFeedbackText("");
                        }}
                        className="inline-flex items-center gap-1.5 border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 font-extrabold px-3.5 py-2 rounded-xl text-xs cursor-pointer"
                      >
                        <FaStar /> Rate Session
                      </button>
                    )}

                    {b.review?.rating && (
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600">
                        <FaCheck className="text-emerald-600" /> Rated {b.review.rating}/5 ★
                      </span>
                    )}
                  </div>

                  {reviewingId === b._id && (
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                      <div className="flex items-center gap-1.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() => setRatingVal(star)}
                            className={`text-lg cursor-pointer ${
                              star <= ratingVal ? "text-amber-500" : "text-slate-300"
                            }`}
                          >
                            <FaStar />
                          </button>
                        ))}
                        <span className="text-xs font-bold text-slate-600 ml-2">
                          {ratingVal}/5 Stars
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        placeholder="Share a quick review about your session..."
                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:outline-none focus:border-[#0A66C2]"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={actionBusyId === `rev-${b._id}`}
                          onClick={() => handleSubmitReview(b._id)}
                          className="bg-[#0A66C2] text-white font-bold px-4 py-1.5 rounded-lg text-xs cursor-pointer"
                        >
                          Submit Review
                        </button>
                        <button
                          type="button"
                          onClick={() => setReviewingId(null)}
                          className="text-xs font-bold text-slate-500 px-3 py-1.5 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function BookingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center text-xs font-bold text-slate-500">
          Loading YB Connect Bookings...
        </div>
      }
    >
      <BookingsHubContent />
    </Suspense>
  );
}
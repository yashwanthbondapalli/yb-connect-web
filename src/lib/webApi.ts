export const API_ROOT = (
  process.env.NEXT_PUBLIC_API_URL || "https://api.ybconnect.in"
)
  .replace(/\/+$/, "")
  .replace(/\/api(\/v1)?$/, "");

export const API_V1 = `${API_ROOT}/api/v1`;

export const ENDPOINTS = {
  checkEmail: "/web-auth/check-email",
  loginPassword: "/web-auth/login-password",
  sendOtp: "/web-auth/send-otp",
  verifyOtp: "/web-auth/verify-otp",
  webMe: "/web-auth/me",
  mentorSlots: (userId: string, duration: number) =>
    `/profile/user/${userId}/slots?duration=${duration}`,
  mentorReviews: (userId: string) => `/requests/expert/${userId}/reviews`,
  myRequests: "/requests",
  instantHold: "/requests/instant-hold",
  quickQuestion: "/requests/quick-question",
  submitReview: (id: string) => `/requests/${id}/review`,
  createOrder: "/payments/create-order",
  verifyPayment: "/payments/verify",
  refundStats: "/payments/refund-stats",
  requestRefund: "/payments/request-refund",
  createWebCallLink: "/livekit/web-link",
};

export interface WebAuthUser {
  _id: string;
  name: string;
  email: string;
  phoneNumber?: string;
  slug?: string;
}

const TOKEN_KEY = "ybc_web_token";
const USER_KEY = "ybc_web_user";

// sessionStorage automatically clears when the browser tab/window is closed (safe on shared laptops)
export function getStoredWebSession(): {
  token: string | null;
  user: WebAuthUser | null;
} {
  if (typeof window === "undefined") return { token: null, user: null };
  try {
    const token = sessionStorage.getItem(TOKEN_KEY);
    const rawUser = sessionStorage.getItem(USER_KEY);
    const user = rawUser ? (JSON.parse(rawUser) as WebAuthUser) : null;
    return { token, user };
  } catch {
    return { token: null, user: null };
  }
}

export function saveWebSession(token: string, user: WebAuthUser) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(TOKEN_KEY, token);
  sessionStorage.setItem(USER_KEY, JSON.stringify(user));
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function clearWebSession() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(USER_KEY);
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export async function webApiFetch<T = any>(
  path: string,
  options: RequestInit = {},
  tokenOverride?: string | null
): Promise<{ ok: boolean; status: number; data: T }> {
  const token =
    tokenOverride !== undefined ? tokenOverride : getStoredWebSession().token;

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-YBC-Client": "web",
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${API_V1}${path}`, {
    ...options,
    headers,
  });

  const json = await res.json().catch(() => ({}));
  if (res.status === 401 && token) {
    clearWebSession();
  }
  return { ok: res.ok, status: res.status, data: json };
}

export function previewZeroLossPricing(
  baseAmount: number,
  isQuickQuestion: boolean,
  durationMinutes = 30
) {
  const base = Math.max(0, Math.round(Number(baseAmount) || 0));
  const gatewayBuffer = Math.ceil(base * 0.03);
  const videoInfra = isQuickQuestion
    ? 0
    : Math.max(2, Math.round((durationMinutes / 30) * 5));
  const serviceFee = gatewayBuffer + videoInfra;
  return {
    baseAmount: base,
    serviceAndVideoFee: serviceFee,
    totalAmount: base + serviceFee,
  };
}

let razorpayLoadPromise: Promise<boolean> | null = null;

export function loadRazorpayScript(): Promise<boolean> {
  if (typeof window === "undefined") return Promise.resolve(false);
  if (typeof (window as any).Razorpay === "function") return Promise.resolve(true);
  if (razorpayLoadPromise) return razorpayLoadPromise;

  razorpayLoadPromise = new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="checkout.razorpay.com/v1/checkout.js"]'
    );

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      if (!ok) razorpayLoadPromise = null;
      resolve(ok);
    };

    const timeout = setTimeout(() => {
      finish(typeof (window as any).Razorpay === "function");
    }, 8000);

    if (existing) {
      existing.addEventListener("load", () => {
        clearTimeout(timeout);
        finish(typeof (window as any).Razorpay === "function");
      });
      existing.addEventListener("error", () => {
        clearTimeout(timeout);
        finish(false);
      });
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => {
      clearTimeout(timeout);
      finish(typeof (window as any).Razorpay === "function");
    };
    script.onerror = () => {
      clearTimeout(timeout);
      finish(false);
    };
    document.head.appendChild(script);
  });

  return razorpayLoadPromise;
}

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Math.round(Number(amount) || 0));
}

export function formatISTDateTime(iso?: string | null) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
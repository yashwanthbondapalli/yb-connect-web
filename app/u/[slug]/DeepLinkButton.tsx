"use client";

import { FaGooglePlay, FaMobileScreenButton } from "react-icons/fa6";

const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.ybconnect.app";

export default function DeepLinkButton({ slug }: { slug: string }) {
  const handleDeepLink = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const isAndroid = /Android/i.test(navigator.userAgent);
    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isAndroid) {
      e.preventDefault();
      window.location.href = `intent://u/${slug}#Intent;scheme=mobile;package=com.ybconnect.app;S.browser_fallback_url=${encodeURIComponent(
        PLAY_STORE_URL
      )};end;`;
    } else if (isIOS) {
      e.preventDefault();
      window.location.href = `mobile://u/${slug}`;
      setTimeout(() => {
        window.open(PLAY_STORE_URL, "_blank", "noopener,noreferrer");
      }, 2200);
    }
    // On desktop, let the normal href open Play Store cleanly in a new tab (no annoying alert!)
  };

  return (
    <a
      href={PLAY_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleDeepLink}
      className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 py-3 px-4 rounded-xl font-bold transition flex items-center justify-center gap-2 text-xs cursor-pointer"
    >
      <FaMobileScreenButton className="text-[#0A66C2]" />
      <span>Open in YBC Mobile App</span>
      <FaGooglePlay className="text-[11px] text-slate-500" />
    </a>
  );
}
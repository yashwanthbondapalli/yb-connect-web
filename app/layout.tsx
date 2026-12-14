import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";

import Navbar from "../src/components/Navbar";
import Footer from "../src/components/Footer";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "YBC — Your Bridge to Connect | 1:1 Video Mentorship",
  description:
    "Connect 1:1 on built-in HD video with verified mentors across 30 domains, run free ATS resume scans, and explore live jobs & events on YBC.",
  openGraph: {
    title: "YBC — Your Bridge to Connect",
    description:
      "1:1 video mentorship across 30 domains, built-in HD calls, 100% no-show refund protection, and smart ATS resume reviews.",
    url: "https://ybconnect.in",
    siteName: "YBC",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth bg-white">
      <body
        className={`${outfit.variable} font-sans bg-white text-slate-900 relative min-h-screen flex flex-col antialiased selection:bg-[#FBC11A] selection:text-black`}
        suppressHydrationWarning={true}
      >
        <Navbar />

        <main className="flex-grow relative z-10 w-full overflow-x-hidden bg-white">
          {children}
        </main>

        <Footer />
      </body>
    </html>
  );
}
import { Metadata } from "next";
import Link from "next/link";
import MentorStorefrontClient from "./MentorStorefrontClient";

type Props = {
  params: Promise<{ slug: string }>;
};

async function getProfile(slug: string) {
  try {
    const backendUrl = (
      process.env.NEXT_PUBLIC_API_URL || "https://api.ybconnect.in"
    )
      .replace(/\/+$/, "")
      .replace(/\/api(\/v1)?$/, "");

    const res = await fetch(`${backendUrl}/api/v1/profile/slug/${slug}`, {
      headers: { "ngrok-skip-browser-warning": "true" },
      next: { revalidate: 30 },
    });

    if (!res.ok) return null;
    const json = await res.json();
    return json.success ? json.data : null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const profile = await getProfile(slug);

  if (!profile) {
    return { title: "Mentor Not Found | YB Connect" };
  }

  const name = profile.user?.name || "YB Connect Mentor";
  const designation = profile.designation || "Verified Mentor";
  const company = profile.companyName ? ` at ${profile.companyName}` : "";
  const imageUrl =
    profile.profileImage &&
    profile.profileImage !== "default-avatar.png" &&
    /^https?:\/\//i.test(profile.profileImage)
      ? profile.profileImage
      : "https://ybconnect.in/img/yash.png";

  return {
    title: `${name} — Book 1:1 on YB Connect`,
    description: `Book a 1:1 video session or Quick Question with ${name}, ${designation}${company} on YB Connect.`,
    openGraph: {
      title: `Book 1:1 with ${name} on YB Connect`,
      description: `${designation}${company} • Instant 1:1 HD video calls & Quick Questions on YB Connect.`,
      url: `https://ybconnect.in/u/${slug}`,
      siteName: "YB Connect",
      images: [{ url: imageUrl, width: 800, height: 800, alt: name }],
      type: "profile",
    },
    twitter: {
      card: "summary_large_image",
      title: `Book 1:1 with ${name} on YB Connect`,
      description: `${designation}${company} on YB Connect.`,
      images: [imageUrl],
    },
  };
}

export default async function ExpertProfilePage({ params }: Props) {
  const { slug } = await params;
  const profile = await getProfile(slug);

  if (!profile) {
    return (
      <div className="min-h-[70vh] bg-white text-slate-900 flex flex-col items-center justify-center p-6 text-center">
        <h1 className="text-3xl font-black text-slate-950 mb-3">Profile Not Found</h1>
        <p className="text-slate-500 text-sm mb-6">
          This mentor link may be inactive, broken, or removed.
        </p>
        <Link
          href="/"
          className="px-6 py-3 bg-slate-950 text-[#FBC11A] rounded-2xl text-xs font-extrabold hover:bg-slate-800 transition"
        >
          Go to YB Connect Home
        </Link>
      </div>
    );
  }

  return <MentorStorefrontClient profile={profile} slug={slug} />;
}
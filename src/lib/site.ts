import type { Metadata } from "next";

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://cordova.pictures"
).replace(/\/$/, "");
export const SITE_NAME = "Eduardo Cordova Pictures";
export const SITE_DESCRIPTION =
  "Photography portfolio by Eduardo Cordova: portraits, Vogue editorial, weddings and events, and personal arts and crafts.";
export const INSTAGRAM_URL = "https://www.instagram.com/cordovapictures/";

// Social crawlers read JPEG/PNG, not AVIF. Built by tools/make_og_image.py.
// Rename (-v2, ...) when the image changes so social apps drop their cache.
export const OG_IMAGE = {
  url: "/og/og-vogue-danna-v1.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Eduardo Cordova photograph: a woman in a denim shirt and cowboy hat leads a saddled horse across a dry field under a blue sky.",
};

type PageInput = { title: string; description: string; path: string };

// A page-level openGraph replaces the root one (no deep merge), so the image
// and the rest are repeated here.
export function pageMetadata({ title, description, path }: PageInput): Metadata {
  const fullTitle = `${title} | ${SITE_NAME}`;
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      locale: "en_US",
      title: fullTitle,
      description,
      url: path,
      images: [OG_IMAGE],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
  };
}

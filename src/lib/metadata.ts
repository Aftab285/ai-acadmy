import type { Metadata } from "next";
import { SITE_NAME, SITE_DOMAIN, SITE_DESCRIPTION, absoluteUrl } from "./constants";

interface PageMetadataOptions {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogImage?: string;
  noIndex?: boolean;
}

export function generatePageMetadata({
  title,
  description,
  path,
  keywords = [],
  ogImage = "/og-image.png",
  noIndex = false,
}: PageMetadataOptions): Metadata {
  const isUrduPath = path === '/ur' || path.startsWith('/ur/');
  const { canonical: canonicalUrl, languages } = buildAlternates(path);

  const fullTitle = title;

  return {
    title: fullTitle,
    description,
    ...(keywords.length ? { keywords } : {}),
    alternates: {
      canonical: canonicalUrl,
      languages,
    },
    openGraph: {
      title: fullTitle,
      description,
      url: canonicalUrl,
      siteName: SITE_NAME,
      locale: isUrduPath ? "ur_PK" : "en_PK",
      type: (path === "/" || path === "/ur") ? "website" : "article",
      images: [
        {
          url: `${SITE_DOMAIN}${ogImage}`,
          width: 1200,
          height: 630,
          alt: `${title} — ${SITE_NAME}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [`${SITE_DOMAIN}${ogImage}`],
    },
    robots: noIndex
      ? { index: false, follow: false }
      : { index: true, follow: true },
  };
}

/**
 * Canonical + hreflang alternates for a path (English or /ur/ version).
 * Every URL is absolute, on the www host, with a trailing slash.
 */
export function buildAlternates(path: string) {
  const isUrduPath = path === "/ur" || path.startsWith("/ur/");
  const englishPath = isUrduPath ? path.replace(/^\/ur/, "") || "/" : path;
  const urduPath = isUrduPath ? path : englishPath === "/" ? "/ur" : `/ur${englishPath}`;
  const englishUrl = absoluteUrl(englishPath);
  const urduUrl = absoluteUrl(urduPath);
  return {
    canonical: absoluteUrl(path),
    languages: {
      en: englishUrl,
      ur: urduUrl,
      "x-default": englishUrl,
    },
  };
}

export const DEFAULT_METADATA: Metadata = {
  metadataBase: new URL(SITE_DOMAIN),
  title: {
    default: `Online AI Courses in Pakistan | ${SITE_NAME}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  authors: [{ name: SITE_NAME, url: SITE_DOMAIN }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  formatDetection: {
    telephone: true,
    email: false,
  },
  openGraph: {
    type: "website",
    locale: "en_PK",
    url: absoluteUrl("/"),
    siteName: SITE_NAME,
    title: `Online AI Courses in Pakistan | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: `${SITE_DOMAIN}/og-image.png`,
        width: 1200,
        height: 630,
        alt: SITE_NAME,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `Online AI Courses in Pakistan | ${SITE_NAME}`,
    description: SITE_DESCRIPTION,
    images: [`${SITE_DOMAIN}/og-image.png`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  verification: {},
};

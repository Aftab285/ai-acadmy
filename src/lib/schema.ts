// JSON-LD Schema.org structured data generators
//
// Rules followed here:
// - Every URL is absolute, on the www host, with a trailing slash (absoluteUrl).
// - Only facts that are true and visible on the site are marked up. No placeholder
//   instructors, map coordinates or opening hours.
// - Entities reference each other by @id so Google can join them into one graph.
import {
  SITE_NAME,
  SITE_DOMAIN,
  SITE_DESCRIPTION,
  WHATSAPP_INTERNATIONAL,
  absoluteUrl,
} from "./constants";
import type { Course, FAQItem } from "./constants";

export const ORGANIZATION_ID = `${SITE_DOMAIN}/#organization`;
export const WEBSITE_ID = `${SITE_DOMAIN}/#website`;

type Lang = "en" | "ur";

// Social / directory profiles. Add the real URLs here (Facebook, Instagram,
// YouTube, LinkedIn, Google Business Profile) so search engines can connect them.
export const SAME_AS: string[] = [];

export function generateOrganizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "EducationalOrganization"],
    "@id": ORGANIZATION_ID,
    name: SITE_NAME,
    url: absoluteUrl("/"),
    logo: {
      "@type": "ImageObject",
      url: `${SITE_DOMAIN}/logo.png`,
    },
    image: `${SITE_DOMAIN}/og-image.png`,
    description: SITE_DESCRIPTION,
    telephone: WHATSAPP_INTERNATIONAL,
    areaServed: {
      "@type": "Country",
      name: "Pakistan",
    },
    knowsLanguage: ["en", "ur"],
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: WHATSAPP_INTERNATIONAL,
      url: absoluteUrl("/contact"),
      areaServed: "PK",
      availableLanguage: ["English", "Urdu"],
    },
    ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
  };
}

export function generateWebSiteSchema(lang: Lang = "en") {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    url: absoluteUrl("/"),
    inLanguage: lang === "ur" ? ["ur", "en"] : ["en", "ur"],
    publisher: { "@id": ORGANIZATION_ID },
  };
}

/** Converts "8 Weeks" / "2 Months" into an ISO 8601 duration (P8W / P2M). */
function toIsoDuration(duration: string): string | undefined {
  const match = duration.match(/(\d+)\s*(week|month|day|hour)/i);
  if (!match) return undefined;
  const unit = { week: "W", month: "M", day: "D", hour: "H" }[
    match[2].toLowerCase() as "week" | "month" | "day" | "hour"
  ];
  return unit === "H" ? `PT${match[1]}H` : `P${match[1]}${unit}`;
}

export function generateCourseSchema(course: Course, lang: Lang = "en") {
  const path = lang === "ur" ? `/ur/courses/${course.slug}` : `/courses/${course.slug}`;
  const iso = toIsoDuration(course.duration);
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": `${absoluteUrl(path)}#course`,
    name: course.title,
    description: course.description,
    url: absoluteUrl(path),
    provider: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      sameAs: absoluteUrl("/"),
    },
    educationalLevel: course.level,
    inLanguage: lang,
    availableLanguage: ["English", "Urdu"],
    isAccessibleForFree: false,
    ...(iso ? { timeRequired: iso } : {}),
    teaches: course.topics,
    audience: {
      "@type": "EducationalAudience",
      educationalRole: "student",
      audienceType: course.ageGroup,
    },
    hasCourseInstance: {
      "@type": "CourseInstance",
      courseMode: "Online",
      ...(iso
        ? { courseSchedule: { "@type": "Schedule", duration: iso, repeatFrequency: "P1W" } }
        : {}),
    },
  };
}

export function generateFAQSchema(faqs: FAQItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

export function generateBreadcrumbSchema(
  items: { name: string; url: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.url),
    })),
  };
}

export function generateArticleSchema(article: {
  title: string;
  description: string;
  slug: string;
  date: string;
  dateModified?: string;
  author: string;
  category: string;
  lang?: Lang;
}) {
  const lang = article.lang ?? "en";
  const url = absoluteUrl(lang === "ur" ? `/ur/blog/${article.slug}` : `/blog/${article.slug}`);
  const authorIsOrganization = article.author.trim() === SITE_NAME;
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: article.title,
    description: article.description,
    url,
    image: `${SITE_DOMAIN}/og-image.png`,
    datePublished: article.date,
    dateModified: article.dateModified ?? article.date,
    author: authorIsOrganization
      ? { "@type": "Organization", "@id": ORGANIZATION_ID, name: SITE_NAME, url: absoluteUrl("/") }
      : { "@type": "Person", name: article.author },
    publisher: {
      "@type": "Organization",
      "@id": ORGANIZATION_ID,
      name: SITE_NAME,
      url: absoluteUrl("/"),
      logo: {
        "@type": "ImageObject",
        url: `${SITE_DOMAIN}/logo.png`,
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },
    articleSection: article.category,
    inLanguage: lang,
  };
}

export function generateWebPageSchema(page: {
  title: string;
  description: string;
  url: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: page.title,
    description: page.description,
    url: absoluteUrl(page.url),
    isPartOf: { "@id": WEBSITE_ID },
    publisher: { "@id": ORGANIZATION_ID },
  };
}

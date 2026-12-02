import { REPO_URL } from "./contact";

// What search engines and link previews read. Every URL here is absolute,
// because a crawler or a chat app reads it without the page around it.

/** The site's origin, with no trailing slash. */
export const SITE_URL = "https://grapevine.hafa.cc";

/** The name every page shares with link previews. */
export const SITE_NAME = "grapevine";

/** What the landing page and the structured data say grapevine is. */
export const SITE_DESCRIPTION =
  "grapevine ranks what to eat, watch, read and more from your ratings and the people and critics you follow.";

/** The preview image, 1200 by 630, in `static/`. */
export const OG_IMAGE = {
  url: `${SITE_URL}/og.png`,
  width: 1200,
  height: 630,
  alt: "grapevine: what to eat, watch, read and more, from the people you trust",
} as const;

/** The pages a search engine may list, as paths from the root. */
export const PUBLIC_PATHS = [
  "/",
  "/about/",
  "/help/",
  "/support/",
  "/privacy/",
] as const;

/** One of the pages a search engine may list. */
export type PublicPath = (typeof PUBLIC_PATHS)[number];

/** A path's absolute address. */
export function pageUrl(path: PublicPath): string {
  return `${SITE_URL}${path}`;
}

/** The structured data the landing page carries. */
export const SITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  description: SITE_DESCRIPTION,
  applicationCategory: "LifestyleApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  sameAs: [REPO_URL],
  license: `${REPO_URL}/blob/main/LICENSE`,
} as const;

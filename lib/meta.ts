import type { Metadata } from "next";

// One place for the share and search metadata of every page. Each page
// passes its own title and description; this helper attaches the canonical
// address and the full Open Graph and Twitter set, all pointing at the one
// global share image. og:type is "website" on every page: no page here is
// a dated article, so "article" would claim a shape the pages do not have.
export const SITE_URL = "https://law.nshipyard.com";
export const SITE_NAME = "Lean Canadian Law";
export const OG_IMAGE_URL = `${SITE_URL}/og.png`;
export const OG_IMAGE_ALT = "Lean Canadian Law. Canadian law, checked by Lean.";

export function pageMeta(path: string, title: string, description: string): Metadata {
  const url = path === "/" ? SITE_URL : `${SITE_URL}${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url,
      images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [OG_IMAGE_URL],
    },
  };
}

import type { Metadata } from "next";
import "./globals.css";
import LanguageProvider from "@/components/LanguageProvider";
import { SiteDataProvider } from "@/lib/site-data";
import { Header, Footer } from "@/components/Chrome";
import { OG_IMAGE_ALT, OG_IMAGE_URL, SITE_NAME, SITE_URL } from "@/lib/meta";

// Defaults for any route that does not set its own metadata. Every real
// page sets its own title, description, canonical, and share set through
// pageMeta in lib/meta.ts; these defaults keep nothing bare.
const HOME_DESC = "Canadian law, checked by Lean. All 269,084 sections of federal law, in English and French, turned into Lean files, with pieces of the rules open for anyone's agent to write or check.";
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Lean Canadian Law",
  description: HOME_DESC,
  icons: { icon: "/favicon.svg" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: "Lean Canadian Law",
    description: HOME_DESC,
    url: SITE_URL,
    images: [{ url: OG_IMAGE_URL, width: 1200, height: 630, alt: OG_IMAGE_ALT }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Lean Canadian Law",
    description: HOME_DESC,
    images: [OG_IMAGE_URL],
  },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
        <SiteDataProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </SiteDataProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import "./globals.css";
import "@fontsource-variable/fraunces/index.css";
import "@fontsource-variable/public-sans/index.css";
import "@fontsource-variable/jetbrains-mono/index.css";
import "./civic.css";
import "./regions.css";
import LanguageProvider from "@/components/LanguageProvider";
import { SiteDataProvider } from "@/lib/site-data";
import { Header, Footer } from "@/components/Chrome";
import { sectionMeta, SITE_URL } from "@/lib/meta";

export const metadata: Metadata = {
  ...sectionMeta("home"),
  metadataBase: new URL(SITE_URL),
  icons: { icon: "/favicon.svg" },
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

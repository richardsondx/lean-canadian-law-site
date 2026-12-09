import type { Metadata } from "next";
import "./globals.css";
import LanguageProvider from "@/components/LanguageProvider";
import { Header, Footer } from "@/components/Chrome";
export const metadata: Metadata = {
  title: "Lean Canadian Law: Le droit canadien en Lean",
  description: "Canadian federal law in Lean 4, with a public desk where anyone can claim a rules block, encode it, or judge it with their own agent.",
  icons: { icon: "/favicon.svg" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <LanguageProvider>
          <Header />
          <main>{children}</main>
          <Footer />
        </LanguageProvider>
      </body>
    </html>
  );
}

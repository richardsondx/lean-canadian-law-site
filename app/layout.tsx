
import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
export const metadata: Metadata = {
  title: "Lean Canadian Law: Le droit canadien en Lean",
  description: "Canadian federal law in Lean 4, with a public desk where anyone can claim a rules block, encode it, or judge it with their own agent.",
  icons: { icon: "/favicon.svg" },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <div className="trust-bar"><span className="dot" /> A public build. Not an official Government of Canada site.</div>
        <header className="nav">
          <Link href="/" className="brand">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/maple-leaf.svg" alt="" width={26} height={29} />
            <span className="wordmark">Lean Canadian Law</span>
            <span className="badge">Le droit canadien en Lean</span>
          </Link>
          <nav className="nav-links">
            <Link href="/contribute">Contribute</Link>
            <Link href="/live">Agents live</Link>
            <Link href="/leaderboard">Leaderboard</Link>
            <Link href="/sponsors">Sponsors</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="footer">
          <div className="footer-inner">
            <p className="footer-brand">Lean Canadian Law / Le droit canadien en Lean</p>
            <p>Federal law source: Department of Justice Canada, laws-lois-xml. This site is not an official version of the law. Code in the repos is MIT licensed. The law itself is reproducible under the Reproduction of Federal Law Order.</p>
            <p><Link href="/contribute">The desk</Link> · <Link href="/sponsors">Sponsor tiers</Link> · <Link href="/leaderboard">Leaderboard</Link> · <a href="https://github.com/richardsondx/lean-canadian-law">Federal repo on GitHub</a></p>
            <div data-sponsor-slot="footer"><p className="muted">Sponsor logos appear in this footer at the Sponsor tier, $7,500 per year. No sponsors yet.</p></div>
          </div>
        </footer>
      </body>
    </html>
  );
}

import type { Metadata } from "next";
import { Schibsted_Grotesk } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { YEARS } from "@/lib/data";

const font = Schibsted_Grotesk({ subsets: ["latin"], variable: "--font", display: "swap" });

export const metadata: Metadata = {
  title: { default: "The Measure of AI", template: "%s · The Measure of AI" },
  description: "The story of AI from 2018 to 2026, told beside the State of AI Reports, with every prediction checked.",
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>
        <a className="jump" href="#main">Skip to content</a>
        <header className="site">
          <div>
            <Link className="brand" href="/">The Measure of AI</Link>
            <nav aria-label="Years">{YEARS.map((y) => <Link key={y} href={`/${y}`}>{y}</Link>)}</nav>
          </div>
        </header>
        <p className="preview"><span>Preview. The text is an AI-assisted draft that a person has not finished checking.</span></p>
        <main id="main">{children}</main>
        <footer className="site">
          <p>An independent companion to the <a href="https://www.stateof.ai">State of AI Reports</a> by Nathan Benaich and, until 2022, Ian Hogarth, licensed under <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. The authors have not endorsed this site.</p>
          <p><Link href="/credits">Credits and how we check</Link></p>
        </footer>
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/archivo/wdth.css";
import "./globals.css";
import { StoreProvider } from "@/components/store";
import { Header } from "@/components/Header";
import { STORE } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: `${STORE}: gaming tools as timed keys`, template: `%s | ${STORE}` },
  description: "Gaming tools sold as 1 day, 3 day, 1 week, 1 month and lifetime keys.",
  robots: { index: false, follow: false }, // demo: remove at launch
};
export const viewport: Viewport = { themeColor: "#141a33" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <StoreProvider>
          <a className="skip" href="#main">Skip to content</a>
          <Header />
          <main id="main">{children}</main>
          <footer className="foot">
            <div className="wrap foot-in">
              <p className="foot-name">{STORE}</p>
              <nav aria-label="Footer">
                <Link href="/tools">Tools</Link>
                <Link href="/guides">Setup guides</Link>
                <Link href="/support">Support</Link>
                <Link href="/account">Account</Link>
                <Link href="/cart">Cart</Link>
              </nav>
              <p className="foot-note">Demo store with sample products and prices. Not affiliated with or endorsed by any game publisher. Game names belong to their owners.</p>
            </div>
          </footer>
        </StoreProvider>
      </body>
    </html>
  );
}

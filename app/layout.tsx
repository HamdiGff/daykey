import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "@fontsource-variable/host-grotesk";
import "./globals.css";
import { MoneyProvider } from "@/components/Money";
import { Top } from "@/components/Top";
export const metadata: Metadata = { title: { default: "Steadyframe: PC, ping and packet loss tools", template: "%s | Steadyframe" }, description: "Tools that tune Windows, lower your ping where possible and show where packets get lost.", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#07090d" };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en" data-scroll-behavior="smooth"><body><MoneyProvider><Top /><main>{children}</main>
    <footer><div className="in"><Link className="logo" href="/">Steadyframe</Link><nav aria-label="Footer"><Link href="/#tools">Tools</Link><Link href="/#prices">Prices</Link><Link href="/guides">Setup guides</Link><Link href="/support">Support</Link></nav><p>Demo with sample products and prices. Our tools change Windows and network settings only. Not affiliated with any game publisher.</p></div></footer>
  </MoneyProvider></body></html>;
}

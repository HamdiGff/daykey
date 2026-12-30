"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function Top() {
  const p = usePathname(), on = (h: string) => (p.startsWith(h) ? "page" : undefined);
  return (
    <header className="top">
      <Link className="logo" href="/"><svg width="30" height="22" viewBox="0 0 30 22" fill="none" aria-hidden="true"><path d="M1 13 4 3l4 16 4-13 3 7c2 4 4-3 7-3s4 1 7 1" stroke="#8fd0ff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>Steadyframe</Link>
      <nav aria-label="Main"><Link href="/#tools" aria-current={on("/tools")}>Tools</Link><Link href="/guides" aria-current={on("/guides")}>Setup guides</Link><Link href="/support" aria-current={on("/support")}>Support</Link></nav>
      <Link className="btn" href="/#prices">See prices</Link>
    </header>
  );
}

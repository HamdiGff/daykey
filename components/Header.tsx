"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { STORE } from "@/lib/site";
import { useStore } from "./store";

const LINKS = [["/tools", "Tools"], ["/guides", "Setup guides"], ["/support", "Support"]] as const;
export function Header() {
  const path = usePathname();
  const { lines } = useStore();
  const on = (h: string) => (path.startsWith(h) ? "page" : undefined);
  return (
    <header className="head">
      <div className="wrap head-in">
        <Link href="/" className="logo">
          <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><circle cx="16" cy="10" r="8" fill="#ffb93f" /><path d="M14 17h4v14h-4zM18 22h5v4h-5z" fill="#ffb93f" /></svg>
          {STORE}
        </Link>
        <nav aria-label="Main">
          {LINKS.map(([h, t]) => <Link key={h} href={h} aria-current={on(h)}>{t}</Link>)}
        </nav>
        <div className="head-end">
          <Link href="/account" aria-current={on("/account")}>Account</Link>
          <Link href="/cart" className="cart-link" aria-current={on("/cart")}>Cart{lines.length > 0 && <b>{lines.length}<span className="sr-only"> items</span></b>}</Link>
        </div>
      </div>
    </header>
  );
}

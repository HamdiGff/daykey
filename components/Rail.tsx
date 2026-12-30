"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { TOOLS } from "@/lib/tools";
import { Pic } from "./Pic";
export function Rail() {
  const ref = useRef<HTMLUListElement>(null), cur = useRef(2);
  const go = (i: number, behavior: ScrollBehavior = matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth") => {
    const r = ref.current!, l = r.children[Math.max(0, Math.min(TOOLS.length - 1, i))] as HTMLElement;
    r.scrollTo({ left: l.offsetLeft + l.offsetWidth / 2 - r.clientWidth / 2, behavior });
  };
  useEffect(() => {
    const r = ref.current!, items = [...r.children] as HTMLElement[];
    let width = 0;
    const place = () => {
      const mid = r.scrollLeft + r.clientWidth / 2; let best = 0, near = 1e9;
      items.forEach((li, i) => {
        const d = (li.offsetLeft + li.offsetWidth / 2 - mid) / li.offsetWidth, a = Math.min(Math.abs(d), 2.5);
        if (Math.abs(d) < near) { near = Math.abs(d); best = i; }
        li.style.setProperty("--s", String(1 - a * 0.13)); li.style.setProperty("--x", -d * 17 + "%");
        li.style.setProperty("--o", String(Math.max(0.22, 1 - a * 0.42))); li.style.setProperty("--z", String(10 - Math.round(a * 2)));
      });
      if (width === r.clientWidth) cur.current = best;
    };
    const ro = new ResizeObserver(() => { go(cur.current, "instant"); width = r.clientWidth; place(); });
    ro.observe(r); r.addEventListener("scroll", place, { passive: true });
    return () => { ro.disconnect(); r.removeEventListener("scroll", place); };
  }, []);
  return (
    <>
      <ul className="rail" ref={ref} tabIndex={0} aria-label="Tools" style={{ position: "relative" }}
        onKeyDown={(e) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); go(cur.current + (e.key === "ArrowLeft" ? -1 : 1)); } }}>
        {TOOLS.map((t) => (
          <li key={t.slug}><article className="card"><header><h3>{t.name}</h3><Link className="btn" href={`/tools/${t.slug}`} aria-label={`View ${t.name}`}>View</Link></header><Pic svg={t.pic} /><p>{t.line}</p></article></li>
        ))}
      </ul>
      <div className="nav">
        <button className="btn" type="button" aria-label="Previous tool" onClick={() => go(cur.current - 1)}><Arrow d="m12 4-6 6 6 6" /></button>
        <button className="btn" type="button" aria-label="Next tool" onClick={() => go(cur.current + 1)}><Arrow d="m8 4 6 6-6 6" /></button>
      </div>
    </>
  );
}
const Arrow = ({ d }: { d: string }) => <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;

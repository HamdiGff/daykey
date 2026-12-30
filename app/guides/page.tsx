import type { Metadata } from "next";
import Link from "next/link";
import { PRODUCTS } from "@/lib/products";
export const metadata: Metadata = { title: "Setup guides" };
export default function Guides() {
  return (
    <div className="wrap page">
      <h1>Setup guides</h1>
      <p className="lead">Choose your tool to see how to install it and run it.</p>
      <ul className="guide-list">
        {PRODUCTS.map((p) => (
          <li key={p.slug}>
            <Link href={`/guides/${p.slug}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span style={{ background: p.room }}><img src={`/art/card/${p.slug}.webp`} alt="" width={1000} height={800} loading="lazy" /></span>
              <strong>{p.name}</strong>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

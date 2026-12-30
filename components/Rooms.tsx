"use client";
import Link from "next/link";
import { PRODUCTS } from "@/lib/products";
import { useStore } from "./store";

export function Rooms({ skip }: { skip?: string }) {
  const { amount, format } = useStore();
  const list = PRODUCTS.filter((p) => p.slug !== skip);
  return (
    <ul className={skip ? "rooms rooms-row" : "rooms"}>
      {list.slice(0, skip ? 3 : 6).map((p) => (
        <li key={p.slug} className={`room ink-${p.ink}`} style={{ background: p.room }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={`/art/card/${p.slug}.webp`} alt="" width={1000} height={800} loading="lazy" />
          <div>
            <h3><Link href={`/tools/${p.slug}`}>{p.name}</Link></h3>
            <p>{p.forText}. From {format(amount(p.slug, 0))} for 1 day</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

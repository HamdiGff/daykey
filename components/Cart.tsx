"use client";
import Link from "next/link";
import { DURATIONS, getProduct } from "@/lib/products";
import { CurrencySwitch, useStore } from "./store";
export function Cart() {
  const { lines, remove, amount, format, currency } = useStore();
  if (!lines.length) return <><p className="lead">Nothing here yet. Choose a tool and a key length to begin.</p><Link className="btn" href="/tools">See the tools</Link></>;
  const idx = (id: string) => DURATIONS.findIndex((d) => d.id === id);
  const total = lines.reduce((n, l) => n + amount(l.slug, idx(l.duration)), 0);
  return (
    <div className="cart">
      <ul>
        {lines.map((l) => {
          const p = getProduct(l.slug)!, i = idx(l.duration);
          return (
            <li key={l.slug + l.duration}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <span className="cart-art" style={{ background: p.room }}><img src={`/art/card/${p.slug}.webp`} alt="" width={1000} height={800} /></span>
              <div><Link href={`/tools/${p.slug}`}>{p.name}</Link><p>{DURATIONS[i].label} key</p>
                <button type="button" onClick={() => remove(l)}>Remove<span className="sr-only"> {p.name}, {DURATIONS[i].label}</span></button></div>
              <strong>{format(amount(l.slug, i))}</strong>
            </li>
          );
        })}
      </ul>
      <aside>
        <CurrencySwitch />
        <p className="total"><span>Total</span><strong>{format(total)}</strong></p>
        <p>Pay with {currency === "BDT" ? "bKash" : "Binance"}. Once you place an order, you will have 24 hours to pay.</p>
        <button className="btn" type="button" disabled>Checkout opens in a later step</button>
      </aside>
    </div>
  );
}

"use client";
import Link from "next/link";
import { useState } from "react";
import { DURATIONS, PRODUCTS, type Product } from "@/lib/products";
import { Stage } from "./Stage";
import { CurrencySwitch, useStore } from "./store";

function Sky({ time }: { time: number }) {
  return (
    <div className="sky" aria-hidden="true">
      {DURATIONS.map((d, i) => <i key={d.id} className={`sky-${d.id}`} data-on={i === time} />)}
      <b className="orb" data-t={time} />
    </div>
  );
}

function KeyPicker({ product, time, setTime }: { product: Product; time: number; setTime: (n: number) => void }) {
  const { amount, format, add, has } = useStore();
  const line = { slug: product.slug, duration: DURATIONS[time].id };
  const inCart = has(line);
  return (
    <div className="picker">
      <fieldset className="lengths">
        <legend>Key length</legend>
        <div className="track">
          {DURATIONS.map((d, i) => (
            <label key={d.id} className={`len len-${d.id}`}>
              <input type="radio" name="length" value={d.id} checked={i === time} onChange={() => setTime(i)} />
              <span className="len-name">{d.label}</span>
              <span className="len-price">{format(amount(product.slug, i))}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="buy">
        {inCart
          ? <Link className="btn" href="/cart">View cart</Link>
          : <button className="btn" type="button" onClick={() => add(line)}>Add to cart, {format(amount(product.slug, time))}</button>}
        <CurrencySwitch />
        <p role="status" className="sr-only">{inCart ? `${product.name}, ${DURATIONS[time].label}, is in your cart` : ""}</p>
      </div>
    </div>
  );
}

export function HomeHero() {
  const [slug, setSlug] = useState(PRODUCTS[0].slug);
  const [time, setTime] = useState(3);
  const product = PRODUCTS.find((p) => p.slug === slug)!;
  return (
    <section className={`hero tone-${time}`}>
      <Sky time={time} />
      <Stage slug={slug} time={time} alt={product.alt} poster="/art/home" />
      <div className="hero-copy">
        <h1>Pick a tool. Pick how long.</h1>
        <p>Gaming tools sold as timed keys, from one day to forever. The later the sky, the longer the key.</p>
        <fieldset className="tools-pick">
          <legend className="sr-only">Tool</legend>
          {PRODUCTS.map((p) => (
            <label key={p.slug}>
              <input type="radio" name="tool" checked={p.slug === slug} onChange={() => setSlug(p.slug)} />
              <span>{p.name}</span>
            </label>
          ))}
        </fieldset>
        <Link className="more" href={`/tools/${slug}`}>See {product.name}</Link>
      </div>
      <KeyPicker product={product} time={time} setTime={setTime} />
    </section>
  );
}

export function ProductHero({ product, start }: { product: Product; start: number }) {
  const [time, setTime] = useState(start);
  return (
    <section className={`hero hero-product tone-${time}`}>
      <Sky time={time} />
      <Stage slug={product.slug} time={time} alt={product.alt} />
      <div className="hero-copy">
        <h1>{product.name}</h1>
        <p>{product.forText}. This is a demo listing, so the real description, features and screenshots will go here.</p>
        <ul className="promises">
          <li>Key and download appear in your account once payment is confirmed</li>
          <li>Download stays open for as long as the key lasts</li>
        </ul>
      </div>
      <KeyPicker product={product} time={time} setTime={setTime} />
    </section>
  );
}

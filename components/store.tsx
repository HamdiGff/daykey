"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { DURATIONS, getProduct, type DurationId } from "@/lib/products";

export type Line = { slug: string; duration: DurationId };
type Currency = "USD" | "BDT";
type Store = {
  lines: Line[];
  add: (l: Line) => void;
  remove: (l: Line) => void;
  has: (l: Line) => boolean;
  canUseBdt: boolean;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  amount: (slug: string, d: number) => number;
  format: (n: number) => string;
};
const Ctx = createContext<Store | null>(null);
export const useStore = () => useContext(Ctx)!;
const same = (a: Line, b: Line) => a.slug === b.slug && a.duration === b.duration;
const KEY = "cart-v1";

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [ready, setReady] = useState(false);
  const [bdt, setBdt] = useState<Record<string, number[]> | null>(null);
  const [picked, setCurrency] = useState<Currency>("BDT");

  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (Array.isArray(raw)) setLines(raw.filter((l) => l && getProduct(l.slug) && DURATIONS.some((d) => d.id === l.duration)));
    } catch {}
    setReady(true);
    fetch("/api/region").then((r) => r.json()).then((r) => r.bdt && setBdt(r.bdt)).catch(() => {});
  }, []);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch {}
  }, [lines, ready]);

  const add = useCallback((l: Line) => setLines((x) => (x.some((y) => same(y, l)) ? x : [...x, l])), []);
  const remove = useCallback((l: Line) => setLines((x) => x.filter((y) => !same(y, l))), []);
  const currency: Currency = bdt ? picked : "USD";
  const value = useMemo<Store>(() => ({
    lines, add, remove, currency, setCurrency,
    has: (l) => lines.some((y) => same(y, l)),
    canUseBdt: !!bdt,
    amount: (slug, d) => (currency === "BDT" && bdt ? bdt[slug][d] : getProduct(slug)!.usd[d]),
    format: (n) => (currency === "BDT" ? "৳" : "$") + n.toLocaleString("en-US"),
  }), [lines, add, remove, currency, bdt]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function CurrencySwitch() {
  const { canUseBdt, currency, setCurrency } = useStore();
  if (!canUseBdt) return null;
  return (
    <div className="switch" role="group" aria-label="Currency and payment">
      {(["BDT", "USD"] as const).map((c) => (
        <button key={c} type="button" aria-pressed={currency === c} onClick={() => setCurrency(c)}>
          {c === "BDT" ? "BDT, bKash" : "USD, Binance"}
        </button>
      ))}
    </div>
  );
}

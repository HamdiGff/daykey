"use client";
import { createContext, useContext, useEffect, useState } from "react";
import type { Tool } from "@/lib/tools";
type M = { can: boolean; bd: boolean; set: (b: boolean) => void; num: (t: Tool, i: number) => number; show: (n: number) => string };
const Ctx = createContext<M>(null!);
export const useMoney = () => useContext(Ctx);
export function MoneyProvider({ children }: { children: React.ReactNode }) {
  const [bdt, setBdt] = useState<Record<string, number[]> | null>(null);
  const [want, set] = useState(true);
  useEffect(() => { fetch("/api/region").then((r) => r.json()).then((r) => r.bdt && setBdt(r.bdt)).catch(() => {}); }, []);
  const bd = !!bdt && want;
  return <Ctx.Provider value={{ can: !!bdt, bd, set, num: (t, i) => (bd ? bdt![t.slug][i] : t.usd[i]), show: (n) => (bd ? "৳" : "$") + n.toLocaleString("en-US") }}>{children}</Ctx.Provider>;
}
export function CurrencySwitch() {
  const { can, bd, set } = useMoney();
  if (!can) return null;
  return <div className="cur" role="group" aria-label="Currency"><button type="button" aria-pressed={bd} onClick={() => set(true)}>BDT, bKash</button><button type="button" aria-pressed={!bd} onClick={() => set(false)}>USD, Binance</button></div>;
}

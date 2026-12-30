"use client";
import Link from "next/link";
import { useState } from "react";
import { LENS, TOOLS, type Tool } from "@/lib/tools";
import { CurrencySwitch, useMoney } from "./Money";
export function Prices() {
  const [L, setL] = useState(3), { num, show } = useMoney();
  return (
    <section className="prices" id="prices"><div className="in">
      <div className="head"><div><h2>Pay for the time you need</h2><p>Your key starts when payment is confirmed.</p><CurrencySwitch /></div>
        <fieldset className="len"><legend className="sr">Key length</legend>{LENS.map((l, i) => <label key={l}><input type="radio" name="len" checked={i === L} onChange={() => setL(i)} /><span>{l}</span></label>)}</fieldset></div>
      <ul className="list">{TOOLS.map((t, i) => <li key={t.slug}><h3><Link href={`/tools/${t.slug}`}>{t.name}</Link></h3><p>{t.line}</p><strong>{show(num(t, L))}</strong><Link className={i === 4 ? "btn main" : "btn"} href={`/tools/${t.slug}`} aria-label={`See ${t.name}`}>See tool</Link></li>)}</ul>
      <p className="note">Sample names and prices. Sales are not open yet.</p>
    </div></section>
  );
}
export function ToolPrices({ tool }: { tool: Tool }) {
  const { num, show } = useMoney();
  return <section className="buybox" id="prices"><div className="in"><h2>{tool.name} keys</h2><CurrencySwitch /><div className="opts">{LENS.map((l, i) => <div key={l}><span>{l}</span><strong>{show(num(tool, i))}</strong></div>)}</div><p className="note">Sample prices. Sales are not open yet.</p></div></section>;
}

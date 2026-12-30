"use client";
import Link from "next/link";
import { DURATIONS, PRODUCTS } from "@/lib/products";
import { CurrencySwitch, useStore } from "./store";
export function PriceTable() {
  const { amount, format } = useStore();
  return (
    <>
      <CurrencySwitch />
      <div className="scroll" tabIndex={0} role="region" aria-label="Price table">
        <table>
          <thead><tr><th scope="col">Tool</th>{DURATIONS.map((d) => <th key={d.id} scope="col">{d.label}</th>)}</tr></thead>
          <tbody>
            {PRODUCTS.map((p) => (
              <tr key={p.slug}><th scope="row"><Link href={`/tools/${p.slug}`}>{p.name}</Link></th>{DURATIONS.map((d, i) => <td key={d.id}>{format(amount(p.slug, i))}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

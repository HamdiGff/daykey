import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Demo } from "@/components/Demos";
import { ToolPrices } from "@/components/Prices";
import { DETAIL, getTool, TOOLS } from "@/lib/tools";
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { const t = getTool((await params).slug); return { title: t?.name, description: t?.line }; }
const LAYOUT: Record<string, string> = { "ping-tuner": " flip", "packet-loss-finder": " stack", "full-bundle": " flip" };
export default async function Page({ params }: P) {
  const t = getTool((await params).slug); if (!t) notFound();
  const d = DETAIL[t.slug];
  return (<>
    <div className="in"><section className={"tp" + (LAYOUT[t.slug] ?? "")}>
      <div><h1>{t.name}</h1><p className="lead">{d.lead}</p><div className="row"><a className="btn main" href="#prices">See prices</a><Link className="btn" href={`/guides/${t.slug}`}>Setup guide</Link></div></div>
      <Demo slug={t.slug} /></section>
      <div className="facts"><section><h2>{t.slug === "full-bundle" ? "What you get" : "What it does"}</h2><ul>{d.does.map((x) => <li key={x}>{x}</li>)}</ul></section><section><h2>What it does not do</h2><ul>{d.not.map((x) => <li key={x}>{x}</li>)}<li>It does not read game memory or change game files</li></ul></section></div></div>
    <ToolPrices tool={t} />
    <div className="in page"><h2>Reviews</h2><p className="lead">None yet. Only customers who bought this tool will be able to write one.</p></div>
  </>);
}

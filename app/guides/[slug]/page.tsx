import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getProduct, PRODUCTS } from "@/lib/products";
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => PRODUCTS.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  return { title: `Set up ${getProduct((await params).slug)?.name}` };
}
const STEPS = [
  ["Download the tool", "Open your account, go to your keys and choose Download. The link works while your key is running."],
  ["Install it", "Placeholder for this tool's install steps and screenshots."],
  ["Enter your key", "Copy the key from your account and paste it into the tool."],
  ["Run it", "Placeholder for how to run this tool and choose its settings."],
];
export default async function Guide({ params }: P) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  return (
    <div className="wrap page guide">
      <div>
        <h1>Set up {p.name}</h1>
        <ol className="steps">{STEPS.map(([t, d]) => <li key={t}><h2>{t}</h2><p>{d}</p></li>)}</ol>
        <p>Stuck? <Link href="/support">Go to troubleshooting and support</Link></p>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <div className="guide-art" style={{ background: p.room }}><img src={`/art/card/${p.slug}.webp`} alt={p.alt} width={1000} height={800} /></div>
    </div>
  );
}

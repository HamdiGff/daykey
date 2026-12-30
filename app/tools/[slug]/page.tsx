import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductHero } from "@/components/Buy";
import { Rooms } from "@/components/Rooms";
import { getProduct, PRODUCTS } from "@/lib/products";

type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => PRODUCTS.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> {
  return { title: getProduct((await params).slug)?.name };
}
const START: Record<string, number> = { "rob-run": 4, "rust-one": 3, "rust-two": 0, wardogs: 1, fortnite: 2, reported: 3 };

export default async function ProductPage({ params }: P) {
  const p = getProduct((await params).slug);
  if (!p) notFound();
  return (
    <>
      <ProductHero product={p} start={START[p.slug]} />
      <div className="wrap sect facts">
        <section>
          <h2>What it does</h2>
          <p>Placeholder. The real feature list goes here, in the layout you choose for this tool.</p>
        </section>
        <section>
          <h2>Before you buy</h2>
          <dl>
            <div><dt>Runs on</dt><dd>To be added</dd></div>
            <div><dt>Devices per key</dt><dd>To be added</dd></div>
            <div><dt>Current version</dt><dd>To be added</dd></div>
          </dl>
          <Link className="more" href={`/guides/${p.slug}`}>Read the setup guide</Link>
        </section>
        <section>
          <h2>Reviews</h2>
          <p>No reviews yet. Only customers who bought this tool can write one, so every review comes from a real order.</p>
        </section>
      </div>
      <section className="wrap sect">
        <h2>Other tools</h2>
        <Rooms skip={p.slug} />
      </section>
    </>
  );
}

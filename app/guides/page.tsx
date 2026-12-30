import type { Metadata } from "next";
import Link from "next/link";
import { Pic } from "@/components/Pic";
import { TOOLS } from "@/lib/tools";
export const metadata: Metadata = { title: "Setup guides" };
export default function Page() { return <div className="in page"><h1>Setup guides</h1><p className="lead">Choose your tool to see how to install and run it.</p><ul className="glist">{TOOLS.map((t) => <li key={t.slug}><Link href={`/guides/${t.slug}`}><Pic svg={t.pic} /><h2>{t.name}</h2></Link></li>)}</ul></div>; }

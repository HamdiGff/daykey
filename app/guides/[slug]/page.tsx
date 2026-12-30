import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTool, TOOLS } from "@/lib/tools";
type P = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: P): Promise<Metadata> { return { title: `Set up ${getTool((await params).slug)?.name}` }; }
const RUN: Record<string, [string, string]> = {
  "pc-tuner": ["Tick what to pause", "Leave security software running. Pause backups, updates and apps you don't need while playing."],
  "ping-tuner": ["Choose your game region", "Pick the region you normally play on, then let the test run for one minute."],
  "packet-loss-finder": ["Start a long test", "Run it for at least ten minutes while someone uses the internet as usual. Short tests miss short drops."],
  "input-delay-tuner": ["Check your screen first", "Set the full refresh rate in Windows, then test again before you change anything else."],
  "full-bundle": ["Start with Packet Loss Finder", "Fix a bad connection first. Then use Ping Tuner, PC Tuner and Input Delay Tuner in that order."],
};
export default async function Page({ params }: P) {
  const t = getTool((await params).slug); if (!t) notFound();
  const steps = t.slug === "packet-loss-finder" ? [["Open the app", "There is nothing to install. It opens a page in your browser that only your PC can reach."], ["Choose a test length", "Ten minutes is a good start. Choose 30 minutes or 1 hour if the problem comes and goes."], ["Use the internet as usual", "Play or stream while the test runs. Keep the test page open."], ["Read the result", "It tells you if the loss starts at home, at your provider or further away."], ["Save the report", "If the loss is outside your home, send the report to your internet provider."]] : [["Create a restore point", "In Windows, search for “Create a restore point” and follow the steps. You can go back if you need to."], ["Install the tool", "Sample step. Your real install steps and screenshots go here."], ["Run the first test", "Close your game and test before you change anything, so you have a result to compare."], RUN[t.slug], ["Test again", "Keep the changes if the result is better. If not, choose Undo to put every setting back."]];
  return <div className="in page"><h1>Set up {t.name}</h1><ol className="steps">{steps.map(([a, b]) => <li key={a}><h3>{a}</h3><p>{b}</p></li>)}</ol><p>Something not working? <Link href="/support">Go to support</Link></p></div>;
}

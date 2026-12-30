import type { Metadata } from "next";
export const metadata: Metadata = { title: "Troubleshooting and support" };
const G: [string, [string, string][]][] = [
  ["Results", [["My ping did not change", "The delay is probably outside your home. Compare your ping with the lowest possible number on the Ping Tuner page, then run Packet Loss Finder to check your provider."], ["Games feel worse after tuning", "Choose Undo in the tool, restart your PC and test again. Then make one change at a time."], ["Frames are still low", "If your graphics card is always close to 100% busy, it is the limit. Lower the in-game resolution or shadows first."]]],
  ["Connection", [["I lose packets only on Wi-Fi", "Use a network cable if you can. If not, use the 5 GHz band and move closer to the router."], ["I lose packets with a cable too", "Save a report from Packet Loss Finder and send it to your internet provider."]]],
  ["Keys and orders", [["When does my key start?", "When your payment is confirmed."], ["Can I see old keys?", "Yes. Keys and orders stay in your account. Only the download closes."], ["How long do I have to pay?", "24 hours. After that, the order cancels itself and you can place it again."]]],
];
export default function Page() { return <div className="in page"><h1>Troubleshooting and support</h1><p className="lead">Start with the problem you can see. Contact options and customer accounts will open later.</p>{G.map(([g, q]) => <section className="qa" key={g}><h2>{g}</h2><div>{q.map(([a, b]) => <details key={a}><summary>{a}</summary><p>{b}</p></details>)}</div></section>)}</div>; }

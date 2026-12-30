import type { CSSProperties } from "react";
import Link from "next/link";
import { Prices } from "@/components/Prices";
import { Rail } from "@/components/Rail";
import { Wave } from "@/components/Wave";
const c = (v: string) => ({ "--c": v }) as CSSProperties;
export default function Home() {
  return (<>
<section className="hero" id="top"><Wave /><div className="ends" aria-hidden="true"><span>Unstable</span><span>Steady</span></div>
  <div className="in"><h1>Smoother games on the PC you already own</h1><p>Tools that tune Windows, lower your ping where possible and show you where packets get lost.</p>
  <div className="row"><Link className="btn main" href="#tools">See the tools</Link><Link className="btn" href="#how">How it works</Link></div></div></section>
<section className="tools" id="tools"><div className="in"><h2>Pick the problem you want fixed</h2><p>Each tool does one job. Slide through them, or take all four in the bundle.</p></div><Rail /></section>
<Prices />
<section className="how" id="how">
  <div className="in">
    <h2>Test, tune, undo if you like</h2>
    <ol>
      <li style={c("var(--rough)")}><svg viewBox="0 0 300 70" preserveAspectRatio="none" fill="none" stroke="#ff6f61" strokeWidth="2"><path vectorEffect="non-scaling-stroke" d="M0 40 14 12l12 50 16-44 12 34 16-46 14 58 18-40 14 22 16-42 14 48 18-30 14 26 18-48 14 52 18-38 14 20 18-34 14 40 20-18"/></svg><h3>Test your PC and connection</h3><p>See your frame times, ping and lost packets before anything changes.</p></li>
      <li style={c("#c7a6b0")}><svg viewBox="0 0 300 70" preserveAspectRatio="none" fill="none" stroke="#c7a6b0" strokeWidth="2"><path vectorEffect="non-scaling-stroke" d="M0 40 16 16l16 40 20-34 18 26 22-30 20 28 24-22 22 18 26-14 24 12 28-10 28 8 36-6"/></svg><h3>Choose what to tune</h3><p>Every change is listed in plain words. You tick the ones you want.</p></li>
      <li style={c("var(--calm)")}><svg viewBox="0 0 300 70" preserveAspectRatio="none" fill="none" stroke="#8fd0ff" strokeWidth="2"><path vectorEffect="non-scaling-stroke" d="M0 38C40 30 60 42 100 37s60-3 100 0 60 2 100-1"/></svg><h3>Compare, keep or undo</h3><p>Run the test again. One button puts every setting back.</p></li>
    </ol>
    <div className="rule"><h2>We never touch the game</h2><p>These tools change Windows and network settings only. They don&apos;t read game memory, change game files, show hidden information or help anyone get around a ban.</p></div>
  </div>
</section>
<section className="qa" id="questions">
  <div className="in"><h2>Before you buy</h2><div>
    <details open><summary>Will it lower my ping?</summary><p>It can, if the cause is your PC or home network. Distance to the server and your provider&apos;s network are outside its control. Test first, so you know what to expect.</p></details>
    <details><summary>Can it fix packet loss?</summary><p>It shows where packets are lost: your Wi-Fi, your router or your provider. It can help with the first two. If it&apos;s your provider, you get a report to send them.</p></details>
    <details><summary>What happens when my key ends?</summary><p>The download closes. Your key and order stay in your account, and you can renew at any time.</p></details>
    <details><summary>Who can leave a review?</summary><p>Only customers who bought the tool. Reviews will show here once the first ones come in.</p></details>
  </div></div>
</section>
</>);
}

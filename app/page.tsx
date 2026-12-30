import Link from "next/link";
import { HomeHero } from "@/components/Buy";
import { Rooms } from "@/components/Rooms";

const LIFE = [
  ["You place an order", "It waits 24 hours for your payment. After that it cancels itself."],
  ["Your payment is confirmed", "Your key appears in your account, the download opens and the time starts."],
  ["Your key is running", "Download again whenever you need to. Renew early and the new time is added on."],
  ["Your key ends", "The download closes. Your key and order stay in your history."],
];
export default function Home() {
  return (
    <>
      <HomeHero />
      <section className="wrap sect">
        <div className="sect-top">
          <h2>Six tools, one page each</h2>
          <Link className="more" href="/tools">Compare prices</Link>
        </div>
        <Rooms />
      </section>
      <section className="life">
        <div className="wrap">
          <h2>The life of a key</h2>
          <div className="life-bar" aria-hidden="true"><i /><i /><i /><i /></div>
          <ol>{LIFE.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </div>
      </section>
      <section className="wrap sect help">
        <div>
          <h2>Setting up is part of the deal</h2>
          <p>Every tool has its own guide for installing and running it. If something goes wrong, one support page covers them all.</p>
        </div>
        <div className="help-links">
          <Link href="/guides"><strong>Setup guides</strong><span>Install, enter your key, run</span></Link>
          <Link href="/support"><strong>Troubleshooting and support</strong><span>Keys, downloads, payments</span></Link>
        </div>
      </section>
    </>
  );
}

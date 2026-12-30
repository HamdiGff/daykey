import type { Metadata } from "next";
export const metadata: Metadata = { title: "Troubleshooting and support" };
const GROUPS: [string, [string, string][]][] = [
  ["Keys", [
    ["When does my key's time start?", "When your payment is confirmed. The time left is shown next to the key in your account."],
    ["Can I still see a key after it ends?", "Yes. Old keys stay in your account for as long as you want. Only the download closes."],
    ["Can I add more time?", "Renew before the key ends and the new time is added to what you have left."],
  ]],
  ["Downloads", [
    ["Why is my download locked?", "The key has ended, or the payment has not been confirmed yet. Your account shows which one it is."],
    ["Why did my download link stop working?", "Each link works for a few minutes. Go back to your account and choose Download again for a new one."],
  ]],
  ["Orders and payment", [
    ["Which payments can I use?", "Binance for USD prices. Customers in Bangladesh can also pay in BDT with bKash."],
    ["Why was my order cancelled?", "Orders that are not paid within 24 hours cancel themselves. Place the order again to continue."],
  ]],
];
export default function Support() {
  return (
    <div className="wrap page">
      <h1>Troubleshooting and support</h1>
      <p className="lead">These answers show how the finished store will work. Contacting support opens in a later step.</p>
      {GROUPS.map(([g, qs]) => (
        <section key={g} className="qa">
          <h2>{g}</h2>
          <div>{qs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </section>
      ))}
    </div>
  );
}

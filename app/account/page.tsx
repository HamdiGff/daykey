import type { Metadata } from "next";
import Link from "next/link";
export const metadata: Metadata = { title: "Account" };
const PARTS = [
  ["Overview", "Running keys, time left and recent orders"],
  ["My keys", "Every key you bought, with its download while it is running"],
  ["Orders", "Full order history and payment status"],
  ["Reviews", "Write one for each tool you own"],
  ["Settings", "Picture, email address, password and two-step login"],
];
export default function Account() {
  return (
    <div className="wrap page">
      <h1>Your account</h1>
      <p className="lead">Sign-in is not open yet. This is what your account will hold.</p>
      <dl className="parts">{PARTS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
      <Link className="btn" href="/tools">See the tools</Link>
    </div>
  );
}

import Link from "next/link";
export default function NotFound() {
  return <div className="wrap page"><h1>This page does not exist</h1><p className="lead">The link may be old, or the address may have a typing mistake.</p><Link className="btn" href="/tools">See the tools</Link></div>;
}

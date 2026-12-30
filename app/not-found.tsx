import Link from "next/link";
export default function N() { return <div className="in page"><h1>This page does not exist</h1><p className="lead">The link may be old or mistyped.</p><p style={{ marginTop: 28 }}><Link className="btn main" href="/">Go to the homepage</Link></p></div>; }

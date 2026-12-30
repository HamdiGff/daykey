"use client";
import { useState } from "react";
import { LENS, TOOLS } from "@/lib/tools";
import { useMoney } from "./Money";
const N = Array.from({ length: 24 }, (_, i) => Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1);
function Frames() {
  const items = ["Cloud backup", "Browser with 20 tabs", "Windows update download"];
  const [off, set] = useState([true, false, false]), left = off.filter((x) => !x).length;
  return <div className="demo"><div className="bars" aria-hidden="true">{N.map((n, i) => { const h = 34 + n * 6 + (n > 0.45 ? n * 20 * left : 0); return <i key={i} style={{ height: `${h}%`, background: h > 52 ? "#ff6f61" : "#8fd0ff" }} />; })}</div>
    {items.map((t, i) => <label className="sw" key={t}><span>Pause {t.toLowerCase().replace("windows", "Windows")}</span><input type="checkbox" checked={off[i]} onChange={() => set(off.map((o, j) => (j === i ? !o : o)))} /></label>)}
    <p className="cap">Illustration, not a measurement. Tall red bars are slow frames.</p></div>;
}
function Distance() {
  const [km, set] = useState(3000);
  return <div className="demo"><p>Lowest ping physics allows</p><div className="big">{Math.max(1, Math.round(km / 100))}<small>ms</small></div>
    <label htmlFor="km">Distance to the game server: {km.toLocaleString("en-US")} km</label><input id="km" type="range" min={100} max={15000} step={100} value={km} onChange={(e) => set(+e.target.value)} />
    <p className="cap">Light in fibre covers about 200 km per millisecond, and ping counts the trip both ways. Real routes are longer, so your ping will be higher. We work on the part above this number.</p></div>;
}
function Hops() {
  const h: [string, string][] = [["Wi-Fi", "Packets are lost between your PC and router. Try a cable, or move to the 5 GHz band. The tool tests both and shows the difference."], ["Router", "Your router can't keep up. Pause large downloads, restart it and check for new firmware. The tool shows which device fills the connection."], ["Provider", "The loss is outside your home, so no setting on your PC will fix it. Save the report and send it to your provider."]];
  const [i, set] = useState(1);
  return <div className="demo"><p style={{ marginBottom: 18 }}>Choose where the loss shows up</p><div className="hops">{h.map(([n], j) => <button key={n} type="button" aria-pressed={i === j} onClick={() => set(j)}>{n}</button>)}</div><div aria-live="polite"><h3>Loss at: {h[i][0]}</h3><p style={{ marginTop: 8, color: "#c6cfdb" }}>{h[i][1]}</p></div></div>;
}
const Hz = () => <div className="demo hz"><p style={{ marginBottom: 14 }}>Time between two pictures on your screen</p>{[60, 120, 144, 240].map((z) => <div className="t" key={z}><span>{z} Hz</span><i style={{ width: `${(60 / z) * 100}%` }} /><b>{(1000 / z).toFixed(1)} ms</b></div>)}<p className="cap">Many PCs run a 144 Hz screen at 60 Hz without anyone noticing. Fixing that is free.</p></div>;
function Sum() {
  const { num, show } = useMoney(), one = TOOLS.slice(0, 4), sep = one.reduce((n, t) => n + num(t, 3), 0), all = num(TOOLS[4], 3);
  return <div className="demo sum"><p style={{ marginBottom: 14 }}>{LENS[3]} keys compared</p>{one.map((t) => <div className="t" key={t.slug}><span>{t.name}</span><span>{show(num(t, 3))}</span></div>)}<div className="t"><span>Separately</span><span>{show(sep)}</span></div><div className="t"><span>Bundle</span><span>{show(all)}</span></div><p className="cap">You save {show(sep - all)} on sample prices.</p></div>;
}
export const Demo = ({ slug }: { slug: string }) => slug === "pc-tuner" ? <Frames /> : slug === "ping-tuner" ? <Distance /> : slug === "packet-loss-finder" ? <Hops /> : slug === "input-delay-tuner" ? <Hz /> : <Sum />;

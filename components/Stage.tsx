"use client";
import { useEffect, useRef, useState } from "react";
import type { createStage } from "@/lib/dioramas";

// Live 3D scene. Draws only while something is moving, so it stays idle otherwise.
export function Stage({ slug, time, alt, poster = "/art" }: { slug: string; time: number; alt: string; poster?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const want = useRef({ slug, time });
  const kick = useRef<() => void>(() => {});
  const [live, setLive] = useState(false);

  useEffect(() => {
    want.current = { slug, time };
    kick.current();
  }, [slug, time]);

  useEffect(() => {
    const el = canvas.current!;
    let dead = false, raf = 0, last = 0;
    let stage: ReturnType<typeof createStage> | undefined;
    let ro: ResizeObserver | undefined;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let shown = want.current.slug, t = want.current.time;
    let rot = 0, rotTo = 0, dragging = false, px = 0, swap = 0; // swap runs 0 to 1 while changing scene

    const frame = (now: number) => {
      raf = 0;
      if (!stage || dead) return;
      const dt = Math.min((now - last) / 1000 || 0.016, 0.05);
      last = now;
      const w = want.current;
      let busy = false;
      if (w.slug !== shown || swap > 0) {
        const before = swap;
        swap = still ? 1 : Math.min(1, swap + dt * 1.9);
        if (before < 0.5 && swap >= 0.5) { stage.show(w.slug); shown = w.slug; }
        if (swap >= 1) swap = w.slug !== shown ? 0.001 : 0;
        busy = true;
      }
      const dtT = w.time - t;
      if (Math.abs(dtT) > 0.002) { t = still ? w.time : t + dtT * (1 - Math.exp(-dt * 4)); busy = true; } else t = w.time;
      if (!dragging) rotTo *= Math.exp(-dt * 0.9);
      if (Math.abs(rotTo - rot) > 0.001 || Math.abs(rotTo) > 0.002) { rot += (rotTo - rot) * (1 - Math.exp(-dt * 10)); busy = true; }
      const s = swap === 0 ? 0 : swap < 0.5 ? swap * 2 : (1 - swap) * 2; // 0, up to 1, back to 0
      const e = s * s * (3 - 2 * s);
      stage.pivot.rotation.y = rot + (swap < 0.5 ? 1 : -1) * e * 1.5;
      stage.pivot.scale.setScalar(1 - e * 0.94);
      stage.light(t);
      stage.draw();
      if (busy || dragging) kick.current();
    };
    kick.current = () => { if (!raf && !dead) raf = requestAnimationFrame(frame); };

    const down = (e: PointerEvent) => { dragging = true; px = e.clientX; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!dragging) return; rotTo += (e.clientX - px) * 0.008; px = e.clientX; kick.current(); };
    const up = () => { dragging = false; kick.current(); };

    import("@/lib/dioramas").then((m) => {
      if (dead) return;
      try { stage = m.createStage(el); } catch { return; } // no WebGL: the still image stays
      stage.show(shown);
      ro = new ResizeObserver(() => {
        const { clientWidth: w, clientHeight: h } = el;
        if (!w || !h) return;
        stage!.size(w, h, Math.min(devicePixelRatio, 1.75));
        stage!.light(t);
        stage!.draw();
        setLive(true);
      });
      ro.observe(el);
      el.addEventListener("pointerdown", down);
      el.addEventListener("pointermove", move);
      el.addEventListener("pointerup", up);
      el.addEventListener("pointercancel", up);
      kick.current();
    }).catch(() => {});
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
      stage?.dispose();
    };
  }, []);

  return (
    <div className="stage" data-live={live}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`${poster}/${slug}.webp`} alt={alt} width={1500} height={1200} fetchPriority="high" />
      <canvas ref={canvas} aria-hidden="true" />
    </div>
  );
}

"use client";
import { useEffect, useRef } from "react";
const jag = (n: number) => { const s = Math.sin(n * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
const spike = (v: number) => { const i = Math.floor(v), f = v - i; return jag(i) * (1 - f) + jag(i + 1) * f; };
// Particle wave: rough on the left, calm on the right. Stops when off screen.
export function Wave() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, g = cv.getContext("2d"), hero = cv.parentElement!;
    if (!g) return;
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    let W = 0, H = 0, mx = -999, my = -999, seen = true, raf = 0;
    const paint = (t: number) => {
      raf = 0; g.clearRect(0, 0, W, H);
      const step = W < 700 ? 9 : 11, rows = W < 700 ? 26 : 34, mid = Math.min(H * 0.33, 300), k = t / 1000;
      for (let r = 0; r < rows; r++) {
        const q = r / (rows - 1) - 0.5;
        for (let x = step / 2; x < W; x += step) {
          const a = (1.12 - Math.abs(q) * 1.7) * (0.66 + 0.34 * Math.sin(x * 0.05 + r * 1.7 + k));
          if (a < 0.06) continue;
          const u = x / W, rough = Math.max(0, 1 - u * 1.45) ** 1.5;
          let px = x, y = mid + q * H * 0.52 * (0.55 + 0.45 * Math.sin(u * 3.1)) + Math.sin(u * 5 + k * 0.6 + q * 2.4) * 24 + spike(x / 34 + Math.floor(k * 3 + r * 0.13) * 7.3) * rough * (95 - Math.abs(q) * 90);
          const dx = px - mx, dy = y - my, m = dx * dx + dy * dy;
          if (m < 14000) { const f = ((1 - m / 14000) * 26) / Math.sqrt(m + 1); px += dx * f; y += dy * f; }
          const c = Math.min(1, Math.max(0, (u - 0.12) * 2)), z = 1.3 + a * 2;
          g.fillStyle = `rgba(${(255 - 112 * c) | 0},${(111 + 97 * c) | 0},${(97 + 158 * c) | 0},${a})`;
          g.fillRect(px, y, z, z);
        }
      }
      if (!still && seen) raf = requestAnimationFrame(paint);
    };
    const ro = new ResizeObserver(() => { const d = Math.min(devicePixelRatio, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); cancelAnimationFrame(raf); paint(performance.now()); });
    const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen && !raf && !still) raf = requestAnimationFrame(paint); });
    const move = (e: PointerEvent) => { const b = cv.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; };
    const out = () => { mx = my = -999; };
    ro.observe(cv); io.observe(cv); hero.addEventListener("pointermove", move); hero.addEventListener("pointerleave", out);
    return () => { seen = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); hero.removeEventListener("pointermove", move); hero.removeEventListener("pointerleave", out); };
  }, []);
  return <canvas ref={ref} aria-hidden="true" />;
}

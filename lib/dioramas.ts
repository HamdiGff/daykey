// Original, code-built 3D scenes. One per product. No game assets are used.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

type MatOpts = { glow?: number; rough?: number; metal?: number; opacity?: number };
type V3 = [number, number, number];

function rng(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
}

class Kit {
  parts = new Map<string, { mat: THREE.MeshStandardMaterial; geos: THREE.BufferGeometry[] }>();
  glow: { mat: THREE.MeshStandardMaterial; k: number }[] = [];
  r: () => number;
  constructor(seed: number) {
    this.r = rng(seed);
  }
  range(a: number, b: number) {
    return a + (b - a) * this.r();
  }
  add(geo: THREE.BufferGeometry, color: string, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 | number = 1, o: MatOpts = {}) {
    const key = color + JSON.stringify(o);
    let p = this.parts.get(key);
    if (!p) {
      const mat = new THREE.MeshStandardMaterial({
        color,
        flatShading: true,
        roughness: o.rough ?? 0.85,
        metalness: o.metal ?? 0,
        transparent: o.opacity !== undefined,
        opacity: o.opacity ?? 1,
      });
      if (o.glow) {
        mat.emissive = new THREE.Color(color);
        this.glow.push({ mat, k: o.glow });
      }
      p = { mat, geos: [] };
      this.parts.set(key, p);
    }
    const s: V3 = typeof scale === "number" ? [scale, scale, scale] : scale;
    const m = new THREE.Matrix4().compose(
      new THREE.Vector3(...pos),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)),
      new THREE.Vector3(...s),
    );
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    g.applyMatrix4(m);
    g.deleteAttribute("uv");
    g.computeVertexNormals();
    p.geos.push(g);
  }
  box(w: number, h: number, d: number, c: string, pos: V3, rot: V3 = [0, 0, 0], o?: MatOpts) {
    this.add(new THREE.BoxGeometry(w, h, d), c, [pos[0], pos[1] + h / 2, pos[2]], rot, 1, o);
  }
  cyl(r1: number, r2: number, h: number, c: string, pos: V3, seg = 10, rot: V3 = [0, 0, 0], o?: MatOpts) {
    this.add(new THREE.CylinderGeometry(r1, r2, h, seg), c, [pos[0], pos[1] + h / 2, pos[2]], rot, 1, o);
  }
  ball(r: number, c: string, pos: V3, s: V3 = [1, 1, 1], detail = 1, o?: MatOpts) {
    this.add(new THREE.IcosahedronGeometry(r, detail), c, pos, [0, this.r() * 3, 0], s, o);
  }
  rock(r: number, c: string, pos: V3, s: V3 = [1, 1, 1]) {
    const g = new THREE.IcosahedronGeometry(r, 1);
    const p = g.attributes.position;
    const seen = new Map<string, number>();
    for (let i = 0; i < p.count; i++) {
      const k = [p.getX(i), p.getY(i), p.getZ(i)].map((n) => n.toFixed(3)).join();
      if (!seen.has(k)) seen.set(k, 0.76 + this.r() * 0.42);
      const f = seen.get(k)!;
      p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f);
    }
    this.add(g, c, pos, [0, this.r() * 6, 0], s);
  }
  // Uneven slab of ground with its cut edge showing
  slab(top: string, layers: string[], r = 5, seg = 40, taper = 0.93) {
    const wob = Array.from({ length: seg }, (_, i) => 1 + Math.sin(i * 0.9) * 0.018 + this.range(-0.022, 0.022));
    const ring = (rt: number, rb: number, h: number, y: number, c: string) => {
      const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1);
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = p.getX(i), z = p.getZ(i);
        const idx = Math.round(((Math.atan2(z, x) + Math.PI * 2) / (Math.PI * 2)) * seg) % seg;
        p.setX(i, x * wob[idx]);
        p.setZ(i, z * wob[idx]);
      }
      this.add(g, c, [0, y - h / 2, 0]);
    };
    ring(r, r * 0.995, 0.28, 0, top);
    let y = -0.28, rr = r * 0.985;
    for (const c of layers) {
      const h = 0.42;
      ring(rr, rr * taper, h, y, c);
      y -= h;
      rr *= taper;
    }
  }
  pine(x: number, z: number, h: number, c: string, cap?: string) {
    this.cyl(0.07, 0.1, h * 0.3, "#5b4334", [x, 0, z], 6);
    for (let i = 0; i < 3; i++) {
      const y = h * (0.22 + i * 0.24), rad = h * (0.27 - i * 0.065);
      this.cyl(0, rad, h * 0.38, c, [x, y, z], 7, [0, this.r() * 3, 0]);
      if (cap) this.cyl(0, rad * 0.62, h * 0.24, cap, [x, y + h * 0.15, z], 7, [0, this.r() * 3, 0]);
    }
  }
  // Triangular roof or tent running along x
  prism(rad: number, len: number, c: string, pos: V3, yaw = 0, s: [number, number] = [1, 1], o?: MatOpts) {
    const g = new THREE.CylinderGeometry(rad, rad, len, 3);
    g.rotateY(Math.PI / 2);
    g.rotateZ(Math.PI / 2);
    this.add(g, c, pos, [0, yaw, 0], [1, s[0], s[1]], o);
  }
  build() {
    const group = new THREE.Group();
    for (const { mat, geos } of this.parts.values()) {
      const mesh = new THREE.Mesh(mergeGeometries(geos), mat);
      mesh.castShadow = !mat.transparent;
      mesh.receiveShadow = true;
      group.add(mesh);
    }
    return { group, glow: this.glow };
  }
}

// City corner: vault building, flats, a van waiting at the kerb
function robRun(k: Kit) {
  k.box(8.6, 0.25, 8.6, "#4b4f6b", [0, -0.25, 0]);
  k.box(8.4, 0.5, 8.4, "#34375a", [0, -0.75, 0]);
  k.box(8.1, 0.5, 8.1, "#282a49", [0, -1.25, 0]);
  k.box(5.7, 0.14, 5.7, "#a9a8bd", [-1.35, 0, -1.35]);
  for (let i = 0; i < 6; i++) {
    k.box(0.62, 0.02, 0.1, "#f3e9cf", [-3.6 + i * 1.35, 0, 2.95]);
    k.box(0.1, 0.02, 0.62, "#f3e9cf", [2.95, 0, -3.6 + i * 1.35]);
  }
  for (let i = 0; i < 5; i++) k.box(0.18, 0.02, 1.1, "#f3e9cf", [1.75 + i * 0.3 - 1.9, 0, 2.3 + 0.0]);
  // vault building
  const st = "#e3d2b8";
  k.box(3.1, 0.3, 2.7, "#cbb796", [-0.25, 0.14, 0]);
  k.box(2.7, 1.9, 2.1, st, [-0.25, 0.44, -0.2]);
  for (let i = 0; i < 5; i++) k.cyl(0.12, 0.14, 1.65, "#f4e8d3", [-1.45 + i * 0.6, 0.44, 1.08], 10);
  k.box(3, 0.3, 2.65, "#f4e8d3", [-0.25, 2.1, 0]);
  k.add(new THREE.CylinderGeometry(0.0, 1.62, 0.7, 4), "#d9c5a3", [-0.25, 2.74, 0], [0, Math.PI / 4, 0], [1.28, 1, 1.1]);
  k.box(0.62, 1.15, 0.06, "#ffc873", [-0.25, 0.44, 0.87], [0, 0, 0], { glow: 1.6 });
  // flats behind
  const flats: [number, number, number, number, string][] = [
    [-3.15, -2.9, 1.7, 4.6, "#6a5fa8"], [-1.2, -3.1, 1.6, 3.9, "#c9605a"], [0.7, -3.05, 1.5, 4.6, "#4f7fb5"], [-3.3, -0.7, 1.4, 3.3, "#d98a4e"],
  ];
  for (const [x, z, w, h, c] of flats) {
    k.box(w, h, 1.6, c, [x, 0.14, z]);
    k.box(w + 0.12, 0.14, 1.72, "#ded9e6", [x, 0.14 + h, z]);
    const cols = 3;
    for (let r = 0; r < Math.floor(h / 0.72); r++)
      for (let c2 = 0; c2 < cols; c2++) {
        const lit = k.r() > 0.42;
        k.box(0.26, 0.38, 0.05, lit ? "#ffd98a" : "#39406b", [x - w / 2 + (w / cols) * (c2 + 0.5), 0.5 + r * 0.72, z + 0.81], [0, 0, 0], lit ? { glow: 1.5 } : { rough: 0.3 });
        k.box(0.05, 0.38, 0.26, k.r() > 0.5 ? "#ffd98a" : "#39406b", [x + w / 2 + 0.01, 0.5 + r * 0.72, z - 0.5 + c2 * 0.5], [0, 0, 0], k.r() > 0.5 ? { glow: 1.5 } : { rough: 0.3 });
      }
  }
  // water tank on the tall roof
  for (const [a, b] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) k.cyl(0.04, 0.04, 0.5, "#4a3a34", [-3.15 + a, 4.88, -2.9 + b], 5);
  k.cyl(0.46, 0.46, 0.75, "#9c6b45", [-3.15, 5.35, -2.9], 12);
  k.cyl(0, 0.54, 0.35, "#5a4038", [-3.15, 6.1, -2.9], 12);
  // van
  const vx = 1.35, vz = 3.45;
  k.box(1.75, 0.8, 0.85, "#f2efe9", [vx - 0.2, 0.24, vz]);
  k.box(0.62, 0.5, 0.85, "#f2efe9", [vx + 0.92, 0.24, vz]);
  k.box(0.34, 0.32, 0.78, "#3c4a72", [vx + 0.76, 0.7, vz], [0, 0, -0.35], { rough: 0.2 });
  k.box(1.77, 0.16, 0.87, "#e4553b", [vx - 0.2, 0.5, vz]);
  for (const wx of [-0.7, 0.85]) for (const wz of [-0.42, 0.42]) k.add(new THREE.CylinderGeometry(0.21, 0.21, 0.14, 12), "#20222e", [vx + wx, 0.22, vz + wz], [Math.PI / 2, 0, 0]);
  k.box(0.05, 0.13, 0.17, "#fff0b8", [vx + 1.22, 0.42, vz + 0.27], [0, 0, 0], { glow: 3 });
  k.box(0.05, 0.13, 0.17, "#fff0b8", [vx + 1.22, 0.42, vz - 0.27], [0, 0, 0], { glow: 3 });
  // lamps and street trees
  for (const [x, z] of [[1.25, 1.2], [-3.9, 1.2], [1.25, -1.9]]) {
    k.cyl(0.04, 0.06, 1.7, "#2b2d44", [x, 0.14, z], 6);
    k.ball(0.17, "#ffe3a1", [x, 1.95, z], [1, 1, 1], 1, { glow: 2.6 });
  }
  for (const [x, z] of [[-2.6, 1.15], [1.2, -0.3]]) {
    k.cyl(0.06, 0.08, 0.7, "#5b4334", [x, 0.14, z], 6);
    k.ball(0.5, "#3f8f78", [x, 1.15, z]);
    k.ball(0.33, "#4fa487", [x + 0.2, 1.5, z + 0.1]);
  }
}

// Dry coast: red mesa, tin hut on stilts, a burning furnace
function rustOne(k: Kit) {
  k.slab("#dba86b", ["#c17c48", "#a3573a", "#7f4133"], 5);
  k.add(new THREE.CylinderGeometry(2.6, 2.6, 0.1, 24, 1), "#3f9c9a", [3.0, 0.0, 2.6], [0, 0, 0], [0.8, 1, 0.8], { rough: 0.15 });
  k.add(new THREE.CylinderGeometry(2.6, 2.6, 0.08, 24, 1), "#ead0a0", [2.8, -0.01, 2.45], [0, 0, 0], [0.92, 1, 0.92]);
  k.rock(1.75, "#b9502f", [-2.6, 1.1, -2.5], [1.05, 1.75, 0.95]);
  k.rock(1.3, "#c9653c", [-0.7, 0.7, -3.4], [1.1, 1.25, 0.8]);
  k.rock(1.0, "#a8452b", [-3.8, 0.5, -0.7], [0.8, 1.2, 1]);
  k.rock(0.5, "#c9653c", [3.6, 0.2, -1.7]);
  k.rock(0.35, "#b9502f", [-1.4, 0.1, 3.6]);
  k.rock(0.42, "#b9502f", [2.7, 0.15, 2.5]);
  // hut
  const hx = 0.7, hz = -0.6;
  for (const a of [-1, 1]) for (const b of [-0.8, 0.8]) k.cyl(0.08, 0.08, 1, "#5d3b2a", [hx + a, 0, hz + b], 6);
  k.box(2.5, 0.14, 2.1, "#8c5a3a", [hx, 0.95, hz]);
  k.box(2.1, 1.35, 1.65, "#93796a", [hx, 1.09, hz]);
  for (let i = 0; i < 12; i++) k.box(0.07, 1.35, 0.06, i % 4 === 0 ? "#b5633a" : "#a99285", [hx - 0.98 + i * 0.178, 1.09, hz + 0.84]);
  for (let i = 0; i < 9; i++) k.box(0.06, 1.35, 0.07, i % 3 === 0 ? "#b5633a" : "#a99285", [hx + 1.06, 1.09, hz - 0.74 + i * 0.185]);
  k.box(0.52, 0.95, 0.09, "#4c3428", [hx - 0.45, 1.09, hz + 0.88]);
  k.box(0.46, 0.4, 0.1, "#ffc062", [hx + 0.5, 1.62, hz + 0.88], [0, 0, 0], { glow: 2 });
  for (let i = 0; i < 8; i++) k.box(0.36, 0.08, 2.15, i % 2 ? "#b4603a" : "#9c4f31", [hx - 1.26 + i * 0.36, 2.44 + i * 0.075, hz], [0, 0, 0.2]);
  k.cyl(0.09, 0.09, 0.8, "#5a5552", [hx - 0.7, 2.5, hz - 0.4], 8);
  for (let i = 0; i < 6; i++) k.box(0.7, 0.06, 0.2, "#8c5a3a", [hx - 0.45, 0.8 - i * 0.16, hz + 1.2 + i * 0.17]);
  // furnace
  k.cyl(0.42, 0.62, 1.05, "#8d7f78", [-1.9, 0, 1.2], 9);
  k.cyl(0.22, 0.4, 0.5, "#786b65", [-1.9, 1.05, 1.2], 9);
  k.box(0.42, 0.36, 0.12, "#ff7a2f", [-1.72, 0.24, 1.72], [0, 0.35, 0], { glow: 3.4 });
  // barrels, planks, palms
  for (const [x, z, c] of [[2.35, -1.9, "#c43f2c"], [2.8, -1.6, "#3d7ea0"], [2.45, -1.3, "#c43f2c"]] as const) {
    k.cyl(0.23, 0.23, 0.62, c, [x, 0, z], 12);
    k.cyl(0.245, 0.245, 0.05, "#e9ded0", [x, 0.3, z], 12);
  }
  k.box(1.1, 0.5, 0.6, "#a06a40", [-0.6, 0, 2.5], [0, 0.4, 0]);
  k.box(0.5, 0.45, 0.5, "#b87f50", [-0.7, 0.5, 2.5], [0, 0.1, 0]);
  for (const [x, z, h] of [[3.7, 0.5, 2.3], [1.4, 3.9, 1.9], [-3.4, 2.3, 2.0]]) {
    for (let i = 0; i < 5; i++) k.cyl(0.075, 0.1, h / 5 + 0.03, "#8a5f3e", [x + i * i * 0.025, (h / 5) * i, z], 6);
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      k.add(new THREE.ConeGeometry(0.16, 1.05, 4), "#7e8f45", [x + 0.4 + Math.cos(a) * 0.45, h - 0.02, z + Math.sin(a) * 0.45], [Math.sin(a) * 1.95, 0, -Math.cos(a) * 1.95], [1, 1, 1]);
    }
  }
}

// Snowfield: listening dish, lit cabin, pines
function rustTwo(k: Kit) {
  k.slab("#f0f5fa", ["#c4d4e4", "#8fa6bf", "#667c98"], 5);
  k.ball(2, "#ffffff", [-2.7, -0.75, -2.3], [1.3, 0.75, 1.1], 2);
  k.ball(1.4, "#f7fafd", [2.6, -0.6, -2.9], [1.3, 0.8, 0.9], 2);
  k.ball(1.1, "#ffffff", [-3.0, -0.6, 2.4], [1.2, 0.8, 1], 2);
  k.add(new THREE.CylinderGeometry(1.35, 1.35, 0.06, 18), "#8cc4e0", [1.7, 0, 2.6], [0, 0, 0], [1.2, 1, 0.8], { rough: 0.08 });
  // lattice mast and dish
  const mx = -0.9, mz = -1.5, H = 5.2;
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) k.add(new THREE.CylinderGeometry(0.045, 0.06, H, 5), "#d9563c", [mx + a * 0.36, H / 2, mz + b * 0.36], [b * -0.075, 0, a * 0.075]);
  for (let i = 0; i < 8; i++) {
    const w = 1.05 - i * 0.085, y = 0.4 + i * 0.6;
    const c = i % 2 ? "#f3f3f3" : "#d9563c";
    for (const s of [-1, 1]) {
      k.box(w, 0.055, 0.055, c, [mx, y, mz + (s * w) / 2.2]);
      k.box(0.055, 0.055, w, c, [mx + (s * w) / 2.2, y, mz]);
      k.add(new THREE.BoxGeometry(Math.hypot(w, 0.6), 0.04, 0.04), c, [mx, y + 0.3, mz + (s * w) / 2.3], [0, 0, s * Math.atan2(0.6, w)]);
    }
  }
  k.box(0.8, 0.1, 0.8, "#59677c", [mx, H - 0.1, mz]);
  const dish = new THREE.SphereGeometry(1.05, 18, 6, 0, Math.PI * 2, 0, 0.95);
  k.add(dish, "#dfe7ef", [mx + 0.1, H + 0.15, mz + 0.05], [-2.0, 0, 0.5], [1, 0.7, 1]);
  const inner = dish.clone();
  inner.index!.array.reverse();
  k.add(inner, "#b9c8d8", [mx + 0.1, H + 0.16, mz + 0.06], [-2.0, 0, 0.5], [0.98, 0.69, 0.98]);
  k.cyl(0.03, 0.03, 0.9, "#59677c", [mx + 0.3, H + 0.1, mz + 0.5], 5, [0.9, 0, -0.3]);
  k.ball(0.11, "#ff5a45", [mx - 0.32, H + 0.16, mz - 0.32], [1, 1, 1], 1, { glow: 4 });
  // cabin
  const cx = 1.5, cz = -0.5;
  for (let i = 0; i < 6; i++) k.box(2.1, 0.2, 1.6, i % 2 ? "#7a4d36" : "#8a5a40", [cx, i * 0.2, cz]);
  for (const s of [-1, 1]) {
    k.add(new THREE.BoxGeometry(2.45, 0.1, 1.25), "#6b4331", [cx, 1.58, cz + s * 0.5], [s * 0.72, 0, 0]);
    k.add(new THREE.BoxGeometry(2.5, 0.16, 1.27), "#ffffff", [cx, 1.69, cz + s * 0.52], [s * 0.72, 0, 0]);
  }
  k.prism(0.78, 2.05, "#7a4d36", [cx, 1.42, cz], 0, [0.85, 1]);
  k.box(0.42, 0.42, 0.06, "#ffc25e", [cx + 0.5, 0.45, cz + 0.8], [0, 0, 0], { glow: 2.4 });
  k.box(0.06, 0.42, 0.42, "#ffc25e", [cx + 1.05, 0.45, cz], [0, 0, 0], { glow: 2.4 });
  k.box(0.42, 0.85, 0.06, "#3d2a22", [cx - 0.4, 0, cz + 0.8]);
  k.box(0.3, 0.9, 0.3, "#8593a5", [cx - 0.65, 1.7, cz - 0.35]);
  // supplies and pines
  k.box(0.7, 0.5, 0.55, "#4c6f8f", [0.1, 0, 1.2], [0, 0.4, 0]);
  k.box(0.72, 0.08, 0.57, "#ffffff", [0.1, 0.5, 1.2], [0, 0.4, 0]);
  k.box(0.5, 0.4, 0.5, "#c9793f", [-0.6, 0, 1.55], [0, 0.1, 0]);
  const pines = [[-3.6, -0.6, 2.4], [-2.9, 0.7, 1.7], [-3.7, 1.3, 2.0], [3.6, -0.9, 2.5], [3.3, 0.7, 1.6], [3.0, -2.4, 2.8], [0.7, -3.4, 2.6], [-1.9, 3.3, 1.8], [-0.4, 3.9, 1.4], [-2.9, -3.0, 2.3], [3.9, 1.6, 1.3]];
  for (const [x, z, h] of pines) k.pine(x, z, h, "#2f6a68", "#f7fbff");
}

// Forest outpost: watchtower, tent, parked helicopter
function wardogs(k: Kit) {
  k.slab("#8a9a4e", ["#7a6238", "#5f4a30", "#483828"], 5);
  k.add(new THREE.CylinderGeometry(1.75, 1.75, 0.06, 28), "#a9a594", [1.7, 0, 1.6]);
  k.add(new THREE.TorusGeometry(1.35, 0.05, 4, 32), "#f0ead2", [1.7, 0.03, 1.6], [Math.PI / 2, 0, 0], [1, 1, 0.3]);
  for (let i = 0; i < 7; i++) k.box(0.62, 0.03, 0.8, "#b39a6a", [0.0 - i * 0.55, 0, 1.6 + Math.sin(i * 0.7) * 0.5], [0, i * 0.3, 0]);
  k.ball(2, "#7b8c44", [-2.7, -0.9, -2.8], [1.25, 0.95, 1], 2);
  // tower
  const tx = -2.1, tz = -1.1;
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(0.07, 0.09, 3, "#6d4f33", [tx + a * 0.6, 0, tz + b * 0.6], 6);
  for (const y of [0.6, 1.8]) for (const s of [-1, 1]) {
    k.add(new THREE.BoxGeometry(1.65, 0.07, 0.07), "#7d5c3c", [tx, y + 0.35, tz + s * 0.62], [0, 0, 0.72 * s]);
    k.add(new THREE.BoxGeometry(0.07, 0.07, 1.65), "#7d5c3c", [tx + s * 0.62, y + 0.35, tz], [0.72 * s, 0, 0]);
  }
  k.box(1.8, 0.12, 1.8, "#8b6a45", [tx, 3, tz]);
  for (const s of [-1, 1]) { k.box(1.8, 0.5, 0.08, "#76583a", [tx, 3.12, tz + s * 0.86]); k.box(0.08, 0.5, 1.8, "#76583a", [tx + s * 0.86, 3.12, tz]); }
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.cyl(0.05, 0.05, 1.35, "#6d4f33", [tx + a * 0.8, 3.1, tz + b * 0.8], 5);
  k.add(new THREE.ConeGeometry(1.55, 0.75, 4), "#56612f", [tx, 4.8, tz], [0, Math.PI / 4, 0]);
  k.ball(0.15, "#ffe2a0", [tx, 4.2, tz], [1, 1, 1], 1, { glow: 3.5 });
  // helicopter
  const hx = 1.7, hz = 1.55, hc = "#5b6b45", hd = "#465437";
  k.ball(0.62, hc, [hx, 0.92, hz], [1.35, 0.95, 0.9], 2);
  k.ball(0.5, "#bfe0e4", [hx + 0.45, 0.98, hz], [0.95, 0.8, 0.88], 2, { rough: 0.1 });
  k.add(new THREE.CylinderGeometry(0.08, 0.22, 1.7, 8), hc, [hx - 1.45, 1.08, hz], [0, 0, Math.PI / 2 - 0.05]);
  k.box(0.32, 0.62, 0.07, hd, [hx - 2.25, 1.02, hz], [0, 0, 0.35]);
  k.box(0.1, 0.05, 0.75, hd, [hx - 2.0, 1.1, hz]);
  k.cyl(0.06, 0.06, 0.3, "#2e3326", [hx, 1.45, hz], 6);
  k.box(4.1, 0.035, 0.15, "#2e3326", [hx, 1.75, hz], [0, 0.6, 0]);
  k.box(4.1, 0.035, 0.15, "#2e3326", [hx, 1.75, hz], [0, 0.6 + Math.PI / 2, 0]);
  for (const s of [-1, 1]) {
    k.box(1.6, 0.05, 0.07, "#2e3326", [hx + 0.05, 0.1, hz + s * 0.48]);
    for (const a of [-0.4, 0.45]) k.cyl(0.03, 0.03, 0.42, "#2e3326", [hx + a, 0.12, hz + s * 0.42], 5);
  }
  // tent, sandbags, crates
  k.prism(0.95, 2.1, "#b3a35f", [1.6, 0.48, -1.9], -0.95);
  k.prism(0.6, 2.13, "#ffcf7a", [1.6, 0.3, -1.9], -0.95, [1, 0.8], { glow: 1.2 });
  for (let row = 0; row < 3; row++)
    for (let i = 0; i < 8 - row; i++) {
      const a = 2.35 + (i + row * 0.5) * 0.17;
      k.ball(0.2, "#c8b27e", [-1.0 + Math.cos(a) * 2.3, 0.1 + row * 0.19, 1.8 + Math.sin(a) * 1.7], [1.35, 0.62, 0.9]);
    }
  k.box(0.6, 0.45, 0.5, "#7d6a3d", [-0.1, 0, -1.4], [0, 0.3, 0]);
  k.box(0.5, 0.4, 0.5, "#91794a", [0.4, 0, -0.9], [0, 0.8, 0]);
  k.box(0.42, 0.35, 0.42, "#7d6a3d", [-0.08, 0.45, -1.4], [0, 0.1, 0]);
  const trees = [[-3.9, 0.3, 2.3], [-3.6, 1.6, 1.7], [-0.6, -3.5, 2.7], [0.5, -3.9, 2.1], [3.5, -1.6, 2.5], [3.9, -0.5, 1.8], [3.0, -3.0, 2.8], [-3.9, -2.0, 2.0], [-1.7, -3.7, 2.4], [-2.2, 3.6, 1.7], [-0.5, 4.2, 1.3]];
  trees.forEach(([x, z, h], i) => k.pine(x, z, h, i % 3 ? "#44683c" : "#577c42"));
}

// Bright floating island: round trees, striped tent-house, small islets
function fortnite(k: Kit) {
  k.slab("#7fd35c", ["#e2a45e"], 4.6, 36, 0.86);
  k.rock(2.9, "#b87849", [0, -2.05, 0], [1.2, 0.62, 1.2]);
  k.rock(1.6, "#99603c", [0.2, -2.9, 0.1], [1.1, 0.8, 1.1]);
  for (let i = 0; i < 11; i++) k.add(new THREE.CylinderGeometry(0.42, 0.42, 0.05, 12), "#f8dc9b", [1.5 + Math.sin(i * 0.55) * 1.0 - i * 0.1, 0.02, 3.9 - i * 0.5], [0, 0, 0]);
  k.add(new THREE.CylinderGeometry(1.05, 1.05, 0.05, 22), "#4fc3f2", [2.7, 0.02, 0.9], [0, 0, 0], [1.1, 1, 0.85], { rough: 0.1 });
  k.ball(2, "#6cc74e", [-2.3, -0.65, -2.2], [1.05, 0.95, 0.95], 2);
  // house
  const hx = 0.3, hz = -1.7;
  k.box(2, 1.5, 1.7, "#fff2d6", [hx, 0, hz]);
  k.box(1.0, 1.1, 1.3, "#ff8fa8", [hx + 1.4, 0, hz + 0.1]);
  k.add(new THREE.ConeGeometry(1.75, 1.35, 4), "#7a53e6", [hx, 2.15, hz], [0, Math.PI / 4, 0]);
  k.add(new THREE.ConeGeometry(1.0, 0.7, 4), "#ffb52e", [hx + 1.4, 1.45, hz + 0.1], [0, Math.PI / 4, 0]);
  k.box(0.46, 0.85, 0.07, "#22a6b8", [hx - 0.1, 0, hz + 0.86]);
  for (const x of [-0.7, 0.55]) k.box(0.36, 0.4, 0.07, "#ffe18a", [hx + x, 0.72, hz + 0.86], [0, 0, 0], { glow: 2 });
  k.box(0.4, 0.4, 0.07, "#ffe18a", [hx + 1.45, 0.45, hz + 0.76], [0, 0, 0], { glow: 2 });
  k.cyl(0.04, 0.04, 1.2, "#ffffff", [hx, 2.7, hz], 6);
  k.box(0.6, 0.34, 0.04, "#ff4f6d", [hx + 0.32, 3.5, hz]);
  // round trees
  const col = ["#3fb46a", "#ff9e3d", "#58c878", "#f56fa1"];
  [[-3.2, 0.2, 1.1], [-2.3, 1.5, 0.8], [-3.0, 2.2, 0.65], [2.9, -1.9, 1.0], [3.6, -0.7, 0.7], [-1.6, -3.4, 0.9], [2.0, -3.4, 0.85], [-0.9, 3.4, 0.6]].forEach(([x, z, s], i) => {
    k.cyl(0.1 * s + 0.03, 0.15 * s + 0.03, 1.1 * s, "#a5693f", [x, 0, z], 7);
    k.ball(0.78 * s, col[i % 4], [x, 1.5 * s, z], [1, 1, 1], 2);
    k.ball(0.5 * s, col[i % 4], [x + 0.42 * s, 1.95 * s, z + 0.12], [1, 1, 1], 2);
  });
  // parasol by the pond
  k.cyl(0.04, 0.04, 1.25, "#ffffff", [2.2, 0, 2.15], 6, [0, 0, 0.12]);
  for (let i = 0; i < 8; i++) k.add(new THREE.ConeGeometry(0.75, 0.42, 3, 1, false, (i / 8) * Math.PI * 2, Math.PI / 4), i % 2 ? "#ffffff" : "#ff4f6d", [2.12, 1.38, 2.15], [0, 0, 0.12]);
  k.box(0.9, 0.12, 0.4, "#22a6b8", [2.9, 0.05, 2.35], [0, 0.6, 0]);
  // islets
  for (const [x, y, z, s] of [[-4.7, 2.7, -1.8, 0.62], [4.7, 3.2, -2.2, 0.75], [-3.7, 4.6, -3.6, 0.42]]) {
    k.cyl(s * 1.1, s, 0.2, "#7fd35c", [x, y, z], 12);
    k.rock(s * 0.95, "#b87849", [x, y - s * 0.62, z], [1, 0.8, 1]);
    k.cyl(0.05, 0.07, s, "#a5693f", [x, y + 0.2, z], 6);
    k.ball(s * 0.62, "#ff9e3d", [x, y + s * 1.6, z], [1, 1, 1], 2);
  }
}

// Rocky point with a lighthouse: the one product that is not tied to a game
function reported(k: Kit) {
  k.add(new THREE.CylinderGeometry(5, 4.85, 0.95, 48), "#2b8f9c", [0, -0.62, 0], [0, 0, 0], 1, { rough: 0.18 });
  k.add(new THREE.CylinderGeometry(4.85, 4.6, 0.5, 48), "#1c5f73", [0, -1.34, 0]);
  for (const [r, y] of [[2.9, -0.13], [3.6, -0.14]]) k.add(new THREE.TorusGeometry(r, 0.045, 4, 44), "#d8f2ee", [-0.2, y, -0.2], [Math.PI / 2, 0, 0], [1.05, 0.95, 0.4]);
  k.rock(2.5, "#6f7682", [-0.3, -0.35, -0.3], [1.0, 0.55, 0.92]);
  k.rock(1.6, "#868d98", [-0.9, 0.1, -0.7], [1.1, 0.72, 1.1]);
  k.rock(0.8, "#5d6470", [1.9, -0.2, 0.9], [1, 0.8, 1]);
  k.rock(0.55, "#6f7682", [3.0, -0.2, -1.6]);
  k.rock(0.45, "#868d98", [-3.1, -0.2, 1.9]);
  k.ball(1.2, "#7ea35c", [-0.8, 0.72, -0.6], [1.15, 0.5, 1.1], 2);
  const x = -0.8, z = -0.7, base = 1.15;
  k.cyl(1.0, 1.1, 0.25, "#d9d4c8", [x, base, z], 18);
  for (let i = 0; i < 6; i++) k.cyl(0.78 - (i + 1) * 0.055, 0.78 - i * 0.055, 0.68, i % 2 ? "#e2593f" : "#fbf5ea", [x, base + 0.25 + i * 0.68, z], 18);
  const t = base + 0.25 + 6 * 0.68;
  k.cyl(0.75, 0.62, 0.14, "#2f3b4d", [x, t, z], 18);
  k.add(new THREE.TorusGeometry(0.7, 0.025, 4, 20), "#2f3b4d", [x, t + 0.42, z], [Math.PI / 2, 0, 0]);
  for (let i = 0; i < 10; i++) k.cyl(0.02, 0.02, 0.3, "#2f3b4d", [x + Math.cos(i * 0.628) * 0.7, t + 0.13, z + Math.sin(i * 0.628) * 0.7], 4);
  k.cyl(0.33, 0.33, 0.62, "#ffe08a", [x, t + 0.14, z], 12, [0, 0, 0], { glow: 4 });
  for (let i = 0; i < 6; i++) k.cyl(0.025, 0.025, 0.62, "#2f3b4d", [x + Math.cos(i * 1.047) * 0.38, t + 0.14, z + Math.sin(i * 1.047) * 0.38], 4);
  k.cyl(0.05, 0.55, 0.42, "#e2593f", [x, t + 0.76, z], 14);
  for (const y of [1.0, 2.4]) k.box(0.22, 0.34, 0.1, "#ffd57d", [x + 0.12, base + y, z + 0.66 - y * 0.05], [0, 0.2, 0], { glow: 2 });
  k.box(0.36, 0.62, 0.1, "#2f3b4d", [x + 0.15, base + 0.25, z + 0.74], [0, 0.2, 0]);
  // keeper's house
  k.box(1.25, 0.75, 0.95, "#fbf5ea", [0.75, 0.62, -0.35], [0, -0.3, 0]);
  k.prism(0.62, 1.45, "#3f5d78", [0.75, 1.66, -0.35], -0.3, [0.85, 1.06]);
  k.box(0.28, 0.28, 0.06, "#ffd57d", [0.75, 0.9, 0.16], [0, -0.3, 0], { glow: 2.2 });
  // jetty and boat
  for (let i = 0; i < 8; i++) k.box(0.62, 0.07, 0.22, "#a57a52", [0.55, 0.12, 1.7 + i * 0.27]);
  for (const jz of [2.2, 3.0, 3.6]) for (const s of [-0.28, 0.28]) k.cyl(0.05, 0.05, 0.7, "#6d4f33", [0.55 + s, -0.4, jz], 5);
  k.add(new THREE.SphereGeometry(0.62, 10, 5, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), "#e2593f", [1.75, 0.12, 2.9], [0, 0.3, 0], [0.62, 0.62, 1.45]);
  k.box(0.6, 0.05, 0.2, "#a57a52", [1.75, 0.03, 2.9], [0, 0.3, 0]);
}

const SCENES: Record<string, [number, (k: Kit) => void]> = {
  "rob-run": [11, robRun],
  "rust-one": [29, rustOne],
  "rust-two": [47, rustTwo],
  wardogs: [83, wardogs],
  fortnite: [101, fortnite],
  reported: [131, reported],
};

export function buildDiorama(slug: string) {
  const [seed, fn] = SCENES[slug];
  const k = new Kit(seed);
  fn(k);
  return k.build();
}

type Light = { sun: V3; color: string; power: number; sky: string; ground: string; fill: number; glow: number };
// One lighting state per key length, dawn to night
export const LIGHT: Light[] = [
  { sun: [-9, 4, 8], color: "#ffc6a0", power: 3.0, sky: "#ffe1d2", ground: "#a07a86", fill: 1.35, glow: 0.35 },
  { sun: [-6, 9, 8], color: "#fff0d2", power: 3.3, sky: "#e4f4ff", ground: "#9a9484", fill: 1.35, glow: 0.05 },
  { sun: [3, 13, 6], color: "#ffffff", power: 3.5, sky: "#dff1ff", ground: "#a39a86", fill: 1.5, glow: 0 },
  { sun: [10, 4.2, 5], color: "#ffb37c", power: 3.4, sky: "#cdb6e6", ground: "#8a4d57", fill: 1.35, glow: 0.8 },
  { sun: [6, 9, 5], color: "#a9bcff", power: 1.7, sky: "#7c8fd6", ground: "#3a3f70", fill: 1.5, glow: 1.35 },
];

export function createStage(canvas: HTMLCanvasElement, opts: { preserve?: boolean } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: opts.preserve });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(24, 1, 1, 80);
  const sun = new THREE.DirectionalLight();
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.5, far: 40 });
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 3;
  const hemi = new THREE.HemisphereLight();
  scene.add(sun, hemi);
  const pivot = new THREE.Group();
  scene.add(pivot);
  const cache = new Map<string, ReturnType<typeof buildDiorama>>();
  let current: ReturnType<typeof buildDiorama> | null = null;

  const a = new THREE.Color(), b = new THREE.Color();
  const mix = (x: number, y: number, t: number) => x + (y - x) * t;
  return {
    renderer,
    pivot,
    show(slug: string) {
      if (!cache.has(slug)) cache.set(slug, buildDiorama(slug));
      if (current) pivot.remove(current.group);
      current = cache.get(slug)!;
      pivot.add(current.group);
    },
    light(t: number) {
      const i = Math.min(Math.floor(t), LIGHT.length - 2), f = t - i;
      const p = LIGHT[i], q = LIGHT[i + 1];
      sun.position.set(mix(p.sun[0], q.sun[0], f), mix(p.sun[1], q.sun[1], f), mix(p.sun[2], q.sun[2], f));
      sun.color.copy(a.set(p.color).lerp(b.set(q.color), f));
      sun.intensity = mix(p.power, q.power, f);
      hemi.color.copy(a.set(p.sky).lerp(b.set(q.sky), f));
      hemi.groundColor.copy(a.set(p.ground).lerp(b.set(q.ground), f));
      hemi.intensity = mix(p.fill, q.fill, f);
      const g = mix(p.glow, q.glow, f);
      current?.glow.forEach(({ mat, k }) => (mat.emissiveIntensity = g * k * 0.3));
    },
    size(w: number, h: number, dpr: number) {
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const d = 28 * Math.max(1, 1.16 / camera.aspect);
      camera.position.set(0.52 * d, 0.42 * d, 0.76 * d);
      camera.lookAt(0, 1.7, 0);
      camera.updateProjectionMatrix();
    },
    draw() {
      renderer.render(scene, camera);
    },
    dispose() {
      cache.forEach(({ group }) => group.traverse((o) => {
        if (o instanceof THREE.Mesh) { o.geometry.dispose(); (o.material as THREE.Material).dispose(); }
      }));
      renderer.dispose();
    },
  };
}

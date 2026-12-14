// A real, printable parametric vase: the same math draws the "idea" (wireframe) and the "object" (printed layers).
const TAU = Math.PI * 2;

// Side profile of the vase (height 0..1 -> radius): foot, round belly, slim neck, flared lip.
const PROF = [[0, 0.4], [0.1, 0.5], [0.32, 0.62], [0.55, 0.55], [0.78, 0.34], [0.9, 0.31], [1, 0.4]];
function profile(v) {
  let i = 0;
  while (i < PROF.length - 2 && v > PROF[i + 1][0]) i++;
  const p0 = PROF[Math.max(0, i - 1)][1], p1 = PROF[i][1], p2 = PROF[i + 1][1], p3 = PROF[Math.min(PROF.length - 1, i + 2)][1];
  const t = (v - PROF[i][0]) / (PROF[i + 1][0] - PROF[i][0]), t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3);
}

export function vaseRings(twist = 1, NZ = 44, NT = 96) {
  const rings = [];
  for (let j = 0; j <= NZ; j++) {
    const v = j / NZ, y = v * 2 - 1, prof = profile(v);
    const ring = [];
    for (let i = 0; i < NT; i++) {
      const th = (i / NT) * TAU;
      const r = prof * (1 + 0.085 * Math.sin(7 * th + twist * v * TAU));
      ring.push([r * Math.cos(th), y, r * Math.sin(th), th]);
    }
    rings.push(ring);
  }
  return rings;
}

function makeProj(rot, cx, cy, s, tilt = 0.34) {
  const cr = Math.cos(rot), sr = Math.sin(rot), ct = Math.cos(tilt), st = Math.sin(tilt);
  return (p) => {
    const X = p[0] * cr - p[2] * sr, Z = p[0] * sr + p[2] * cr;
    const Y = p[1] * ct - Z * st, Zt = p[1] * st + Z * ct;
    const f = 3.4 / (3.4 + Zt);
    return [cx + X * s * f, cy - Y * s * f, Zt, X, Z];
  };
}

// Wireframe "idea": glowing traces with solder-pad nodes.
export function drawWire(ctx, w, h, rings, rot, opt = {}) {
  const s = opt.scale ?? Math.min(w, h) * 0.36, cx = opt.cx ?? w / 2, cy = opt.cy ?? h * 0.52;
  const P = makeProj(rot, cx, cy, s);
  const pts = rings.map((r) => r.map(P));
  const NT = rings[0].length, lw = Math.max(1, s / 260);
  const back = new Path2D(), front = new Path2D(), nodes = new Path2D();
  const seg = (a, b, path) => { path.moveTo(a[0], a[1]); path.lineTo(b[0], b[1]); };
  for (let j = 0; j < pts.length; j += 2) for (let i = 0; i < NT; i++) {
    const a = pts[j][i], b = pts[j][(i + 1) % NT];
    seg(a, b, a[2] + b[2] > 0 ? back : front);
  }
  for (let i = 0; i < NT; i += 6) for (let j = 0; j < pts.length - 1; j++) {
    const a = pts[j][i], b = pts[j + 1][i];
    seg(a, b, a[2] + b[2] > 0 ? back : front);
    if (j % 6 === 0 && a[2] < 0) { nodes.moveTo(a[0] + lw * 2.2, a[1]); nodes.arc(a[0], a[1], lw * 2.2, 0, TAU); }
  }
  ctx.save();
  ctx.lineCap = "round";
  ctx.globalCompositeOperation = "lighter";
  ctx.strokeStyle = "rgba(43,179,192,0.10)"; ctx.lineWidth = lw * 1.2; ctx.stroke(back);
  ctx.strokeStyle = "rgba(63,111,224,0.20)"; ctx.lineWidth = lw * 5; ctx.stroke(front);
  ctx.strokeStyle = "rgba(43,179,192,0.85)"; ctx.lineWidth = lw * 1.3; ctx.stroke(front);
  ctx.fillStyle = "rgba(232,176,75,0.9)"; ctx.fill(nodes);
  ctx.restore();
  return { cx, cy, s };
}

// Printed "object": front-facing segments of each layer, shaded, with visible layer lines.
const RAMP = [
  [70, 34, 22], [112, 58, 30], [160, 92, 40], [206, 132, 52], [232, 176, 75], [246, 214, 150], [255, 244, 222],
];
function ramp(t) {
  const x = Math.min(0.999, Math.max(0, t)) * (RAMP.length - 1), i = Math.floor(x), f = x - i;
  const a = RAMP[i], b = RAMP[i + 1];
  return `rgb(${(a[0] + (b[0] - a[0]) * f) | 0},${(a[1] + (b[1] - a[1]) * f) | 0},${(a[2] + (b[2] - a[2]) * f) | 0})`;
}
const BUCKETS = 28, COLORS = Array.from({ length: BUCKETS }, (_, k) => ramp(k / (BUCKETS - 1)));

export function drawPrinted(ctx, w, h, rings, rot, opt = {}) {
  const s = opt.scale ?? Math.min(w, h) * 0.36, cx = opt.cx ?? w / 2, cy = opt.cy ?? h * 0.52;
  const P = makeProj(rot, cx, cy, s);
  const NT = rings[0].length, NZ = rings.length - 1;
  const layerPx = (s * 2 * Math.cos(0.34)) / NZ;
  const L = [-0.55, 0.35, -0.75], Ln = Math.hypot(...L), cr = Math.cos(rot), sr = Math.sin(rot);
  // soft floor shadow
  ctx.save();
  const sh = ctx.createRadialGradient(cx, cy + s * 0.98, 1, cx, cy + s * 0.98, s * 0.75);
  sh.addColorStop(0, "rgba(0,0,0,0.55)"); sh.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sh; ctx.beginPath(); ctx.ellipse(cx, cy + s * 0.98, s * 0.75, s * 0.18, 0, 0, TAU); ctx.fill();
  const top = rings[NZ].map(P), hole = new Path2D();
  top.forEach((q, i) => (i ? hole.lineTo(q[0], q[1]) : hole.moveTo(q[0], q[1])));
  hole.closePath();
  const paths = Array.from({ length: BUCKETS }, () => new Path2D());
  for (let j = 0; j <= NZ; j++) {
    const ring = rings[j], pr = ring.map(P);
    for (let i = 0; i < NT; i++) {
      const th = ring[i][3] + Math.PI / NT;
      const nx = Math.cos(th) * cr - Math.sin(th) * sr, nz = Math.cos(th) * sr + Math.sin(th) * cr;
      if (nz > 0.18) continue;
      const lam = Math.max(0, (nx * L[0] + 0.1 * L[1] + nz * L[2]) / Ln);
      const spec = Math.pow(Math.max(0, lam), 18) * 0.5;
      const ridge = 0.06 * Math.sin(7 * ring[i][3] + (j / NZ) * TAU);
      const k = Math.round(Math.min(1, 0.16 + lam * 0.62 + spec + ridge) * (BUCKETS - 1));
      const a = pr[i], b = pr[(i + 1) % NT];
      paths[k].moveTo(a[0], a[1]); paths[k].lineTo(b[0], b[1]);
    }
  }
  ctx.lineCap = "butt";
  ctx.lineWidth = layerPx * 0.82;
  for (let k = 0; k < BUCKETS; k++) { ctx.strokeStyle = COLORS[k]; ctx.stroke(paths[k]); }
  // the opening, drawn last so it covers the neck: the far inside wall catches a little light
  let y0 = Infinity, y1 = -Infinity;
  for (const q of top) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); }
  const inside = ctx.createLinearGradient(0, y0, 0, y1);
  inside.addColorStop(0, "#5a3417"); inside.addColorStop(0.45, "#24150a"); inside.addColorStop(1, "#0b0704");
  ctx.fillStyle = inside; ctx.fill(hole);
  // the lip: one bright ring all the way round
  ctx.lineWidth = layerPx * 0.9; ctx.strokeStyle = COLORS[BUCKETS - 6]; ctx.stroke(hole);
  ctx.restore();
  return { cx, cy, s };
}

// The hero is one big lenticular print: idea (wireframe) <-> object (printed), chosen by viewing "angle".
import { vaseRings, drawWire, drawPrinted } from "./vase.js";

const cvs = document.getElementById("lenti");
const stage = document.querySelector(".hero");
const tag = document.getElementById("lenti-state");
const tiltBtn = document.getElementById("tilt-on");
if (cvs) start();

function start() {
  const ctx = cvs.getContext("2d");
  const A = document.createElement("canvas"), B = document.createElement("canvas"), R = document.createElement("canvas");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rings = vaseRings(1.15);
  let W = 0, H = 0, dpr = 1, rot = 0.6, flip = 0, target = 0, lastInput = -1e9, visible = true, raf = 0, shown = "";
  const traces = [];

  function size() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const r = cvs.getBoundingClientRect();
    W = Math.max(2, Math.round(r.width * dpr)); H = Math.max(2, Math.round(r.height * dpr));
    for (const c of [cvs, A, B]) { c.width = W; c.height = H; }
    makeTraces();
  }

  // Circuit traces behind the idea side: right-angle runs ending in pads, made once per size.
  function makeTraces() {
    traces.length = 0;
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const step = 28 * dpr;
    for (let k = 0; k < 26; k++) {
      let x = Math.round((rnd() * W) / step) * step, y = Math.round((rnd() * H) / step) * step;
      const pts = [[x, y]];
      for (let n = 0; n < 4; n++) {
        const len = (1 + Math.floor(rnd() * 5)) * step;
        if (n % 2 === 0) x += rnd() < 0.5 ? -len : len; else y += rnd() < 0.5 ? -len : len;
        pts.push([x, y]);
      }
      traces.push(pts);
    }
  }

  function vaseOpts() {
    const wide = W > H * 1.15;
    return wide ? { cx: W * 0.68, cy: H * 0.53, scale: Math.min(H * 0.3, W * 0.2) }
                : { cx: W * 0.5, cy: H * 0.29, scale: Math.min(H * 0.17, W * 0.36) };
  }

  function paintIdea() {
    const c = A.getContext("2d");
    c.fillStyle = "#0E1220"; c.fillRect(0, 0, W, H);
    c.save(); c.strokeStyle = "rgba(63,111,224,0.16)"; c.lineWidth = 1.4 * dpr; c.fillStyle = "rgba(63,111,224,0.32)";
    for (const t of traces) {
      c.beginPath(); c.moveTo(t[0][0], t[0][1]); for (const p of t) c.lineTo(p[0], p[1]); c.stroke();
      const e = t[t.length - 1]; c.beginPath(); c.arc(e[0], e[1], 3 * dpr, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    drawWire(c, W, H, rings, rot, vaseOpts());
  }

  function paintObject() {
    const c = B.getContext("2d");
    const g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#1A2033"); g.addColorStop(1, "#0E1220");
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    const o = vaseOpts();
    const glow = c.createRadialGradient(o.cx, o.cy, 1, o.cx, o.cy, o.scale * 1.9);
    glow.addColorStop(0, "rgba(232,176,75,0.16)"); glow.addColorStop(1, "rgba(232,176,75,0)");
    c.fillStyle = glow; c.fillRect(0, 0, W, H);
    drawPrinted(c, W, H, rings, rot, o);
  }

  // One lens ridge: dark edges, a bright band whose place in the ridge moves with the viewing angle.
  function ridgePattern(sw, f) {
    R.width = Math.max(2, Math.round(sw)); R.height = 1;
    const c = R.getContext("2d"), g = c.createLinearGradient(0, 0, R.width, 0);
    const hx = 0.18 + 0.64 * f;
    g.addColorStop(0, "rgba(0,0,0,0.42)");
    g.addColorStop(Math.max(0.01, hx - 0.16), "rgba(255,255,255,0)");
    g.addColorStop(hx, "rgba(220,226,234,0.16)");
    g.addColorStop(Math.min(0.99, hx + 0.16), "rgba(255,255,255,0)");
    g.addColorStop(1, "rgba(0,0,0,0.42)");
    c.fillStyle = g; c.fillRect(0, 0, R.width, 1);
    return ctx.createPattern(R, "repeat");
  }

  function frame(now) {
    raf = 0;
    if (!reduce && now - lastInput > 2600) target = 0.5 + 0.5 * Math.sin(now / 1900);
    flip += (target - flip) * (reduce ? 1 : 0.12);
    if (!reduce) rot += 0.0026;
    paintIdea(); paintObject();
    ctx.drawImage(A, 0, 0);
    const n = Math.max(24, Math.round(W / (12 * dpr))), sw = W / n;
    const band = 1 - Math.abs(2 * flip - 1);
    for (let i = 0; i < n; i++) {
      const jitter = 0.16 * band * Math.sin(i * 1.73 + 0.4);
      const a = Math.min(1, Math.max(0, (flip + jitter - 0.38) / 0.24));
      if (a <= 0) continue;
      ctx.globalAlpha = a;
      const x = Math.floor(i * sw), wd = Math.ceil(sw) + 1;
      ctx.drawImage(B, x, 0, wd, H, x, 0, wd, H);
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = ridgePattern(sw, flip); ctx.fillRect(0, 0, W, H);
    const sheen = ctx.createLinearGradient(W * (flip - 0.5), 0, W * (flip + 0.6), H);
    for (const [o, col] of [[0, "rgba(232,176,75,0)"], [0.3, "rgba(232,176,75,0.07)"], [0.5, "rgba(122,79,214,0.08)"], [0.7, "rgba(43,179,192,0.07)"], [1, "rgba(43,179,192,0)"]]) sheen.addColorStop(o, col);
    ctx.fillStyle = sheen; ctx.fillRect(0, 0, W, H);
    const state = flip > 0.5 ? "object" : "idea";
    if (state !== shown && tag) {
      shown = state;
      tag.textContent = state === "idea" ? "Idea: a file on our AI computers" : "Object: printed in silk filament";
      tag.dataset.state = state;
    }
    if (visible && (!reduce || Math.abs(target - flip) > 0.002)) raf = requestAnimationFrame(frame);
  }
  const kick = () => { if (!raf && visible) raf = requestAnimationFrame(frame); };
  const setTarget = (v) => { target = Math.min(1, Math.max(0, v)); lastInput = performance.now(); kick(); };

  stage.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return;
    const r = cvs.getBoundingClientRect(); setTarget((e.clientX - r.left) / r.width);
  });
  stage.addEventListener("touchmove", (e) => {
    const r = cvs.getBoundingClientRect(), t = e.touches[0]; setTarget((t.clientX - r.left) / r.width);
  }, { passive: true });
  addEventListener("scroll", () => {
    const r = stage.getBoundingClientRect();
    if (r.bottom > 0 && r.top < innerHeight && performance.now() - lastInput > 600) setTarget(Math.min(1, Math.max(0, -r.top / (r.height * 0.55))));
  }, { passive: true });
  function onTilt(e) { if (e.gamma != null) setTarget(0.5 + e.gamma / 50); }
  if (tiltBtn) {
    const needsAsk = typeof DeviceOrientationEvent !== "undefined" && typeof DeviceOrientationEvent.requestPermission === "function";
    if (!("ondeviceorientation" in window)) tiltBtn.hidden = true;
    tiltBtn.addEventListener("click", async () => {
      try { if (needsAsk && (await DeviceOrientationEvent.requestPermission()) !== "granted") return; } catch { return; }
      addEventListener("deviceorientation", onTilt); tiltBtn.hidden = true;
    });
  }
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; kick(); }).observe(cvs);
  new ResizeObserver(() => { size(); kick(); }).observe(cvs);
  size(); kick();
}

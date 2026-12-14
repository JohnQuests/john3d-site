// Each tile has one thing to try. Every motion here answers a tap, a drag or a slider.
import { vaseRings, drawPrinted } from "./vase.js";

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = (s, r = document) => r.querySelector(s);

/* 3D prints: twist the vase */
(() => {
  const c = $("#t-vase"), slider = $("#t-twist"), out = $("#t-twist-out");
  if (!c) return;
  const ctx = c.getContext("2d");
  const draw = () => {
    const dpr = Math.min(2, devicePixelRatio || 1), r = c.getBoundingClientRect();
    c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
    ctx.clearRect(0, 0, c.width, c.height);
    const tw = +slider.value / 100;
    drawPrinted(ctx, c.width, c.height, vaseRings(tw, 40, 84), 0.5, { scale: c.height * 0.4, cy: c.height * 0.5 });
    out.textContent = tw < 0.3 ? "Straight" : tw < 1.2 ? "A gentle twist" : "Full spiral";
  };
  slider.addEventListener("input", draw);
  new ResizeObserver(draw).observe(c);
})();

/* Laser-cut wood: a new snowflake, cut while you watch */
(() => {
  const svg = $("#t-flake"), btn = $("#t-cut");
  if (!svg) return;
  let seed = 11;
  const rnd = () => ((seed = (seed * 48271) % 2147483647) / 2147483647);
  const make = () => {
    const arm = [];
    const R = 40, k = 3 + Math.floor(rnd() * 3);
    arm.push(`M0 0 L0 ${-R}`);
    for (let i = 1; i <= k; i++) {
      const t = (i / (k + 1)) * R * (0.85 + rnd() * 0.15), len = (R - t) * (0.35 + rnd() * 0.5);
      const a = (Math.PI / 3) * (0.8 + rnd() * 0.4);
      const dx = Math.sin(a) * len, dy = Math.cos(a) * len;
      arm.push(`M0 ${-t} l${dx.toFixed(1)} ${(-dy).toFixed(1)} M0 ${-t} l${(-dx).toFixed(1)} ${(-dy).toFixed(1)}`);
    }
    const d = arm.join(" ");
    let g = "";
    for (let s = 0; s < 6; s++) g += `<path d="${d}" transform="rotate(${s * 60})" pathLength="1"/>`;
    return g;
  };
  const cut = () => {
    seed = Math.floor(Math.random() * 1e6) + 1;
    const arms = make();
    svg.innerHTML =
      `<g class="flake" transform="translate(50 52)">` +
      `<g class="kerf">${arms}<circle r="7" pathLength="1"/></g>` +
      `<g class="wood">${arms}<circle r="7"/></g>` +
      `<circle class="hole" cy="-46" r="3"/></g>`;
    svg.classList.remove("cutting");
    void svg.getBoundingClientRect();
    if (!reduce) svg.classList.add("cutting");
  };
  btn.addEventListener("click", cut);
  cut();
  svg.classList.remove("cutting");
})();

/* Lenticular: drag across the card to change the season */
(() => {
  const c = $("#t-lenti"), card = c && c.closest(".lenti-card");
  if (!c) return;
  const ctx = c.getContext("2d");
  const scene = (winter) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300">
    <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1">${winter
      ? '<stop offset="0" stop-color="#1B2342"/><stop offset="1" stop-color="#3F4F7A"/>'
      : '<stop offset="0" stop-color="#5FA8D8"/><stop offset="1" stop-color="#BFE3F2"/>'}</linearGradient></defs>
    <rect width="400" height="300" fill="url(#s)"/>
    ${winter ? '<circle cx="320" cy="70" r="24" fill="#E9EEF7"/><circle cx="330" cy="62" r="22" fill="#1E2747"/>' : '<circle cx="320" cy="70" r="30" fill="#F7D46B"/>'}
    <rect y="232" width="400" height="68" fill="${winter ? "#EEF3FA" : "#6DAA4E"}"/>
    <path d="M196 236 L192 150 Q190 120 170 100 M193 160 Q215 135 236 120 M192 190 Q160 175 140 160 M194 130 Q205 105 222 92" stroke="#5B3A27" stroke-width="10" fill="none" stroke-linecap="round"/>
    ${winter
      ? '<path d="M170 96 q6 -6 12 0 M232 116 q6 -6 12 0 M136 156 q6 -6 12 0 M218 88 q6 -6 12 0" stroke="#F4F8FF" stroke-width="5" fill="none" stroke-linecap="round"/>' +
        Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97) % 400}" cy="${(i * 53) % 220}" r="${1.5 + (i % 3)}" fill="#fff" opacity="0.85"/>`).join("")
      : '<g fill="#3F8E3C"><circle cx="190" cy="98" r="52"/><circle cx="150" cy="128" r="38"/><circle cx="236" cy="122" r="40"/><circle cx="208" cy="70" r="34"/></g><g fill="#5DB34E"><circle cx="176" cy="86" r="22"/><circle cx="222" cy="104" r="18"/></g>'}
  </svg>`;
  const imgs = [false, true].map((w) => { const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(scene(w)); return im; });
  let f = 0, tgt = 0, raf = 0;
  const draw = () => {
    raf = 0;
    const dpr = Math.min(2, devicePixelRatio || 1), r = c.getBoundingClientRect();
    const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (c.width !== W) { c.width = W; c.height = H; }
    f += (tgt - f) * (reduce ? 1 : 0.2);
    ctx.drawImage(imgs[0], 0, 0, W, H);
    const n = 30, sw = W / n, band = 1 - Math.abs(2 * f - 1);
    for (let i = 0; i < n; i++) {
      const a = Math.min(1, Math.max(0, (f + 0.14 * band * Math.sin(i * 2.1) - 0.38) / 0.24));
      if (!a) continue;
      ctx.globalAlpha = a; const x = Math.floor(i * sw), w = Math.ceil(sw) + 1;
      ctx.drawImage(imgs[1], (x / W) * 400, 0, (w / W) * 400, 300, x, 0, w, H);
    }
    ctx.globalAlpha = 1;
    for (let i = 0; i < n; i++) {
      const g = ctx.createLinearGradient(i * sw, 0, (i + 1) * sw, 0);
      g.addColorStop(0, "rgba(0,0,0,0.22)"); g.addColorStop(0.2 + 0.6 * f, "rgba(255,255,255,0.12)"); g.addColorStop(1, "rgba(0,0,0,0.22)");
      ctx.fillStyle = g; ctx.fillRect(i * sw, 0, sw + 1, H);
    }
    if (Math.abs(tgt - f) > 0.002) raf = requestAnimationFrame(draw);
  };
  const say = () => { card.setAttribute("aria-valuenow", Math.round(tgt * 100)); card.setAttribute("aria-valuetext", tgt > 0.5 ? "Winter" : "Summer"); };
  const go = () => { say(); if (!raf) raf = requestAnimationFrame(draw); };
  const at = (x) => { const r = c.getBoundingClientRect(); tgt = Math.min(1, Math.max(0, (x - r.left) / r.width)); go(); };
  card.addEventListener("pointermove", (e) => at(e.clientX));
  card.addEventListener("pointerdown", (e) => at(e.clientX));
  card.addEventListener("keydown", (e) => { if (e.key === "ArrowRight") { tgt = 1; go(); } if (e.key === "ArrowLeft") { tgt = 0; go(); } });
  Promise.all(imgs.map((im) => im.decode().catch(() => {}))).then(go);
  new ResizeObserver(go).observe(c);
})();

/* Glow in the dark: lights off */
(() => {
  const btn = $("#t-lights"), tile = btn && btn.closest(".tile");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const off = tile.classList.toggle("lights-off");
    btn.textContent = off ? "Lights on" : "Lights off";
    btn.setAttribute("aria-pressed", String(off));
  });
})();

/* Prints on metal: the shine follows you */
(() => {
  const plate = $(".plate");
  if (!plate) return;
  plate.addEventListener("pointermove", (e) => {
    const r = plate.getBoundingClientRect();
    plate.style.setProperty("--mx", ((e.clientX - r.left) / r.width).toFixed(3));
    plate.style.setProperty("--my", ((e.clientY - r.top) / r.height).toFixed(3));
  });
})();

/* Embroidery: stitch it */
(() => {
  const btn = $("#t-stitch"), svg = $("#t-patch");
  if (!btn) return;
  const ring = [], sun = [], hills = [];
  for (let i = 0; i < 90; i++) {
    const a = (i / 90) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    ring.push(`<line x1="${(50 + c * 38).toFixed(1)}" y1="${(50 + s * 38).toFixed(1)}" x2="${(50 + c * 45).toFixed(1)}" y2="${(50 + s * 45).toFixed(1)}" style="--i:${i}"/>`);
  }
  for (let i = 0; i < 24; i++) sun.push(`<line x1="${38 + i}" y1="${44 - Math.sqrt(Math.max(0, 144 - (i - 12) ** 2)).toFixed(1)}" x2="${38 + i}" y2="44" style="--i:${i + 90}"/>`);
  for (let i = 0; i < 56; i++) { const x = 22 + i, y = 60 - 9 * Math.sin((i / 56) * Math.PI * 2.2) * 0.8; hills.push(`<line x1="${x}" y1="${y.toFixed(1)}" x2="${x}" y2="76" style="--i:${i + 114}"/>`); }
  svg.innerHTML = `<circle cx="50" cy="50" r="46" class="twill"/><g class="sat ring">${ring.join("")}</g><g class="sat sun">${sun.join("")}</g><g class="sat hill">${hills.join("")}</g>`;
  btn.addEventListener("click", () => {
    svg.classList.remove("stitched"); void svg.getBoundingClientRect();
    svg.classList.add("stitched", reduce ? "instant" : "anim");
  });
})();

/* Concept renders: tap one to see it big */
(() => {
  const dlg = $("#viewer"), grid = $("#concept-grid");
  if (!dlg || !grid) return;
  const img = $("img", dlg), cap = $("figcaption", dlg);
  grid.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-full]");
    if (!b) return;
    img.src = b.dataset.full; img.alt = b.querySelector("img").alt;
    cap.innerHTML = b.parentElement.querySelector("figcaption").innerHTML;
    dlg.showModal();
  });
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest(".close")) dlg.close(); });
})();

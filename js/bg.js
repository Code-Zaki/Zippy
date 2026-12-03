// Latar bergerak berbasis canvas: 8 bentuk, kecerahan & kecepatan bisa diatur.
export const PRESETS = ["stars", "waves", "bubbles", "particles", "sakura", "rain", "snow", "fireflies"];

const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function rgba(hex, a) {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${clamp(a, 0, 1)})`;
}

let canvas, ctx, w = 0, h = 0, dpr = 1, raf = 0, last = 0, clock = 0, parts = [];
let color = "#1a1917";
const cfg = { on: false, preset: "stars", bright: 1, speed: 1 };

const COUNT = {
  stars: () => clamp(Math.round((w * h) / 14000), 28, 70),
  waves: () => 0,
  bubbles: () => 18,
  particles: () => 14,
  sakura: () => 28,
  rain: () => 80,
  snow: () => 70,
  fireflies: () => 24,
};

const MAKE = {
  stars: () => ({ x: rnd(0, w), y: rnd(0, h), vx: rnd(-14, 14), vy: rnd(-14, 14), r: rnd(1.6, 3.2) }),
  waves: () => ({}),
  bubbles: () => ({ x: rnd(0, w), y: rnd(0, h), r: rnd(6, 34), vy: rnd(18, 50), ph: rnd(0, 6.28), sw: rnd(0.5, 1.4) }),
  particles: () => ({ x: rnd(0, w), y: rnd(0, h), r: rnd(30, 90), vx: rnd(-10, 10), vy: rnd(-10, 10), a: rnd(0.3, 1) }),
  sakura: () => ({ x: rnd(0, w), y: rnd(-h, h), s: rnd(5, 11), vy: rnd(28, 60), ph: rnd(0, 6.28), sw: rnd(0.6, 1.6), rot: rnd(0, 6.28), vr: rnd(-1.5, 1.5), a: rnd(0.55, 0.95) }),
  rain: () => ({ x: rnd(0, w), y: rnd(-h, h), len: rnd(14, 40), vy: rnd(520, 900), a: rnd(0.35, 0.8) }),
  snow: () => ({ x: rnd(0, w), y: rnd(-h, h), r: rnd(1.5, 4), vy: rnd(20, 55), ph: rnd(0, 6.28), sw: rnd(0.4, 1.2) }),
  fireflies: () => ({ x: rnd(0, w), y: rnd(0, h), ang: rnd(0, 6.28), v: rnd(10, 28), r: rnd(2, 5), ph: rnd(0, 6.28), pf: rnd(0.8, 2) }),
};

function build() {
  parts = Array.from({ length: COUNT[cfg.preset]() }, MAKE[cfg.preset]);
}

const DRAW = {
  stars(dt) {
    const b = cfg.bright;
    for (const p of parts) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < 0 || p.x > w) { p.vx *= -1; p.x = clamp(p.x, 0, w); }
      if (p.y < 0 || p.y > h) { p.vy *= -1; p.y = clamp(p.y, 0, h); }
    }
    const D = 130;
    ctx.lineWidth = 1;
    for (let i = 0; i < parts.length; i++) {
      for (let j = i + 1; j < parts.length; j++) {
        const dx = parts[i].x - parts[j].x, dy = parts[i].y - parts[j].y;
        const d2 = dx * dx + dy * dy;
        if (d2 < D * D) {
          ctx.strokeStyle = rgba(color, (1 - Math.sqrt(d2) / D) * 0.5 * b);
          ctx.beginPath(); ctx.moveTo(parts[i].x, parts[i].y); ctx.lineTo(parts[j].x, parts[j].y); ctx.stroke();
        }
      }
    }
    for (const p of parts) {
      ctx.fillStyle = rgba(color, 0.12 * b);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, 6.283); ctx.fill();
      ctx.fillStyle = rgba(color, 0.8 * b);
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
  },

  waves() {
    const b = cfg.bright;
    for (let i = 0; i < 4; i++) {
      const base = h * (0.52 + i * 0.1), amp = 22 + i * 7, f = 0.006 - i * 0.0007, sp = 0.5 + i * 0.25;
      ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w + 8; x += 8) {
        const y = base + Math.sin(x * f + clock * sp + i * 1.7) * amp + Math.sin(x * f * 0.5 - clock * 0.4) * amp * 0.5;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h); ctx.closePath();
      const g = ctx.createLinearGradient(0, base - amp, 0, h);
      g.addColorStop(0, rgba(color, 0.16 * b)); g.addColorStop(1, rgba(color, 0.03 * b));
      ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = rgba(color, 0.14 * b); ctx.lineWidth = 1; ctx.stroke();
    }
  },

  bubbles(dt) {
    const b = cfg.bright;
    for (const p of parts) {
      p.y -= p.vy * dt; p.ph += p.sw * dt;
      if (p.y < -p.r * 2) { p.y = h + p.r * 2; p.x = rnd(0, w); }
      const x = p.x + Math.sin(p.ph) * 12;
      const g = ctx.createRadialGradient(x - p.r * 0.3, p.y - p.r * 0.3, p.r * 0.1, x, p.y, p.r);
      g.addColorStop(0, rgba(color, 0.02 * b)); g.addColorStop(1, rgba(color, 0.14 * b));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, p.y, p.r, 0, 6.283); ctx.fill();
      ctx.strokeStyle = rgba(color, 0.5 * b); ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = rgba(color, 0.75 * b);
      ctx.beginPath(); ctx.arc(x - p.r * 0.35, p.y - p.r * 0.35, Math.max(1.2, p.r * 0.14), 0, 6.283); ctx.fill();
    }
  },

  particles(dt) {
    const b = cfg.bright;
    for (const p of parts) {
      p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.x < -p.r) p.x = w + p.r; if (p.x > w + p.r) p.x = -p.r;
      if (p.y < -p.r) p.y = h + p.r; if (p.y > h + p.r) p.y = -p.r;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, rgba(color, 0.45 * b * p.a)); g.addColorStop(1, rgba(color, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
  },

  sakura(dt) {
    const b = cfg.bright;
    for (const p of parts) {
      p.y += p.vy * dt; p.ph += p.sw * dt; p.rot += p.vr * dt;
      p.x += Math.sin(p.ph) * 18 * dt;
      if (p.y > h + 20) { p.y = -20; p.x = rnd(0, w); }
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
      ctx.fillStyle = `rgba(231,143,166,${clamp(p.a * b, 0, 1)})`;
      ctx.beginPath(); ctx.moveTo(0, -p.s);
      ctx.quadraticCurveTo(p.s * 0.9, -p.s * 0.2, 0, p.s);
      ctx.quadraticCurveTo(-p.s * 0.9, -p.s * 0.2, 0, -p.s);
      ctx.fill(); ctx.restore();
    }
  },

  rain(dt) {
    const b = cfg.bright;
    ctx.lineWidth = 1.3; ctx.lineCap = "round";
    for (const p of parts) {
      p.y += p.vy * dt;
      if (p.y > h + p.len) { p.y = -p.len; p.x = rnd(0, w); }
      ctx.strokeStyle = `rgba(100,140,200,${clamp(p.a * b, 0, 1)})`;
      ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.len * 0.08, p.y + p.len); ctx.stroke();
    }
  },

  snow(dt) {
    const b = cfg.bright;
    for (const p of parts) {
      p.y += p.vy * dt; p.ph += p.sw * dt; p.x += Math.sin(p.ph) * 14 * dt;
      if (p.y > h + 10) { p.y = -10; p.x = rnd(0, w); }
      ctx.fillStyle = `rgba(96,130,176,${clamp(0.22 * b, 0, 1)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.4, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(96,130,176,${clamp(0.85 * b, 0, 1)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
  },

  fireflies(dt) {
    const b = cfg.bright;
    for (const p of parts) {
      p.ang += rnd(-2, 2) * dt; p.ph += p.pf * dt;
      p.x += Math.cos(p.ang) * p.v * dt; p.y += Math.sin(p.ang) * p.v * dt;
      if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
      if (p.y < -20) p.y = h + 20; if (p.y > h + 20) p.y = -20;
      const a = (0.3 + 0.7 * ((Math.sin(p.ph) + 1) / 2)) * b;
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 6);
      g.addColorStop(0, `rgba(250,204,21,${clamp(a * 0.6, 0, 1)})`); g.addColorStop(1, "rgba(250,204,21,0)");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 6, 0, 6.283); ctx.fill();
      ctx.fillStyle = `rgba(253,224,71,${clamp(a, 0, 1)})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
    }
  },
};

function frame(ts) {
  raf = requestAnimationFrame(frame);
  const dt = Math.min(0.05, (ts - last) / 1000) || 0;
  last = ts;
  const step = dt * cfg.speed;
  clock += step;
  ctx.clearRect(0, 0, w, h);
  DRAW[cfg.preset](step);
}

function start() {
  if (raf || document.hidden) return;
  last = performance.now();
  raf = requestAnimationFrame(frame);
}

function stop() {
  cancelAnimationFrame(raf);
  raf = 0;
}

function resize() {
  if (!canvas) return;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  w = window.innerWidth; h = window.innerHeight;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (cfg.on) build();
}

export function refreshBgTheme() {
  const v = getComputedStyle(document.documentElement).getPropertyValue("--text").trim();
  color = /^#[0-9a-f]{3,6}$/i.test(v) ? v : "#1a1917";
}

export function initBg(el) {
  canvas = el;
  ctx = canvas.getContext("2d");
  refreshBgTheme();
  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else if (cfg.on) start();
  });
}

export function setBg(next) {
  const prevPreset = cfg.preset, prevOn = cfg.on;
  Object.assign(cfg, next);
  if (!ctx) return;
  if (cfg.on) {
    canvas.hidden = false;
    if (cfg.preset !== prevPreset || !prevOn) build();
    start();
  } else {
    stop();
    ctx.clearRect(0, 0, w, h);
    canvas.hidden = true;
    parts = [];
  }
}

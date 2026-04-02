'use strict';

// ── Canvas ───────────────────────────────────────────────────────
const cv  = document.getElementById('c');
const ctx = cv.getContext('2d', { alpha: false });
const tsEl   = document.getElementById('ts');
const hintEl = document.getElementById('hint');
let W, H, DPR;

function resize() {
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth;
  H = window.innerHeight;
  cv.width  = W * DPR;
  cv.height = H * DPR;
  cv.style.width  = W + 'px';
  cv.style.height = H + 'px';
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
}
resize();
window.addEventListener('resize', resize);

// ── Utilidades ───────────────────────────────────────────────────
const R     = (a, b) => a + Math.random() * (b - a);
const RI    = (a, b) => 0 | R(a, b);
const lerp  = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const TAU   = Math.PI * 2;

// ── Cámara ───────────────────────────────────────────────────────
let rotX = 0.66, rotY = 0.3;
let tRX  = 0.66, tRY  = 0.3;
let zoom = 1,    tZ   = 1;
let gSpin = 0;

function project(x, y, z) {
  const cosY = Math.cos(rotY + gSpin), sinY = Math.sin(rotY + gSpin);
  const x1 = x * cosY + z * sinY, z1 = -x * sinY + z * cosY;
  const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
  const y2 = y * cosX - z1 * sinX, z2 = y * sinX + z1 * cosX;
  const fov = 600 * zoom;
  const sc  = fov / (fov + z2 + 350);
  return { sx: W / 2 + x1 * sc, sy: H / 2 + y2 * sc, sc, zd: z2 };
}

// ── Símbolos SVG ─────────────────────────────────────────────────
// Agregá o quitá SVGs de este array para cambiar los símbolos que flotan en la galaxia.
function mkSVG(s) {
  const b = new Blob([s], { type: 'image/svg+xml' });
  const img = new Image(); img.src = URL.createObjectURL(b); return img;
}

const SVG_HEART = mkSVG(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90"><path d="M50 80C6 50 6 26 6 26C6 13 16 4 28 4C36 4 44 9 50 18C56 9 64 4 72 4C84 4 94 13 94 26C94 50 50 80 50 80Z" fill="#e8a0b8" opacity="0.92"/><path d="M50 65C16 44 16 28 28 16C35 12 43 16 50 24C57 16 65 12 72 16C84 28 84 44 50 65Z" fill="#f8cce0" opacity="0.5"/></svg>`);
const SVG_STAR  = mkSVG(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><polygon points="50,5 61,35 95,35 68,57 79,91 50,70 21,91 32,57 5,35 39,35" fill="#7dc8c0" opacity="0.88"/><polygon points="50,20 58,42 80,42 63,55 70,76 50,63 30,76 37,55 20,42 42,42" fill="#b8eae6" opacity="0.4"/></svg>`);
const SVG_INF   = mkSVG(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 80"><path d="M40 40C40 20 20 10 10 20C0 30 0 50 10 60C20 70 40 60 80 40C120 20 140 10 150 20C160 30 160 50 150 60C140 70 120 60 80 40Z" fill="#4da8a0" opacity="0.85"/></svg>`);
const SVG_MOON  = mkSVG(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><path d="M55 10A30 30 0 1 0 55 70A20 20 0 1 1 55 10Z" fill="#8ab0d0" opacity="0.85"/></svg>`);
const SVG_BUTTERFLY = mkSVG(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 80"><path d="M20 40C10 20 30 10 40 25C45 35 35 45 20 40Z" fill="#f8cce0" opacity="0.9"/><path d="M80 40C90 20 70 10 60 25C55 35 65 45 80 40Z" fill="#b8eae6" opacity="0.9"/><circle cx="50" cy="40" r="6" fill="#333"/></svg>`);
const SVG_FLOWER = mkSVG(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 90 90"><circle cx="45" cy="45" r="8" fill="#e87090"/><circle cx="25" cy="45" r="12" fill="#f8cce0" opacity="0.85"/><circle cx="65" cy="45" r="12" fill="#f8cce0" opacity="0.85"/><circle cx="45" cy="25" r="12" fill="#f8cce0" opacity="0.85"/><circle cx="45" cy="65" r="12" fill="#f8cce0" opacity="0.85"/></svg>`);
const SVG_RING  = mkSVG(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80"><circle cx="40" cy="40" r="20" stroke="#c8956a" stroke-width="6" fill="none"/><circle cx="40" cy="40" r="12" stroke="#f8d8e0" stroke-width="4" fill="none"/></svg>`);
const SVG_BUTTERFLY_HEART = mkSVG(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 90"><path d="M50 80C6 50 6 26 6 26C6 13 16 4 28 4C36 4 44 9 50 18C56 9 64 4 72 4C84 4 94 13 94 26C94 50 50 80 50 80Z" fill="#f8cce0" opacity="0.9"/><path d="M20 40C10 20 30 10 40 25C45 35 35 45 20 40Z" fill="#b8eae6" opacity="0.7"/><path d="M80 40C90 20 70 10 60 25C55 35 65 45 80 40Z" fill="#b8eae6" opacity="0.7"/></svg>`);
const SVG_BEARS = mkSVG(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100"><circle cx="38" cy="52" r="26" fill="#c8956a"/><circle cx="38" cy="52" r="22" fill="#d4a882"/><circle cx="20" cy="32" r="10" fill="#c8956a"/><circle cx="20" cy="32" r="7" fill="#e8bea0"/><circle cx="56" cy="32" r="10" fill="#c8956a"/><circle cx="56" cy="32" r="7" fill="#e8bea0"/><ellipse cx="38" cy="58" rx="14" ry="10" fill="#e8bea0"/><circle cx="30" cy="48" r="3.5" fill="#2a1008"/><circle cx="46" cy="48" r="3.5" fill="#2a1008"/><circle cx="31" cy="47" r="1.2" fill="white"/><circle cx="47" cy="47" r="1.2" fill="white"/><ellipse cx="38" cy="57" rx="5" ry="3" fill="#c8606a"/><path d="M33 62 Q38 67 43 62" stroke="#c8606a" stroke-width="1.8" fill="none"/><circle cx="26" cy="56" r="5" fill="#e8889a" opacity="0.5"/><circle cx="50" cy="56" r="5" fill="#e8889a" opacity="0.5"/><circle cx="102" cy="52" r="26" fill="#f0c0c8"/><circle cx="102" cy="52" r="22" fill="#f8d8e0"/><circle cx="84" cy="32" r="10" fill="#f0c0c8"/><circle cx="84" cy="32" r="7" fill="#fce8ee"/><circle cx="120" cy="32" r="10" fill="#f0c0c8"/><circle cx="120" cy="32" r="7" fill="#fce8ee"/><path d="M112 22 Q118 17 117 26 Q118 35 112 31 Q106 35 107 26 Q106 17 112 22Z" fill="#e87090"/><ellipse cx="102" cy="58" rx="14" ry="10" fill="#fce8ee"/><circle cx="94" cy="48" r="3.5" fill="#2a1008"/><circle cx="110" cy="48" r="3.5" fill="#2a1008"/><circle cx="95" cy="47" r="1.2" fill="white"/><circle cx="111" cy="47" r="1.2" fill="white"/><ellipse cx="102" cy="57" rx="5" ry="3" fill="#c8606a"/><path d="M97 62 Q102 67 107 62" stroke="#c8606a" stroke-width="1.8" fill="none"/><circle cx="90" cy="56" r="5" fill="#e8889a" opacity="0.5"/><circle cx="114" cy="56" r="5" fill="#e8889a" opacity="0.5"/><path d="M70 42C63 37 63 31 69 24C71 24 71 25 70 27C69 25 71 24 72 24C78 27 78 37 70 42Z" fill="#e8607a" opacity="0.95"/></svg>`);
const SVG_BEAR  = mkSVG(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 86"><circle cx="40" cy="40" r="28" fill="#c8956a"/><circle cx="40" cy="40" r="24" fill="#d4a882"/><circle cx="18" cy="18" r="12" fill="#c8956a"/><circle cx="18" cy="18" r="8" fill="#e8bea0"/><circle cx="62" cy="18" r="12" fill="#c8956a"/><circle cx="62" cy="18" r="8" fill="#e8bea0"/><ellipse cx="40" cy="47" rx="16" ry="11" fill="#e8bea0"/><circle cx="30" cy="36" r="4.5" fill="#2a1008"/><circle cx="50" cy="36" r="4.5" fill="#2a1008"/><circle cx="31.5" cy="34.5" r="1.5" fill="white"/><circle cx="51.5" cy="34.5" r="1.5" fill="white"/><ellipse cx="40" cy="46" rx="5" ry="3.5" fill="#c06070"/><path d="M35 52 Q40 57 45 52" stroke="#c06070" stroke-width="1.8" fill="none"/><circle cx="25" cy="44" r="6" fill="#e88898" opacity="0.45"/><circle cx="55" cy="44" r="6" fill="#e88898" opacity="0.45"/><path d="M56 7C56 7 50 2 50-1C50-4 52-6 54-6C55-6 56-5 56-3C56-5 57-6 58-6C60-6 62-4 62-1C62 2 56 7 56 7Z" fill="#e8607a"/></svg>`);

const ALL_SVGS = [
  SVG_HEART, SVG_STAR, SVG_BEARS, SVG_BEAR, SVG_MOON,
  SVG_INF, SVG_BUTTERFLY, SVG_FLOWER, SVG_RING, SVG_BUTTERFLY_HEART
];

// ── Palabras flotantes ───────────────────────────────────────────
// Editá este array para cambiar las palabras que aparecen en la galaxia.
const WORDS = [
  'mi niña', 'mi todo', 'te quiero', 'mi cielo', 'forever', 'mi vida',
  'eres todo', 'mi sol', 'juntos', 'te adoro', 'mi luz', 'Lulu ♥',
  'infinito', 'mi mundo', 'corazón', 'contigo', 'tuyo'
];

// ── Paleta de la galaxia ─────────────────────────────────────────
// Cada entrada define el rango de color (hsl) de un brazo espiral.
const ARM_PAL = [
  { h1: 330, h2: 360, s1: 65, s2: 95, l1: 70, l2: 90 },
  { h1: 90,  h2: 140, s1: 55, s2: 85, l1: 65, l2: 85 },
  { h1: 190, h2: 220, s1: 55, s2: 85, l1: 65, l2: 85 },
];
const NARMS = 3;

let gParticles = [], gLabels = [];

function spiralXZ(arm, t, noise) {
  const theta = arm * (TAU / NARMS) + t * TAU * 5.2;
  const r     = 8 + Math.pow(t, 0.75) * 380;
  const n     = noise * (0.4 + t * 3.6);
  return { x: Math.cos(theta) * r + R(-n, n), z: Math.sin(theta) * r + R(-n, n) };
}

// ── Partículas de la galaxia ─────────────────────────────────────
function buildGalaxy() {
  gParticles = []; gLabels = [];

  for (let arm = 0; arm < NARMS; arm++) {
    const pal = ARM_PAL[arm];
    for (let i = 0; i < 1650; i++) {
      const t     = R(0.02, 1);
      const spine = Math.random() < 1.5;
      const { x, z } = spiralXZ(arm, t, spine ? R(1, 4 + t * 6) : R(10, 28 + t * 30));
      const y   = R(-9, 9) * (1 - t * 0.82);
      const hue = R(pal.h1, pal.h2);
      const sat = spine ? R(pal.s1, pal.s2) : R(50, 80);
      const lit = spine ? R(pal.l1, pal.l2) : R(55, 95);
      const sz  = spine ? R(0.3, t < 0.2 ? 3.2 : t < 0.55 ? 2.0 : 1.2) : R(0.15, 0.9);
      const al  = spine ? R(0.45, 1) : R(0.2, 0.5);
      gParticles.push({ x, y, z, r: sz, h: hue, s: sat, l: lit, a: al, tw: R(0, TAU), ts: R(0.003, 0.02) });
    }
  }

  for (let i = 0; i < 550; i++) {
    const r = R(0, 20), ang = R(0, TAU), b = R(0, Math.PI);
    const ct  = r / 12;
    const hue = ct < 0.35 ? R(28, 48) : ct < 0.68 ? R(8, 28) : R(926, 352);
    const lit = ct < 0.5  ? R(80, 100) : R(62, 88);
    gParticles.push({
      x: r * Math.sin(b) * Math.cos(ang), y: r * Math.sin(b) * Math.sin(ang) * 0.18, z: r * Math.cos(b),
      r: R(0.4, ct < 0.3 ? 4.2 : 2.4), h: hue, s: R(55, 100), l: lit,
      a: R(0.5, 1), tw: R(0, TAU), ts: R(0.003, 0.016)
    });
  }

  for (let i = 0; i < 200; i++) {
    const ang = R(0, TAU), r = R(20, 275);
    gParticles.push({
      x: Math.cos(ang) * r + R(-18, 18), y: R(-7, 7), z: Math.sin(ang) * r + R(-18, 18),
      r: R(0.12, 0.65), h: R(190, 255), s: R(12, 40), l: R(38, 65),
      a: R(0.06, 0.28), tw: R(0, TAU), ts: R(0.001, 0.008)
    });
  }

  for (let i = 0; i < 100; i++) {
    const arm = RI(0, NARMS), t = R(0.15, 0.82);
    const th  = arm * (TAU / NARMS) + Math.PI / NARMS;
    const r   = 12 + t * 260;
    gParticles.push({
      x: Math.cos(th) * r + R(-10, 10), y: R(-4, 4), z: Math.sin(th) * r + R(-10, 10),
      r: R(0.15, 0.5), h: 215, s: 10, l: 18, a: R(0.05, 0.18), tw: R(0, TAU), ts: R(0.001, 0.006)
    });
  }

  // ── Palabras flotantes ───────────────────────────────────────
  WORDS.forEach((w, wi) => {
    const arm       = wi % NARMS;
    const t         = 0.12 + (wi / WORDS.length) * 0.80;
    const { x, z }  = spiralXZ(arm, t, 0);
    const pushOut   = 1.45 + Math.sin(wi * 1.618) * 0.35;
    const extraAng  = (wi * 1.618) % (Math.PI * 0.5) - Math.PI * 0.25;
    const baseR     = Math.sqrt(x * x + z * z) * pushOut + wi * 3;
    const baseTheta = Math.atan2(z, x) + extraAng;
    gLabels.push({
      kind: 'w', text: w,
      x: Math.cos(baseTheta) * baseR + R(-6, 6),
      y: R(-50, 50),
      z: Math.sin(baseTheta) * baseR + R(-6, 6),
      size: R(10, 15), a: R(0.65, 1), tw: R(0, TAU), ts: R(0.004, 0.016)
    });
  });

  // ── Símbolos SVG flotantes ───────────────────────────────────
  for (let i = 0; i < 20; i++) {
    const arm = RI(0, NARMS), t = R(0.1, 0.88);
    const { x, z } = spiralXZ(arm, t, R(18, 50));
    gLabels.push({
      kind: 'sym', img: ALL_SVGS[RI(0, ALL_SVGS.length)],
      x, y: R(-24, 24), z,
      size: R(20, 34), a: R(0.52, 0.88), tw: R(0, TAU), ts: R(0.003, 0.016)
    });
  }
}

// ── Caché de nebulosa ────────────────────────────────────────────
let nebCache = null, nebDirty = true, lastNebAngle = 0;

function rebuildNebCache() {
  nebDirty = false; lastNebAngle = gSpin + rotY;
  nebCache = document.createElement('canvas');
  nebCache.width = W * DPR; nebCache.height = H * DPR;
  const nc = nebCache.getContext('2d');
  nc.setTransform(DPR, 0, 0, DPR, 0, 0);
  for (let arm = 0; arm < NARMS; arm++) {
    const pal = ARM_PAL[arm];
    for (let k = 0; k < 55; k++) {
      const t = 0.04 + k / 54 * 0.94;
      const { x, z } = spiralXZ(arm, t, R(2, 10));
      const pr  = project(x, 0, z);
      if (pr.sx < -40 || pr.sx > W + 40 || pr.sy < -40 || pr.sy > H + 40) continue;
      const rad = R(18, 52) * pr.sc;
      if (rad < 1) continue;
      const hue = R(pal.h1, pal.h2);
      const al  = R(0.03, 0.1) * (t < 0.12 ? t / 0.12 : t > 0.85 ? (1 - t) / 0.15 : 1);
      const g   = nc.createRadialGradient(pr.sx, pr.sy, 0, pr.sx, pr.sy, rad);
      g.addColorStop(0, `hsla(${hue},65%,38%,${al})`);
      g.addColorStop(0.5, `hsla(${hue},55%,30%,${al * 0.35})`);
      g.addColorStop(1, 'transparent');
      nc.fillStyle = g; nc.beginPath(); nc.arc(pr.sx, pr.sy, rad, 0, TAU); nc.fill();
    }
  }
  const cp = project(0, 0, 0);
  const cg = nc.createRadialGradient(cp.sx, cp.sy, 0, cp.sx, cp.sy, 90 * cp.sc);
  cg.addColorStop(0, 'rgba(255,248,228,0.22)');
  cg.addColorStop(0.35, 'rgba(240,205,155,0.14)');
  cg.addColorStop(0.7, 'rgba(200,150,160,0.07)');
  cg.addColorStop(1, 'transparent');
  nc.fillStyle = cg; nc.fillRect(0, 0, W, H);
}

function renderGalaxy(fi) {
  const curAng = gSpin + rotY;
  if (nebDirty || Math.abs(curAng - lastNebAngle) > 0.06) rebuildNebCache();
  if (nebCache) {
    ctx.save(); ctx.globalAlpha = fi * 0.9;
    ctx.drawImage(nebCache, 0, 0, nebCache.width, nebCache.height, 0, 0, W, H);
    ctx.restore();
  }

  const pts = [];
  gParticles.forEach(p => {
    p.tw += p.ts;
    const pr = project(p.x, p.y, p.z);
    if (pr.sx < -60 || pr.sx > W + 60 || pr.sy < -60 || pr.sy > H + 60) return;
    pts.push({ pr, p, al: p.a * (0.55 + 0.45 * Math.sin(p.tw)) * fi });
  });
  pts.sort((a, b) => a.pr.zd - b.pr.zd);
  pts.forEach(({ pr, p, al }) => {
    if (al < 0.025) return;
    const sz = Math.max(0.2, p.r * pr.sc * 1.25);
    ctx.beginPath(); ctx.arc(pr.sx, pr.sy, sz, 0, TAU);
    ctx.fillStyle = `hsla(${p.h},${p.s}%,${p.l}%,${al})`; ctx.fill();
    if (p.r > 1.5) {
      ctx.beginPath(); ctx.arc(pr.sx, pr.sy, sz * 3.8, 0, TAU);
      ctx.fillStyle = `hsla(${p.h},${p.s}%,${p.l}%,${al * 0.07})`; ctx.fill();
    }
  });

  const cp = project(0, 0, 0);
  [[25, 0.72, '255,250,235'], [48, 0.2, '242,208,155'], [85, 0.08, '205,148,160']].forEach(([r, al, col]) => {
    const g = ctx.createRadialGradient(cp.sx, cp.sy, 0, cp.sx, cp.sy, r * cp.sc);
    g.addColorStop(0, `rgba(${col},${al * fi})`); g.addColorStop(1, 'transparent');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cp.sx, cp.sy, r * cp.sc, 0, TAU); ctx.fill();
  });

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const labs = [];
  gLabels.forEach(p => {
    p.tw += p.ts;
    const pr = project(p.x, p.y, p.z);
    if (pr.sx < -80 || pr.sx > W + 80 || pr.sy < -80 || pr.sy > H + 80) return;
    labs.push({ pr, p, al: p.a * (0.62 + 0.38 * Math.sin(p.tw)) * fi });
  });
  labs.sort((a, b) => a.pr.zd - b.pr.zd);
  labs.forEach(({ pr, p, al }) => {
    if (al < 0.04) return;
    if (p.kind === 'w') {
      const fs = Math.max(6, p.size * pr.sc * 2.1);
      ctx.font = `italic ${fs}px 'Cormorant Garamond',serif`;
      ctx.fillStyle = `rgba(160,230,255,${al * 0.42})`;
      ctx.shadowColor = 'rgba(140,215,248,1)'; ctx.shadowBlur = fs * 3;
      ctx.fillText(p.text, pr.sx, pr.sy);
      ctx.fillStyle = `rgba(225,250,255,${al * 0.8})`;
      ctx.shadowBlur = fs * 1.1; ctx.fillText(p.text, pr.sx, pr.sy);
      ctx.fillStyle = `rgba(248,255,255,${Math.min(1, al)})`;
      ctx.shadowBlur = 0; ctx.fillText(p.text, pr.sx, pr.sy);
    } else {
      if (p.img && p.img.complete && p.img.naturalWidth) {
        const s = p.size * pr.sc * 1.85;
        ctx.globalAlpha = Math.min(1, al);
        ctx.drawImage(p.img, pr.sx - s / 2, pr.sy - s / 2, s, s);
        ctx.globalAlpha = 1;
      }
    }
  });
}

// ── Estrellas de fondo ───────────────────────────────────────────
// Tres capas: polvo estático, parpadeo medio, destellos brillantes.
let sfArr = [];
function mkSF() {
  sfArr = [];
  for (let i = 0; i < 520; i++)
    sfArr.push({ x: R(0, W), y: R(0, H), r: R(0.12, 0.55), a: R(0.08, 0.32), tw: R(0, TAU), ts: R(0.0005, 0.003), layer: 0 });
  for (let i = 0; i < 300; i++)
    sfArr.push({ x: R(0, W), y: R(0, H), r: R(0.4, 1.1),   a: R(0.18, 0.65), tw: R(0, TAU), ts: R(0.002, 0.01),   layer: 1 });
  for (let i = 0; i < 80; i++)
    sfArr.push({ x: R(0, W), y: R(0, H), r: R(1.0, 2.2),   a: R(0.45, 0.9),  tw: R(0, TAU), ts: R(0.004, 0.015),  layer: 2 });
}
mkSF();

function drawSF() {
  sfArr.forEach(s => {
    s.tw += s.ts;
    const pulse = s.layer === 0 ? 0.7 + 0.3 * Math.sin(s.tw) : 0.45 + 0.55 * Math.sin(s.tw);
    const a = s.a * pulse;
    if (s.layer === 2) {
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fillStyle = `rgba(230,242,255,${a})`; ctx.fill();
      const gl = s.r * 4 * pulse;
      ctx.strokeStyle = `rgba(210,235,255,${a * 0.25})`; ctx.lineWidth = 0.5;
      ctx.beginPath(); ctx.moveTo(s.x - gl, s.y); ctx.lineTo(s.x + gl, s.y); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(s.x, s.y - gl); ctx.lineTo(s.x, s.y + gl); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU);
      ctx.fillStyle = s.layer === 0 ? `rgba(195,215,235,${a})` : `rgba(210,228,245,${a})`;
      ctx.fill();
    }
  });
}

// ── Meteoros ─────────────────────────────────────────────────────
// Pool de objetos pre-alocados para evitar garbage collection.
const POOL_SIZE = 40;
const shooterPool = Array.from({ length: POOL_SIZE }, () =>
  ({ active: false, x: 0, y: 0, vx: 0, vy: 0, len: 0, life: 0, maxLife: 0, alpha: 0, shower: false })
);

let meteorShower = false, meteorTimer = null;
let spawnAccNormal = 0, spawnAccShower = 0;

function activateShooter(shower) {
  for (let i = 0; i < POOL_SIZE; i++) {
    const s = shooterPool[i];
    if (!s.active) {
      const ang = R(0.08, 0.55), spd = R(260, 540);
      s.active   = true;
      s.x        = R(-60, W + 60);
      s.y        = R(-30, H * 0.48);
      s.vx       = Math.cos(ang) * spd;
      s.vy       = Math.sin(ang) * spd;
      s.len      = R(shower ? 95 : 55, shower ? 220 : 160);
      s.life     = 0;
      s.maxLife  = R(0.55, 1.35);
      s.alpha    = R(0.5, shower ? 1.0 : 0.88);
      s.shower   = shower;
      return;
    }
  }
}

function tickShooters(dt) {
  spawnAccNormal += dt * 1.8;
  if (meteorShower) spawnAccShower += dt * 14;

  const normalSpawns = Math.floor(spawnAccNormal);
  spawnAccNormal -= normalSpawns;
  for (let i = 0; i < normalSpawns; i++) activateShooter(false);

  if (meteorShower) {
    const showerSpawns = Math.floor(spawnAccShower);
    spawnAccShower -= showerSpawns;
    for (let i = 0; i < showerSpawns; i++) activateShooter(true);
  }

  for (let i = 0; i < POOL_SIZE; i++) {
    const s = shooterPool[i];
    if (!s.active) continue;
    s.life += dt;
    const t = s.life / s.maxLife;
    if (t >= 1) { s.active = false; continue; }
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    const fade = t < 0.15 ? t / 0.15 : t > 0.7 ? (1 - t) / 0.3 : 1;
    const a    = s.alpha * fade;
    const ang  = Math.atan2(s.vy, s.vx);
    const ex   = s.x - Math.cos(ang) * s.len;
    const ey   = s.y - Math.sin(ang) * s.len;
    const g    = ctx.createLinearGradient(ex, ey, s.x, s.y);
    g.addColorStop(0, 'transparent');
    if (s.shower) {
      g.addColorStop(0.7, `rgba(255,220,160,${a * 0.5})`);
      g.addColorStop(1,   `rgba(255,235,190,${a})`);
      ctx.strokeStyle = g; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(s.x, s.y); ctx.stroke();
      ctx.beginPath(); ctx.arc(s.x, s.y, 1.4, 0, TAU);
      ctx.fillStyle = `rgba(255,248,220,${a * 0.85})`; ctx.fill();
    } else {
      g.addColorStop(1, `rgba(210,238,248,${a})`);
      ctx.strokeStyle = g; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(ex, ey); ctx.lineTo(s.x, s.y); ctx.stroke();
    }
  }
}

// ── Nubes de nebulosa animadas ───────────────────────────────────
let nebClouds = [];
function mkNebClouds() {
  nebClouds = [];
  [[210, 230, 50, 28], [318, 340, 56, 26], [268, 286, 42, 23], [155, 172, 48, 25], [338, 355, 52, 24]]
    .forEach(([h1, h2, sat, lit]) => {
      for (let i = 0; i < 2; i++) {
        nebClouds.push({
          x: R(W * 0.1, W * 0.9), y: R(H * 0.1, H * 0.9),
          rx: R(80, 190), ry: R(50, 120),
          h: R(h1, h2), sat, lit,
          a: R(0.018, 0.045), ph: R(0, TAU),
          spd: R(0.0003, 0.0007), dx: R(-0.07, 0.07), dy: R(-0.035, 0.035)
        });
      }
    });
}
mkNebClouds();

function drawNebClouds() {
  nebClouds.forEach(c => {
    c.ph += c.spd; c.x += c.dx; c.y += c.dy;
    if (c.x < -c.rx) c.x = W + c.rx; if (c.x > W + c.rx) c.x = -c.rx;
    if (c.y < -c.ry) c.y = H + c.ry; if (c.y > H + c.ry) c.y = -c.ry;
    const pulse = c.a * (0.6 + 0.4 * Math.sin(c.ph));
    const g = ctx.createRadialGradient(c.x, c.y, 0, c.x, c.y, Math.max(c.rx, c.ry));
    g.addColorStop(0,   `hsla(${c.h},${c.sat}%,${c.lit}%,${pulse})`);
    g.addColorStop(0.5, `hsla(${c.h},${c.sat}%,${c.lit}%,${pulse * 0.28})`);
    g.addColorStop(1, 'transparent');
    ctx.save(); ctx.scale(1, c.ry / c.rx);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(c.x, c.y * (c.rx / c.ry), c.rx, 0, TAU); ctx.fill();
    ctx.restore();
  });
}

// ── Explosión al tocar la pantalla ───────────────────────────────
let tapParts = [];
const BCHARS = ['♥', '✦', '✧', '·'];

function spawnBurst(x, y) {
  for (let i = 0; i < 16; i++) {
    const a = R(0, TAU), spd = R(55, 185);
    tapParts.push({ k: 's', x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, life: 0, maxLife: R(0.45, 0.85), r: R(1.2, 3.2), h: Math.random() < 0.5 ? R(320, 355) : R(185, 220) });
  }
  for (let i = 0; i < 4; i++) {
    const a = R(-Math.PI * 0.85, -Math.PI * 0.15);
    tapParts.push({ k: 'c', ch: BCHARS[RI(0, BCHARS.length)], x: x + R(-18, 18), y, vx: Math.cos(a) * R(18, 50), vy: Math.sin(a) * R(35, 85), life: 0, maxLife: R(0.65, 1.2), size: R(11, 20), h: Math.random() < 0.6 ? R(320, 355) : R(185, 220) });
  }
}

function tickTap(dt) {
  tapParts = tapParts.filter(p => {
    p.life += dt; const t = p.life / p.maxLife; if (t >= 1) return false;
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 55 * dt;
    const fade = 1 - t;
    if (p.k === 's') {
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.2, p.r * (1 - t * 0.5)), 0, TAU);
      ctx.fillStyle = `hsla(${p.h},90%,80%,${fade})`; ctx.fill();
    } else {
      ctx.font = `${p.size * (1 + t * 0.25)}px serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.globalAlpha = fade * 0.85;
      ctx.fillStyle = `hsla(${p.h},85%,75%,1)`;
      ctx.shadowColor = `hsla(${p.h},90%,80%,.6)`; ctx.shadowBlur = 8;
      ctx.fillText(p.ch, p.x, p.y); ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    }
    return true;
  });
}

// ── Animación pre-big bang ───────────────────────────────────────
let preArr = [];
function mkPre() {
  preArr = [];
  for (let i = 0; i < 220; i++) {
    preArr.push({ angle: R(0, TAU), r: R(55, Math.min(W, H) * 0.42), spd: R(0.015, 0.045), rs: R(0.6, 1.9), sz: R(0.7, 2.2), h: RI(180, 360), a: R(0.35, 0.85) });
  }
}
function drawPre(t) {
  const cx = W / 2, cy = H / 2, acc = 1 + t * 4.5;
  preArr.forEach(p => {
    p.angle += p.spd * acc; p.r -= p.rs * (0.4 + t * 2.8);
    if (p.r < 2) p.r = R(48, Math.min(W, H) * 0.4);
    const x = cx + Math.cos(p.angle) * p.r, y = cy + Math.sin(p.angle) * p.r * 0.5;
    ctx.strokeStyle = `hsla(${p.h},70%,75%,${p.a * 0.5})`; ctx.lineWidth = p.sz * 0.45;
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.lineTo(cx + Math.cos(p.angle - 0.17) * p.r, cy + Math.sin(p.angle - 0.17) * p.r * 0.5); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, p.sz, 0, TAU);
    ctx.fillStyle = `hsla(${p.h},80%,82%,${p.a})`; ctx.fill();
  });
  if (t > 0.5) {
    const ri = (t - 0.5) * 2;
    const vg = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.min(W, H) * 0.5);
    vg.addColorStop(0, `rgba(10,20,40,${ri * 0.6})`); vg.addColorStop(1, 'transparent');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }
}

// ── Animación big bang ───────────────────────────────────────────
let bangArr = [];
function mkBang() {
  bangArr = [];
  for (let i = 0; i < 480; i++) {
    const a = R(0, TAU), spd = R(2, 14);
    bangArr.push({ x: 0, y: 0, z: 0, vx: Math.cos(a) * spd, vy: R(-spd * 0.4, spd * 0.4), vz: Math.sin(a) * spd, r: R(0.5, 2.8), h: RI(0, 360) });
  }
  for (let i = 0; i < 150; i++) {
    const a = R(0, TAU), spd = R(0.4, 3);
    bangArr.push({ x: 0, y: 0, z: 0, vx: Math.cos(a) * spd, vy: R(-spd * 0.3, spd * 0.3), vz: Math.sin(a) * spd, r: R(0.3, 1.4), h: RI(20, 55), ember: true });
  }
}
function drawBang(t) {
  const drag = Math.pow(1 - t, 0.4);
  bangArr.forEach(sp => {
    sp.x += sp.vx * drag; sp.y += sp.vy * drag; sp.z += sp.vz * drag;
    const p    = project(sp.x, sp.y, sp.z);
    const life = sp.ember ? clamp(1 - t * 1.1, 0, 1) * clamp(t * 4, 0, 1) : clamp(1 - t * 1.4, 0, 1);
    if (life <= 0) return;
    ctx.beginPath(); ctx.arc(p.sx, p.sy, Math.max(0.3, sp.r * p.sc * (sp.ember ? 1.2 : 1 + t * 1.7)), 0, TAU);
    ctx.fillStyle = `hsla(${sp.h},90%,80%,${life})`; ctx.fill();
  });
  if (t < 0.5) {
    const rp = project(0, 0, 0), ring = t * 2 * 380 * rp.sc;
    ctx.beginPath(); ctx.arc(rp.sx, rp.sy, ring, 0, TAU);
    ctx.strokeStyle = `rgba(200,230,255,${(1 - t * 2) * 0.55})`; ctx.lineWidth = 2; ctx.stroke();
  }
  const fl = Math.max(0, 1 - t * 5);
  if (fl > 0) { ctx.fillStyle = `rgba(255,252,248,${fl * 0.7})`; ctx.fillRect(0, 0, W, H); }
}

// ── Botón lluvia de meteoritos ───────────────────────────────────
const metbtn = document.getElementById('metbtn');
function triggerMeteorShower() {
  if (meteorShower) return;
  meteorShower = true; spawnAccShower = 0; metbtn.classList.add('active');
  clearTimeout(meteorTimer);
  meteorTimer = setTimeout(() => { meteorShower = false; metbtn.classList.remove('active'); }, 6000);
}
metbtn.addEventListener('click', e => { e.stopPropagation(); triggerMeteorShower(); });
metbtn.addEventListener('pointerdown', e => e.stopPropagation());

// ── Loop principal ───────────────────────────────────────────────
let phase = 'title', pStart = 0;
const D_SPIN = 2000, D_BANG = 1100, D_FORM = 3200;
let lastT = 0;

function loop(ts) {
  requestAnimationFrame(loop);
  const dt = Math.min((ts - lastT) * 0.001, 0.04); lastT = ts;

  ctx.fillStyle = '#000810'; ctx.fillRect(0, 0, W, H);
  rotX = lerp(rotX, tRX, 0.10);
  rotY = lerp(rotY, tRY, 0.10);
  zoom = lerp(zoom, tZ,  0.12);

  drawNebClouds();
  drawSF();
  tickShooters(dt);

  const el = ts - pStart;
  if (phase === 'title') {
    // pantalla de título sobre el canvas
  } else if (phase === 'spin') {
    const t = clamp(el / D_SPIN, 0, 1); drawPre(t);
    if (t >= 1) { phase = 'bang'; pStart = ts; mkBang(); }
  } else if (phase === 'bang') {
    const t = clamp(el / D_BANG, 0, 1); drawBang(t);
    if (t >= 1) { phase = 'form'; pStart = ts; buildGalaxy(); nebDirty = true; }
  } else if (phase === 'form') {
    const t    = clamp(el / D_FORM, 0, 1);
    const ease = 1 - Math.pow(1 - t, 2.5);
    gSpin += 0.016;
    renderGalaxy(ease);
    if (t >= 1) { phase = 'galaxy'; hintEl.classList.add('on'); }
  } else {
    gSpin += 0.012;
    renderGalaxy(1);
  }

  tickTap(dt);
}
requestAnimationFrame(loop);

// ── Input ────────────────────────────────────────────────────────
function startExp() {
  if (phase !== 'title') return;
  phase = 'spin'; pStart = performance.now();
  mkPre(); tsEl.classList.add('gone');
  autoStartMusic();
}
document.addEventListener('pointerdown', startExp, { once: true });

const ptrs = {};
cv.addEventListener('pointerdown', e => {
  ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
  cv.setPointerCapture(e.pointerId);
  if (phase === 'galaxy' || phase === 'form') spawnBurst(e.clientX, e.clientY);
  e.preventDefault();
}, { passive: false });

cv.addEventListener('pointermove', e => {
  if (!ptrs[e.pointerId]) return;
  const keys = Object.keys(ptrs);
  if (keys.length === 1 && (phase === 'galaxy' || phase === 'form')) {
    const dx = e.clientX - ptrs[e.pointerId].x, dy = e.clientY - ptrs[e.pointerId].y;
    tRY += dx * 0.005; tRX += dy * 0.005;
    tRX = clamp(tRX, -Math.PI / 2, Math.PI / 2);
    nebDirty = true;
  } else if (keys.length === 2) {
    const other = ptrs[keys.find(k => k != e.pointerId)];
    if (other) {
      const pv  = Math.hypot(ptrs[e.pointerId].x - other.x, ptrs[e.pointerId].y - other.y);
      const cv2 = Math.hypot(e.clientX - other.x, e.clientY - other.y);
      if (pv > 0) { tZ *= cv2 / pv; tZ = clamp(tZ, 0.22, 20); }
      nebDirty = true;
    }
  }
  ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
  e.preventDefault();
}, { passive: false });

cv.addEventListener('pointerup',     e => { delete ptrs[e.pointerId]; });
cv.addEventListener('pointercancel', e => { delete ptrs[e.pointerId]; });
cv.addEventListener('wheel', e => {
  tZ *= e.deltaY > 0 ? 0.91 : 1.1; tZ = clamp(tZ, 0.22, 20);
  nebDirty = true; e.preventDefault();
}, { passive: false });

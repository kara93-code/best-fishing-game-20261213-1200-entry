// All drawing, R2 presentation: one hero per frame (the fish, the line, the
// angler), a stripped HUD, deep water, and a ledger panel with big type.
import { SPOTS, TIDES, RODS, BAITS, DAY_TARGET } from './world.js';
import { SPECIES, activeSpecies } from './species.js';

export const W = 1280, H = 720, PANEL_X = 962, WATER_Y = 330;

const INK = '#10222c', PAPER = '#fdf6e3', GOLD = '#f7c873', RED = '#e2543e';

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
}
function text(c, s, x, y, size, color, weight = 700, align = 'left') {
  c.fillStyle = color; c.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  c.textAlign = align; c.textBaseline = 'alphabetic'; c.fillText(s, x, y);
}
function shadowText(c, s, x, y, size, color, align = 'left') {
  c.save(); c.shadowColor = 'rgba(6,16,24,.6)'; c.shadowBlur = 7; c.shadowOffsetY = 2;
  text(c, s, x, y, size, color, 800, align); c.restore();
}

export function drawFish(c, x, y, len, species, flip, alpha = 1, bend = 0) {
  c.save(); c.translate(x, y); c.scale(flip ? -1 : 1, 1); c.globalAlpha = alpha;
  const h = len * 0.36;
  c.fillStyle = species.fin; // forked tail
  c.beginPath(); c.moveTo(-len * 0.4, 0);
  c.quadraticCurveTo(-len * 0.74, -h * 1.05 + bend, -len * 0.64, -h * 0.12);
  c.quadraticCurveTo(-len * 0.58, 0, -len * 0.64, h * 0.12);
  c.quadraticCurveTo(-len * 0.74, h * 1.05 + bend, -len * 0.4, 0); c.fill();
  const g = c.createLinearGradient(0, -h, 0, h);
  g.addColorStop(0, species.hue); g.addColorStop(0.55, species.hue); g.addColorStop(1, species.fin);
  c.fillStyle = g; // body
  c.beginPath(); c.moveTo(-len * 0.46, 0);
  c.quadraticCurveTo(-len * 0.02, -h * 1.02, len * 0.36, -h * 0.4);
  c.quadraticCurveTo(len * 0.56, 0, len * 0.36, h * 0.4);
  c.quadraticCurveTo(-len * 0.02, h * 1.02, -len * 0.46, 0); c.fill();
  c.fillStyle = 'rgba(255,255,255,.38)'; // belly light
  c.beginPath(); c.ellipse(len * 0.05, h * 0.42, len * 0.3, h * 0.34, 0, 0, 7); c.fill();
  c.fillStyle = species.fin; // dorsal + pectoral fins
  c.beginPath(); c.moveTo(-len * 0.14, -h * 0.74);
  c.quadraticCurveTo(len * 0.04, -h * 1.04, len * 0.2, -h * 0.62); c.closePath(); c.fill();
  c.beginPath(); c.moveTo(len * 0.12, h * 0.3);
  c.quadraticCurveTo(len * 0.02, h * 0.85, -len * 0.1, h * 0.72); c.closePath(); c.fill();
  c.save(); c.beginPath(); c.moveTo(-len * 0.46, 0);
  c.quadraticCurveTo(-len * 0.02, -h * 1.02, len * 0.36, -h * 0.4);
  c.quadraticCurveTo(len * 0.56, 0, len * 0.36, h * 0.4);
  c.quadraticCurveTo(-len * 0.02, h * 1.02, -len * 0.46, 0); c.clip();
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = Math.max(1.2, len * 0.012);
  const sr = len * 0.075;
  for (let row = -3; row <= 3; row++) for (let col = -4; col <= 4; col++) {
    c.beginPath(); c.arc(col * sr * 1.5 + (row % 2) * sr * 0.75, row * sr * 0.95, sr, 0.15 * Math.PI, 0.85 * Math.PI); c.stroke();
  }
  c.restore();
  c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = Math.max(1.6, len * 0.018);
  for (const t of [0.24, 0.04, -0.16]) {
    c.beginPath(); c.moveTo(len * t, -h * 0.64); c.quadraticCurveTo(len * (t - 0.09), 0, len * t, h * 0.64); c.stroke();
  }
  if (species.id === 'koi') { c.fillStyle = RED; c.beginPath(); c.ellipse(-len * 0.02, -h * 0.18, len * 0.05, h * 0.2, 0.4, 0, 7); c.fill(); }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(len * 0.39, -h * 0.16, Math.min(10, len * 0.042), 0, 7); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(len * 0.41, -h * 0.16, Math.min(5.5, len * 0.024), 0, 7); c.fill();
  c.restore();
}

function drawSky(c, g, t) {
  const tide = TIDES[g.tide];
  const grad = c.createLinearGradient(0, 0, 0, WATER_Y);
  tide.sky.forEach((col, i) => grad.addColorStop(i / (tide.sky.length - 1), col));
  c.fillStyle = grad; c.fillRect(0, 0, PANEL_X, WATER_Y + 2);
  const sunX = 742, sunY = 92 + tide.sun * 196;
  const glow = c.createRadialGradient(sunX, sunY, 10, sunX, sunY, 300);
  glow.addColorStop(0, 'rgba(255,220,150,.95)'); glow.addColorStop(0.3, 'rgba(255,178,105,.42)'); glow.addColorStop(1, 'rgba(255,178,105,0)');
  c.fillStyle = glow; c.fillRect(sunX - 310, sunY - 310, 620, 620);
  c.fillStyle = '#ffe9b0'; c.beginPath(); c.arc(sunX, sunY, 42, 0, 7); c.fill();
  // warm layered clouds
  for (const [cx, cy, s, a] of [[210, 86, 1.15, .5], [480, 56, .8, .42], [860, 120, .95, .46], [620, 150, .6, .36], [90, 168, .7, .34]]) {
    const drift = ((t * 5 * s + cx) % 1120) - 70;
    c.fillStyle = `rgba(255,226,196,${a})`;
    for (const [dx, dy, r] of [[0, 0, 40], [44, 8, 30], [-46, 10, 28], [10, -16, 30]]) {
      c.beginPath(); c.ellipse(drift + dx * s, cy + dy * s, r * s * 1.6, r * s * 0.52, 0, 0, 7); c.fill();
    }
  }
  c.strokeStyle = 'rgba(28,42,66,.85)'; c.lineWidth = 2.6; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const bx = 300 + i * 104 + Math.sin(t * 0.7 + i) * 15, by = 104 + (i % 3) * 36 + Math.sin(t * 2 + i * 2) * 5;
    const flap = Math.sin(t * 7 + i * 1.7) * 6;
    c.beginPath(); c.moveTo(bx - 14, by + flap); c.quadraticCurveTo(bx - 4, by - 7, bx, by);
    c.quadraticCurveTo(bx + 4, by - 7, bx + 14, by + flap); c.stroke();
  }
  // mountain silhouettes, two depths
  c.fillStyle = 'rgba(70,92,128,.55)';
  c.beginPath(); c.moveTo(0, WATER_Y); c.lineTo(0, 262); c.lineTo(170, 196); c.lineTo(330, 252);
  c.lineTo(520, 188); c.lineTo(700, 256); c.lineTo(860, 210); c.lineTo(PANEL_X, 258); c.lineTo(PANEL_X, WATER_Y); c.fill();
  c.fillStyle = 'rgba(44,64,94,.8)';
  c.beginPath(); c.moveTo(0, WATER_Y); c.lineTo(0, 288); c.quadraticCurveTo(240, 238, 470, 282);
  c.quadraticCurveTo(700, 316, 850, 272); c.quadraticCurveTo(920, 254, PANEL_X, 282); c.lineTo(PANEL_X, WATER_Y); c.fill();
  // lighthouse on the right point
  c.fillStyle = '#ece4d0'; c.fillRect(884, 150, 30, 128);
  c.fillStyle = RED; c.fillRect(884, 176, 30, 19); c.fillRect(884, 222, 30, 19);
  c.fillStyle = INK; c.beginPath(); c.moveTo(878, 152); c.lineTo(899, 126); c.lineTo(920, 152); c.fill();
  c.fillStyle = '#ffd98a'; c.fillRect(893, 136, 12, 13);
  const beam = c.createLinearGradient(899, 142, 540, 226);
  beam.addColorStop(0, 'rgba(255,220,150,.3)'); beam.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = beam; c.beginPath(); c.moveTo(899, 138); c.lineTo(530, 192); c.lineTo(552, 256); c.lineTo(899, 148); c.fill();
}

function drawWater(c, g, t) {
  const tide = TIDES[g.tide];
  const grad = c.createLinearGradient(0, WATER_Y, 0, 664);
  tide.water.forEach((col, i) => grad.addColorStop(i / 2, col));
  c.fillStyle = grad; c.fillRect(0, WATER_Y, PANEL_X, 664 - WATER_Y);
  // light rays slanting into the depth
  c.save(); c.beginPath(); c.rect(0, WATER_Y, PANEL_X, 334); c.clip();
  for (let i = 0; i < 6; i++) {
    const x = 430 + i * 104 + Math.sin(t * 0.6 + i) * 12;
    const ray = c.createLinearGradient(x, WATER_Y, x - 90, 664);
    ray.addColorStop(0, 'rgba(255,214,150,.20)'); ray.addColorStop(1, 'rgba(255,214,150,0)');
    c.fillStyle = ray;
    c.beginPath(); c.moveTo(x, WATER_Y); c.lineTo(x + 44, WATER_Y); c.lineTo(x - 46, 664); c.lineTo(x - 118, 664); c.fill();
  }
  // sun path sparkle
  for (let i = 0; i < 52; i++) {
    const y = WATER_Y + 8 + (i * 37) % 300, spread = 30 + (y - WATER_Y) * 0.6;
    const x = 742 + Math.sin(i * 12.9898) * spread + Math.sin(t * 2.2 + i) * 8;
    c.fillStyle = `rgba(255,208,134,${0.55 - (y - WATER_Y) / 680})`;
    c.fillRect(x, y, 18 + (i % 5) * 8, 3);
  }
  const refl = c.createLinearGradient(0, WATER_Y, 0, WATER_Y + 190);
  refl.addColorStop(0, 'rgba(255,190,110,.4)'); refl.addColorStop(1, 'rgba(255,190,110,0)');
  c.fillStyle = refl;
  c.beginPath(); c.moveTo(694, WATER_Y); c.lineTo(792, WATER_Y); c.lineTo(838, WATER_Y + 190); c.lineTo(648, WATER_Y + 190); c.fill();
  // active species, readable silhouettes with rim light
  const active = activeSpecies(g.spot, g.tide);
  active.forEach((s, i) => {
    const speed = 15 + i * 5, span = PANEL_X + 260;
    const raw = (t * speed + i * 271) % span;
    const flip = i % 2 === 1;
    const x = flip ? PANEL_X + 130 - raw : raw - 130;
    const y = WATER_Y + 66 + s.depth * 238 + Math.sin(t * 1.4 + i * 2.4) * 9;
    drawFish(c, x, y, 66 + s.kg[1] * 10, s, flip, 0.5, Math.sin(t * 6 + i) * 5);
  });
  // kelp forest + rocks on the harbor floor
  c.strokeStyle = 'rgba(38,110,82,.5)'; c.lineWidth = 5; c.lineCap = 'round';
  for (let i = 0; i < 14; i++) {
    const x = 60 + (i * 97) % 880, hgt = 70 + (i * 61) % 110, sway = Math.sin(t * 1.3 + i * 1.4) * 14;
    c.beginPath(); c.moveTo(x, 664);
    c.quadraticCurveTo(x + sway * 0.3, 664 - hgt * 0.55, x + sway, 664 - hgt); c.stroke();
  }
  c.fillStyle = 'rgba(16,42,54,.85)';
  for (const [x, w, h] of [[120, 150, 40], [420, 190, 30], [700, 160, 44], [880, 130, 34]]) {
    c.beginPath(); c.ellipse(x, 668, w / 2, h, 0, Math.PI, 0); c.fill();
  }
  c.restore();
  // surface wave lines
  c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = 2.2;
  for (let row = 0; row < 5; row++) {
    const y = WATER_Y + 14 + row * 40;
    c.beginPath();
    for (let x = 0; x <= PANEL_X; x += 24) {
      const yy = y + Math.sin(x * 0.02 + t * 1.8 + row * 1.6) * 3;
      x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy);
    }
    c.stroke();
  }
  // reeds right shore
  c.strokeStyle = '#2f6b4a'; c.lineWidth = 4.5; c.lineCap = 'round';
  for (let i = 0; i < 22; i++) {
    const x = 886 + (i * 37) % 72, hgt = 70 + (i * 53) % 80, sway = Math.sin(t * 1.6 + i) * 6;
    c.beginPath(); c.moveTo(x, WATER_Y + 64); c.quadraticCurveTo(x + sway * 0.4, WATER_Y + 64 - hgt * 0.6, x + sway, WATER_Y + 64 - hgt); c.stroke();
    if (i % 4 === 0) { c.fillStyle = '#7a5230'; c.fillRect(x + sway - 3, WATER_Y + 56 - hgt, 7, 22); }
  }
  // foreground wave band
  c.fillStyle = 'rgba(8,34,48,.55)';
  c.beginPath(); c.moveTo(0, 664);
  for (let x = 0; x <= PANEL_X; x += 32) c.lineTo(x, 640 + Math.sin(x * 0.016 + t * 2.1) * 7);
  c.lineTo(PANEL_X, 664); c.fill();
}

function drawPierAndAngler(c, g, t) {
  // pier deck, foreground scale
  c.fillStyle = '#5f4128'; c.fillRect(0, 452, 330, 20);
  c.fillStyle = '#7d5836';
  for (let x = 4; x < 330; x += 46) c.fillRect(x, 452, 40, 7);
  c.fillStyle = '#4a3018';
  for (const x of [30, 132, 234, 306]) c.fillRect(x, 472, 17, 160);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2.2;
  for (const x of [38, 140, 242, 314]) { c.beginPath(); c.ellipse(x, 632, 34, 7, 0, 0, 7); c.stroke(); }
  c.fillStyle = '#8a6238'; c.fillRect(34, 404, 54, 48); c.strokeStyle = '#5f4125'; c.lineWidth = 3.4; c.strokeRect(34, 404, 54, 48);
  c.beginPath(); c.moveTo(34, 404); c.lineTo(88, 452); c.moveTo(88, 404); c.lineTo(34, 452); c.stroke();
  c.fillStyle = '#3a6396'; c.beginPath(); c.moveTo(104, 414); c.lineTo(146, 414); c.lineTo(139, 452); c.lineTo(111, 452); c.fill();
  c.fillStyle = 'rgba(255,205,120,.95)'; c.beginPath(); c.arc(296, 424, 11, 0, 7); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3.4; c.strokeRect(284, 410, 24, 32);
  // angler, hero scale
  const ax = 212, ay = 452;
  const lean = g.phase === 'reeling' ? -0.15 - g.tension * 0.0011 : g.phase === 'charging' ? -0.09 - g.power * 0.0018 : 0.03;
  c.save(); c.translate(ax, ay); c.scale(1.32, 1.32); c.rotate(lean);
  c.strokeStyle = '#22384c'; c.lineWidth = 14; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -66); c.lineTo(-16, 0); c.moveTo(3, -66); c.lineTo(23, 0); c.stroke();
  c.fillStyle = '#1c2c3c'; c.fillRect(-26, -6, 24, 8); c.fillRect(14, -6, 26, 8); // boots
  const coat = c.createLinearGradient(0, -132, 0, -56);
  coat.addColorStop(0, '#d95f47'); coat.addColorStop(1, '#a83e2e');
  c.fillStyle = coat; rr(c, -19, -132, 40, 74, 14); c.fill();
  c.fillStyle = '#8c3427'; c.fillRect(-19, -78, 40, 9);
  c.fillStyle = GOLD; c.fillRect(-16, -128, 34, 10); c.fillRect(10, -120, 9, 26);
  c.fillStyle = '#7c2d20'; for (const by of [-104, -92]) { c.beginPath(); c.arc(2, by, 2.6, 0, 7); c.fill(); }
  c.strokeStyle = 'rgba(60,20,14,.55)'; c.lineWidth = 2; c.strokeRect(-15, -70, 14, 11);
  c.fillStyle = GOLD; c.fillRect(-4, -78, 11, 9);
  c.fillStyle = '#eebd94'; c.beginPath(); c.arc(5, -150, 18, 0, 7); c.fill();
  c.fillStyle = '#5a3a26'; c.beginPath(); c.arc(12, -142, 9, 0, Math.PI); c.fill(); // beard
  c.fillStyle = '#2e5d7d'; c.beginPath(); c.arc(3, -156, 20, Math.PI, 0); c.fill(); c.fillRect(14, -158, 28, 7);
  c.strokeStyle = '#c9503c'; c.lineWidth = 12;
  c.beginPath(); c.moveTo(11, -114); c.lineTo(52, -90); c.moveTo(7, -105); c.lineTo(44, -73); c.stroke();
  c.fillStyle = '#eebd94'; c.beginPath(); c.arc(52, -90, 7, 0, 7); c.arc(44, -73, 7, 0, 7); c.fill();
  c.restore();
  const butt = { x: ax + 62, y: ay - 112 };
  const bendAmt = g.phase === 'reeling' ? g.tension * 0.42 : g.phase === 'charging' ? g.power * 0.34 : 7;
  const tip = { x: butt.x + 232, y: butt.y - 148 + bendAmt };
  c.strokeStyle = '#33240f'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(butt.x - 30, butt.y + 20);
  c.quadraticCurveTo(butt.x + 128, butt.y - 104 + bendAmt * 0.4, tip.x, tip.y); c.stroke();
  c.strokeStyle = 'rgba(247,200,115,.8)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(butt.x - 28, butt.y + 17);
  c.quadraticCurveTo(butt.x + 128, butt.y - 107 + bendAmt * 0.4, tip.x, tip.y - 2); c.stroke();
  c.fillStyle = GOLD; c.beginPath(); c.arc(butt.x + 18, butt.y - 10, 11, 0, 7); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.arc(butt.x + 18, butt.y - 10, 11, 0, 7); c.stroke();
  return tip;
}

function drawLineAndFish(c, g, t, tip) {
  if (g.phase === 'ready' || g.phase === 'charging') {
    const lx = tip.x + Math.sin(t * 2.4) * 11, ly = tip.y + 58;
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(tip.x, tip.y); c.lineTo(lx, ly); c.stroke();
    c.fillStyle = RED; c.beginPath(); c.arc(lx, ly + 7, 8, 0, 7); c.fill();
    c.fillStyle = PAPER; c.beginPath(); c.arc(lx, ly + 3, 8, Math.PI, 0); c.fill();
    if (g.phase === 'charging') {
      const px = tip.x + 46 + g.power * 4.4;
      c.setLineDash([8, 9]); c.strokeStyle = 'rgba(255,227,163,.95)'; c.lineWidth = 3.4;
      c.beginPath(); c.moveTo(tip.x, tip.y);
      c.quadraticCurveTo((tip.x + px) / 2, tip.y - 140, px, WATER_Y + 28); c.stroke(); c.setLineDash([]);
      c.strokeStyle = GOLD; c.lineWidth = 3; c.beginPath(); c.ellipse(px, WATER_Y + 30, 38, 10, 0, 0, 7); c.stroke();
      shadowText(c, `${Math.round(8 + g.power * 0.44)} m`, px, WATER_Y - 8, 30, '#ffe3a3', 'center');
    }
    return;
  }
  const f = g.fish;
  let fx, fy;
  if (g.phase === 'casting' || g.phase === 'waiting' || g.phase === 'bite') {
    fx = g.bobber.x; fy = g.bobber.y + (g.phase === 'bite' ? 16 : g.phase === 'waiting' ? Math.sin(t * 3) * 3 : 0);
  } else { fx = g.fishPos.x; fy = g.fishPos.y; }
  const sag = g.phase === 'reeling' ? Math.max(3, 40 - g.tension * 0.46) : 30;
  const hot = g.phase === 'reeling' && g.tension > 70;
  c.strokeStyle = hot ? '#ff8a66' : 'rgba(255,244,214,.96)';
  c.lineWidth = g.phase === 'reeling' ? 4.4 : 2.6;
  const mouthX = g.phase === 'reeling' && f ? fx - (118 + f.kg * 16) * 0.52 : fx;
  c.beginPath(); c.moveTo(tip.x, tip.y);
  c.quadraticCurveTo((tip.x + mouthX) / 2, Math.min(tip.y, fy) + sag, mouthX, fy - 6); c.stroke();

  if (g.phase === 'waiting' || g.phase === 'bite' || g.phase === 'casting') {
    for (let i = 0; i < 3; i++) {
      const r = ((t * 28 + i * 24) % 72) + 9;
      c.strokeStyle = `rgba(255,255,255,${0.6 - r / 130})`; c.lineWidth = 2.8;
      c.beginPath(); c.ellipse(g.bobber.x, WATER_Y + 32, r, r * 0.26, 0, 0, 7); c.stroke();
    }
    if (g.phase === 'bite') {
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 4;
      c.beginPath(); c.ellipse(g.bobber.x, WATER_Y + 32, 64 + Math.sin(t * 18) * 7, 17, 0, 0, 7); c.stroke();
      shadowText(c, '!', g.bobber.x + 36, WATER_Y - 26, 62, '#ffe3a3', 'center');
      if (f) drawFish(c, g.bobber.x - 36, WATER_Y + 82, 92 + f.kg * 12, f.species, false, 0.55, Math.sin(t * 10) * 9);
    }
    c.fillStyle = RED; c.beginPath(); c.arc(g.bobber.x, fy + 28, 11, 0, 7); c.fill();
    c.fillStyle = PAPER; c.beginPath(); c.arc(g.bobber.x, fy + 24, 11, Math.PI, 0); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2.2; c.beginPath(); c.moveTo(g.bobber.x, fy + 18); c.lineTo(g.bobber.x, fy + 5); c.stroke();
    return;
  }
  if (!f) return;
  // hooked fish leaping level, splash crown, droplets
  const len = 118 + f.kg * 16;
  c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3.4;
  c.beginPath(); c.ellipse(fx, WATER_Y + 34, 104, 22, 0, 0, 7); c.stroke();
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2 + t * 2.6;
    const r = 42 + ((i * 31 + Math.floor(t * 9) * 17) % 58);
    c.fillStyle = 'rgba(255,255,255,.9)';
    c.beginPath(); c.arc(fx + Math.cos(a) * r, WATER_Y + 30 + Math.sin(a) * r * 0.2 - (i % 5) * 10, 3.8, 0, 7); c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,.65)'; c.lineWidth = 3;
  for (const s of [-1, 1]) {
    c.beginPath(); c.moveTo(fx + s * 30, WATER_Y + 32);
    c.quadraticCurveTo(fx + s * 84, WATER_Y - 44, fx + s * 118, WATER_Y + 26); c.stroke();
  }
  c.save(); c.translate(fx, fy); c.rotate(-0.1 + Math.sin(t * 9) * 0.07); c.translate(-fx, -fy);
  drawFish(c, fx, fy, len, f.species, true, 1, Math.sin(t * 14) * 11);
  c.restore();
  // depth gauge: how deep the line is fishing
  const depthM = (2 + f.species.depth * 14).toFixed(0);
  const gx = Math.min(PANEL_X - 118, fx + len * 0.62 + 26), gy = WATER_Y - 138;
  rr(c, gx, gy, 92, 118, 13); c.fillStyle = 'rgba(8,24,34,.8)'; c.fill();
  c.strokeStyle = 'rgba(159,195,212,.6)'; c.lineWidth = 2; c.stroke();
  text(c, 'DEPTH', gx + 46, gy + 26, 15, '#9fc3d4', 800, 'center');
  text(c, `${depthM} m`, gx + 46, gy + 58, 30, PAPER, 800, 'center');
  rr(c, gx + 16, gy + 72, 60, 10, 5); c.fillStyle = '#1c3d4f'; c.fill();
  rr(c, gx + 16, gy + 72, Math.max(10, 60 * f.species.depth), 10, 5); c.fillStyle = GOLD; c.fill();
  text(c, f.perfect ? 'PERFECT +10%' : 'clean hook', gx + 46, gy + 106, 14, f.perfect ? GOLD : '#9fc3d4', 800, 'center');
  if (g.phase === 'reeling') {
    const label = `${f.species.name} · ${f.kg.toFixed(2)} kg`;
    c.font = '800 28px "Segoe UI", system-ui, sans-serif';
    const w = c.measureText(label).width + 40;
    rr(c, fx - w / 2, fy + 92, w, 48, 14); c.fillStyle = 'rgba(8,24,34,.86)'; c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 2.4; c.stroke();
    text(c, label, fx, fy + 126, 28, PAPER, 800, 'center');
  }
}

function drawHud(c, g) {
  c.save(); c.shadowColor = 'rgba(6,16,24,.6)'; c.shadowBlur = 7; c.shadowOffsetY = 2;
  c.fillStyle = PAPER; c.font = '800 54px Georgia, "Times New Roman", serif'; c.textAlign = 'left';
  c.fillText('D A W N   L E D G E R', 28, 62); c.restore();
  shadowText(c, '12 Species · 3 Tides · One Harbor', 30, 96, 22, '#ffe3a3');
  // one goal pill: the day's target, always readable
  const label = `${g.caught} caught · ${g.totalKg.toFixed(1)} kg · ${g.dayValue}/${DAY_TARGET} coins`;
  c.font = '800 24px "Segoe UI", system-ui, sans-serif';
  const w = c.measureText(label).width + 44;
  rr(c, 28, 112, w, 46, 23); c.fillStyle = 'rgba(8,24,34,.72)'; c.fill();
  c.strokeStyle = 'rgba(247,200,115,.7)'; c.lineWidth = 2; c.stroke();
  text(c, label, 50, 143, 24, PAPER, 800);
  if (g.dayValue >= DAY_TARGET) shadowText(c, 'TARGET MET!', 28 + w + 16, 143, 24, GOLD);
  // spot decision, visible: active spot lit, locked spot named with its rod
  let sx = 28;
  SPOTS.forEach((sp, i) => {
    const locked = sp.rod > g.rod;
    const label = locked ? `${sp.name} · needs ${RODS[sp.rod].name}` : sp.name;
    c.font = '800 19px "Segoe UI", system-ui, sans-serif';
    const sw = c.measureText(label).width + 34;
    rr(c, sx, 168, sw, 38, 19);
    c.fillStyle = i === g.spot ? GOLD : 'rgba(8,24,34,.62)'; c.fill();
    text(c, label, sx + 17, 193, 19, i === g.spot ? INK : locked ? '#8fb0c0' : PAPER, 800);
    sx += sw + 10;
  });
  // big action prompt when waiting for the player
  if (g.phase === 'ready') {
    shadowText(c, 'HOLD SPACE — release to cast', PANEL_X / 2 + 60, 196, 34, PAPER, 'center');
  }
  if (g.message && g.phase !== 'landed' && g.phase !== 'ready') {
    c.font = '800 28px "Segoe UI", system-ui, sans-serif';
    const mw = Math.min(880, c.measureText(g.message).width + 56);
    rr(c, (PANEL_X - mw) / 2, 606, mw, 52, 15); c.fillStyle = 'rgba(8,24,34,.82)'; c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 2.2; c.stroke();
    text(c, g.message, PANEL_X / 2, 642, 28, PAPER, 800, 'center');
  }
}

function drawBottom(c, g) {
  c.fillStyle = '#0b202d'; c.fillRect(0, 664, PANEL_X, 56);
  c.fillStyle = GOLD; c.fillRect(0, 664, PANEL_X, 3);
  text(c, `${SPOTS[g.spot].name} · ${TIDES[g.tide].name} ${TIDES[g.tide].clock}`, 26, 690, 21, PAPER, 800);
  text(c, `${RODS[g.rod].name} ${RODS[g.rod].cast} m · ${BAITS[g.bait].name}`, 26, 712, 16, '#9fc3d4', 600);
  const mx = 452, mw = 478;
  text(c, g.phase === 'reeling' && g.fishRunning ? 'FISH RUNNING — RELEASE!' : 'LINE TENSION', mx, 688, 17, g.phase === 'reeling' && g.fishRunning ? '#ff9a7a' : '#9fc3d4', 800);
  rr(c, mx, 694, mw, 18, 9); c.fillStyle = '#1c3d4f'; c.fill();
  const tv = g.phase === 'reeling' ? g.tension : g.phase === 'charging' ? g.power : 0;
  if (tv > 0) {
    const grad = c.createLinearGradient(mx, 0, mx + mw, 0);
    grad.addColorStop(0, '#7fc46a'); grad.addColorStop(0.62, '#f7c873'); grad.addColorStop(0.85, '#e2543e');
    rr(c, mx, 694, Math.max(18, mw * tv / 100), 18, 9); c.fillStyle = grad; c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(mx + mw * 0.85, 692); c.lineTo(mx + mw * 0.85, 714); c.stroke();
}

function drawPanel(c, g) {
  c.fillStyle = '#102936'; c.fillRect(PANEL_X, 0, W - PANEL_X, H);
  c.fillStyle = GOLD; c.fillRect(PANEL_X, 0, 3, H);
  const x = PANEL_X + 24, w = W - PANEL_X - 48;
  rr(c, x - 8, 16, w + 16, 74, 12); c.fillStyle = 'rgba(253,246,227,.1)'; c.fill();
  c.strokeStyle = 'rgba(247,200,115,.35)'; c.lineWidth = 1.6; c.stroke();
  c.fillStyle = PAPER; c.font = '800 28px Georgia, serif'; c.textAlign = 'left';
  c.fillText("Today's Ledger", x, 52);
  text(c, `${g.coins} coins · tide turns in ${g.castsLeft}`, x, 82, 17, GOLD, 700);
  [['LOG', 'log'], ['SHOP', 'shop']].forEach(([label, id], i) => {
    const tx = x + i * (w / 2 + 4), tw = w / 2 - 4;
    rr(c, tx, 98, tw, 46, 12);
    c.fillStyle = g.tab === id ? GOLD : '#1c3d4f'; c.fill();
    text(c, label, tx + tw / 2, 129, 22, g.tab === id ? INK : PAPER, 800, 'center');
  });
  if (g.tab === 'log') drawLog(c, g, x, w); else drawShop(c, g, x, w);
  const ay = 596;
  text(c, `Biting: ${SPOTS[g.spot].name} · ${TIDES[g.tide].name}`, x, ay, 17, '#9fc3d4', 800);
  activeSpecies(g.spot, g.tide).slice(0, 4).forEach((s, i) => {
    const sx = x + 36 + i * 70;
    drawFish(c, sx, ay + 32, 60, s, false, 0.95);
    text(c, s.name.split(' ').pop(), sx, ay + 62, 14, '#bcd9e8', 700, 'center');
  });
  text(c, '1-3 spot · B bait · T log/shop', x, H - 16, 15, '#7fa3b5', 600);
}

function drawLog(c, g, x, w) {
  let y = 162;
  if (!g.log.length) text(c, 'No fish yet — first cast!', x, y + 24, 21, '#bcd9e8', 600);
  for (const row of g.log.slice(-5)) {
    const fresh = row === g.log[g.log.length - 1] && g.freshLog > 0;
    rr(c, x, y, w, 54, 12); c.fillStyle = fresh ? 'rgba(247,200,115,.3)' : 'rgba(255,255,255,.07)'; c.fill();
    if (fresh) { c.strokeStyle = GOLD; c.lineWidth = 2.4; c.stroke(); }
    drawFish(c, x + 38, y + 27, 58, row.species, false, 1);
    text(c, row.species.name, x + 76, y + 25, row.species.name.length > 12 ? 17 : 19, PAPER, 800);
    text(c, row.perfect ? `${row.kg.toFixed(2)} kg · PERFECT +10%` : `${row.kg.toFixed(2)} kg · ${row.spot}`, x + 76, y + 46, 15, row.perfect ? GOLD : '#9fc3d4', 700);
    text(c, `+${row.coins}`, x + w - 12, y + 36, 24, GOLD, 800, 'right');
    y += 62;
  }
  const ty = 162 + Math.max(1, Math.min(5, g.log.length)) * 62 + 8;
  rr(c, x, ty, w, 54, 12); c.fillStyle = 'rgba(247,200,115,.18)'; c.fill();
  text(c, 'Day value', x + 16, ty + 36, 21, PAPER, 800);
  text(c, `${g.dayValue} / ${DAY_TARGET}`, x + w - 16, ty + 38, 27, GOLD, 800, 'right');
  rr(c, x, ty + 64, w, 13, 7); c.fillStyle = '#1c3d4f'; c.fill();
  rr(c, x, ty + 64, Math.max(13, w * Math.min(1, g.dayValue / DAY_TARGET)), 13, 7); c.fillStyle = GOLD; c.fill();
}

function drawShop(c, g, x, w) {
  let y = 170;
  text(c, 'RODS — gear opens deeper water', x, y, 16, '#9fc3d4', 800); y += 14;
  RODS.forEach((r, i) => {
    const owned = i <= g.rod, next = i === g.rod + 1;
    rr(c, x, y, w, 58, 12); c.fillStyle = next ? 'rgba(247,200,115,.22)' : 'rgba(255,255,255,.07)'; c.fill();
    if (next) { c.strokeStyle = GOLD; c.lineWidth = 2.4; c.stroke(); }
    text(c, r.name, x + 16, y + 26, 21, PAPER, 800);
    text(c, `cast ${r.cast} m · ${r.depth}`, x + 16, y + 48, 16, '#9fc3d4', 600);
    text(c, owned ? 'OWNED' : `${r.price} c`, x + w - 16, y + 38, 22, owned ? '#7fc46a' : g.coins >= r.price ? GOLD : '#e88a7a', 800, 'right');
    y += 66;
  });
  y += 6; text(c, 'BAIT — B switches owned bait', x, y, 16, '#9fc3d4', 800); y += 14;
  BAITS.forEach((b, i) => {
    const owned = g.baitsOwned.includes(i), equipped = g.bait === i;
    rr(c, x, y, w, 54, 12); c.fillStyle = equipped ? 'rgba(247,200,115,.22)' : 'rgba(255,255,255,.07)'; c.fill();
    if (equipped) { c.strokeStyle = GOLD; c.lineWidth = 2.4; c.stroke(); }
    text(c, b.name, x + 16, y + 24, 20, PAPER, 800);
    text(c, b.note, x + 16, y + 45, 15, '#9fc3d4', 600);
    text(c, equipped ? 'ON LINE' : owned ? 'owned' : `${b.price} c`, x + w - 16, y + 36, 20, equipped ? GOLD : owned ? '#7fc46a' : g.coins >= b.price ? GOLD : '#e88a7a', 800, 'right');
    y += 62;
  });
}

function drawWeighCard(c, g) {
  if (g.phase !== 'landed' || !g.fish) return;
  const f = g.fish, cx = PANEL_X / 2, cy = 398;
  c.fillStyle = 'rgba(6,18,26,.38)'; c.fillRect(0, 0, PANEL_X, 664);
  rr(c, cx - 262, cy - 158, 524, 316, 24); c.fillStyle = PAPER; c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke();
  text(c, f.perfect ? 'PERFECT HOOK! +10%' : 'LANDED!', cx, cy - 118, 34, RED, 800, 'center');
  drawFish(c, cx, cy - 20, 192 + f.kg * 10, f.species, false, 1, Math.sin(g.time * 8) * 7);
  text(c, f.species.name, cx, cy + 66, 42, INK, 800, 'center');
  text(c, `${f.kg.toFixed(2)} kg`, cx - 124, cy + 114, 48, INK, 800, 'center');
  text(c, `+${f.coins} coins`, cx + 128, cy + 114, 42, '#9a6a1e', 800, 'center');
  text(c, `Catch #${g.caught} logged · day value ${g.dayValue} / ${DAY_TARGET}`, cx, cy + 146, 20, '#5a6b74', 700, 'center');
}

export function drawScene(c, g) {
  const t = g.time;
  drawSky(c, g, t);
  drawWater(c, g, t);
  const tip = drawPierAndAngler(c, g, t);
  drawLineAndFish(c, g, t, tip);
  drawHud(c, g);
  drawBottom(c, g);
  drawPanel(c, g);
  drawWeighCard(c, g);
  const vig = c.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  vig.addColorStop(0, 'rgba(20,10,0,0)'); vig.addColorStop(1, 'rgba(20,10,0,.26)');
  c.fillStyle = vig; c.fillRect(0, 0, W, H);
}

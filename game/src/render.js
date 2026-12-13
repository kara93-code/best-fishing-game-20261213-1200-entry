// All drawing: dawn harbor, water, angler, line, fish, panel, meters.
import { SPOTS, TIDES, RODS, BAITS, DAY_TARGET } from './world.js';
import { SPECIES, activeSpecies } from './species.js';

export const W = 1280, H = 720, PANEL_X = 972, WATER_Y = 318;

const INK = '#12242f', PAPER = '#fdf6e3', GOLD = '#f7c873', RED = '#e2543e';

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
  c.save(); c.shadowColor = 'rgba(8,20,28,.55)'; c.shadowBlur = 6; c.shadowOffsetY = 2;
  text(c, s, x, y, size, color, 800, align); c.restore();
}

export function drawFish(c, x, y, len, species, flip, alpha = 1, bend = 0) {
  c.save(); c.translate(x, y); c.scale(flip ? -1 : 1, 1); c.globalAlpha = alpha;
  const h = len * 0.34;
  c.fillStyle = species.fin; // tail
  c.beginPath(); c.moveTo(-len * 0.42, 0);
  c.quadraticCurveTo(-len * 0.72, -h * 0.95 + bend, -len * 0.66, 0);
  c.quadraticCurveTo(-len * 0.72, h * 0.95 + bend, -len * 0.42, 0); c.fill();
  const g = c.createLinearGradient(0, -h, 0, h);
  g.addColorStop(0, species.hue); g.addColorStop(1, species.fin);
  c.fillStyle = g; // body
  c.beginPath(); c.moveTo(-len * 0.48, 0);
  c.quadraticCurveTo(-len * 0.05, -h, len * 0.34, -h * 0.42);
  c.quadraticCurveTo(len * 0.55, 0, len * 0.34, h * 0.42);
  c.quadraticCurveTo(-len * 0.05, h, -len * 0.48, 0); c.fill();
  c.fillStyle = species.fin; // dorsal fin
  c.beginPath(); c.moveTo(-len * 0.12, -h * 0.72);
  c.quadraticCurveTo(len * 0.06, -h * 1.05, len * 0.18, -h * 0.62); c.closePath(); c.fill();
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(1.5, len * 0.02); // gill + stripes
  for (const t of [0.22, 0.02, -0.18]) {
    c.beginPath(); c.moveTo(len * t, -h * 0.62); c.quadraticCurveTo(len * (t - 0.09), 0, len * t, h * 0.62); c.stroke();
  }
  if (species.id === 'koi') { c.fillStyle = RED; c.beginPath(); c.ellipse(len * 0.0, -h * 0.2, len * 0.055, h * 0.2, 0.4, 0, 7); c.fill(); }
  c.fillStyle = '#fff'; c.beginPath(); c.arc(len * 0.38, -h * 0.18, Math.min(9, len * 0.04), 0, 7); c.fill();
  c.fillStyle = INK; c.beginPath(); c.arc(len * 0.4, -h * 0.18, Math.min(5, len * 0.022), 0, 7); c.fill();
  c.restore();
}

function drawSky(c, g, t) {
  const tide = TIDES[g.tide];
  const grad = c.createLinearGradient(0, 0, 0, WATER_Y);
  tide.sky.forEach((col, i) => grad.addColorStop(i / (tide.sky.length - 1), col));
  c.fillStyle = grad; c.fillRect(0, 0, PANEL_X, WATER_Y + 2);
  const sunX = 700, sunY = 70 + tide.sun * 190;
  const glow = c.createRadialGradient(sunX, sunY, 8, sunX, sunY, 190);
  glow.addColorStop(0, 'rgba(255,214,140,.95)'); glow.addColorStop(0.25, 'rgba(255,180,110,.45)'); glow.addColorStop(1, 'rgba(255,180,110,0)');
  c.fillStyle = glow; c.fillRect(sunX - 200, sunY - 200, 400, 400);
  c.fillStyle = '#ffe3a3'; c.beginPath(); c.arc(sunX, sunY, 34, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,240,210,.5)';
  for (const [cx, cy, s] of [[180, 74, 1], [430, 48, 0.7], [850, 96, 0.85], [600, 130, 0.55]]) {
    const drift = ((t * 4 * s + cx) % 1100) - 60;
    for (const [dx, dy, r] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 26]]) {
      c.beginPath(); c.ellipse(drift + dx * s, cy + dy * s, r * s * 1.5, r * s * 0.55, 0, 0, 7); c.fill();
    }
  }
  c.strokeStyle = 'rgba(30,45,70,.8)'; c.lineWidth = 2.4; c.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const bx = 240 + i * 96 + Math.sin(t * 0.7 + i) * 14, by = 92 + (i % 3) * 34 + Math.sin(t * 2 + i * 2) * 5;
    const flap = Math.sin(t * 7 + i * 1.7) * 6;
    c.beginPath(); c.moveTo(bx - 13, by + flap); c.quadraticCurveTo(bx - 4, by - 6, bx, by);
    c.quadraticCurveTo(bx + 4, by - 6, bx + 13, by + flap); c.stroke();
  }
  // far hills + lighthouse + harbor roofs
  c.fillStyle = 'rgba(52,74,104,.75)';
  c.beginPath(); c.moveTo(0, WATER_Y); c.lineTo(0, 252); c.quadraticCurveTo(210, 196, 430, 246);
  c.quadraticCurveTo(650, 286, 820, 240); c.quadraticCurveTo(920, 216, PANEL_X, 250); c.lineTo(PANEL_X, WATER_Y); c.fill();
  c.fillStyle = '#e8e2d2'; c.fillRect(878, 128, 30, 118);
  c.fillStyle = RED; c.fillRect(878, 152, 30, 18); c.fillRect(878, 196, 30, 18);
  c.fillStyle = INK; c.beginPath(); c.moveTo(872, 130); c.lineTo(893, 106); c.lineTo(914, 130); c.fill();
  c.fillStyle = '#ffd98a'; c.fillRect(887, 116, 12, 12);
  const beam = c.createLinearGradient(893, 122, 560, 210);
  beam.addColorStop(0, 'rgba(255,220,150,.34)'); beam.addColorStop(1, 'rgba(255,220,150,0)');
  c.fillStyle = beam; c.beginPath(); c.moveTo(893, 118); c.lineTo(540, 176); c.lineTo(560, 238); c.lineTo(893, 128); c.fill();
  for (const [hx, hw, hh] of [[36, 64, 40], [112, 52, 32], [176, 70, 44]]) {
    c.fillStyle = '#33465e'; c.fillRect(hx, WATER_Y - hh, hw, hh);
    c.fillStyle = '#22344a'; c.beginPath(); c.moveTo(hx - 5, WATER_Y - hh); c.lineTo(hx + hw / 2, WATER_Y - hh - 22); c.lineTo(hx + hw + 5, WATER_Y - hh); c.fill();
    c.fillStyle = '#ffd98a'; c.fillRect(hx + 12, WATER_Y - hh + 14, 9, 11); c.fillRect(hx + hw - 22, WATER_Y - hh + 14, 9, 11);
  }
}

function drawWater(c, g, t) {
  const tide = TIDES[g.tide];
  const grad = c.createLinearGradient(0, WATER_Y, 0, 656);
  tide.water.forEach((col, i) => grad.addColorStop(i / 2, col));
  c.fillStyle = grad; c.fillRect(0, WATER_Y, PANEL_X, 656 - WATER_Y);
  // sun path sparkle
  for (let i = 0; i < 46; i++) {
    const y = WATER_Y + 8 + (i * 37) % 300, spread = 26 + (y - WATER_Y) * 0.55;
    const x = 700 + Math.sin(i * 12.9898) * spread + Math.sin(t * 2.2 + i) * 7;
    c.fillStyle = `rgba(255,205,130,${0.5 - (y - WATER_Y) / 700})`;
    c.fillRect(x, y, 16 + (i % 5) * 7, 2.6);
  }
  c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2;
  for (let row = 0; row < 7; row++) {
    const y = WATER_Y + 16 + row * 46;
    c.beginPath();
    for (let x = 0; x <= PANEL_X; x += 24) {
      const yy = y + Math.sin(x * 0.02 + t * 1.8 + row * 1.6) * 3;
      x === 0 ? c.moveTo(x, yy) : c.lineTo(x, yy);
    }
    c.stroke();
  }
  // underwater silhouettes of the active species
  const active = activeSpecies(g.spot, g.tide);
  active.forEach((s, i) => {
    const speed = 16 + i * 5, span = PANEL_X + 240;
    const raw = (t * speed + i * 263) % span;
    const flip = i % 2 === 1;
    const x = flip ? PANEL_X + 120 - raw : raw - 120;
    const y = WATER_Y + 52 + s.depth * 250 + Math.sin(t * 1.4 + i * 2.4) * 9;
    drawFish(c, x, y, 54 + s.kg[1] * 9, s, flip, 0.34, Math.sin(t * 6 + i) * 5);
  });
  // reeds at the reed edge / right shore
  c.strokeStyle = '#2f6b4a'; c.lineWidth = 4; c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const x = 872 + (i * 37) % 96, hgt = 66 + (i * 53) % 74, sway = Math.sin(t * 1.6 + i) * 6;
    c.beginPath(); c.moveTo(x, WATER_Y + 58); c.quadraticCurveTo(x + sway * 0.4, WATER_Y + 58 - hgt * 0.6, x + sway, WATER_Y + 58 - hgt); c.stroke();
    if (i % 4 === 0) { c.fillStyle = '#7a5230'; c.fillRect(x + sway - 3, WATER_Y + 50 - hgt, 6, 20); }
  }
  // moored boat
  c.save(); c.translate(548, WATER_Y + 2 + Math.sin(t * 1.7) * 2); c.scale(0.58, 0.58); c.rotate(Math.sin(t * 1.7) * 0.02);
  c.fillStyle = '#8a4a34'; c.beginPath(); c.moveTo(-72, 0); c.lineTo(72, 0); c.lineTo(48, 26); c.lineTo(-48, 26); c.fill();
  c.fillStyle = '#6d3826'; c.fillRect(-72, -6, 144, 8);
  c.strokeStyle = '#4a3220'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -4); c.lineTo(0, -74); c.stroke();
  c.fillStyle = 'rgba(253,246,227,.92)'; c.beginPath(); c.moveTo(3, -72); c.lineTo(3, -10); c.lineTo(46, -10); c.fill();
  c.restore();
}

function drawPierAndAngler(c, g, t) {
  // pier deck + posts
  c.fillStyle = '#6d4a2f'; c.fillRect(0, 430, 300, 16);
  c.fillStyle = '#7d5836';
  for (let x = 4; x < 300; x += 42) c.fillRect(x, 430, 36, 5);
  c.fillStyle = '#54381f';
  for (const x of [26, 118, 210, 282]) c.fillRect(x, 446, 14, 150);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
  for (const x of [33, 125, 217, 289]) { c.beginPath(); c.ellipse(x, 596, 30, 6, 0, 0, 7); c.stroke(); }
  // crates, bucket, lantern
  c.fillStyle = '#8a6238'; c.fillRect(38, 392, 46, 38); c.strokeStyle = '#5f4125'; c.lineWidth = 3; c.strokeRect(38, 392, 46, 38);
  c.beginPath(); c.moveTo(38, 392); c.lineTo(84, 430); c.moveTo(84, 392); c.lineTo(38, 430); c.stroke();
  c.fillStyle = '#3a6396'; c.beginPath(); c.moveTo(104, 400); c.lineTo(140, 400); c.lineTo(134, 430); c.lineTo(110, 430); c.fill();
  c.fillStyle = 'rgba(255,205,120,.9)'; c.beginPath(); c.arc(268, 404, 9, 0, 7); c.fill();
  c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(258, 392, 20, 26);
  // angler
  const ax = 196, ay = 430, lean = g.phase === 'reeling' ? -0.16 - g.tension * 0.0012 : g.phase === 'charging' ? -0.1 - g.power * 0.002 : 0.03;
  c.save(); c.translate(ax, ay); c.rotate(lean);
  c.strokeStyle = '#24384a'; c.lineWidth = 13; c.lineCap = 'round';
  c.beginPath(); c.moveTo(0, -64); c.lineTo(-14, 0); c.moveTo(2, -64); c.lineTo(20, 0); c.stroke(); // legs
  c.fillStyle = '#c9503c'; rr(c, -17, -128, 36, 70, 13); c.fill(); // coat
  c.fillStyle = '#a83e2e'; c.fillRect(-17, -76, 36, 8);
  c.fillStyle = '#e8b58c'; c.beginPath(); c.arc(4, -146, 17, 0, 7); c.fill(); // head
  c.fillStyle = '#2e5d7d'; c.beginPath(); c.arc(2, -152, 19, Math.PI, 0); c.fill(); c.fillRect(12, -154, 26, 6); // cap
  c.strokeStyle = '#c9503c'; c.lineWidth = 11;
  c.beginPath(); c.moveTo(10, -112); c.lineTo(48, -88); c.moveTo(6, -104); c.lineTo(40, -72); c.stroke(); // arms to rod
  c.restore();
  // rod: butt at hands, tip bends with tension / charge
  const butt = { x: ax + 44, y: ay - 82 };
  const bendAmt = g.phase === 'reeling' ? g.tension * 0.36 : g.phase === 'charging' ? g.power * 0.4 : 6;
  const tip = { x: butt.x + 196, y: butt.y - 128 + bendAmt };
  c.strokeStyle = '#3a2a18'; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(butt.x - 26, butt.y + 16);
  c.quadraticCurveTo(butt.x + 110, butt.y - 92 + bendAmt * 0.4, tip.x, tip.y); c.stroke();
  c.fillStyle = GOLD; c.beginPath(); c.arc(butt.x + 16, butt.y - 8, 9, 0, 7); c.fill();
  c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.arc(butt.x + 16, butt.y - 8, 9, 0, 7); c.stroke();
  return tip;
}

function drawLineAndFish(c, g, t, tip) {
  if (g.phase === 'ready' || g.phase === 'charging') {
    // lure dangling from the tip, swinging
    const lx = tip.x + Math.sin(t * 2.4) * 10, ly = tip.y + 52;
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 1.8;
    c.beginPath(); c.moveTo(tip.x, tip.y); c.lineTo(lx, ly); c.stroke();
    c.fillStyle = RED; c.beginPath(); c.arc(lx, ly + 6, 7, 0, 7); c.fill();
    c.fillStyle = PAPER; c.beginPath(); c.arc(lx, ly + 2, 7, Math.PI, 0); c.fill();
    if (g.phase === 'charging') {
      const px = tip.x + 40 + g.power * 4.6;
      c.setLineDash([7, 8]); c.strokeStyle = 'rgba(255,227,163,.9)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(tip.x, tip.y);
      c.quadraticCurveTo((tip.x + px) / 2, tip.y - 130, px, WATER_Y + 26); c.stroke(); c.setLineDash([]);
      c.strokeStyle = GOLD; c.beginPath(); c.ellipse(px, WATER_Y + 28, 34, 9, 0, 0, 7); c.stroke();
      shadowText(c, `${Math.round(8 + g.power * 0.44)} m`, px, WATER_Y - 6, 26, '#ffe3a3', 'center');
    }
    return;
  }
  const f = g.fish;
  let fx, fy;
  if (g.phase === 'casting') { fx = g.bobber.x; fy = g.bobber.y; }
  else if (g.phase === 'waiting' || g.phase === 'bite') { fx = g.bobber.x; fy = g.bobber.y + (g.phase === 'bite' ? 14 : Math.sin(t * 3) * 3); }
  else { fx = g.fishPos.x; fy = g.fishPos.y; }
  const sag = g.phase === 'reeling' ? Math.max(4, 46 - g.tension * 0.5) : 34;
  const hot = g.phase === 'reeling' && g.tension > 72;
  c.strokeStyle = hot ? '#ff7a5c' : 'rgba(255,255,255,.92)';
  c.lineWidth = g.phase === 'reeling' ? 3.4 : 2.2;
  c.beginPath(); c.moveTo(tip.x, tip.y);
  c.quadraticCurveTo((tip.x + fx) / 2, Math.min(tip.y, fy) + sag, fx, fy); c.stroke();

  if (g.phase === 'waiting' || g.phase === 'bite' || g.phase === 'casting') {
    // ripples + bobber
    for (let i = 0; i < 3; i++) {
      const r = ((t * 26 + i * 22) % 66) + 8;
      c.strokeStyle = `rgba(255,255,255,${0.55 - r / 130})`; c.lineWidth = 2.4;
      c.beginPath(); c.ellipse(g.bobber.x, WATER_Y + 30, r, r * 0.26, 0, 0, 7); c.stroke();
    }
    if (g.phase === 'bite') {
      c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3.4;
      c.beginPath(); c.ellipse(g.bobber.x, WATER_Y + 30, 58 + Math.sin(t * 18) * 6, 15, 0, 0, 7); c.stroke();
      shadowText(c, '!', g.bobber.x + 30, WATER_Y - 22, 54, '#ffe3a3', 'center');
      // the shadow that took it, right under the bobber
      if (f) drawFish(c, g.bobber.x - 30, WATER_Y + 72, 78 + f.kg * 10, f.species, false, 0.4, Math.sin(t * 10) * 8);
    }
    c.fillStyle = RED; c.beginPath(); c.arc(g.bobber.x, fy + 26, 10, 0, 7); c.fill();
    c.fillStyle = PAPER; c.beginPath(); c.arc(g.bobber.x, fy + 22, 10, Math.PI, 0); c.fill();
    c.strokeStyle = INK; c.lineWidth = 2; c.beginPath(); c.moveTo(g.bobber.x, fy + 16); c.lineTo(g.bobber.x, fy + 4); c.stroke();
    return;
  }
  if (!f) return;
  // hooked fish: thrashing at / above the surface, splash ring, weight label
  const len = 84 + f.kg * 13;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + t * 3;
    const r = 34 + ((i * 29 + Math.floor(t * 9) * 13) % 44);
    c.fillStyle = 'rgba(255,255,255,.85)';
    c.beginPath(); c.arc(fx + Math.cos(a) * r, WATER_Y + 30 + Math.sin(a) * r * 0.22 - (i % 4) * 7, 3.4, 0, 7); c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 3;
  c.beginPath(); c.ellipse(fx, WATER_Y + 32, 86, 19, 0, 0, 7); c.stroke();
  c.save(); c.translate(fx, fy); c.rotate(-0.22 + Math.sin(t * 9) * 0.1); c.translate(-fx, -fy);
  drawFish(c, fx, fy, len, f.species, true, 1, Math.sin(t * 14) * 10);
  c.restore();
  if (g.phase === 'reeling') {
    const label = `${f.species.name} · ${f.kg.toFixed(2)} kg`;
    c.font = '800 25px "Segoe UI", system-ui, sans-serif';
    const w = c.measureText(label).width + 34;
    rr(c, fx - w / 2, fy + 74, w, 42, 12); c.fillStyle = 'rgba(10,28,38,.82)'; c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 2; c.stroke();
    text(c, label, fx, fy + 104, 25, PAPER, 800, 'center');
  }
}

function drawHud(c, g, t) {
  shadowText(c, 'DAWN LEDGER', 26, 58, 46, PAPER);
  shadowText(c, '12 Species · 3 Tides · One Harbor', 28, 90, 21, '#ffe3a3');
  const tide = TIDES[g.tide];
  const chips = [
    [`${tide.clock}  ${tide.name}`, `next tide in ${g.castsLeft} casts`],
    [`${g.caught} caught`, `${g.totalKg.toFixed(1)} kg today`],
    [`${g.dayValue} / ${DAY_TARGET} coins`, g.dayValue >= DAY_TARGET ? 'TARGET MET!' : 'day target'],
  ];
  chips.forEach(([big, small], i) => {
    const x = 26 + i * 218, y = 108;
    rr(c, x, y, 204, 62, 13); c.fillStyle = 'rgba(10,28,38,.66)'; c.fill();
    c.strokeStyle = 'rgba(247,200,115,.55)'; c.lineWidth = 1.6; c.stroke();
    text(c, big, x + 14, y + 30, 22, PAPER, 800);
    text(c, small, x + 16, y + 52, 16, '#bcd9e8', 600);
  });
  // spot tabs over the water's left sky
  SPOTS.forEach((s, i) => {
    const x = 26 + i * 218, y = 182, locked = RODS[g.rod].cast < 30 && s.needRod > g.rod;
    rr(c, x, y, 204, 54, 12);
    c.fillStyle = i === g.spot ? 'rgba(247,200,115,.92)' : 'rgba(10,28,38,.6)'; c.fill();
    text(c, `${i + 1}  ${s.name}`, x + 14, y + 25, 20, i === g.spot ? INK : PAPER, 800);
    text(c, locked ? 'needs Harbor Rod' : s.sub, x + 14, y + 45, 15, i === g.spot ? '#5a4322' : '#bcd9e8', 600);
  });
  // message banner
  if (g.message && g.phase !== 'landed') {
    c.font = '800 27px "Segoe UI", system-ui, sans-serif';
    const w = Math.min(900, c.measureText(g.message).width + 52);
    rr(c, (PANEL_X - w) / 2, 598, w, 50, 14); c.fillStyle = 'rgba(10,28,38,.78)'; c.fill();
    c.strokeStyle = GOLD; c.lineWidth = 2; c.stroke();
    text(c, g.message, PANEL_X / 2, 632, 27, PAPER, 800, 'center');
  }
}

function drawBottom(c, g) {
  c.fillStyle = '#0d2431'; c.fillRect(0, 656, PANEL_X, 64);
  c.fillStyle = GOLD; c.fillRect(0, 656, PANEL_X, 3);
  text(c, RODS[g.rod].name, 26, 684, 21, PAPER, 800);
  text(c, `cast ${RODS[g.rod].cast} m · ${RODS[g.rod].depth}`, 26, 708, 15, '#9fc3d4', 600);
  text(c, BAITS[g.bait].name, 236, 684, 21, PAPER, 800);
  text(c, BAITS[g.bait].note, 236, 708, 15, '#9fc3d4', 600);
  // tension meter
  const mx = 520, mw = 420;
  text(c, 'LINE TENSION', mx, 680, 15, '#9fc3d4', 800);
  rr(c, mx, 688, mw, 20, 10); c.fillStyle = '#1c3d4f'; c.fill();
  const tv = g.phase === 'reeling' ? g.tension : g.phase === 'charging' ? g.power : 0;
  if (tv > 0) {
    const grad = c.createLinearGradient(mx, 0, mx + mw, 0);
    grad.addColorStop(0, '#7fc46a'); grad.addColorStop(0.62, '#f7c873'); grad.addColorStop(0.85, '#e2543e');
    rr(c, mx, 688, Math.max(20, mw * tv / 100), 20, 10); c.fillStyle = grad; c.fill();
  }
  c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(mx + mw * 0.85, 686); c.lineTo(mx + mw * 0.85, 710); c.stroke();
  text(c, g.phase === 'reeling' ? (g.fishRunning ? 'FISH RUNNING — RELEASE!' : 'HOLD to reel') : 'hold SPACE to charge cast', mx + mw, 680, 15, g.fishRunning && g.phase === 'reeling' ? '#ff9a7a' : '#9fc3d4', 800, 'right');
}

function drawPanel(c, g) {
  c.fillStyle = '#122c3a'; c.fillRect(PANEL_X, 0, W - PANEL_X, H);
  c.fillStyle = GOLD; c.fillRect(PANEL_X, 0, 3, H);
  const x = PANEL_X + 22, w = W - PANEL_X - 44;
  text(c, "TODAY'S LEDGER", x, 48, 24, PAPER, 800);
  text(c, `${g.coins} coins in purse`, x, 76, 18, GOLD, 700);
  // tabs
  [['LOG', 'log'], ['SHOP', 'shop']].forEach(([label, id], i) => {
    const tx = x + i * (w / 2 + 4), tw = w / 2 - 4;
    rr(c, tx, 92, tw, 42, 11);
    c.fillStyle = g.tab === id ? GOLD : '#1c3d4f'; c.fill();
    text(c, label, tx + tw / 2, 120, 20, g.tab === id ? INK : PAPER, 800, 'center');
  });
  if (g.tab === 'log') drawLog(c, g, x, w); else drawShop(c, g, x, w);
  // species active here & now, silhouettes
  const ay = 590;
  text(c, `Biting at ${SPOTS[g.spot].name} · ${TIDES[g.tide].name}`, x, ay, 16, '#9fc3d4', 800);
  activeSpecies(g.spot, g.tide).slice(0, 4).forEach((s, i) => {
    const sx = x + 34 + i * 68;
    drawFish(c, sx, ay + 30, 56, s, false, 0.95);
    text(c, s.name.split(' ').pop(), sx, ay + 58, 13, '#bcd9e8', 700, 'center');
  });
  text(c, `${SPECIES.length} species in the harbor book`, x, ay + 82, 15, '#7fa3b5', 600);
  text(c, 'SPACE cast / hook / reel · 1-3 spot · B bait', x, H - 18, 14, '#7fa3b5', 600);
}

function drawLog(c, g, x, w) {
  let y = 168;
  if (!g.log.length) text(c, 'No fish yet — first cast!', x, y + 8, 19, '#bcd9e8', 600);
  for (const row of g.log.slice(-6)) {
    const fresh = row === g.log[g.log.length - 1] && g.freshLog > 0;
    rr(c, x, y, w, 42, 10); c.fillStyle = fresh ? 'rgba(247,200,115,.28)' : 'rgba(255,255,255,.06)'; c.fill();
    if (fresh) { c.strokeStyle = GOLD; c.lineWidth = 2; c.stroke(); }
    drawFish(c, x + 32, y + 21, 48, row.species, false, 1);
    text(c, row.species.name, x + 64, y + 20, 17, PAPER, 800);
    text(c, `${row.kg.toFixed(2)} kg · ${row.spot}`, x + 64, y + 37, 14, '#9fc3d4', 600);
    text(c, `+${row.coins}`, x + w - 10, y + 29, 21, GOLD, 800, 'right');
    y += 50;
  }
  const ty = 476;
  c.fillStyle = 'rgba(247,200,115,.16)'; rr(c, x, ty, w, 46, 11); c.fill();
  text(c, 'Day value', x + 14, ty + 30, 19, PAPER, 800);
  text(c, `${g.dayValue} / ${DAY_TARGET}`, x + w - 14, ty + 32, 24, GOLD, 800, 'right');
  rr(c, x, ty + 54, w, 12, 6); c.fillStyle = '#1c3d4f'; c.fill();
  rr(c, x, ty + 54, Math.max(12, w * Math.min(1, g.dayValue / DAY_TARGET)), 12, 6); c.fillStyle = GOLD; c.fill();
}

function drawShop(c, g, x, w) {
  let y = 160;
  text(c, 'RODS — gear opens deeper water', x, y, 15, '#9fc3d4', 800); y += 12;
  RODS.forEach((r, i) => {
    const owned = i <= g.rod, next = i === g.rod + 1, afford = g.coins >= r.price;
    rr(c, x, y, w, 54, 11); c.fillStyle = next ? 'rgba(247,200,115,.2)' : 'rgba(255,255,255,.06)'; c.fill();
    if (next) { c.strokeStyle = GOLD; c.lineWidth = 2; c.stroke(); }
    text(c, r.name, x + 14, y + 24, 20, PAPER, 800);
    text(c, `cast ${r.cast} m · ${r.depth}`, x + 14, y + 44, 15, '#9fc3d4', 600);
    text(c, owned ? 'OWNED' : `${r.price} c`, x + w - 14, y + 34, 21, owned ? '#7fc46a' : afford ? GOLD : '#e88a7a', 800, 'right');
    y += 62;
  });
  y += 4; text(c, 'BAIT — B switches owned bait', x, y, 15, '#9fc3d4', 800); y += 12;
  BAITS.forEach((b, i) => {
    const owned = g.baitsOwned.includes(i), equipped = g.bait === i;
    rr(c, x, y, w, 50, 11); c.fillStyle = equipped ? 'rgba(247,200,115,.2)' : 'rgba(255,255,255,.06)'; c.fill();
    if (equipped) { c.strokeStyle = GOLD; c.lineWidth = 2; c.stroke(); }
    text(c, b.name, x + 14, y + 22, 19, PAPER, 800);
    text(c, b.note, x + 14, y + 41, 14, '#9fc3d4', 600);
    text(c, equipped ? 'ON LINE' : owned ? 'owned' : `${b.price} c`, x + w - 14, y + 35, 19, equipped ? GOLD : owned ? '#7fc46a' : g.coins >= b.price ? GOLD : '#e88a7a', 800, 'right');
    y += 58;
  });
  text(c, `Purse ${g.coins} c · today ${g.dayValue} c`, x, y + 14, 17, PAPER, 800);
}

function drawWeighCard(c, g) {
  if (g.phase !== 'landed' || !g.fish) return;
  const f = g.fish, cx = PANEL_X / 2, cy = 400;
  c.fillStyle = 'rgba(8,20,28,.35)'; c.fillRect(0, 0, PANEL_X, 656);
  rr(c, cx - 250, cy - 150, 500, 300, 22); c.fillStyle = PAPER; c.fill();
  c.strokeStyle = GOLD; c.lineWidth = 5; c.stroke();
  text(c, 'LANDED!', cx, cy - 96, 30, RED, 800, 'center');
  drawFish(c, cx, cy - 26, 196 + f.kg * 10, f.species, false, 1, Math.sin(g.time * 8) * 6);
  text(c, f.species.name, cx, cy + 52, 38, INK, 800, 'center');
  text(c, `${f.kg.toFixed(2)} kg`, cx - 118, cy + 108, 44, INK, 800, 'center');
  text(c, `+${f.coins} coins`, cx + 122, cy + 108, 40, '#9a6a1e', 800, 'center');
  text(c, `Catch #${g.caught} logged · day value ${g.dayValue} / ${DAY_TARGET}`, cx, cy + 140, 19, '#5a6b74', 700, 'center');
}

export function drawScene(c, g) {
  const t = g.time;
  drawSky(c, g, t);
  drawWater(c, g, t);
  const tip = drawPierAndAngler(c, g, t);
  drawLineAndFish(c, g, t, tip);
  drawHud(c, g, t);
  drawBottom(c, g);
  drawPanel(c, g);
  drawWeighCard(c, g);
}

// DAWN LEDGER game loop: cast -> read the bite -> reel against tension ->
// weigh -> log -> shop -> deeper water. One loop, every catch feeds the next.
import { drawScene, W, H, PANEL_X, WATER_Y } from './render.js';
import { SPOTS, TIDES, RODS, BAITS, CASTS_PER_TIDE } from './world.js';
import { SPECIES, pickSpecies, weighFish } from './species.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
let seed = Number(params.get('seed') || 7);
const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

const g = {
  time: 0, phase: 'ready', spot: 0, tide: 0, castsLeft: CASTS_PER_TIDE,
  rod: 0, bait: 0, baitsOwned: [0], coins: 0,
  caught: 0, totalKg: 0, dayValue: 0, log: [], tab: 'log',
  power: 0, charging: false, holding: false,
  bobber: { x: 640, y: WATER_Y }, castFrom: null, castT: 0,
  waitT: 0, biteT: 0, nibbles: 0, fish: null,
  fishPos: { x: 640, y: WATER_Y + 30 }, distance: 0, tension: 0,
  fishRunning: false, runT: 0, message: '', messageT: 0, freshLog: 0,
};

function say(msg, secs = 3.2) { g.message = msg; g.messageT = secs; status.textContent = msg; }

function startCast() {
  const dist = 8 + g.power * 0.44;
  const reach = Math.min(1, dist / RODS[g.rod].cast);
  g.bobber.x = 470 + reach * 430;
  g.castFrom = { x: 436, y: 220 };
  g.castT = 0; g.phase = 'casting'; g.power = 0;
  say(`Cast ${Math.round(dist)} m into ${SPOTS[g.spot].name}…`, 2);
}

function landBobber() {
  g.phase = 'waiting';
  g.waitT = 1.6 + rand() * 3.2 - (g.bait === 0 ? 0.7 : 0);
  g.nibbles = 0;
  const species = pickSpecies(g.spot, g.tide, g.bait, rand);
  const { kg, coins } = weighFish(species, rand);
  g.fish = { species, kg, coins };
  say('Watch the bobber… small dips = small fish, long pull = big one.', 3.6);
}

function hookFish() {
  const window = g.fish.kg > 2.2 ? 1.15 : 0.8;
  g.fish.perfect = g.biteT >= window * 0.6; // hooked in the first 40% of the window
  if (g.fish.perfect) g.fish.coins = Math.round(g.fish.coins * 1.1);
  g.phase = 'reeling';
  g.distance = g.bobber.x - 300;
  g.tension = 34; g.runT = 0.8 + rand() * 1.2; g.fishRunning = false;
  g.fishPos = { x: g.bobber.x - 30, y: WATER_Y + 18 };
  say(g.fish.perfect ? `PERFECT HOOK! ${g.fish.species.name} +10% value — hold to reel, release when it runs!` : `Hooked! ${g.fish.species.name} — hold to reel, release when it runs!`, 3);
}

function landFish() {
  const f = g.fish;
  g.caught++; g.totalKg += f.kg; g.dayValue += f.coins; g.coins += f.coins;
  g.log.push({ species: f.species, kg: f.kg, coins: f.coins, spot: SPOTS[g.spot].name, perfect: !!f.perfect });
  g.phase = 'landed'; g.freshLog = 6; g.tab = 'log';
  say(`${f.species.name} ${f.kg.toFixed(2)} kg — +${f.coins} coins logged!`, 4);
}

function loseFish(why) {
  g.phase = 'ready'; g.fish = null; g.tension = 0;
  say(why, 3.4);
  advanceTide();
}

function advanceTide() {
  g.castsLeft--;
  if (g.castsLeft <= 0) {
    g.tide = (g.tide + 1) % TIDES.length;
    g.castsLeft = CASTS_PER_TIDE;
    say(`Tide turns: ${TIDES[g.tide].name} ${TIDES[g.tide].clock} — different fish bite now.`, 4);
  }
}

function press() {
  if (g.phase === 'ready') { g.phase = 'charging'; g.power = 0; g.charging = true; }
  else if (g.phase === 'bite') hookFish();
  else if (g.phase === 'waiting') { loseFish('Too soon — you yanked the bait away. Wait for the long pull!'); }
  else if (g.phase === 'landed') { g.phase = 'ready'; g.fish = null; advanceTide(); say('Hold SPACE to charge the next cast.', 2.6); }
  g.holding = true;
}
function release() {
  g.holding = false;
  if (g.phase === 'charging') { g.charging = false; startCast(); }
}

function chooseSpot(i) {
  if (SPOTS[i].needRod > g.rod) { say(`${SPOTS[i].name} needs the ${RODS[SPOTS[i].needRod].name} — buy it in the SHOP.`, 3.4); g.tab = 'shop'; return; }
  g.spot = i;
  say(`${SPOTS[i].name}: ${SPOTS[i].sub}.`, 2.4);
}
function cycleBait() {
  const owned = g.baitsOwned;
  g.bait = owned[(owned.indexOf(g.bait) + 1) % owned.length];
  say(`${BAITS[g.bait].name} on the line — ${BAITS[g.bait].note}.`, 2.6);
}

function panelClick(x, y) {
  const px = PANEL_X + 24, w = W - PANEL_X - 48;
  if (y > 98 && y < 144) { g.tab = x < px + w / 2 ? 'log' : 'shop'; return; }
  if (g.tab !== 'shop') return;
  let ry = 184;
  for (let i = 0; i < RODS.length; i++, ry += 66) {
    if (y > ry && y < ry + 58 && i === g.rod + 1) {
      if (g.coins >= RODS[i].price) { g.coins -= RODS[i].price; g.rod = i; say(`${RODS[i].name} bought! Cast ${RODS[i].cast} m — deeper water open.`, 4); }
      else say(`Need ${RODS[i].price} coins for the ${RODS[i].name} — you have ${g.coins}.`, 3.4);
      return;
    }
  }
  ry += 20;
  for (let i = 0; i < BAITS.length; i++, ry += 62) {
    if (y > ry && y < ry + 54) {
      if (g.baitsOwned.includes(i)) { g.bait = i; say(`${BAITS[i].name} on the line.`, 2.4); }
      else if (g.coins >= BAITS[i].price) { g.coins -= BAITS[i].price; g.baitsOwned.push(i); g.bait = i; say(`${BAITS[i].name} bought and on the line!`, 3.4); }
      else say(`Need ${BAITS[i].price} coins for ${BAITS[i].name} — you have ${g.coins}.`, 3.4);
      return;
    }
  }
}

function toGame(e) {
  const r = canvas.getBoundingClientRect();
  const scale = Math.min(r.width / W, r.height / H);
  return { x: (e.clientX - r.left - (r.width - W * scale) / 2) / scale, y: (e.clientY - r.top - (r.height - H * scale) / 2) / scale };
}
canvas.addEventListener('pointerdown', e => {
  const p = toGame(e);
  if (p.x > PANEL_X) { panelClick(p.x, p.y); return; }
  if (p.y > 664 && p.x < 440 && g.phase === 'ready') { chooseSpot((g.spot + 1) % SPOTS.length); return; }
  press();
});
addEventListener('pointerup', release);
addEventListener('keydown', e => {
  if (e.repeat) return;
  if (e.code === 'Space') { e.preventDefault(); press(); }
  if (e.key >= '1' && e.key <= '3' && g.phase === 'ready') chooseSpot(Number(e.key) - 1);
  if (e.key === 'b' || e.key === 'B') cycleBait();
  if (e.key === 't' || e.key === 'T') g.tab = g.tab === 'log' ? 'shop' : 'log';
});
addEventListener('keyup', e => { if (e.code === 'Space') release(); });

function update(dt) {
  g.time += dt;
  if (g.messageT > 0) { g.messageT -= dt; if (g.messageT <= 0) g.message = ''; }
  if (g.freshLog > 0) g.freshLog -= dt;
  if (g.phase === 'charging') g.power = Math.min(100, g.power + dt * 62);
  else if (g.phase === 'casting') {
    g.castT += dt * 1.5;
    const t = Math.min(1, g.castT);
    g.bobber.y = g.castFrom.y + (WATER_Y - g.castFrom.y) * t - Math.sin(t * Math.PI) * 120;
    if (t >= 1) { g.bobber.y = WATER_Y; landBobber(); }
  } else if (g.phase === 'waiting') {
    g.waitT -= dt;
    if (g.waitT < 1.1 && g.nibbles === 0) { g.nibbles = 1; say(g.fish.kg > 2.2 ? 'A long, slow pull building…' : 'Quick little dips — something small…', 1.6); }
    if (g.waitT <= 0) { g.phase = 'bite'; g.biteT = g.fish.kg > 2.2 ? 1.15 : 0.8; say('NOW! Press SPACE to hook!', 1.2); }
  } else if (g.phase === 'bite') {
    g.biteT -= dt;
    if (g.biteT <= 0) loseFish('It spat the hook — press the moment the bobber dives.');
  } else if (g.phase === 'reeling') {
    const f = g.fish;
    g.runT -= dt;
    if (g.runT <= 0) { g.fishRunning = !g.fishRunning; g.runT = g.fishRunning ? 0.7 + rand() * 0.9 : 1.1 + rand() * 1.4; }
    const lineStrength = RODS[g.rod].line;
    if (g.holding) {
      g.tension += dt * (g.fishRunning ? 52 : 17) * (0.6 + f.species.fight) / lineStrength;
      g.distance -= dt * (g.fishRunning ? 6 : 86);
    } else {
      g.tension -= dt * 46;
      if (g.fishRunning) g.distance += dt * 34;
    }
    g.tension = Math.max(0, g.tension);
    g.fishPos.x = 300 + Math.max(0, g.distance);
    g.fishPos.y = WATER_Y + 14 + Math.sin(g.time * 7) * 12 - (g.fishRunning ? 16 : 0);
    if (g.tension >= 100) loseFish('SNAP! The line broke — release while the fish runs.');
    else if (g.distance <= 26) landFish();
  }
}

// ---- screenshot staging: real game state, posed for the camera ----
function stage(name) {
  const add = (id, kg) => {
    const species = SPECIES.find(s => s.id === id);
    const coins = Math.round(kg * species.coin);
    g.log.push({ species, kg, coins, spot: SPOTS[g.spot].name });
    g.caught++; g.totalKg += kg; g.dayValue += coins; g.coins += coins;
  };
  if (name === 'cover') {
    g.spot = 2; g.rod = 1; g.bait = 2; g.baitsOwned = [0, 1, 2]; g.tide = 0; g.castsLeft = 2;
    add('bream', 1.84); add('bass', 2.63); add('eel', 1.92); add('cod', 4.41);
    const species = SPECIES.find(s => s.id === 'tuna');
    g.fish = { species, kg: 7.84, coins: 298, perfect: true };
    g.phase = 'reeling'; g.tension = 81; g.fishRunning = true; g.holding = true;
    g.fishPos = { x: 702, y: WATER_Y - 26 }; g.distance = 348; g.bobber.x = 700;
    g.message = 'FISH RUNNING — release or the line snaps!'; g.messageT = 99; g.time = 4.2;
  } else if (name === 'weigh') {
    g.spot = 1; g.tide = 0; g.castsLeft = 3;
    add('sprat', 0.52); add('perch', 1.08); add('mullet', 1.31);
    const species = SPECIES.find(s => s.id === 'koi');
    g.fish = { species, kg: 3.26, coins: 196, perfect: true };
    g.caught++; g.totalKg += 3.26; g.dayValue += 196; g.coins += 196;
    g.log.push({ species, kg: 3.26, coins: 196, spot: 'Reed Edge', perfect: true });
    g.phase = 'landed'; g.freshLog = 99; g.time = 2.6;
    g.message = 'First-Light Koi 3.26 kg — +196 coins logged!'; g.messageT = 99;
  } else if (name === 'shop') {
    g.spot = 0; g.tide = 1; g.castsLeft = 1; g.tab = 'shop';
    add('mullet', 1.44); add('bream', 2.1); add('bass', 3.02); add('sprat', 0.61); add('sole', 1.77);
    g.coins = 148; g.phase = 'ready'; g.time = 6.1;
    g.message = 'Sell the day, buy the Harbor Rod, reach the Deep Channel.'; g.messageT = 99;
  } else if (name === 'bite') {
    g.spot = 1; g.tide = 2; g.castsLeft = 4; g.bait = 1; g.baitsOwned = [0, 1];
    add('perch', 0.94); add('pike', 2.87);
    const species = SPECIES.find(s => s.id === 'pike');
    g.fish = { species, kg: 3.64, coins: 73 };
    g.phase = 'bite'; g.bobber = { x: 742, y: WATER_Y }; g.time = 8.4;
    g.message = 'A long pull — big fish. Press SPACE to hook!'; g.messageT = 99;
  }
  if (name) { g.staged = true; }
}
stage(params.get('shot'));

function frame(now) {
  const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
  frame.last = now;
  if (!g.staged) update(dt); else g.time += dt * 0.25;
  const dpr = Math.min(2, devicePixelRatio || 1);
  const cw = innerWidth, ch = innerHeight;
  if (canvas.width !== cw * dpr || canvas.height !== ch * dpr) { canvas.width = cw * dpr; canvas.height = ch * dpr; }
  const scale = Math.min(cw / W, ch / H) * dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#10222e'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, (cw * dpr - W * scale) / 2, (ch * dpr - H * scale) / 2);
  drawScene(ctx, g);
  requestAnimationFrame(frame);
}
if (!g.message) say('Hold SPACE to charge your cast — release to throw.', 5);
requestAnimationFrame(frame);

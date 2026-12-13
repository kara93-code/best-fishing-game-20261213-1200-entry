// The twelve harbor species. Each one lives in certain spots, feeds at certain
// tides, and pays by the kilo -- so where and when you cast decides the log.
export const SPECIES = [
  { id:'sprat',   name:'Ember Sprat',    kg:[0.2,0.7],  coin:9,  hue:'#f2a65a', fin:'#c96f2e', spots:[0,1],   tides:[0,1],   depth:0.25, fight:0.25 },
  { id:'mullet',  name:'Grey Mullet',    kg:[0.5,1.6],  coin:11, hue:'#9fb4c0', fin:'#5d7684', spots:[0,1,2], tides:[0,1,2], depth:0.35, fight:0.35 },
  { id:'perch',   name:'Reed Perch',     kg:[0.4,1.4],  coin:14, hue:'#7fae5a', fin:'#476b2f', spots:[1],     tides:[1,2],   depth:0.4,  fight:0.4 },
  { id:'bream',   name:'Dawn Bream',     kg:[0.8,2.4],  coin:16, hue:'#d9b45b', fin:'#9a7a2e', spots:[0,2],   tides:[0],     depth:0.5,  fight:0.45 },
  { id:'sole',    name:'Harbor Sole',    kg:[0.6,2.0],  coin:18, hue:'#b08d6a', fin:'#77573c', spots:[0,2],   tides:[2],     depth:0.85, fight:0.3 },
  { id:'pike',    name:'Reed Pike',      kg:[1.2,4.2],  coin:20, hue:'#5e8f6e', fin:'#33543f', spots:[1],     tides:[0,2],   depth:0.45, fight:0.7 },
  { id:'bass',    name:'Lantern Bass',   kg:[1.0,3.8],  coin:24, hue:'#6f9fd8', fin:'#3a6396', spots:[0,2],   tides:[0,1],   depth:0.55, fight:0.65 },
  { id:'eel',     name:'Glass Eel',      kg:[0.9,3.0],  coin:28, hue:'#8fd0c2', fin:'#4d8a7c', spots:[1,2],   tides:[0],     depth:0.7,  fight:0.6 },
  { id:'cod',     name:'Channel Cod',    kg:[2.0,6.5],  coin:26, hue:'#a89a7d', fin:'#6d6046', spots:[2],     tides:[1,2],   depth:0.8,  fight:0.75 },
  { id:'ray',     name:'Moon Ray',       kg:[2.5,7.5],  coin:32, hue:'#7d86c9', fin:'#4a5296', spots:[2],     tides:[0,2],   depth:0.9,  fight:0.8 },
  { id:'tuna',    name:'Ledger Tuna',    kg:[4.0,11.0], coin:38, hue:'#3f7fbf', fin:'#1f4d7a', spots:[2],     tides:[1],     depth:0.6,  fight:0.95 },
  { id:'koi',     name:'First-Light Koi',kg:[1.5,4.5],  coin:60, hue:'#f6f0e2', fin:'#e2543e', spots:[1],     tides:[0],     depth:0.3,  fight:0.55 },
];

export function activeSpecies(spot, tide) {
  return SPECIES.filter(s => s.spots.includes(spot) && s.tides.includes(tide));
}

export function pickSpecies(spot, tide, bait, rand) {
  const pool = activeSpecies(spot, tide);
  const list = pool.length ? pool : SPECIES.filter(s => s.spots.includes(spot));
  const weights = list.map(s => {
    let w = 10 - s.fight * 5;
    if (bait === 1 && s.depth > 0.6) w *= 2.1;       // deep bait finds bottom fish
    if (bait === 2 && s.coin >= 24) w *= 2.3;          // bright lure finds the valuable ones
    if (bait === 0 && s.kg[1] < 2) w *= 1.7;           // plain worm, small and steady
    return Math.max(0.6, w);
  });
  let roll = rand() * weights.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { roll -= weights[i]; if (roll <= 0) return list[i]; }
  return list[list.length - 1];
}

export function weighFish(species, rand) {
  const t = Math.pow(rand(), 1.35);
  const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * t;
  return { kg: Math.round(kg * 100) / 100, coins: Math.max(2, Math.round(kg * species.coin)) };
}

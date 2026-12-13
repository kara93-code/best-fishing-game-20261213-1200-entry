// Spots, tides and gear: the three choices that change every cast.
export const SPOTS = [
  { name:'The Pier',       sub:'shallow · steady',   needRod:0, water:[0.30,0.62], tint:'#2e7fa8' },
  { name:'Reed Edge',      sub:'weedy · rare koi',   needRod:0, water:[0.42,0.74], tint:'#2a8a7d' },
  { name:'Deep Channel',   sub:'deep · big money',   needRod:1, water:[0.62,0.98], tint:'#1d5f96' },
];

export const TIDES = [
  { name:'DAWN',    clock:'05:40', sky:['#2b3a67','#7a4a6e','#e8845f','#f7c873'], sun:0.72, water:['#3d8fb5','#17506e','#0b2f47'] },
  { name:'MORNING', clock:'08:15', sky:['#3a6ea8','#6fa8cf','#bcd9e8','#f2e3b3'], sun:0.38, water:['#4aa3c4','#1d6a8c','#0f4258'] },
  { name:'EBB',     clock:'11:30', sky:['#4a5d8a','#8a7a9e','#d99a6c','#f0cf9a'], sun:0.55, water:['#35809e','#155263','#093344'] },
];

export const RODS = [
  { name:'Bamboo Rod',    price:0,   cast:26, depth:'shallow', line:1.0 },
  { name:'Harbor Rod',    price:90,  cast:38, depth:'channel', line:1.35 },
  { name:'Ledger Rod',    price:220, cast:52, depth:'deep water', line:1.8 },
];

export const BAITS = [
  { name:'Worm',        price:0,  note:'small fish, fast bites' },
  { name:'Deep Bait',   price:45, note:'bottom fish: sole, cod, ray' },
  { name:'Bright Lure', price:80, note:'valuable fish come looking' },
];

export const DAY_TARGET = 240;
export const CASTS_PER_TIDE = 4;

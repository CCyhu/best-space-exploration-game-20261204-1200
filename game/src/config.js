// STARDRIFT tuning and the Ember Reach itself: every place worth reaching,
// what it yields, and the numbers the flight model runs on.
export const VIEW = { w: 1280, h: 720 };

export const WORLD = { w: 3600, h: 2400 };

export const SHIP_TUNING = {
  accel: 300, // px/s^2 of thrust
  maxSpeed: 330, // px/s
  drag: 0.45, // velocity retained per second when idle (exponential)
  radius: 14,
  thrustFuelPerSec: 5,
  scanFuel: 4,
  scanCooldownSec: 2.5,
  scanRange: 560,
  chartRange: 300,
  dockRange: 30, // extra px beyond a planet's radius that counts as docking
  dockMaxSpeed: 95, // must be slower than this to dock
};

export const STATION = {
  id: 'ember-station',
  name: 'Ember Station',
  kind: 'station',
  x: 320,
  y: 300,
  r: 48,
  color: '#ffd166',
  blurb: 'Home berth. Dock here to refuel to full.',
};

// Nine planets: name, kind, position, size, palette, what docking yields,
// and the one-line discovery the log records when it is charted.
export const PLANETS = [
  { id: 'vesk', name: 'Vesk', kind: 'forge', x: 900, y: 520, r: 58, color: '#e07840', yield: { ore: 14 }, blurb: 'Slag seas and cooling forges — rich ore, thin air.' },
  { id: 'thalia', name: 'Thalia', kind: 'garden', x: 1560, y: 380, r: 66, color: '#58c98a', yield: { ore: 6, credits: 12 }, blurb: 'A green garden world. Spore forests hum at dusk.' },
  { id: 'keth', name: 'Keth', kind: 'frozen', x: 2350, y: 420, r: 52, color: '#a8d8f0', yield: { ore: 10 }, blurb: 'Ice plains under aurorae. Old drills sleep in the frost.' },
  { id: 'orra', name: 'Orra', kind: 'gas', x: 2980, y: 640, r: 88, color: '#d8a0e8', yield: { credits: 16 }, blurb: 'A banded giant. Skimmers trade helium in its storms.' },
  { id: 'sable', name: 'Sable', kind: 'crystal', x: 640, y: 1150, r: 54, color: '#7fe0e0', yield: { ore: 18 }, blurb: 'Crystal deserts that sing when the wind crosses them.' },
  { id: 'maren', name: 'Maren', kind: 'ruin', x: 1420, y: 1240, r: 60, color: '#c9a86a', yield: { credits: 20 }, blurb: 'A dead city, doors open. Something here kept the lights on.' },
  { id: 'pyre', name: 'Pyre', kind: 'fuel', x: 2150, y: 1180, r: 56, color: '#ff9a3c', yield: { fuel: 55 }, blurb: 'A refinery moon. Its tanks are full and unguarded.' },
  { id: 'iona', name: 'Iona', kind: 'trade', x: 2880, y: 1330, r: 62, color: '#f2e394', yield: { credits: 26 }, blurb: 'A free port. Every flag flies here, every price moves.' },
  { id: 'nyx', name: 'Nyx', kind: 'storm', x: 1050, y: 1900, r: 70, color: '#8a7ff0', yield: { ore: 12, credits: 10 }, blurb: 'A storm world, violet lightning walking the clouds.' },
  { id: 'hollow', name: 'Hollow', kind: 'garden', x: 2450, y: 1950, r: 64, color: '#6ab8a0', yield: { ore: 8, credits: 14 }, blurb: 'Hollow seas, hollow hills — and a signal from below.' },
];

// Three relic sites: small, hidden until scanned up close, worth the detour.
export const RELICS = [
  { id: 'relic-1', name: 'The First Beacon', x: 1850, y: 820, blurb: 'A beacon older than the Reach, still counting.' },
  { id: 'relic-2', name: 'The Choir Stone', x: 3150, y: 1010, blurb: 'A stone that hums one note, in perfect thirds.' },
  { id: 'relic-3', name: 'The Quiet Ark', x: 1750, y: 2080, blurb: 'An ark with no crew and a full manifest.' },
];

export const GOAL = { planets: 10, relics: 3 }; // chart all 10 planets + recover 3 relics
export const START_FUEL = 100;
export const MAX_FUEL = 100;

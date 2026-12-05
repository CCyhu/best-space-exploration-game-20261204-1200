// The Ember Reach, built once from a seed: a starfield, the station, the
// ten planets and the three relic sites, each with its own chart state.
import { PLANETS, RELICS, STATION, WORLD } from './config.js';
import { mulberry32, range } from './random.js';

export function buildWorld(seed) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < 620; i++) {
    stars.push({
      x: rng() * WORLD.w,
      y: rng() * WORLD.h,
      r: range(rng, 0.5, 1.9),
      tw: range(rng, 0, Math.PI * 2),
      tint: rng() < 0.12 ? '#ffd9a0' : rng() < 0.24 ? '#a8c8ff' : '#ffffff',
    });
  }
  const nebulae = [];
  const nebulaColors = ['rgba(90,60,160,0.10)', 'rgba(30,110,140,0.09)', 'rgba(160,70,90,0.08)'];
  for (let i = 0; i < 9; i++) {
    nebulae.push({
      x: rng() * WORLD.w,
      y: rng() * WORLD.h,
      r: range(rng, 260, 520),
      color: nebulaColors[i % nebulaColors.length],
    });
  }
  const planets = PLANETS.map((p) => ({
    ...p,
    charted: false,
    known: false, // seen on a scan, name shown even before charting
    harvested: false,
    ringTilt: range(rng, -0.4, 0.4),
    hasRing: p.kind === 'gas' || p.kind === 'storm',
  }));
  const relics = RELICS.map((r) => ({ ...r, known: false, found: false }));
  return {
    seed,
    time: 0,
    stars,
    nebulae,
    station: { ...STATION, docked: false },
    planets,
    relics,
    scanPulse: null, // {x, y, r, max}
    floaters: [], // {x, y, text, color, t}
  };
}

export function chartedCount(world) {
  return world.planets.filter((p) => p.charted).length;
}

export function relicsFound(world) {
  return world.relics.filter((r) => r.found).length;
}

export function missionComplete(world) {
  return chartedCount(world) === world.planets.length
    && relicsFound(world) === world.relics.length;
}

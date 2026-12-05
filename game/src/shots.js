// Deterministic screenshot staging for ?shot=start|cruise|scan|complete&seed=.
// Zero Math.random() or Date calls: every staged state is fixed, so the
// screenshots are real renders of the game's own code, repeatable.
import { SHIP_TUNING } from './config.js';
import { logAdd } from './log.js';
import { addFuel } from './ship.js';

function stageCruise(world, ship, log) {
  // Mid-flight near Thalia, a few planets already charted, log alive.
  ship.x = 1420; ship.y = 560;
  ship.vx = 190; ship.vy = -60;
  ship.angle = Math.atan2(ship.vy, ship.vx);
  ship.thrusting = true;
  ship.fuel = 71;
  ship.ore = 26;
  ship.credits = 38;
  const vesk = world.planets.find((p) => p.id === 'vesk');
  const sable = world.planets.find((p) => p.id === 'sable');
  const thalia = world.planets.find((p) => p.id === 'thalia');
  vesk.charted = true; vesk.known = true; vesk.harvested = true;
  sable.charted = true; sable.known = true; sable.harvested = true;
  thalia.known = true;
  log.clock = 312;
  logAdd(log, 'Charted Vesk — slag seas, rich ore.', 'chart');
  logAdd(log, 'Docked Vesk: +14 ore.', 'harvest');
  logAdd(log, 'Charted Sable — the crystal deserts sing.', 'chart');
  logAdd(log, 'Docked Sable: +18 ore.', 'harvest');
  logAdd(log, 'Scan: Thalia ahead, garden world.', 'info');
  logAdd(log, 'Fuel 71 — Pyre refinery is the next stop.', 'warn');
  world.floaters.push({ x: thalia.x, y: thalia.y - 40, text: 'THALIA — GARDEN WORLD', color: '#7fe0e0', t: 0.4 });
}

function stageScan(world, ship, log) {
  // Scan pulse mid-bloom over Maren, a relic just found.
  stageCruise(world, ship, log);
  ship.x = 1650; ship.y = 950;
  ship.vx = 40; ship.vy = 20;
  ship.angle = Math.atan2(ship.vy, ship.vx);
  ship.thrusting = false;
  const maren = world.planets.find((p) => p.id === 'maren');
  maren.known = true; maren.charted = true;
  const relic = world.relics.find((r) => r.id === 'relic-1');
  relic.known = true; relic.found = true;
  world.scanPulse = { x: ship.x, y: ship.y, r: 380, max: SHIP_TUNING.scanRange };
  logAdd(log, 'Scan bloom: Maren charted — a dead city, doors open.', 'chart');
  logAdd(log, 'RELIC RECOVERED — The First Beacon.', 'relic');
  world.floaters.push({ x: relic.x, y: relic.y - 30, text: '+1 RELIC', color: '#e8a0f0', t: 0.3 });
}

function stageComplete(world, ship, log) {
  // Everything charted, every relic home: the mission-complete screen.
  for (const p of world.planets) { p.charted = true; p.known = true; p.harvested = true; }
  for (const r of world.relics) { r.known = true; r.found = true; }
  ship.x = 560; ship.y = 420;
  ship.vx = 0; ship.vy = 0;
  ship.fuel = 34;
  ship.ore = 96;
  ship.credits = 148;
  log.clock = 1185;
  logAdd(log, 'Charted Nyx — violet lightning walks the clouds.', 'chart');
  logAdd(log, 'RELIC RECOVERED — The Quiet Ark.', 'relic');
  logAdd(log, 'Charted Hollow — a signal from below.', 'chart');
  logAdd(log, 'All ten planets charted. All three relics home.', 'good');
  logAdd(log, 'Survey complete. Bringing the log home.', 'good');
}

// Stages a shot and returns the game state it shows ('title' etc.).
// The ship is frozen in place for the shot; the loop renders but does not advance it.
export function stageShot(shot, world, ship, log) {
  world.time = 3.4; // fixed star twinkle phase
  if (shot === 'start') return 'title';
  if (shot === 'cruise') { stageCruise(world, ship, log); return 'playing'; }
  if (shot === 'scan') { stageScan(world, ship, log); return 'playing'; }
  if (shot === 'complete') { stageComplete(world, ship, log); return 'complete'; }
  return 'title';
}

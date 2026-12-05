// STARDRIFT — the game loop and the rules that make it a game:
// thrust costs fuel, scans cost fuel, docking harvests, charting pays,
// and the survey ends complete or stranded.
import { VIEW, WORLD, SHIP_TUNING, STATION } from './config.js';
import { buildWorld, chartedCount, missionComplete, relicsFound } from './world.js';
import { createShip, updateShip, speedOf, addFuel } from './ship.js';
import { createInput, consumeScan, consumeLaunch } from './input.js';
import { createAudio, playScan, playDock, playDiscovery, playWarning, playComplete } from './audio.js';
import { createLog, logAdd } from './log.js';
import { createCamera, updateCamera, render } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

function fitCanvas() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = VIEW.w * dpr;
  canvas.height = VIEW.h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

const world = buildWorld(seed);
const ship = createShip(STATION.x, STATION.y + 120);
const log = createLog();
const input = createInput(canvas);
const audio = createAudio();
const cam = createCamera();

let state = 'title'; // title | playing | complete | stranded
let navTarget = null;
let warnedLowFuel = false;

if (shot) {
  state = stageShot(shot, world, ship, log);
  // Frame the staged scene: camera centered on the ship, frozen.
  cam.x = Math.max(0, Math.min(WORLD.w - VIEW.w, ship.x - VIEW.w / 2));
  cam.y = Math.max(0, Math.min(WORLD.h - VIEW.h, ship.y - VIEW.h / 2));
  updateHudStatus();
  render(ctx, world, ship, cam, state, log, navTarget);
} else {
  requestAnimationFrame(tick);
}

let last = performance.now();

function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render(ctx, world, ship, cam, state, log, navTarget);
  requestAnimationFrame(tick);
}

function update(dt) {
  world.time += dt;
  log.clock += dt;
  if (input.mutePressed) {
    input.mutePressed = false;
    audio.muted = !audio.muted;
  }
  if (state === 'title') {
    if (consumeLaunch(input)) {
      state = 'playing';
      logAdd(log, 'Launched from Ember Station. The Reach is open.', 'info');
    }
    updateCamera(cam, ship);
    return;
  }
  if (state === 'complete' || state === 'stranded') {
    if (consumeLaunch(input)) restart();
    return;
  }
  // --- playing ---
  if (consumeScan(input)) fireScan();
  if (input.mouse.clicked) {
    input.mouse.clicked = false;
    navTarget = {
      x: input.mouse.clickX + cam.x,
      y: input.mouse.clickY + cam.y,
    };
  }
  if (ship.dockedAt) {
    // Thrusting away undocks.
    if (input.up || input.down || input.left || input.right) {
      logAdd(log, `Departed ${ship.dockedAt === 'ember-station' ? 'Ember Station' : ship.dockedAt}.`, 'info');
      ship.dockedAt = null;
    }
  }
  updateShip(ship, input, dt);
  updateScanPulse(dt);
  updateFloaters(dt);
  checkDocking();
  checkRelics();
  checkFuel(dt);
  if (missionComplete(world)) {
    state = 'complete';
    playComplete(audio);
    logAdd(log, 'Survey complete. Bringing the log home.', 'good');
  }
  updateCamera(cam, ship);
  updateHudStatus();
}

function fireScan() {
  if (ship.scanCooldown > 0 || ship.fuel < SHIP_TUNING.scanFuel || ship.dockedAt) return;
  ship.fuel -= SHIP_TUNING.scanFuel;
  ship.scanCooldown = SHIP_TUNING.scanCooldownSec;
  world.scanPulse = { x: ship.x, y: ship.y, r: 0, max: SHIP_TUNING.scanRange };
  playScan(audio);
  let chartedNow = 0;
  for (const p of world.planets) {
    const d = Math.hypot(p.x - ship.x, p.y - ship.y);
    if (d < SHIP_TUNING.scanRange) p.known = true;
    if (d < SHIP_TUNING.chartRange && !p.charted) {
      p.charted = true;
      chartedNow++;
      logAdd(log, `Charted ${p.name} — ${p.blurb}`, 'chart');
      world.floaters.push({ x: p.x, y: p.y - p.r - 14, text: `CHARTED ${p.name.toUpperCase()}`, color: '#7fe0e0', t: 0 });
    }
  }
  if (chartedNow > 0) playDiscovery(audio);
}

function updateScanPulse(dt) {
  const pulse = world.scanPulse;
  if (!pulse) return;
  pulse.r += 620 * dt;
  if (pulse.r >= pulse.max) world.scanPulse = null;
}

function updateFloaters(dt) {
  for (const f of world.floaters) f.t += dt;
  world.floaters = world.floaters.filter((f) => f.t < 1.6);
}

function checkDocking() {
  if (ship.dockedAt) return;
  const speed = speedOf(ship);
  if (speed > SHIP_TUNING.dockMaxSpeed) return;
  // The station refuels to full.
  const sd = Math.hypot(world.station.x - ship.x, world.station.y - ship.y);
  if (sd < world.station.r + SHIP_TUNING.dockRange) {
    ship.dockedAt = 'ember-station';
    ship.vx = 0; ship.vy = 0;
    addFuel(ship, 100);
    playDock(audio);
    logAdd(log, 'Docked Ember Station — tanks full.', 'good');
    world.floaters.push({ x: ship.x, y: ship.y - 30, text: 'REFUELLED', color: '#8ae89a', t: 0 });
    return;
  }
  for (const p of world.planets) {
    const d = Math.hypot(p.x - ship.x, p.y - ship.y);
    if (d >= p.r + SHIP_TUNING.dockRange) continue;
    ship.dockedAt = p.id;
    ship.vx = 0; ship.vy = 0;
    ship.dockFlash = 1;
    playDock(audio);
    if (!p.charted) {
      p.charted = true;
      logAdd(log, `Charted ${p.name} — ${p.blurb}`, 'chart');
    }
    if (!p.harvested) {
      p.harvested = true;
      const y = p.yield;
      const parts = [];
      if (y.ore) { ship.ore += y.ore; parts.push(`+${y.ore} ore`); }
      if (y.credits) { ship.credits += y.credits; parts.push(`+${y.credits} CR`); }
      if (y.fuel) { addFuel(ship, y.fuel); parts.push(`+${y.fuel} fuel`); }
      logAdd(log, `Docked ${p.name}: ${parts.join(', ')}.`, 'harvest');
      world.floaters.push({ x: p.x, y: p.y - p.r - 14, text: parts.join('  '), color: '#ffd166', t: 0 });
    } else {
      logAdd(log, `Docked ${p.name} — holds already full from this world.`, 'info');
    }
    return;
  }
}

function checkRelics() {
  for (const r of world.relics) {
    if (r.found) continue;
    const d = Math.hypot(r.x - ship.x, r.y - ship.y);
    if (d < SHIP_TUNING.scanRange) r.known = true;
    if (d < 160) {
      r.found = true;
      r.known = true;
      playDiscovery(audio);
      logAdd(log, `RELIC RECOVERED — ${r.name}. ${r.blurb}`, 'relic');
      world.floaters.push({ x: r.x, y: r.y - 30, text: '+1 RELIC', color: '#e8a0f0', t: 0 });
    }
  }
}

function checkFuel(dt) {
  if (ship.fuel <= 0) {
    ship.strandedT += dt;
    if (!warnedLowFuel) {
      warnedLowFuel = true;
      playWarning(audio);
      logAdd(log, 'Fuel empty. Drifting…', 'warn');
    }
    if (speedOf(ship) < 12 && ship.strandedT > 1.5) {
      state = 'stranded';
      logAdd(log, 'Stranded. The Reach keeps its silence.', 'warn');
    }
  } else {
    ship.strandedT = 0;
    if (ship.fuel < 25 && !warnedLowFuel) {
      warnedLowFuel = true;
      playWarning(audio);
      logAdd(log, 'Fuel low — find Pyre or the station.', 'warn');
    }
    if (ship.fuel >= 25) warnedLowFuel = false;
  }
}

function restart() {
  const fresh = buildWorld(seed);
  Object.assign(world, fresh);
  const s = createShip(STATION.x, STATION.y + 120);
  Object.assign(ship, s);
  log.entries.length = 0;
  log.clock = 0;
  navTarget = null;
  warnedLowFuel = false;
  state = 'playing';
  logAdd(log, 'Launched again from Ember Station.', 'info');
}

function updateHudStatus() {
  statusEl.textContent = `Stardrift: fuel ${Math.round(ship.fuel)}, ore ${ship.ore}, credits ${ship.credits}, `
    + `charted ${chartedCount(world)} of ${world.planets.length} planets, `
    + `${relicsFound(world)} of ${world.relics.length} relics.`;
}

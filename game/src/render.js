// Every pixel of STARDRIFT: space, planets, the ship, the HUD, the log,
// the minimap, and the title / complete / stranded screens.
// One canvas, no DOM overlay, so a screenshot is the game itself.
import { VIEW, WORLD } from './config.js';
import { chartedCount, relicsFound } from './world.js';
import { LOG_COLORS, formatClock } from './log.js';
import { speedOf } from './ship.js';

export function createCamera() {
  return { x: 0, y: 0 };
}

export function updateCamera(cam, ship) {
  const tx = ship.x + ship.vx * 0.25 - VIEW.w / 2;
  const ty = ship.y + ship.vy * 0.25 - VIEW.h / 2;
  cam.x += (tx - cam.x) * 0.08;
  cam.y += (ty - cam.y) * 0.08;
  cam.x = Math.max(0, Math.min(WORLD.w - VIEW.w, cam.x));
  cam.y = Math.max(0, Math.min(WORLD.h - VIEW.h, cam.y));
}

function drawBackground(ctx, world, cam) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, '#070a18');
  g.addColorStop(0.6, '#05070f');
  g.addColorStop(1, '#0a0616');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  for (const n of world.nebulae) {
    const sx = n.x - cam.x;
    const sy = n.y - cam.y;
    if (sx < -n.r || sx > VIEW.w + n.r || sy < -n.r || sy > VIEW.h + n.r) continue;
    const rg = ctx.createRadialGradient(sx, sy, 0, sx, sy, n.r);
    rg.addColorStop(0, n.color);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(sx, sy, n.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const s of world.stars) {
    const sx = s.x - cam.x;
    const sy = s.y - cam.y;
    if (sx < 0 || sx > VIEW.w || sy < 0 || sy > VIEW.h) continue;
    const twinkle = 0.55 + 0.45 * Math.sin(world.time * 1.7 + s.tw);
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = s.tint;
    ctx.beginPath();
    ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawPlanet(ctx, p, cam) {
  const sx = p.x - cam.x;
  const sy = p.y - cam.y;
  if (sx < -p.r - 120 || sx > VIEW.w + p.r + 120 || sy < -p.r - 120 || sy > VIEW.h + p.r + 120) return;
  if (p.hasRing) {
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(p.ringTilt);
    ctx.strokeStyle = 'rgba(220,220,240,0.35)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 1.7, p.r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const g = ctx.createRadialGradient(sx - p.r * 0.35, sy - p.r * 0.35, p.r * 0.1, sx, sy, p.r);
  g.addColorStop(0, lighten(p.color, 70));
  g.addColorStop(0.55, p.color);
  g.addColorStop(1, darken(p.color, 55));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(sx, sy, p.r, 0, Math.PI * 2);
  ctx.fill();
  // Surface markings: a few darker patches, fixed by planet id.
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  const seed = p.id.charCodeAt(0) + p.id.charCodeAt(1);
  for (let i = 0; i < 4; i++) {
    const a = ((seed * (i + 3)) % 360) * (Math.PI / 180);
    const d = p.r * (0.25 + ((seed + i * 37) % 40) / 100);
    ctx.beginPath();
    ctx.arc(sx + Math.cos(a) * d, sy + Math.sin(a) * d, p.r * 0.22, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = p.charted ? 'rgba(127,224,224,0.9)' : 'rgba(255,255,255,0.18)';
  ctx.lineWidth = p.charted ? 2.5 : 1;
  ctx.beginPath();
  ctx.arc(sx, sy, p.r, 0, Math.PI * 2);
  ctx.stroke();
  // Label: name when known, "???" when only a blip, check when charted.
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  const label = p.charted ? `✓ ${p.name}` : p.known ? p.name : '???';
  ctx.fillStyle = p.charted ? '#7fe0e0' : p.known ? '#e8eefc' : 'rgba(200,212,232,0.55)';
  ctx.fillText(label, sx, sy + p.r + 22);
  if (p.charted && !p.harvested) {
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillStyle = '#ffd166';
    ctx.fillText('dock to harvest', sx, sy + p.r + 40);
  }
}

function drawStation(ctx, station, cam) {
  const sx = station.x - cam.x;
  const sy = station.y - cam.y;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(Math.sin(0) * 0); // station holds still; its ring spins below
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, station.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,209,102,0.12)';
  ctx.fill();
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, Math.PI * 2);
  ctx.fill();
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2;
    ctx.fillRect(Math.cos(a) * station.r - 4, Math.sin(a) * station.r - 4, 8, 8);
  }
  ctx.restore();
  ctx.font = '600 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.fillText('Ember Station — refuel', sx, sy + station.r + 22);
}

function drawRelic(ctx, relic, cam, time) {
  if (!relic.known) return;
  const sx = relic.x - cam.x;
  const sy = relic.y - cam.y;
  if (sx < -40 || sx > VIEW.w + 40 || sy < -40 || sy > VIEW.h + 40) return;
  const pulse = 0.6 + 0.4 * Math.sin(time * 3);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(Math.PI / 4);
  ctx.fillStyle = `rgba(232,160,240,${0.5 + pulse * 0.5})`;
  ctx.fillRect(-9, -9, 18, 18);
  ctx.strokeStyle = '#e8a0f0';
  ctx.lineWidth = 2;
  ctx.strokeRect(-14, -14, 28, 28);
  ctx.restore();
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8a0f0';
  ctx.fillText(relic.found ? `✓ ${relic.name}` : relic.name, sx, sy + 34);
}

function drawShip(ctx, ship, cam, time) {
  const sx = ship.x - cam.x;
  const sy = ship.y - cam.y;
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(ship.angle + Math.PI / 2);
  if (ship.thrusting) {
    const flick = 14 + 6 * Math.sin(time * 31); // deterministic flicker
    const fg = ctx.createLinearGradient(0, 10, 0, 10 + flick);
    fg.addColorStop(0, 'rgba(255,200,90,0.95)');
    fg.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-6, 10);
    ctx.lineTo(0, 10 + flick);
    ctx.lineTo(6, 10);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#e8eefc';
  ctx.strokeStyle = '#7fb2ff';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -16);
  ctx.lineTo(11, 12);
  ctx.lineTo(4, 8);
  ctx.lineTo(0, 11);
  ctx.lineTo(-4, 8);
  ctx.lineTo(-11, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#59d8ff';
  ctx.beginPath();
  ctx.arc(0, -2, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (ship.dockedAt) {
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#8ae89a';
    ctx.fillText('DOCKED — thrust to launch', sx, sy - 30);
  }
}

function drawScanPulse(ctx, pulse, cam) {
  if (!pulse) return;
  const sx = pulse.x - cam.x;
  const sy = pulse.y - cam.y;
  ctx.strokeStyle = `rgba(127,224,224,${Math.max(0, 1 - pulse.r / pulse.max)})`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(sx, sy, pulse.r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(127,224,224,0.25)';
  ctx.beginPath();
  ctx.arc(sx, sy, pulse.r * 0.6, 0, Math.PI * 2);
  ctx.stroke();
}

function drawFloaters(ctx, world, cam) {
  ctx.font = '700 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const f of world.floaters) {
    ctx.globalAlpha = Math.max(0, 1 - f.t / 1.6);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x - cam.x, f.y - cam.y - f.t * 34);
  }
  ctx.globalAlpha = 1;
}

function drawNavTarget(ctx, target, ship, cam) {
  if (!target) return;
  const sx = target.x - cam.x;
  const sy = target.y - cam.y;
  const shipSx = ship.x - cam.x;
  const shipSy = ship.y - cam.y;
  ctx.save();
  ctx.setLineDash([7, 7]);
  ctx.strokeStyle = 'rgba(127,178,255,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(shipSx, shipSy);
  ctx.lineTo(sx, sy);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = '#7fb2ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(sx, sy, 12, 0, Math.PI * 2);
  ctx.stroke();
  const dist = Math.round(Math.hypot(target.x - ship.x, target.y - ship.y));
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7fb2ff';
  ctx.fillText(`${dist} km`, sx, sy - 18);
}

function drawHud(ctx, world, ship, log) {
  // Top bar.
  ctx.fillStyle = 'rgba(5,8,18,0.72)';
  ctx.fillRect(0, 0, VIEW.w, 54);
  ctx.fillStyle = 'rgba(127,178,255,0.25)';
  ctx.fillRect(0, 54, VIEW.w, 1);
  ctx.font = '700 17px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#e8eefc';
  ctx.fillText('STARDRIFT', 18, 24);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#8fa3c8';
  ctx.fillText('EMBER REACH SURVEY', 18, 42);

  // Fuel gauge.
  const fx = 240;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.fillStyle = ship.fuel < 25 ? '#ff7a6b' : '#c8d4e8';
  ctx.fillText('FUEL', fx, 20);
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(fx, 26, 170, 12);
  const fuelColor = ship.fuel < 25 ? '#ff7a6b' : ship.fuel < 50 ? '#ffd166' : '#59d8a0';
  ctx.fillStyle = fuelColor;
  ctx.fillRect(fx, 26, 170 * (ship.fuel / 100), 12);
  ctx.fillStyle = '#0a0f1e';
  ctx.font = '700 10px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${Math.round(ship.fuel)}`, fx + 85, 35);
  ctx.textAlign = 'left';

  // Cargo figures.
  ctx.font = '600 14px system-ui, sans-serif';
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`◆ ORE ${ship.ore}`, 450, 24);
  ctx.fillStyle = '#8ae89a';
  ctx.fillText(`◈ ${ship.credits} CR`, 560, 24);
  ctx.fillStyle = '#7fe0e0';
  ctx.fillText(`CHARTED ${chartedCount(world)}/${world.planets.length}`, 680, 24);
  ctx.fillStyle = '#e8a0f0';
  ctx.fillText(`RELICS ${relicsFound(world)}/${world.relics.length}`, 820, 24);
  ctx.fillStyle = '#8fa3c8';
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.fillText(formatClock(log.clock), 960, 24);
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillStyle = '#8fa3c8';
  ctx.fillText(`VEL ${Math.round(speedOf(ship))} m/s`, 960, 42);
  ctx.fillText('WASD thrust · SPACE scan · CLICK set course · M mute', 450, 42);

  // Discovery log, right side.
  const lx = VIEW.w - 320;
  const ly = 66;
  ctx.fillStyle = 'rgba(5,8,18,0.66)';
  ctx.fillRect(lx, ly, 304, 218);
  ctx.strokeStyle = 'rgba(127,178,255,0.25)';
  ctx.strokeRect(lx + 0.5, ly + 0.5, 304, 218);
  ctx.font = '700 12px system-ui, sans-serif';
  ctx.fillStyle = '#e8eefc';
  ctx.fillText('— DISCOVERY LOG —', lx + 14, ly + 20);
  ctx.font = '12.5px system-ui, sans-serif';
  const recent = log.entries.slice(-7);
  recent.forEach((e, i) => {
    ctx.fillStyle = LOG_COLORS[e.kind] || '#c8d4e8';
    ctx.fillText(`[${formatClock(e.t)}] ${e.text}`, lx + 14, ly + 44 + i * 22, 276);
  });
  if (recent.length === 0) {
    ctx.fillStyle = '#8fa3c8';
    ctx.fillText('No discoveries yet. Scan to begin.', lx + 14, ly + 44);
  }
}

function drawMinimap(ctx, world, ship, cam) {
  const mw = 210;
  const mh = 140;
  const mx = 16;
  const my = VIEW.h - mh - 16;
  ctx.fillStyle = 'rgba(5,8,18,0.66)';
  ctx.fillRect(mx, my, mw, mh);
  ctx.strokeStyle = 'rgba(127,178,255,0.3)';
  ctx.strokeRect(mx + 0.5, my + 0.5, mw, mh);
  const sx = (x) => mx + (x / WORLD.w) * mw;
  const sy = (y) => my + (y / WORLD.h) * mh;
  for (const p of world.planets) {
    ctx.fillStyle = p.charted ? '#7fe0e0' : p.known ? p.color : 'rgba(200,212,232,0.4)';
    ctx.beginPath();
    ctx.arc(sx(p.x), sy(p.y), p.charted ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const r of world.relics) {
    if (!r.known) continue;
    ctx.fillStyle = r.found ? '#8ae89a' : '#e8a0f0';
    ctx.fillRect(sx(r.x) - 3, sy(r.y) - 3, 6, 6);
  }
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(sx(world.station.x), sy(world.station.y), 4, 0, Math.PI * 2);
  ctx.fill();
  // Viewport rectangle.
  ctx.strokeStyle = 'rgba(232,238,252,0.5)';
  ctx.strokeRect(sx(cam.x), sy(cam.y), (VIEW.w / WORLD.w) * mw, (VIEW.h / WORLD.h) * mh);
  // Ship.
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(sx(ship.x), sy(ship.y), 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = '600 11px system-ui, sans-serif';
  ctx.fillStyle = '#8fa3c8';
  ctx.textAlign = 'left';
  ctx.fillText('EMBER REACH', mx + 4, my - 6);
}

function drawCenterPanel(ctx, title, lines, accent, hint) {
  const pw = 640;
  const ph = 300 + lines.length * 4;
  const px = (VIEW.w - pw) / 2;
  const py = (VIEW.h - ph) / 2 - 20;
  ctx.fillStyle = 'rgba(4,7,16,0.88)';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2;
  ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
  ctx.textAlign = 'center';
  ctx.font = '700 34px system-ui, sans-serif';
  ctx.fillStyle = accent;
  ctx.fillText(title, VIEW.w / 2, py + 62);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = '#c8d4e8';
  lines.forEach((line, i) => ctx.fillText(line, VIEW.w / 2, py + 104 + i * 26));
  if (hint) {
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillStyle = '#8fa3c8';
    ctx.fillText(hint, VIEW.w / 2, py + ph - 26);
  }
}

export function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(3,5,12,0.45)';
  ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  drawCenterPanel(ctx, 'STARDRIFT', [
    'Chart the Ember Reach — ten planets, three lost relics, one small ship.',
    'Thrust with WASD or arrows. SPACE scans the dark. Dock slow to harvest.',
    'Fuel is the only thing you cannot make. Spend it like it matters.',
    'Chart every planet and recover every relic to complete the survey.',
  ], '#7fb2ff', 'Press ENTER or CLICK to launch  ·  M mute');
}

export function drawComplete(ctx, world, ship, log) {
  drawCenterPanel(ctx, 'SURVEY COMPLETE', [
    `Every planet charted. Every relic home. The Reach is mapped.`,
    `ORE ${ship.ore}   ·   CREDITS ${ship.credits}   ·   TIME ${formatClock(log.clock)}`,
    `Fuel left: ${Math.round(ship.fuel)} — the log goes home with you.`,
  ], '#8ae89a', 'Press R to fly again');
}

export function drawStranded(ctx, world, ship, log) {
  drawCenterPanel(ctx, 'STRANDED', [
    'The tanks are dry and the drift has stopped. The Reach keeps its silence.',
    `Charted ${chartedCount(world)}/${world.planets.length} planets · ${relicsFound(world)}/${world.relics.length} relics`,
    'Next time, burn less getting there — and keep a reserve for home.',
  ], '#ff7a6b', 'Press R to try again');
}

export function render(ctx, world, ship, cam, state, log, navTarget) {
  drawBackground(ctx, world, cam);
  drawStation(ctx, world.station, cam);
  for (const p of world.planets) drawPlanet(ctx, p, cam);
  for (const r of world.relics) drawRelic(ctx, r, cam, world.time);
  drawScanPulse(ctx, world.scanPulse, cam);
  drawNavTarget(ctx, navTarget, ship, cam);
  drawShip(ctx, ship, cam, world.time);
  drawFloaters(ctx, world, cam);
  drawMinimap(ctx, world, ship, cam);
  drawHud(ctx, world, ship, log);
  if (state === 'title') drawTitle(ctx, world);
  if (state === 'complete') drawComplete(ctx, world, ship, log);
  if (state === 'stranded') drawStranded(ctx, world, ship, log);
}

function lighten(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, ((n >> 16) & 255) + amount);
  const g = Math.min(255, ((n >> 8) & 255) + amount);
  const b = Math.min(255, (n & 255) + amount);
  return `rgb(${r},${g},${b})`;
}

function darken(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.max(0, ((n >> 16) & 255) - amount);
  const g = Math.max(0, ((n >> 8) & 255) - amount);
  const b = Math.max(0, (n & 255) - amount);
  return `rgb(${r},${g},${b})`;
}

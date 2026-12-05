// The survey ship: position, velocity, fuel, cargo, and the thrust model.
// Thrust accelerates, drag bleeds speed, and every burn costs fuel —
// so a route is a decision, not a straight line.
import { MAX_FUEL, SHIP_TUNING, START_FUEL, WORLD } from './config.js';

export function createShip(x, y) {
  return {
    x, y, vx: 0, vy: 0,
    angle: -Math.PI / 2, // nose points up at launch
    fuel: START_FUEL,
    ore: 0,
    credits: 0,
    scanCooldown: 0,
    dockedAt: null, // planet id the ship is docked at, or null
    dockFlash: 0,
    thrusting: false,
    strandedT: 0,
  };
}

export function speedOf(ship) {
  return Math.hypot(ship.vx, ship.vy);
}

export function updateShip(ship, input, dt) {
  ship.thrusting = false;
  ship.scanCooldown = Math.max(0, ship.scanCooldown - dt);
  ship.dockFlash = Math.max(0, ship.dockFlash - dt);
  if (ship.dockedAt) return; // docked: the world holds still until launch

  let ax = 0;
  let ay = 0;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  const mag = Math.hypot(ax, ay);
  if (mag > 0 && ship.fuel > 0) {
    ax = (ax / mag) * SHIP_TUNING.accel;
    ay = (ay / mag) * SHIP_TUNING.accel;
    ship.vx += ax * dt;
    ship.vy += ay * dt;
    ship.fuel = Math.max(0, ship.fuel - SHIP_TUNING.thrustFuelPerSec * dt);
    ship.thrusting = true;
    ship.angle = Math.atan2(ship.vy, ship.vx);
  }
  // Drag: velocity decays exponentially toward rest.
  const dragFactor = Math.exp(-SHIP_TUNING.drag * dt);
  ship.vx *= dragFactor;
  ship.vy *= dragFactor;
  const speed = speedOf(ship);
  if (speed > SHIP_TUNING.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP_TUNING.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP_TUNING.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // The Reach has edges: bounce softly off them, never leave.
  if (ship.x < 20) { ship.x = 20; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > WORLD.w - 20) { ship.x = WORLD.w - 20; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 20) { ship.y = 20; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > WORLD.h - 20) { ship.y = WORLD.h - 20; ship.vy = -Math.abs(ship.vy) * 0.5; }
}

export function addFuel(ship, amount) {
  ship.fuel = Math.min(MAX_FUEL, ship.fuel + amount);
}

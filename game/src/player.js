// Frostbite Ridge — Ilya: meters, inventory, gathering and eating.
// Cold is the third survival meter: blizzards drain warmth, the hearth
// restores it, and warmth at 0 starts eating health.
import { METER_MAX, PLAYER_SPEED } from './config.js';

export function newPlayer() {
  return {
    name: 'Ilya the trail guide',
    x: 1200, y: 1080, vx: 0, vy: 0, facing: 1,
    health: 100, hunger: 92, warmth: 88, stamina: 100,
    inv: { firewood: 3, stone: 2, fibre: 2, hare: 0, snow: 1, torch: 1 },
    hasHatchet: false, swing: 0, gatherT: 0, steps: 0,
  };
}

export function addItem(p, id, n) { p.inv[id] = (p.inv[id] || 0) + n; }
export function takeItem(p, id, n) { p.inv[id] = Math.max(0, (p.inv[id] || 0) - n); }
export function hasItems(p, cost) {
  return Object.entries(cost).every(([k, v]) => (p.inv[k] || 0) >= v);
}

export function movePlayer(p, keys, dt) {
  let dx = 0, dy = 0;
  if (keys['arrowleft'] || keys['a']) dx -= 1;
  if (keys['arrowright'] || keys['d']) dx += 1;
  if (keys['arrowup'] || keys['w']) dy -= 1;
  if (keys['arrowdown'] || keys['s']) dy += 1;
  if (dx || dy) {
    const len = Math.hypot(dx, dy);
    const sp = PLAYER_SPEED * (p.stamina > 20 ? 1 : 0.6);
    p.x += (dx / len) * sp * dt;
    p.y += (dy / len) * sp * dt;
    p.facing = dx !== 0 ? Math.sign(dx) : p.facing;
    p.stamina = Math.max(0, p.stamina - 4 * dt);
    p.steps += dt;
  } else {
    p.stamina = Math.min(METER_MAX, p.stamina + 9 * dt);
  }
  p.x = Math.max(30, Math.min(2370, p.x));
  p.y = Math.max(30, Math.min(1770, p.y));
  p.swing = Math.max(0, p.swing - dt * 4);
  p.gatherT = Math.max(0, p.gatherT - dt);
}

// Per-second meter drain. Returns nothing; main.js reads the meters for lose.
export function drainMeters(p, dt, opts) {
  const cold = opts.blizzard ? 2.6 : opts.night ? 1.1 : 0.55;
  const shelter = opts.nearHearth ? -6 : 0; // hearth restores warmth
  const cabin = opts.inCabin ? 0.45 : 1;
  p.warmth = clamp(p.warmth + (shelter - cold * cabin) * dt, 0, METER_MAX);
  p.hunger = clamp(p.hunger - 0.55 * dt, 0, METER_MAX);
  if (p.hunger <= 0) p.health -= 2.2 * dt;
  if (p.warmth <= 0) p.health -= 3.2 * dt;
  if (opts.nearHearth && p.health < METER_MAX) p.health = clamp(p.health + 1.2 * dt, 0, METER_MAX);
  p.health = clamp(p.health, 0, METER_MAX);
}

export function eatRation(p) {
  if ((p.inv.hare || 0) <= 0) return false;
  takeItem(p, 'hare', 1);
  p.hunger = clamp(p.hunger + 34, 0, METER_MAX);
  p.health = clamp(p.health + 6, 0, METER_MAX);
  return true;
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

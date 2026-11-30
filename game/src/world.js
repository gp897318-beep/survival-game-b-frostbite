// Frostbite Ridge — the ridge itself: pines, rocks, the frozen lake, the
// half-built cabin, the summit cairn, and every gatherable node. World
// generation is seeded, so the same seed always grows the same ridge.
import { WORLD_W, WORLD_H } from './config.js';
import { makeRng, range } from './random.js';

export function buildWorld(seed) {
  const rng = makeRng(seed);
  const pines = [];
  for (let i = 0; i < 90; i++) {
    const x = range(rng, 60, WORLD_W - 60);
    const y = range(rng, 60, WORLD_H - 60);
    if (Math.hypot(x - 1200, y - 900) < 220) continue; // keep the cabin clearing open
    if (Math.hypot(x - 1200, y - 220) < 160) continue; // keep the summit cairn open
    pines.push({ x, y, s: range(rng, 0.8, 1.4), wood: 3 });
  }
  const rocks = [];
  for (let i = 0; i < 26; i++) rocks.push({ x: range(rng, 60, WORLD_W - 60), y: range(rng, 60, WORLD_H - 60), s: range(rng, 0.7, 1.3), stone: 3 });
  const bushes = [];
  for (let i = 0; i < 18; i++) bushes.push({ x: range(rng, 80, WORLD_W - 80), y: range(rng, 80, WORLD_H - 80), fibre: 2 });
  const hares = [];
  for (let i = 0; i < 6; i++) hares.push({ x: range(rng, 300, WORLD_W - 300), y: range(rng, 400, WORLD_H - 300), vx: 0, vy: 0, hop: rng() * 2 });
  return {
    seed,
    pines, rocks, bushes, hares,
    lake: { x: 420, y: 1350, rx: 260, ry: 130 }, // Frozen Lake — melt snow & ice here
    cabin: { x: 1200, y: 900, walls: 1, maxWalls: 4 }, // half-built log cabin
    hearth: { x: 1330, y: 990, built: false, lit: false, fire: 0 },
    cairn: { x: 1200, y: 220, signalLit: false }, // summit cairn — the SIGNAL FIRE site
    snares: [], // {x, y, caught}
    floaters: [], // pickup popups {x,y,text,life}
  };
}

export function addFloater(world, x, y, text) {
  world.floaters.push({ x, y, text, life: 1.4 });
  if (world.floaters.length > 12) world.floaters.shift();
}

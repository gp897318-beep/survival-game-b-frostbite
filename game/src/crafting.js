// Frostbite Ridge — crafting and building. Gathering leads to crafting
// that answers a danger: the hatchet speeds chopping, snares feed you,
// the hearth fights the cold, cabin walls blunt the blizzard, and the
// SIGNAL FIRE on the summit cairn is how Ilya gets rescued.
import { RECIPES } from './config.js';
import { hasItems, takeItem } from './player.js';

export function craft(player, world, id) {
  const r = RECIPES.find((x) => x.id === id);
  if (!r || !hasItems(player, r.cost)) return null;
  for (const [k, v] of Object.entries(r.cost)) takeItem(player, k, v);
  if (id === 'hatchet') player.hasHatchet = true;
  if (id === 'snare') world.snares.push({ x: player.x + 70, y: player.y + 40, caught: false });
  if (id === 'cabin' && world.cabin.walls < world.cabin.maxWalls) world.cabin.walls += 1;
  if (id === 'hearth') { world.hearth.built = true; world.hearth.lit = true; world.hearth.fire = 1; }
  if (id === 'torch') player.inv.torch = (player.inv.torch || 0) + 1;
  if (id === 'signal') {
    const near = Math.hypot(player.x - world.cairn.x, player.y - world.cairn.y) < 260;
    if (!near) { // refund: the signal fire only lights on the summit cairn
      for (const [k, v] of Object.entries(r.cost)) player.inv[k] = (player.inv[k] || 0) + v;
      return 'climb';
    }
    world.cairn.signalLit = true;
  }
  return r.name;
}

export function objectivesDone(player, world) {
  return {
    wood: (player.inv.firewood || 0) >= 8 || world.cabin.walls >= 2,
    hearth: world.hearth.built,
    cabin: world.cabin.walls >= world.cabin.maxWalls,
    snare: world.snares.length >= 2,
    signal: world.cairn.signalLit,
  };
}

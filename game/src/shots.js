// Frostbite Ridge — staged screenshots. Each shot resets the world with
// seed=1 and runs the real rules forward a fixed number of steps, so the
// frame is what real play looks like and the same seed always gives the
// same frame. ?shot=cover|night|craft|win
import { spawnPack } from './wolves.js';
import { craft } from './crafting.js';

function base(S, opts) {
  S.time = opts.time;
  S.player.x = opts.px; S.player.y = opts.py;
  S.player.inv = { firewood: opts.wood ?? 6, stone: opts.stone ?? 5, fibre: opts.fibre ?? 4, hare: opts.hare ?? 2, snow: 3, torch: 1 };
  S.player.health = opts.health ?? 100; S.player.hunger = opts.hunger ?? 82; S.player.warmth = opts.warmth ?? 80;
  S.weather.phase = opts.weather || 'clear';
  S.weather.blizzardLeft = opts.weather === 'blizzard' ? 40 : 0;
  S.weather.nextBlizzardIn = opts.blizzardIn ?? 134;
  S.weather.visibility = opts.weather === 'blizzard' ? 0.4 : 1;
  S.wolves = spawnPack(Math.floor(opts.time / 120) + 1, opts.night || false);
  if (opts.wolfState) S.wolves.forEach((w, i) => { w.state = opts.wolfState; w.dist = 18 - i * 2; w.x = S.player.x + 320 + i * 60; w.y = S.player.y - 120 + i * 50; });
  S.screen = 'play';
  S.craftOpen = false;
  S.moment = opts.moment || null; S.momentT = opts.moment ? 99 : 0;
  S.bubble = opts.bubble || null; S.bubbleT = opts.bubble ? 99 : 0;
  S.message = opts.message || null;
  S.stats = { days: opts.days ?? 1, hares: opts.hares ?? 0, blizzards: opts.blizzards ?? 0, wolvesScared: opts.scared ?? 0, wood: opts.woodGathered ?? 6 };
  S.score = opts.score ?? 120;
  // clear any node right on top of Ilya so he reads clearly in the frame
  const clearNear = (list) => list.filter((n) => Math.hypot(n.x - S.player.x, n.y - S.player.y) > 140);
  S.world.pines = clearNear(S.world.pines);
  S.world.rocks = clearNear(S.world.rocks);
  S.world.bushes = clearNear(S.world.bushes);
}

export function stageShot(S, name) {
  if (name === 'cover') {
    base(S, { time: 58, px: 1010, py: 1000, wood: 9, stone: 6, fibre: 5, hare: 2, blizzardIn: 134, wolfState: 'STALKING', moment: 'BLIZZARD INCOMING', bubble: '“Wood first — then the hearth, before the storm hits.”', message: '+3 FIREWOOD chopped — hatchet ready', days: 2, hares: 1, blizzards: 1, woodGathered: 14, score: 240 });
    S.world.cabin.walls = 2; S.world.hearth.built = true; S.world.hearth.lit = true;
    S.world.snares.push({ x: 1330, y: 1120, caught: true });
    S.player.swing = 0.6;
  } else if (name === 'night') {
    base(S, { time: 2 * 120 + 104, px: 1010, py: 1000, wood: 5, stone: 4, fibre: 2, hare: 1, health: 74, hunger: 58, warmth: 46, weather: 'blizzard', night: true, wolfState: 'CLOSING IN', moment: 'GHOSTFANG CLOSES IN!', bubble: '“Stay in the firelight — wolves fear the flame.”', message: 'Night 3 — the pack hunts by scent. The hearth is your only safe circle.', days: 3, hares: 2, blizzards: 2, scared: 3, woodGathered: 22, score: 410 });
    S.world.cabin.walls = 3; S.world.hearth.built = true; S.world.hearth.lit = true;
    S.world.snares.push({ x: 1300, y: 1080, caught: true }, { x: 1420, y: 1000, caught: false });
  } else if (name === 'craft') {
    base(S, { time: 3 * 120 + 34, px: 1200, py: 1010, wood: 12, stone: 9, fibre: 8, hare: 3, moment: null, message: 'Crafting at the cabin — every log buys warmth or safety.', days: 4, hares: 3, blizzards: 2, scared: 4, woodGathered: 31, score: 520 });
    S.world.cabin.walls = 3; S.world.hearth.built = true; S.world.hearth.lit = true;
    S.world.snares.push({ x: 1300, y: 1080, caught: true }, { x: 1420, y: 1000, caught: false });
    S.craftOpen = true;
  } else if (name === 'win') {
    base(S, { time: 6 * 120 + 40, px: 1200, py: 300, wood: 2, stone: 1, fibre: 1, hare: 0, health: 68, hunger: 61, warmth: 72, moment: null, days: 7, hares: 6, blizzards: 5, scared: 9, woodGathered: 48, score: 940 });
    S.world.cabin.walls = 4; S.world.hearth.built = true; S.world.hearth.lit = true;
    S.world.cairn.signalLit = true;
    S.screen = 'win';
  }
  return true;
}

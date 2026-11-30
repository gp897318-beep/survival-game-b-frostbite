// Frostbite Ridge — the white wolves. Three readable AI states, shown in
// the enemy-intel panel: STALKING (circling at range), CLOSING IN
// (approaching), LUNGING (charging — swing the hatchet to drive it off).
// The alpha is Ghostfang; the pack grows after dark.
import { WOLF_SPEED } from './config.js';

export function spawnPack(day, night) {
  const wolves = [{ name: 'Ghostfang', alpha: true, x: 1560, y: 760, state: 'STALKING', dist: 18, cooldown: 0 }];
  const n = night ? 3 : 1;
  for (let i = 1; i < n; i++) wolves.push({ name: 'White Wolf ' + (i + 1), alpha: false, x: 1500 + i * 90, y: 700 + i * 70, state: 'STALKING', dist: 20 + i * 6, cooldown: 0 });
  return wolves;
}

export function updateWolves(wolves, player, dt, opts) {
  for (const w of wolves) {
    const dx = player.x - w.x, dy = player.y - w.y;
    const d = Math.hypot(dx, dy) || 1;
    w.dist = Math.round(d / 20); // metres, for the intel panel
    w.cooldown = Math.max(0, w.cooldown - dt);
    const scared = opts.torchOut || opts.nearFire;
    if (w.state === 'STALKING') {
      // circle at ~300px, closing slowly at night
      const orbit = opts.night ? 0.5 : 0.25;
      w.x += (-dy / d) * 40 * dt + (dx / d) * 22 * orbit * dt;
      w.y += (dx / d) * 40 * dt + (dy / d) * 22 * orbit * dt;
      if (d < 340 && opts.night) w.state = 'CLOSING IN';
      if (scared && d < 260) { w.x -= (dx / d) * 160 * dt; w.y -= (dy / d) * 160 * dt; }
    } else if (w.state === 'CLOSING IN') {
      w.x += (dx / d) * WOLF_SPEED * dt;
      w.y += (dy / d) * WOLF_SPEED * dt;
      if (d < 90) { w.state = 'LUNGING'; w.cooldown = 1.2; }
      if (d > 520) w.state = 'STALKING';
      if (scared && d < 200) w.state = 'STALKING';
    } else { // LUNGING
      w.x += (dx / d) * WOLF_SPEED * 2.4 * dt;
      w.y += (dy / d) * WOLF_SPEED * 2.4 * dt;
      if (d < 46 && w.cooldown <= 0) {
        player.health = Math.max(0, player.health - 12);
        player.warmth = Math.max(0, player.warmth - 4);
        w.cooldown = 2.5; w.state = 'CLOSING IN';
        w.x -= (dx / d) * 120; w.y -= (dy / d) * 120;
      } else if (w.cooldown <= 0) { w.state = 'CLOSING IN'; }
    }
  }
}

// A hatchet swing drives a lunging/closing wolf back to stalking range.
export function scareWolves(wolves, player) {
  for (const w of wolves) {
    const d = Math.hypot(player.x - w.x, player.y - w.y);
    if (d < 130) {
      w.state = 'STALKING';
      const dx = w.x - player.x, dy = w.y - player.y, len = Math.hypot(dx, dy) || 1;
      w.x += (dx / len) * 220; w.y += (dy / len) * 220;
    }
  }
}

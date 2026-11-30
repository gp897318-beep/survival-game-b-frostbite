// Frostbite Ridge — the game itself: loop, rules, gather/build actions,
// win and lose. Wires config, world, player, wolves, crafting, weather,
// audio, render and shots together; nothing else lives here.
import { VIEW_W, VIEW_H, WIN_DAYS, DAY_LENGTH_S, RECIPES } from './config.js';
import { buildWorld, addFloater } from './world.js';
import { newPlayer, movePlayer, drainMeters, eatRation, addItem } from './player.js';
import { spawnPack, updateWolves, scareWolves } from './wolves.js';
import { craft } from './crafting.js';
import { newWeather, updateWeather, isNightAt, fmtClock } from './weather.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';
import { draw } from './render.js';
import { createInput } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW_W; canvas.height = VIEW_H;

const S = {
  screen: 'title', time: 0, score: 0,
  player: newPlayer(), world: buildWorld(1), wolves: spawnPack(1, false),
  weather: newWeather(), craftOpen: false,
  moment: null, momentT: 0, bubble: null, bubbleT: 0, message: null, messageT: 0,
  overReason: '', stats: { days: 1, hares: 0, blizzards: 0, wolvesScared: 0, wood: 0 },
  lastDay: 1, blizzardCounted: false,
};
window.__frostbite = S; // for playtesting hooks

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
if (shot) {
  S.screen = 'play';
  stageShot(S, shot);
}

const input = createInput();
input.attachClick(canvas);

function near(a, b, d) { return Math.hypot(a.x - b.x, a.y - b.y) < d; }

function showMoment(text, bubble) {
  S.moment = text; S.momentT = 4;
  if (bubble) { S.bubble = bubble; S.bubbleT = 5; }
}
function showMessage(text) { S.message = text; S.messageT = 4; }

function nearestNode(list, maxD) {
  let best = null, bd = maxD;
  for (const n of list) {
    const d = Math.hypot(n.x - S.player.x, n.y - S.player.y);
    if (d < bd) { bd = d; best = n; }
  }
  return best;
}

function gather() {
  const p = S.player;
  if (p.gatherT > 0) return;
  p.gatherT = 0.45; p.swing = 1; sfx.chop();
  const pine = nearestNode(S.world.pines.filter((x) => x.wood > 0), 90);
  if (pine) {
    pine.wood -= p.hasHatchet ? 2 : 1;
    const n = p.hasHatchet ? 2 : 1;
    addItem(p, 'firewood', n); S.stats.wood += n; S.score += 5;
    addFloater(S.world, pine.x, pine.y - 50, `+${n} FIREWOOD`);
    if (pine.wood <= 0) showMessage('Pine felled — the ridge gives, and takes.');
    return;
  }
  const rock = nearestNode(S.world.rocks.filter((x) => x.stone > 0), 90);
  if (rock) {
    rock.stone -= 1; addItem(p, 'stone', 1); S.score += 5;
    addFloater(S.world, rock.x, rock.y - 30, '+1 STONE'); return;
  }
  const bush = nearestNode(S.world.bushes.filter((x) => x.fibre > 0), 90);
  if (bush) {
    bush.fibre -= 1; addItem(p, 'fibre', 1); S.score += 5;
    addFloater(S.world, bush.x, bush.y - 30, '+1 FIBRE'); return;
  }
  // snare pickup / snow scoop
  const snare = S.world.snares.find((s) => s.caught && near(s, p, 80));
  if (snare) {
    snare.caught = false; addItem(p, 'hare', 1); S.stats.hares += 1; S.score += 25;
    addFloater(S.world, snare.x, snare.y - 30, '+1 HARE MEAT 🐇'); sfx.pickup(); return;
  }
  if (near(S.world.lake, p, 240)) {
    addItem(p, 'snow', 1); S.score += 3;
    addFloater(S.world, p.x, p.y - 40, '+1 SNOW (melt at hearth)'); return;
  }
  showMessage('Nothing to gather here — pines give wood, rocks give stone, bushes give fibre.');
}

function buildHere() {
  const p = S.player;
  if (near(S.world.cabin, p, 170)) {
    const r = craft(p, S.world, 'cabin');
    if (r) { sfx.craft(); S.score += 40; showMessage(`Cabin wall raised — ${S.world.cabin.walls}/4 walls. The blizzard fears a roof.`); }
    else showMessage('Need 4 firewood for a cabin wall.');
    return;
  }
  if (near(S.world.hearth, p, 120) && !S.world.hearth.built) {
    const r = craft(p, S.world, 'hearth');
    if (r) { sfx.craft(); S.score += 60; showMoment('HEARTH LIT!', '“Warmth at last — the cold backs off.”'); }
    else showMessage('Hearth needs 5 stone + 2 firewood.');
    return;
  }
  if (near(S.world.cairn, p, 200)) {
    if (fmtClock(S.time).day < WIN_DAYS) { showMessage(`The SIGNAL FIRE waits for Day ${WIN_DAYS} — survive until then.`); return; }
    const r = craft(p, S.world, 'signal');
    if (r === 'climb') showMessage('Climb to the summit cairn first!');
    else if (r) { winGame(); }
    else showMessage('SIGNAL FIRE needs 8 firewood + 3 stone.');
    return;
  }
  showMessage('Build at the cabin (walls), the hearth, or the summit cairn (signal fire).');
}

function winGame() {
  S.screen = 'win'; S.score += 400;
  sfx.horn(); showMoment('RESCUED!', null);
}
function loseGame(reason) {
  S.screen = 'over'; S.overReason = reason; sfx.growl();
}

function onKey(k) {
  ensureAudio();
  if (k === 'm') { toggleMute(); return; }
  if (S.screen === 'title' || S.screen === 'over' || S.screen === 'win') {
    if (k === 'enter' || k === ' ') startGame();
    return;
  }
  if (k === 'p') { S.screen = S.screen === 'pause' ? 'play' : 'pause'; return; }
  if (S.screen !== 'play') return;
  if (k === 'e') gather();
  if (k === 'f') buildHere();
  if (k === 'c') S.craftOpen = !S.craftOpen;
  if (k === 'r') { if (eatRation(S.player)) { sfx.eat(); showMessage('Ate dried hare — hunger +34.'); } else showMessage('No hare meat — set a snare (craft 2).'); }
  if (k === ' ') { S.player.swing = 1; scareWolves(S.wolves, S.player); S.stats.wolvesScared += 1; sfx.chop(); }
  const idx = ['1', '2', '3', '4', '5', '6'].indexOf(k);
  if (idx >= 0) {
    const r = craft(S.player, S.world, RECIPES[idx].id);
    if (r === 'climb') showMessage('The SIGNAL FIRE only lights on the summit cairn!');
    else if (r) { sfx.craft(); S.score += 20; showMessage(`Crafted ${r}!`); }
    else showMessage(`Not enough for ${RECIPES[idx].name} — check the costs (C).`);
  }
}
input.onKeyPress(onKey);
input.onClick(() => {
  ensureAudio();
  if (S.screen === 'title' || S.screen === 'over' || S.screen === 'win') startGame();
});

function startGame() {
  const keepShot = shot;
  Object.assign(S, {
    screen: 'play', time: 0, score: 0,
    player: newPlayer(), world: buildWorld(1), wolves: spawnPack(1, false),
    weather: newWeather(), craftOpen: false, moment: null, bubble: null, message: null,
    stats: { days: 1, hares: 0, blizzards: 0, wolvesScared: 0, wood: 0 }, lastDay: 1,
  });
  if (keepShot) stageShot(S, keepShot);
  showMoment('DAY 1 — SURVIVE THE RIDGE', '“Seven days. One signal fire. Don’t freeze.”');
}

function update(dt) {
  if (S.screen !== 'play') return;
  S.time += dt;
  const night = isNightAt(S.time);
  const clock = fmtClock(S.time);
  if (clock.day !== S.lastDay) {
    S.lastDay = clock.day; S.stats.days = clock.day;
    S.score += 50;
    showMoment(`DAY ${clock.day} — ${clock.day >= WIN_DAYS ? 'LIGHT THE SIGNAL FIRE!' : 'THE RIDGE HOLDS ITS BREATH'}`, clock.day >= WIN_DAYS ? '“Today. The cairn. The fire. Home.”' : '“Another dawn. Another day to outlast.”');
    // snares catch hares at dawn
    for (const s of S.world.snares) if (!s.caught && Math.random() < 0.6) s.caught = true;
    // melt snow at a lit hearth into water (hunger/warmth aid)
    if (S.world.hearth.lit && (S.player.inv.snow || 0) > 0) {
      S.player.inv.snow -= 1; S.player.warmth = Math.min(100, S.player.warmth + 8);
      showMessage('Melted snow at the hearth — warm water, +8 warmth.');
    }
  }
  if (S.weather.phase === 'blizzard' && !S.blizzardCounted) { S.blizzardCounted = true; S.stats.blizzards += 1; showMoment('❄ BLIZZARD!', '“Get to the cabin — now!”'); sfx.blizzard(); }
  if (S.weather.phase === 'clear') S.blizzardCounted = false;
  updateWeather(S.weather, dt, night);
  movePlayer(S.player, input.keys, dt);
  const nearHearth = S.world.hearth.lit && near(S.world.hearth, S.player, 190);
  const inCabin = near(S.world.cabin, S.player, 120) && S.world.cabin.walls >= 3;
  drainMeters(S.player, dt, { blizzard: S.weather.phase === 'blizzard', night, nearHearth, inCabin });
  updateWolves(S.wolves, S.player, dt, { night, torchOut: (S.player.inv.torch || 0) > 0 && night, nearFire: nearHearth });
  if (S.player.health <= 0) {
    loseGame(S.player.warmth <= 0 ? 'FROZEN ON THE RIDGE' : S.player.hunger <= 0 ? 'STARVED IN THE SNOW' : 'BROUGHT DOWN BY GHOSTFANG');
    return;
  }
  if (S.world.cairn.signalLit) { winGame(); return; }
  // hares hop around
  for (const h of S.world.hares) {
    h.hop -= dt;
    if (h.hop <= 0) { h.hop = 1 + Math.random() * 2; h.x += (Math.random() - 0.5) * 120; h.y += (Math.random() - 0.5) * 120; }
  }
  for (const f of S.world.floaters) f.life -= dt;
  S.world.floaters = S.world.floaters.filter((f) => f.life > 0);
  S.momentT -= dt; S.bubbleT -= dt; S.messageT -= dt;
  if (S.messageT <= 0) S.message = null;
  if (S.momentT <= 0) S.moment = null;
  if (S.bubbleT <= 0) S.bubble = null;
  // respawn wolves if driven far off
  if (S.wolves.length < (night ? 3 : 1)) S.wolves = spawnPack(clock.day, night);
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  draw(ctx, S);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

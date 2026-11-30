// Frostbite Ridge — all drawing: the ridge, the snow and firelight, the
// dense HUD on all four sides, and the title / pause / win / game-over
// screens. One canvas, no images: every sprite is drawn from shapes.
import { VIEW_W, VIEW_H, GAME_TITLE, PLACE_NAME, HERO_NAME, ALPHA_NAME, RECIPES, OBJECTIVES, CONTROLS, WIN_DAYS } from './config.js';
import { fmtClock, fmtTimer, isNightAt } from './weather.js';
import { objectivesDone } from './crafting.js';

export function draw(ctx, S) {
  const night = isNightAt(S.time);
  const cam = { x: clamp(S.player.x - VIEW_W / 2, 0, 2400 - VIEW_W), y: clamp(S.player.y - VIEW_H / 2, 0, 1800 - VIEW_H) };
  drawSky(ctx, night, S.weather);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawGround(ctx, night);
  drawLake(ctx, S.world);
  drawCairn(ctx, S.world, night);
  drawCabin(ctx, S.world, night);
  drawHearth(ctx, S.world, night);
  drawNodes(ctx, S.world);
  drawSnares(ctx, S.world);
  drawHares(ctx, S.world);
  drawWolves(ctx, S.wolves, S.time);
  drawPlayer(ctx, S.player, S.time);
  drawFloaters(ctx, S.world);
  ctx.restore();
  drawSnowfall(ctx, S.weather, S.time);
  if (night || S.weather.phase === 'blizzard') drawDarkness(ctx, S, night);
  drawHUD(ctx, S, night);
  if (S.screen === 'title') drawTitle(ctx, S);
  if (S.screen === 'pause') drawPause(ctx);
  if (S.screen === 'win') drawWin(ctx, S);
  if (S.screen === 'over') drawOver(ctx, S);
  if (S.craftOpen && S.screen === 'play') drawCraftPanel(ctx, S);
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function drawSky(ctx, night, w) {
  let g;
  if (w.phase === 'blizzard') g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  else g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  if (night) { g.addColorStop(0, '#0b1c33'); g.addColorStop(1, '#16283f'); }
  else if (w.phase === 'blizzard') { g.addColorStop(0, '#9fb4c8'); g.addColorStop(1, '#c3d2de'); }
  else { g.addColorStop(0, '#f7c873'); g.addColorStop(0.45, '#f2d9a0'); g.addColorStop(1, '#dfe9f2'); } // golden late-afternoon light
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
}

function drawGround(ctx, night) {
  ctx.fillStyle = night ? '#c9d6e2' : '#eef4f8';
  ctx.fillRect(0, 0, 2400, 1800);
  // snow drifts
  ctx.fillStyle = night ? '#b8c9d8' : '#ffffff';
  for (let i = 0; i < 40; i++) {
    const x = (i * 317) % 2400, y = (i * 211) % 1800;
    ctx.beginPath(); ctx.ellipse(x, y, 90 + (i % 5) * 22, 26 + (i % 3) * 8, 0, 0, Math.PI * 2); ctx.fill();
  }
  // ridge lines
  ctx.strokeStyle = night ? '#8fa5b8' : '#b9cdd9'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(0, 300); ctx.lineTo(700, 180); ctx.lineTo(1400, 320); ctx.lineTo(2400, 140); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 1650); ctx.lineTo(800, 1500); ctx.lineTo(1700, 1680); ctx.lineTo(2400, 1520); ctx.stroke();
}

function drawLake(ctx, world) {
  ctx.fillStyle = '#a9cfe0'; ctx.strokeStyle = '#e8f4fa'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.ellipse(world.lake.x, world.lake.y, world.lake.rx, world.lake.ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#274b63'; ctx.font = 'bold 15px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('❄ FROZEN LAKE — melt snow for water', world.lake.x, world.lake.y + 4);
}

function drawCairn(ctx, world, night) {
  const c = world.cairn;
  ctx.fillStyle = '#7d8894';
  ctx.beginPath(); ctx.moveTo(c.x - 46, c.y + 30); ctx.lineTo(c.x, c.y - 42); ctx.lineTo(c.x + 46, c.y + 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#5d6874';
  ctx.beginPath(); ctx.moveTo(c.x - 30, c.y + 30); ctx.lineTo(c.x, c.y - 8); ctx.lineTo(c.x + 30, c.y + 30); ctx.closePath(); ctx.fill();
  if (c.signalLit) {
    const f = 14 + Math.sin(Date.now() / 90) * 5;
    ctx.fillStyle = '#ff9a2a'; ctx.beginPath(); ctx.arc(c.x, c.y - 58, f + 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.arc(c.x, c.y - 58, f, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#1d2f42'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('▲ SUMMIT CAIRN — SIGNAL FIRE SITE', c.x, c.y + 56);
}

function drawCabin(ctx, world, night) {
  const b = world.cabin;
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(b.x - 90, b.y - 60, 180, 120);
  ctx.fillStyle = '#8a6238';
  for (let i = 0; i < 6; i++) ctx.fillRect(b.x - 90, b.y - 60 + i * 20, 180, 8);
  // walls built so far (4 = finished roof)
  ctx.fillStyle = '#54371f';
  for (let i = 0; i < b.walls; i++) ctx.fillRect(b.x - 90 + i * 45, b.y - 72, 42, 14);
  if (b.walls >= b.maxWalls) {
    ctx.fillStyle = '#7a4a26'; ctx.beginPath();
    ctx.moveTo(b.x - 104, b.y - 58); ctx.lineTo(b.x, b.y - 110); ctx.lineTo(b.x + 104, b.y - 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillRect(b.x - 104, b.y - 58, 208, 10);
  }
  ctx.fillStyle = '#2c1e12'; ctx.fillRect(b.x - 16, b.y + 8, 32, 52); // door
  ctx.fillStyle = '#ffd23e'; ctx.fillRect(b.x + 42, b.y - 34, 26, 22); // lit window
  ctx.fillStyle = '#1d2f42'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(`LOG CABIN — ${b.walls}/4 walls${b.walls >= b.maxWalls ? ' ✓' : ''}`, b.x, b.y + 92);
}

function drawHearth(ctx, world, night) {
  const h = world.hearth;
  ctx.fillStyle = '#8b8f96';
  ctx.beginPath(); ctx.arc(h.x, h.y, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#6d7178'; ctx.beginPath(); ctx.arc(h.x, h.y, 24, 0, Math.PI * 2); ctx.fill();
  if (h.lit) {
    const f = 12 + Math.sin(Date.now() / 80) * 4;
    ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.arc(h.x, h.y - 8, f + 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd23e'; ctx.beginPath(); ctx.arc(h.x, h.y - 8, f, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🔥 STONE HEARTH — warmth here', h.x, h.y + 56);
  } else {
    ctx.fillStyle = '#1d2f42'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('STONE HEARTH — not built yet (5 stone + 2 wood)', h.x, h.y + 56);
  }
}

function drawNodes(ctx, world) {
  for (const p of world.pines) {
    if (p.wood <= 0) continue;
    ctx.fillStyle = '#5a3a22'; ctx.fillRect(p.x - 4, p.y, 8, 16);
    ctx.fillStyle = '#1e5c38';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 52 * p.s); ctx.lineTo(p.x - 26 * p.s, p.y + 6); ctx.lineTo(p.x + 26 * p.s, p.y + 6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2a7a48';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - 34 * p.s); ctx.lineTo(p.x - 20 * p.s, p.y + 12); ctx.lineTo(p.x + 20 * p.s, p.y + 12); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y - 46 * p.s, 7, 0, Math.PI * 2); ctx.fill();
  }
  for (const r of world.rocks) {
    if (r.stone <= 0) continue;
    ctx.fillStyle = '#8b939c'; ctx.beginPath(); ctx.arc(r.x, r.y, 18 * r.s, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#aab2ba'; ctx.beginPath(); ctx.arc(r.x - 5, r.y - 5, 9 * r.s, 0, Math.PI * 2); ctx.fill();
  }
  for (const b of world.bushes) {
    if (b.fibre <= 0) continue;
    ctx.fillStyle = '#3f7a4a'; ctx.beginPath(); ctx.arc(b.x, b.y, 14, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5da86e'; ctx.beginPath(); ctx.arc(b.x + 8, b.y - 4, 9, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#1d2f42'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
}

function drawSnares(ctx, world) {
  for (const s of world.snares) {
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(s.x, s.y, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = s.caught ? '#c98f2e' : '#fff';
    ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(s.caught ? '🐇 HARE CAUGHT!' : '○ snare', s.x, s.y - 22);
  }
}

function drawHares(ctx, world) {
  for (const h of world.hares) {
    ctx.fillStyle = '#d8cfc0'; ctx.beginPath(); ctx.ellipse(h.x, h.y, 14, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(h.x - 8, h.y - 12, 3, 9, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(h.x - 2, h.y - 12, 3, 9, 0.2, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWolves(ctx, wolves, time) {
  for (const w of wolves) {
    const lunging = w.state === 'LUNGING';
    ctx.fillStyle = w.alpha ? '#f4f7f9' : '#dfe6ea';
    ctx.beginPath(); ctx.ellipse(w.x, w.y, lunging ? 30 : 24, 12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(w.x + 22, w.y - 8, 10, 0, Math.PI * 2); ctx.fill(); // head
    ctx.beginPath(); ctx.moveTo(w.x + 16, w.y - 16); ctx.lineTo(w.x + 20, w.y - 26); ctx.lineTo(w.x + 24, w.y - 15); ctx.closePath(); ctx.fill(); // ear
    ctx.fillStyle = '#c0392b'; ctx.beginPath(); ctx.arc(w.x + 25, w.y - 10, 2.5, 0, Math.PI * 2); ctx.fill(); // red eye
    ctx.strokeStyle = '#f4f7f9'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(w.x - 20, w.y + 8); ctx.lineTo(w.x - 32, w.y + 18); ctx.stroke(); // tail
    ctx.fillStyle = w.alpha ? '#7a1f1f' : '#1d2f42';
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`${w.alpha ? '🐺 GHOSTFANG' : '🐺 ' + w.name.toUpperCase()} — ${w.state} · ${w.dist} m`, w.x, w.y - 34);
  }
}

function drawPlayer(ctx, p, time) {
  // shadow + body: Ilya in a red parka with a fur hood
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(p.x, p.y + 16, 16, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b02a2a'; ctx.beginPath(); ctx.arc(p.x, p.y, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c89b'; ctx.beginPath(); ctx.arc(p.x, p.y - 4, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7a1f1f'; ctx.beginPath(); ctx.arc(p.x, p.y - 8, 10, Math.PI, 0); ctx.fill(); // hood
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y - 12, 11, Math.PI, 0); ctx.fill(); // fur trim
  if (p.swing > 0) {
    ctx.strokeStyle = '#8a6d3b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(p.x + 14 * p.facing, p.y); ctx.lineTo(p.x + 34 * p.facing, p.y - 18); ctx.stroke();
    ctx.fillStyle = '#c0c8ce'; ctx.fillRect(p.x + 28 * p.facing - 6, p.y - 28, 14, 10);
  }
  ctx.fillStyle = '#1d2f42'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText('ILYA — trail guide', p.x, p.y - 28);
}

function drawFloaters(ctx, world) {
  ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
  for (const f of world.floaters) {
    ctx.globalAlpha = clamp(f.life, 0, 1);
    ctx.fillStyle = '#0b6e2e';
    ctx.fillText(f.text, f.x, f.y - (1.4 - f.life) * 30);
  }
  ctx.globalAlpha = 1;
}

function drawSnowfall(ctx, weather, time) {
  const n = weather.phase === 'blizzard' ? 260 : 70;
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < n; i++) {
    const x = (i * 97 + time * (weather.phase === 'blizzard' ? 260 : 40)) % (VIEW_W + 40) - 20;
    const y = (i * 173 + time * 90) % (VIEW_H + 20) - 10;
    ctx.fillRect(x, y, weather.phase === 'blizzard' ? 4 : 2, weather.phase === 'blizzard' ? 4 : 2);
  }
}

function drawDarkness(ctx, S, night) {
  const p = S.player;
  const cam = { x: clamp(p.x - VIEW_W / 2, 0, 2400 - VIEW_W), y: clamp(p.y - VIEW_H / 2, 0, 1800 - VIEW_H) };
  const sx = p.x - cam.x, sy = p.y - cam.y;
  const vis = S.weather.phase === 'blizzard' ? 150 : 260;
  const g = ctx.createRadialGradient(sx, sy, 40, sx, sy, vis + 120);
  g.addColorStop(0, 'rgba(6,16,32,0)');
  g.addColorStop(0.55, 'rgba(6,16,32,0.45)');
  g.addColorStop(1, 'rgba(6,16,32,0.82)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // hearth glow circle
  if (S.world.hearth.lit) {
    const hx = S.world.hearth.x - cam.x, hy = S.world.hearth.y - cam.y;
    const hg = ctx.createRadialGradient(hx, hy, 10, hx, hy, 190);
    hg.addColorStop(0, 'rgba(255,170,40,0.5)'); hg.addColorStop(1, 'rgba(255,170,40,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(hx, hy, 190, 0, Math.PI * 2); ctx.fill();
  }
}

// ---------- HUD ----------
function bar(ctx, x, y, w, h, frac, color, label, value) {
  ctx.fillStyle = 'rgba(10,22,36,0.85)'; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color; ctx.fillRect(x + 2, y + 2, (w - 4) * clamp(frac, 0, 1), h - 4);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(`${label} ${value}`, x + 6, y + h - 5);
}

function drawHUD(ctx, S, night) {
  const p = S.player, clock = fmtClock(S.time), done = objectivesDone(p, S.world);
  // top bar
  ctx.fillStyle = 'rgba(10,26,44,0.92)'; ctx.fillRect(0, 0, VIEW_W, 46);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText('❄ ' + GAME_TITLE, 12, 30);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`DAY ${clock.day}/${WIN_DAYS}  •  ${clock.text}  ${night ? '🌙 NIGHT' : '☀️ DAY'}`, 260, 29);
  ctx.fillStyle = S.weather.phase === 'blizzard' ? '#ff6b5e' : '#9fe8ff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(S.weather.phase === 'blizzard' ? `🌨 BLIZZARD — visibility ${Math.round(S.weather.visibility * 100)}%` : `BLIZZARD IN ${fmtTimer(S.weather.nextBlizzardIn)}`, 560, 29);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'right';
  ctx.fillText(`SCORE ${S.score}  •  ${PLACE_NAME}`, VIEW_W - 12, 29);
  ctx.textAlign = 'left';
  // objective line under top bar
  ctx.fillStyle = 'rgba(10,26,44,0.8)'; ctx.fillRect(0, 46, VIEW_W, 24);
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('OBJECTIVE: survive 7 days, then light the SIGNAL FIRE on the summit cairn — rescue comes at dawn.', 12, 63);

  // left objectives panel
  panel(ctx, 10, 82, 236, 168, '📋 OBJECTIVES — ILYA');
  ctx.font = '13px sans-serif';
  OBJECTIVES.forEach((o, i) => {
    const d = done[o.id];
    ctx.fillStyle = d ? '#7be495' : '#fff';
    ctx.fillText(`${d ? '☑' : '☐'} ${o.text}`, 22, 118 + i * 26);
  });
  ctx.fillStyle = '#9fe8ff'; ctx.font = 'bold 12px sans-serif';
  ctx.fillText(`Hares snared: ${S.stats.hares}  •  Blizzards: ${S.stats.blizzards}`, 22, 118 + 5 * 26);

  // right enemy intel + recipes panel
  panel(ctx, VIEW_W - 252, 82, 242, 168, '🐺 ENEMY INTEL');
  const w0 = S.wolves[0];
  ctx.fillStyle = '#ffb3a8'; ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`${ALPHA_NAME} — ${w0 ? w0.state : 'GONE'} · ${w0 ? w0.dist : 0} m`, VIEW_W - 240, 116);
  ctx.fillStyle = '#fff'; ctx.font = '13px sans-serif';
  ctx.fillText(w0 && w0.state === 'LUNGING' ? 'Next: LUNGE — swing hatchet!' : w0 && w0.state === 'CLOSING IN' ? 'Next: closes in — torch scares it' : 'Next: circles the treeline', VIEW_W - 240, 136);
  ctx.fillText(`Pack: ${S.wolves.length} white wolves`, VIEW_W - 240, 156);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('CRAFT — press 1–6 (C to open)', VIEW_W - 240, 182);
  ctx.fillStyle = '#fff'; ctx.font = '12px sans-serif';
  ctx.fillText('1 Hatchet  2 Snare  3 Cabin Wall', VIEW_W - 240, 200);
  ctx.fillText('4 Hearth  5 Torch  6 SIGNAL FIRE', VIEW_W - 240, 218);
  ctx.fillText(`Cabin ${S.world.cabin.walls}/4  •  Hearth ${S.world.hearth.built ? 'built 🔥' : 'not built'}`, VIEW_W - 240, 238);

  // moment text
  if (S.moment && S.momentT > 0) {
    ctx.globalAlpha = clamp(S.momentT, 0, 1);
    ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
    ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(10,26,44,0.9)';
    ctx.strokeText(S.moment, VIEW_W / 2, 210);
    ctx.fillStyle = '#ffd23e'; ctx.fillText(S.moment, VIEW_W / 2, 210);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
  // speech bubble
  if (S.bubble && S.bubbleT > 0) {
    ctx.globalAlpha = clamp(S.bubbleT, 0, 1);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1d2f42'; ctx.lineWidth = 2;
    roundRect(ctx, VIEW_W / 2 - 190, 470, 380, 44, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1d2f42'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(S.bubble, VIEW_W / 2, 498);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }
  if (S.message) {
    ctx.fillStyle = 'rgba(10,26,44,0.85)'; ctx.fillRect(VIEW_W / 2 - 260, 668 - 52, 520, 26);
    ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(S.message, VIEW_W / 2, 668 - 34); ctx.textAlign = 'left';
  }

  // bottom bar: meters + hotbar + controls
  ctx.fillStyle = 'rgba(10,26,44,0.92)'; ctx.fillRect(0, VIEW_H - 78, VIEW_W, 78);
  bar(ctx, 12, VIEW_H - 66, 200, 20, p.health / 100, '#e5484d', '❤ HEALTH', Math.round(p.health));
  bar(ctx, 12, VIEW_H - 42, 200, 20, p.hunger / 100, '#f5a623', '🍖 HUNGER', Math.round(p.hunger));
  bar(ctx, 224, VIEW_H - 66, 200, 20, p.warmth / 100, '#4db2ff', '🔥 WARMTH', Math.round(p.warmth));
  bar(ctx, 224, VIEW_H - 42, 200, 20, p.stamina / 100, '#7be495', '⚡ STAMINA', Math.round(p.stamina));
  // hotbar
  const items = [['🪵', 'firewood'], ['🪨', 'stone'], ['🧵', 'fibre'], ['🐇', 'hare'], ['❄', 'snow'], ['🔦', 'torch']];
  items.forEach(([icon, id], i) => {
    const x = 452 + i * 62;
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(x, VIEW_H - 66, 54, 54);
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 2; ctx.strokeRect(x, VIEW_H - 66, 54, 54);
    ctx.fillStyle = '#fff'; ctx.font = '20px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(icon, x + 27, VIEW_H - 38);
    ctx.font = 'bold 13px sans-serif'; ctx.fillText(String(p.inv[id] || 0), x + 27, VIEW_H - 20);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#cfe3f2'; ctx.font = '12px sans-serif';
  ctx.fillText('WASD move · E gather · F build · C craft · Space swing · R eat · P pause', 850, VIEW_H - 44);
  ctx.fillText('Melt snow at the hearth for warmth. Snares catch hares at dawn.', 850, VIEW_H - 24);
}

function panel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(10,26,44,0.88)'; ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,210,62,0.7)'; ctx.lineWidth = 1.5; ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
  ctx.fillText(title, x + 10, y + 20);
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawCraftPanel(ctx, S) {
  ctx.fillStyle = 'rgba(6,14,26,0.72)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 340, 110, 600, 440, '🔨 CRAFTING — FROSTBITE RIDGE  (press 1–6, C to close)');
  RECIPES.forEach((r, i) => {
    const y = 160 + i * 58;
    const ok = Object.entries(r.cost).every(([k, v]) => (S.player.inv[k] || 0) >= v);
    ctx.fillStyle = ok ? 'rgba(123,228,149,0.18)' : 'rgba(255,255,255,0.06)';
    ctx.fillRect(360, y, 560, 48);
    ctx.fillStyle = ok ? '#7be495' : '#fff'; ctx.font = 'bold 15px sans-serif';
    ctx.fillText(`${i + 1}. ${r.name}`, 372, y + 20);
    ctx.fillStyle = '#cfe3f2'; ctx.font = '13px sans-serif';
    ctx.fillText(r.desc, 372, y + 38);
    ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'right';
    ctx.fillText(Object.entries(r.cost).map(([k, v]) => `${v} ${k}`).join(' + '), 908, y + 28);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText(`Cabin progress: ${S.world.cabin.walls}/4 walls  •  Hearth: ${S.world.hearth.built ? 'built 🔥' : 'not built'}  •  Snares set: ${S.world.snares.length}`, 372, 520);
}

function drawTitle(ctx, S) {
  ctx.fillStyle = 'rgba(6,16,32,0.78)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 64px sans-serif';
  ctx.fillText('❄ ' + GAME_TITLE, VIEW_W / 2, 180);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 22px sans-serif';
  ctx.fillText('Seven days of snow, wolves and one signal fire.', VIEW_W / 2, 224);
  ctx.font = '16px sans-serif'; ctx.fillStyle = '#cfe3f2';
  ctx.fillText(`${HERO_NAME} is snowed in on ${PLACE_NAME}. Chop wood, set snares, build the cabin`, VIEW_W / 2, 262);
  ctx.fillText('and the stone hearth — then light the SIGNAL FIRE on the summit cairn on Day 7.', VIEW_W / 2, 288);
  ctx.fillStyle = '#ff6b5e'; ctx.font = 'bold 17px sans-serif';
  ctx.fillText('Beware Ghostfang, the white-wolf alpha — and the blizzard that eats your warmth.', VIEW_W / 2, 322);
  ctx.fillStyle = '#7be495'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText('▶  Press ENTER or click to start surviving', VIEW_W / 2, 380);
  ctx.fillStyle = '#cfe3f2'; ctx.font = '14px sans-serif';
  CONTROLS.forEach((c, i) => ctx.fillText(c, VIEW_W / 2, 424 + i * 24));
  ctx.textAlign = 'left';
}

function drawPause(ctx) {
  ctx.fillStyle = 'rgba(6,16,32,0.7)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 48px sans-serif';
  ctx.fillText('⏸ PAUSED — the blizzard waits for no one', VIEW_W / 2, 340);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Press P to keep surviving', VIEW_W / 2, 384); ctx.textAlign = 'left';
}

function gradeFor(score) {
  if (score >= 900) return 'S — LEGEND OF THE RIDGE';
  if (score >= 700) return 'A — MASTER GUIDE';
  if (score >= 500) return 'B — SEASONED SURVIVOR';
  if (score >= 300) return 'C — LUCKY TRAIL GUIDE';
  return 'D — FROSTBITTEN ROOKIE';
}

function drawWin(ctx, S) {
  ctx.fillStyle = 'rgba(6,20,34,0.82)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  panel(ctx, 330, 90, 620, 480, '🏆 RESCUED FROM FROSTBITE RIDGE');
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7be495'; ctx.font = 'bold 34px sans-serif';
  ctx.fillText('SURVIVED! The rescue helicopter', VIEW_W / 2, 180);
  ctx.fillText('saw your SIGNAL FIRE.', VIEW_W / 2, 222);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif';
  const rows = [
    ['Days survived', `${S.stats.days} / ${WIN_DAYS}`],
    ['Hares snared', String(S.stats.hares)],
    ['Blizzards weathered', String(S.stats.blizzards)],
    ['Wolves driven off', String(S.stats.wolvesScared)],
    ['Firewood gathered', String(S.stats.wood)],
    ['Health left', Math.round(S.player.health) + '  •  Warmth ' + Math.round(S.player.warmth)],
  ];
  rows.forEach(([k, v], i) => {
    ctx.fillStyle = '#cfe3f2'; ctx.textAlign = 'left'; ctx.fillText(k, 400, 272 + i * 34);
    ctx.fillStyle = '#ffd23e'; ctx.textAlign = 'right'; ctx.fillText(v, 880, 272 + i * 34);
  });
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`SCORE ${S.score}`, VIEW_W / 2, 500);
  ctx.fillStyle = '#7be495'; ctx.font = 'bold 22px sans-serif';
  ctx.fillText('GRADE: ' + gradeFor(S.score), VIEW_W / 2, 534);
  ctx.fillStyle = '#cfe3f2'; ctx.font = '15px sans-serif';
  ctx.fillText('Next run perk: WOLF-BANE TORCH — wolves keep twice the distance.', VIEW_W / 2, 566);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif';
  ctx.fillText('Press ENTER to play again', VIEW_W / 2, 606);
  ctx.textAlign = 'left';
}

function drawOver(ctx, S) {
  ctx.fillStyle = 'rgba(20,6,10,0.85)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ff6b5e'; ctx.font = 'bold 52px sans-serif';
  ctx.fillText(S.overReason || 'THE RIDGE CLAIMS ANOTHER', VIEW_W / 2, 300);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 20px sans-serif';
  ctx.fillText(`Ilya survived ${S.stats.days} day(s) on ${PLACE_NAME}. Score ${S.score}.`, VIEW_W / 2, 352);
  ctx.fillStyle = '#cfe3f2'; ctx.font = '16px sans-serif';
  ctx.fillText('Tip: stay near the hearth at night, keep a torch lit, and never face Ghostfang alone.', VIEW_W / 2, 392);
  ctx.fillStyle = '#ffd23e'; ctx.font = 'bold 18px sans-serif';
  ctx.fillText('Press ENTER to try again', VIEW_W / 2, 440);
  ctx.textAlign = 'left';
}

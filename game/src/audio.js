// Frostbite Ridge — synthesised sound. WebAudio only, no files: wind,
// chops, pickups, wolf growls and the rescue horn.
let ctx = null, muted = false;
export function ensureAudio() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur, type, vol, slideTo) {
  if (!ctx || muted) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type || 'sine'; o.frequency.value = freq;
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  g.gain.setValueAtTime(vol || 0.12, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
  o.connect(g); g.connect(ctx.destination);
  o.start(); o.stop(ctx.currentTime + dur);
}
export const sfx = {
  chop() { tone(180, 0.08, 'square', 0.15, 90); },
  pickup() { tone(660, 0.12, 'sine', 0.12, 990); },
  craft() { tone(440, 0.15, 'triangle', 0.14, 660); tone(880, 0.2, 'sine', 0.08, 880); },
  growl() { tone(70, 0.5, 'sawtooth', 0.12, 45); },
  hurt() { tone(220, 0.25, 'sawtooth', 0.16, 110); },
  blizzard() { tone(300, 0.8, 'sawtooth', 0.05, 520); },
  horn() { tone(392, 0.5, 'triangle', 0.18); setTimeout(() => tone(523, 0.7, 'triangle', 0.18), 220); },
  eat() { tone(500, 0.1, 'sine', 0.1, 700); },
};

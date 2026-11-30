// Frostbite Ridge — weather. Clear spells are for hunting; blizzards roll
// in on a timer, cut visibility and drain warmth. The storm clock is
// always on screen so the player can plan around it.
import { DAY_LENGTH_S } from './config.js';

export function newWeather() {
  return { phase: 'clear', t: 0, nextBlizzardIn: 134, blizzardLeft: 0, visibility: 1 };
}

export function updateWeather(w, dt, isNight) {
  w.t += dt;
  if (w.phase === 'clear') {
    w.nextBlizzardIn -= dt;
    w.visibility = Math.min(1, w.visibility + dt * 0.2);
    if (w.nextBlizzardIn <= 0) { w.phase = 'blizzard'; w.blizzardLeft = 38 + (isNight ? 14 : 0); }
  } else {
    w.blizzardLeft -= dt;
    w.visibility = Math.max(0.32, w.visibility - dt * 0.25);
    if (w.blizzardLeft <= 0) { w.phase = 'clear'; w.nextBlizzardIn = 110 + Math.random() * 60; }
  }
}

export function fmtClock(totalSeconds) {
  const day = Math.floor(totalSeconds / DAY_LENGTH_S) + 1;
  const inDay = totalSeconds % DAY_LENGTH_S;
  const hour = Math.floor(6 + (inDay / DAY_LENGTH_S) * 24) % 24;
  const min = Math.floor(((6 + (inDay / DAY_LENGTH_S) * 24) % 1) * 60);
  return { day, text: String(hour).padStart(2, '0') + ':' + String(min).padStart(2, '0'), hour };
}

export function isNightAt(totalSeconds) {
  const { hour } = fmtClock(totalSeconds);
  return hour >= 19 || hour < 6;
}

export function fmtTimer(s) {
  s = Math.max(0, Math.ceil(s));
  return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
}

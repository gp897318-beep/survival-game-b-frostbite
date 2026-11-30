// Frostbite Ridge — tuning, names and recipes. One clear job: every number
// and label the rest of the game reads lives here, so balancing never means
// hunting through render or update code.
export const GAME_TITLE = 'FROSTBITE RIDGE';
export const PLACE_NAME = 'Frostbite Ridge';
export const HERO_NAME = 'Ilya the trail guide';
export const ALPHA_NAME = 'Ghostfang';
export const WIN_DAYS = 7;

export const VIEW_W = 1280;
export const VIEW_H = 720;
export const WORLD_W = 2400;
export const WORLD_H = 1800;
export const DAY_LENGTH_S = 120; // one full day/night cycle in seconds

export const METER_MAX = 100;
export const PLAYER_SPEED = 170;
export const WOLF_SPEED = 95;

export const RECIPES = [
  { id: 'hatchet', name: 'Hatchet', cost: { stone: 2, fibre: 2 }, desc: 'Chop pines twice as fast' },
  { id: 'snare', name: 'Hare Snare', cost: { fibre: 3, firewood: 1 }, desc: 'Catches a hare each dawn' },
  { id: 'cabin', name: 'Cabin Wall', cost: { firewood: 4 }, desc: '+25% cabin — shelter from blizzards' },
  { id: 'hearth', name: 'Stone Hearth', cost: { stone: 5, firewood: 2 }, desc: 'Warmth + fire to melt snow' },
  { id: 'torch', name: 'Pine Torch', cost: { firewood: 1, fibre: 1 }, desc: 'Light + warmth, scares wolves' },
  { id: 'signal', name: 'SIGNAL FIRE', cost: { firewood: 8, stone: 3 }, desc: 'Light it on the summit cairn — RESCUE' },
];

export const OBJECTIVES = [
  { id: 'wood', text: 'Gather 8 Firewood' },
  { id: 'hearth', text: 'Build the Stone Hearth' },
  { id: 'cabin', text: 'Finish the Log Cabin (4 walls)' },
  { id: 'snare', text: 'Set 2 Hare Snares' },
  { id: 'signal', text: 'Light the SIGNAL FIRE on Day 7' },
];

export const CONTROLS = [
  'WASD / Arrows — move Ilya',
  'E — chop / gather / pick up',
  'F — build at cabin / hearth',
  'C — crafting panel',
  '1–6 — craft recipe',
  'Space — swing hatchet / scare wolf',
  'P — pause   M — mute',
];

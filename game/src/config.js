// Lanternfall — the Hollow Vale's tuning and its paper-and-brass palette.
// One screen, 1280 x 720: every scene is framed here, so no camera maths is needed.

export const PALETTE = {
  skyDay: '#cfe3d0',
  skyDusk: '#d9b98a',
  skyNight: '#1b2230',
  grass: '#93b483',
  water: '#5f8ea3',
  stone: '#8e8b84',
  wood: '#7a5a3c',
  berry: '#b8474f',
  leaf: '#5d7d4e',
  brass: '#c9a24b',
  brassDark: '#8f6f2c',
  ink: '#2a2622',
  cream: '#e9e2d0',
  fire: '#f2a13c',
  ember: '#c4642a',
  shade: '#3a3550',
  skin: '#e2b48c',
  blood: '#a3403f',
  amber: '#d99b3f',
  paper: '#f3ead6',
};

export const WORLD_W = 1280;
export const WORLD_H = 720;

export const PLAYER_R = 10;
export const SPEED = 2.6;
export const GATHER_R = 34;

// A day is 2400 ticks; the watch table is what the brass dial names.
export const TICKS_MORNING = 300;
export const TICKS_NOON = 900;
export const TICKS_AFTERNOON = 1200;
export const TICKS_DUSK = 1500;
export const TICKS_NIGHT = 1750;
export const TICKS_DAWN = 2400;

export const HUNGER_PER_TICK = 0.004;
export const STARVE_DAMAGE = 0.02;
export const BERRY_RESTORE = 28;

export const SHADE_COUNT = 6;
export const SHADE_SPEED = 0.9;
export const SHADE_DAMAGE = 6;
export const FIRE_R = 150;

export const START_PACK = { wood: 1, stone: 1, berries: 1 };
export const MAX_FIRES = 3;
export const MAX_WALLS = 4;

export const START_X = 640;
export const START_Y = 430;

export const WATCH_TABLE = [
  [0, 'Dawn'],
  [TICKS_MORNING, 'Morning'],
  [TICKS_NOON, 'Noon'],
  [TICKS_AFTERNOON, 'Afternoon'],
  [TICKS_DUSK, 'Dusk'],
  [TICKS_NIGHT, 'Night'],
];

export const COST_FIRE = { wood: 3, stone: 2 };
export const COST_WALL = { wood: 2 };

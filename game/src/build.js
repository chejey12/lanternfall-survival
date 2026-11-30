// Gathering and building. Each action either changes the world and returns a line for the HUD,
// or refuses with the cost spelled out. Costs live in config.js so the card and the game agree.

import { COST_FIRE, COST_WALL, MAX_FIRES, MAX_WALLS, WORLD_W, WORLD_H } from './config.js';
import { nearby } from './world.js';
import { facingOffset } from './player.js';

const NODE_LABEL = { wood: 'wood', stone: 'stone', berries: 'berries' };

function clampX(x) {
  return Math.max(40, Math.min(WORLD_W - 40, x));
}

function clampY(y) {
  return Math.max(40, Math.min(WORLD_H - 40, y));
}

export function tryGather(world, player) {
  if (!player.alive) return { ok: false, message: 'the vale is quiet now' };
  const node = nearby(world, player.x, player.y, 34);
  if (node === null) return { ok: false, message: 'nothing within reach — walk closer' };
  const index = world.nodes.indexOf(node);
  if (index >= 0) world.nodes.splice(index, 1);
  player[node.kind] += 1;
  return { ok: true, message: `gathered ${NODE_LABEL[node.kind]} (+1)` };
}

export function tryFire(world, player) {
  if (!player.alive) return { ok: false, message: 'the vale is quiet now' };
  if (world.fires.length >= MAX_FIRES) return { ok: false, message: `no more fires (${MAX_FIRES} already lit)` };
  if (player.wood < COST_FIRE.wood || player.stone < COST_FIRE.stone) {
    return { ok: false, message: `need ${COST_FIRE.wood} wood, ${COST_FIRE.stone} stone` };
  }
  player.wood -= COST_FIRE.wood;
  player.stone -= COST_FIRE.stone;
  const at = facingOffset(player, 44);
  world.fires.push({ x: clampX(player.x + at.x), y: clampY(player.y + at.y), age: 0 });
  return { ok: true, message: 'campfire lit — the shade keeps its distance' };
}

export function tryWall(world, player) {
  if (!player.alive) return { ok: false, message: 'the vale is quiet now' };
  if (world.walls.length >= MAX_WALLS) return { ok: false, message: `no more palisades (${MAX_WALLS} raised)` };
  if (player.wood < COST_WALL.wood) return { ok: false, message: `need ${COST_WALL.wood} wood` };
  player.wood -= COST_WALL.wood;
  const at = facingOffset(player, 34);
  const vertical = player.facing === 'left' || player.facing === 'right';
  world.walls.push({ x: clampX(player.x + at.x), y: clampY(player.y + at.y), vertical });
  return { ok: true, message: 'palisade raised — a windbreak and a wall' };
}

export function canAffordFire(player) {
  return player.wood >= COST_FIRE.wood && player.stone >= COST_FIRE.stone;
}

export function canAffordWall(player) {
  return player.wood >= COST_WALL.wood;
}

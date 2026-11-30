// The survivor: position, facing, the four-slot pack and the two needs bars.

import { START_PACK, START_X, START_Y, PLAYER_R, WORLD_W, WORLD_H } from './config.js';

const MARGIN = 24;

export function createPlayer() {
  return {
    x: START_X,
    y: START_Y,
    facing: 'down',
    step: 0,
    wood: START_PACK.wood,
    stone: START_PACK.stone,
    berries: START_PACK.berries,
    hunger: 100,
    health: 100,
    alive: true,
  };
}

export function movePlayer(player, dirX, dirY) {
  if (!player.alive) return false;
  const len = Math.hypot(dirX, dirY);
  if (len === 0) return false;
  const step = 2.6;
  player.x = Math.max(MARGIN, Math.min(WORLD_W - MARGIN, player.x + (dirX / len) * step));
  player.y = Math.max(MARGIN, Math.min(WORLD_H - MARGIN, player.y + (dirY / len) * step));
  player.step = (player.step + 1) % 24;
  if (Math.abs(dirX) > Math.abs(dirY)) player.facing = dirX > 0 ? 'right' : 'left';
  else player.facing = dirY > 0 ? 'down' : 'up';
  return true;
}

export function facingOffset(player, distance) {
  if (player.facing === 'left') return { x: -distance, y: 0 };
  if (player.facing === 'right') return { x: distance, y: 0 };
  if (player.facing === 'up') return { x: 0, y: -distance };
  return { x: 0, y: distance };
}

export function actionRadius() {
  return PLAYER_R * 3;
}

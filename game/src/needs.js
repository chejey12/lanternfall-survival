// Hunger and health: hunger falls one tick at a time; an empty hunger bar is what costs health.
// Nothing here restarts the game — death is a flag the renderer reads.

import { HUNGER_PER_TICK, STARVE_DAMAGE, BERRY_RESTORE } from './config.js';

export function stepNeeds(player) {
  if (!player.alive) return null;
  player.hunger = Math.max(0, player.hunger - HUNGER_PER_TICK);
  if (player.hunger <= 0) {
    player.health = Math.max(0, player.health - STARVE_DAMAGE);
  }
  if (player.health <= 0) {
    player.alive = false;
    return 'starved';
  }
  return null;
}

export function eatBerry(player) {
  if (!player.alive) return { ok: false, message: 'the vale is quiet now' };
  if (player.berries <= 0) return { ok: false, message: 'no berries in the pack' };
  player.berries -= 1;
  player.hunger = Math.min(100, player.hunger + BERRY_RESTORE);
  return { ok: true, message: 'ate a berry — the hunger eases' };
}

export function hurt(player, amount) {
  if (!player.alive) return;
  player.health = Math.max(0, player.health - amount);
  if (player.health <= 0) player.alive = false;
}

export function resetNeeds(player) {
  player.hunger = 100;
  player.health = 100;
  player.alive = true;
  player.berries = Math.max(1, player.berries);
}

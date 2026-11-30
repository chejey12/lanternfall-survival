// The shade: wisps that rise at dusk, walk toward the lantern, and turn back at firelight.
// Every movement is one step per tick; no clock, no randomness outside the seeded RNG.

import { createRandom } from './random.js';
import { SHADE_COUNT, SHADE_SPEED, SHADE_DAMAGE, FIRE_R, WORLD_W, WORLD_H, PALETTE } from './config.js';

function edgePoint(rng) {
  const side = rng.int(4);
  if (side === 0) return { x: rng.between(20, WORLD_W - 20), y: -16 };
  if (side === 1) return { x: rng.between(20, WORLD_W - 20), y: WORLD_H + 16 };
  if (side === 2) return { x: -16, y: rng.between(40, WORLD_H - 40) };
  return { x: WORLD_W + 16, y: rng.between(40, WORLD_H - 40) };
}

export function createShades(seed, world) {
  const rng = createRandom(seed ^ 0x5a17c0de);
  const list = [];
  for (let i = 0; i < SHADE_COUNT; i++) {
    const at = edgePoint(rng);
    list.push({ x: at.x, y: at.y, alpha: 0, turned: 0, cooldown: 0, wander: rng.between(-0.3, 0.3) });
  }
  return { rng, list, world };
}

function nearFire(world, x, y) {
  for (const fire of world.fires) {
    if (Math.hypot(fire.x - x, fire.y - y) < FIRE_R) return true;
  }
  return false;
}

export function stepShades(shades, world, player) {
  const { rng, list } = shades;
  for (const shade of list) {
    if (!world.night) {
      // Dawn: the wisps fade where they stand and wait for the next dusk.
      shade.alpha = Math.max(0, shade.alpha - 0.03);
      shade.turned = 0;
      shade.cooldown = Math.max(0, shade.cooldown - 1);
      continue;
    }
    if (shade.alpha < 0.9 && shade.alpha === 0) {
      const at = edgePoint(rng);
      shade.x = at.x;
      shade.y = at.y;
      shade.cooldown = 0;
    }
    shade.alpha = Math.min(0.9, shade.alpha + 0.02);
    if (shade.cooldown > 0) shade.cooldown -= 1;
    const dx = player.x - shade.x;
    const dy = player.y - shade.y;
    const dist = Math.hypot(dx, dy) || 1;
    if (nearFire(world, shade.x, shade.y) && shade.turned === 0) {
      shade.turned = 40;
    }
    if (shade.turned > 0) {
      shade.turned -= 1;
      shade.x -= (dx / dist) * SHADE_SPEED * 0.9;
      shade.y -= (dy / dist) * SHADE_SPEED * 0.9;
    } else {
      shade.x += (dx / dist) * SHADE_SPEED;
      shade.y += (dy / dist) * SHADE_SPEED + shade.wander * 0.2;
    }
    if (dist < 22 && shade.turned === 0 && shade.cooldown === 0) {
      player.health = Math.max(0, player.health - SHADE_DAMAGE);
      if (player.health <= 0) player.alive = false;
      shade.cooldown = 90;
      shade.turned = 60;
    }
    shade.x = Math.max(-24, Math.min(WORLD_W + 24, shade.x));
    shade.y = Math.max(-24, Math.min(WORLD_H + 24, shade.y));
  }
}

export function placeShade(shades, x, y, alpha, turned = 0) {
  if (shades.list.length === 0) return;
  const shade = shades.list[0];
  shade.x = x;
  shade.y = y;
  shade.alpha = alpha;
  shade.turned = turned;
}

export function firePoolColour() {
  return PALETTE.fire;
}

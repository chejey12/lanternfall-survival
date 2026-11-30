// Boot: one tick per frame, keyboard input, and the ?shot= hand-in mode. The frame timestamp is
// never read; the tick counter is the only clock in the game.

import { createWorld, tick, nearby } from './world.js';
import { createPlayer, movePlayer } from './player.js';
import { stepNeeds, eatBerry } from './needs.js';
import { tryGather, tryFire, tryWall, canAffordFire } from './build.js';
import { createShades, stepShades } from './threat.js';
import { stageShot } from './shots.js';
import { drawFrame } from './render.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') ?? '1') || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const world = createWorld(seed);
const player = createPlayer();
const shades = createShades(seed, world);
const ui = { prompt: '', message: '', msgTicks: 0 };

function promptFor() {
  const node = nearby(world, player.x, player.y, 34);
  if (node !== null) return `E gather ${node.kind}`;
  if (canAffordFire(player)) return 'B raise campfire (3 wood 2 stone)';
  if (player.wood >= 2) return 'V raise palisade (2 wood)';
  return 'F eat berries';
}

function report(result) {
  ui.message = result.message;
  ui.msgTicks = 90;
}

function act(kind) {
  if (!player.alive) return;
  if (kind === 'e') report(tryGather(world, player));
  if (kind === 'b') report(tryFire(world, player));
  if (kind === 'v') report(tryWall(world, player));
  if (kind === 'f') report(eatBerry(player));
}

const held = new Set();
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'w', 'a', 's', 'd', 'e', 'f', 'b', 'v', 'r'].includes(key)) {
    event.preventDefault();
  }
  if (key === 'r') {
    window.location.reload();
    return;
  }
  held.add(key);
  if (key === 'e' || key === 'b' || key === 'v' || key === 'f') act(key);
});
window.addEventListener('keyup', (event) => {
  held.delete(event.key.toLowerCase());
});

function axes() {
  let x = 0;
  let y = 0;
  if (held.has('a') || held.has('arrowleft')) x -= 1;
  if (held.has('d') || held.has('arrowright')) x += 1;
  if (held.has('w') || held.has('arrowup')) y -= 1;
  if (held.has('s') || held.has('arrowdown')) y += 1;
  return { x, y };
}

function paint() {
  drawFrame(ctx, world, player, shades, ui);
}

function publishState() {
  window.__gameState = {
    tick: world.tick,
    watch: world.watch,
    night: world.night,
    x: Math.round(player.x),
    y: Math.round(player.y),
    health: Math.round(player.health),
    hunger: Math.round(player.hunger),
    wood: player.wood,
    stone: player.stone,
    berries: player.berries,
    alive: player.alive,
    fires: world.fires.length,
    walls: world.walls.length,
  };
}

if (shot !== null) {
  stageShot(world, player, shades, ui, shot);
  paint();
  paint();
  publishState();
  window.__shotReady = true;
} else {
  const loop = () => {
    if (player.alive) {
      tick(world);
      const dir = axes();
      movePlayer(player, dir.x, dir.y);
      stepNeeds(player);
      stepShades(shades, world, player);
      if (ui.msgTicks > 0) ui.msgTicks -= 1;
      ui.prompt = promptFor();
    }
    paint();
    publishState();
    window.requestAnimationFrame(loop);
  };
  loop();
}

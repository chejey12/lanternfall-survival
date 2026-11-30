// The Hollow Vale: a fixed map of resource nodes, a stream, a ruined watch, and the tick clock
// that turns day into dusk into night. Everything is placed from the seeded RNG, so the same
// seed always builds the same valley.

import { createRandom } from './random.js';
import {
  WORLD_W, WORLD_H, START_X, START_Y, TICKS_DAWN, TICKS_DUSK, TICKS_NIGHT, WATCH_TABLE,
} from './config.js';

const NODE_KINDS = [
  { kind: 'wood', count: 34, r: 16 },
  { kind: 'stone', count: 12, r: 13 },
  { kind: 'berries', count: 18, r: 11 },
];

const KEEP_OUT = 46;
const NODE_GAP = 24;
const STREAM_CLEAR = 30;

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const len = dx * dx + dy * dy;
  const t = len === 0 ? 0 : Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len));
  const qx = ax + t * dx;
  const qy = ay + t * dy;
  return Math.hypot(px - qx, py - qy);
}

function streamPoints(rng) {
  const points = [];
  const steps = 7;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const sway = (rng.next() - 0.5) * 90 * Math.sin(t * Math.PI);
    points.push({ x: 120 + t * 1040, y: 80 + t * 560 + sway });
  }
  return points;
}

function nearStream(stream, x, y, gap) {
  for (let i = 0; i < stream.length - 1; i++) {
    const a = stream[i];
    const b = stream[i + 1];
    if (distToSegment(x, y, a.x, a.y, b.x, b.y) < gap) return true;
  }
  return false;
}

function inRuin(x, y) {
  return x > 952 && x < 1098 && y > 92 && y < 218;
}

function placeNodes(rng, stream, ruinZone) {
  const nodes = [];
  for (const spec of NODE_KINDS) {
    let placed = 0;
    let guard = 0;
    while (placed < spec.count && guard < 4000) {
      guard++;
      const x = 46 + rng.next() * (WORLD_W - 92);
      const y = 46 + rng.next() * (WORLD_H - 92);
      if (Math.hypot(x - START_X, y - START_Y) < KEEP_OUT) continue;
      if (nearStream(stream, x, y, STREAM_CLEAR)) continue;
      if (ruinZone && inRuin(x, y)) continue;
      let crowded = false;
      for (const n of nodes) {
        if (Math.hypot(n.x - x, n.y - y) < NODE_GAP + spec.r) {
          crowded = true;
          break;
        }
      }
      if (crowded) continue;
      nodes.push({ kind: spec.kind, x, y, r: spec.r, sway: rng.int(7) });
      placed++;
    }
  }
  return nodes;
}

export function createWorld(seed) {
  const rng = createRandom(seed);
  const stream = streamPoints(rng);
  const nodes = placeNodes(rng, stream, true);
  const grass = [];
  for (let i = 0; i < 140; i++) {
    grass.push({ x: rng.between(18, WORLD_W - 18), y: rng.between(18, WORLD_H - 18), h: rng.between(3, 7), lean: rng.between(-2, 2) });
  }
  const speckles = [];
  for (let i = 0; i < 24; i++) {
    speckles.push({ x: rng.between(20, WORLD_W - 20), y: rng.between(20, WORLD_H - 20), r: rng.between(1, 2.4) });
  }
  const mushrooms = [];
  for (let i = 0; i < 8; i++) {
    mushrooms.push({ x: rng.between(40, WORLD_W - 40), y: rng.between(90, WORLD_H - 40), r: rng.between(2, 3.4) });
  }
  return {
    seed,
    tick: 0,
    phase: 0,
    watch: 'Dawn',
    night: false,
    nightness: 0,
    nodes,
    stream,
    grass,
    speckles,
    mushrooms,
    ruin: { x: 980, y: 120, w: 90, h: 70 },
    fires: [],
    walls: [],
  };
}

function watchAt(phase) {
  let name = WATCH_TABLE[0][1];
  for (const [start, label] of WATCH_TABLE) {
    if (phase >= start) name = label;
  }
  return name;
}

// One tick is one frame: the clock is the tick count, never the wall clock.
export function tick(world) {
  world.tick += 1;
  world.phase = world.tick % TICKS_DAWN;
  world.watch = watchAt(world.phase);
  world.night = world.phase >= TICKS_DUSK && world.phase < TICKS_DAWN;
  if (world.phase < TICKS_DUSK) {
    world.nightness = 0;
  } else if (world.phase < TICKS_NIGHT) {
    world.nightness = 0.55 * ((world.phase - TICKS_DUSK) / (TICKS_NIGHT - TICKS_DUSK));
  } else if (world.phase < TICKS_DAWN - 120) {
    world.nightness = 0.55;
  } else {
    world.nightness = 0.55 * ((TICKS_DAWN - world.phase) / 120);
  }
  return world.watch;
}

export function nearby(world, x, y, r) {
  let best = null;
  let bestDist = Infinity;
  for (const node of world.nodes) {
    const d = Math.hypot(node.x - x, node.y - y);
    if (d <= r + node.r && d < bestDist) {
      best = node;
      bestDist = d;
    }
  }
  return best;
}

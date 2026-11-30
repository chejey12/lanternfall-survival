// Fixed-seed randomness: mulberry32 in one place, so two runs of the same seed are identical.
// Nothing here reads a clock; a world built twice from seed 1 is the same world.

export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const between = (lo, hi) => lo + next() * (hi - lo);
  const int = (n) => Math.floor(next() * n);
  const pick = (list) => list[int(list.length)];
  return { next, int, pick, between };
}

// A short deterministic wobble in [-1, 1], for stream banks and grass lean.
export function wobble(seed, i) {
  const r = createRandom((seed * 2654435761 + i * 40503) >>> 0);
  return r.next() * 2 - 1;
}

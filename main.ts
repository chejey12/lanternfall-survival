// Hand-in for Lanternfall, the Hollow Vale survival entry (best-survival-game-20261130-2200).
// Copy the game and its four renders beside the output, then write
// dossier.json with the vendored make.fun builder. Node 22, standard library only, no build step.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// reference/gate.json: 160 KiB of dossier text, four renders at most at 256 KiB each, and a game
// of at most 993 entries, 48 MiB in all, with each path under game/ at most 1000 bytes.
const TEXT_CAP = 160 * 1024;

const caps: DossierCaps = {
  text_max_bytes: TEXT_CAP,
  screenshots: { max: 4, max_bytes: 256 * 1024 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

/** Copy one directory of the entry into the output, creating the target first. */
function copyInto(name: string): void {
  const from = join(here, name);
  if (!existsSync(from)) {
    if (name === 'game') throw new Error('game/: the entry has no game directory to hand in');
    return;
  }
  mkdirSync(join(out, name), { recursive: true });
  cpSync(from, join(out, name), { recursive: true });
}

mkdirSync(out, { recursive: true });
copyInto('game');
copyInto('screenshots');

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`dossier refused: ${err.name}: ${err.message}`);
  if (err.limit !== null) console.error(`over the cap: ${err.limit}`);
  process.exitCode = 1;
}

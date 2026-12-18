// main.ts — Velvet Abacus entrypoint: hand game/ and screenshots/ to the grader
// output directory and write dossier.json with the kit library, byte for byte.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  for (const part of ['game', 'screenshots']) {
    rmSync(join(outputDir, part), { recursive: true, force: true });
    cpSync(join(repoRoot, part), join(outputDir, part), { recursive: true });
  }
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log('velvet-abacus: game, screenshots and dossier.json (' + dossier.length + ' bytes) written to ' + outputDir);
}
handIn();

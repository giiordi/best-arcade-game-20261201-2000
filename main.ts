import * as fs from 'node:fs';
import * as path from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const source = new URL('./', import.meta.url);
const destination = path.resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
fs.mkdirSync(destination, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  const target = path.join(destination, folder);
  fs.rmSync(target, { recursive: true, force: true });
  fs.cpSync(new URL(folder, source), target, { recursive: true });
}
const dossier = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
fs.writeFileSync(path.join(destination, 'dossier.json'), dossier);
console.log('DEBRIS DASH ready: game/, screenshots/, dossier.json');

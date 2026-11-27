// DealHunt BF — make.fun entry program (Node 22, standard library only).
//
// The product itself is the static site under app/: plain HTML, CSS and
// JavaScript that a browser opens directly from app/index.html. There is no
// build step and the page makes no network requests, so it works fully
// offline once loaded.
//
// This program is only the handover step. It copies app/ and screenshots/
// into the output directory and writes dossier.json there using the
// vendored make.fun library, so what the judge receives is exactly the
// site, the screenshots and the source held in this repository.
//
// Run it the way the grader does, or locally with an output directory:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Preview the site itself with: node serve.ts (then open localhost:8080)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const target = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(target, { recursive: true });
cpSync(join(here, 'app'), join(target, 'app'), { recursive: true });

mkdirSync(join(target, 'screenshots'), { recursive: true });
const shotsDir = join(here, 'screenshots');
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(target, 'screenshots'), { recursive: true });
}

// The caps below are the scorer's own limits: dossier text at most
// 160 KiB, at most 4 screenshots of 256 KiB each, and app/ may contain
// at most 993 files totalling 16 MiB.
const dossier = buildDossier(target, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(target, 'dossier.json'), dossier);

console.log(`DealHunt BF handed in: app/ + screenshots/ + dossier.json -> ${target}`);

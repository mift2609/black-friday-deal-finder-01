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

import { cpSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const target = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Validate the handover inputs before copying anything, so a broken or
// oversized asset fails here with the offending file named instead of
// surfacing later as a scorer rejection. The 256 KiB per-screenshot cap
// checked here is the same one buildDossier is configured with below.
const SHOT_MAX_BYTES = 262144;

function fail(message: string): never {
  console.error(`DealHunt BF: ${message}`);
  process.exit(1);
}

const indexPath = join(here, 'app', 'index.html');
if (!existsSync(indexPath)) {
  fail('missing app/index.html: the site entry page is not in the repository');
}

const shotsListPath = join(here, 'shots.json');
if (existsSync(shotsListPath)) {
  let shots: Array<{ file?: unknown }>;
  try {
    shots = JSON.parse(readFileSync(shotsListPath, 'utf8'));
  } catch {
    fail('shots.json is not valid JSON');
  }
  for (const shot of shots) {
    if (typeof shot.file !== 'string' || shot.file.length === 0) {
      fail('shots.json holds an entry with no "file" name');
    }
    const shotPath = join(here, 'screenshots', shot.file);
    if (!existsSync(shotPath)) {
      fail(`missing screenshot screenshots/${shot.file} listed in shots.json`);
    }
    const size = statSync(shotPath).size;
    if (size > SHOT_MAX_BYTES) {
      fail(`screenshot screenshots/${shot.file} is ${size} bytes, over the 256 KiB cap (${SHOT_MAX_BYTES})`);
    }
  }
}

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

// Count the deals the site actually ships, so the handover summary states
// what was handed in. app/deals.js is a plain `window.DEALS = [...]`
// assignment rather than JSON, so it is evaluated in a throwaway vm
// context with a stub window instead of being parsed as text: the count
// stays right whatever formatting the data file uses.
function countDeals(): number {
  const dealsPath = join(here, 'app', 'deals.js');
  if (!existsSync(dealsPath)) {
    return 0;
  }
  const sandbox: { window: { DEALS?: unknown } } = { window: {} };
  runInNewContext(readFileSync(dealsPath, 'utf8'), sandbox);
  return Array.isArray(sandbox.window.DEALS) ? sandbox.window.DEALS.length : 0;
}

const dealCount = countDeals();
if (dealCount === 0) {
  console.error('DealHunt BF: warning: no deals found in app/deals.js (window.DEALS is empty or missing)');
}

console.log(`DealHunt BF handed in: ${dealCount} deals, app/ + screenshots/ + dossier.json -> ${target}`);

// main.ts — hand-in program: copies game/ and screenshots/ to the output
// directory and writes dossier.json with the kit's buildDossier.
// Node 22 standard library only; MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "game"), join(outputDir, "game"), { recursive: true });
cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });

const dossier = buildDossier(repoRoot, { text_max_bytes: 163840 });
writeFileSync(join(outputDir, "dossier.json"), dossier);

console.log("glasshouse: game/ + screenshots/ copied, dossier.json written to " + outputDir);

// The Monthly Ledger — hand-in program (Node 22, standard library only).
//
// What it does: copies this repo's app/ and screenshots/ into the output
// directory and writes dossier.json there, using the vendored make.fun
// dossier builder. The grader runs it twice and expects identical bytes,
// so there is no timestamp, no randomness and no network anywhere in here.
//
// Run locally:  MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader: /output is used instead.

import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";
import {
  APP_PATH_MAX_BYTES,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  INDEX_HTML_MAX_BYTES,
} from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

function fail(message) {
  console.error(`main.ts: ${message}`);
  process.exitCode = 1;
}

// Freshness guards: refuse to hand in a half-built repo rather than
// silently shipping it. These read local files only.
function guardInputs() {
  const index = path.join(repoRoot, "app", "index.html");
  if (!fs.existsSync(index)) return "app/index.html is missing";
  if (fs.statSync(index).size > INDEX_HTML_MAX_BYTES) return "app/index.html is over its size cap";
  const shots = path.join(repoRoot, "screenshots");
  if (!fs.existsSync(shots)) return "screenshots/ is missing";
  const names = fs.readdirSync(shots).filter((n) => !n.startsWith("."));
  if (names.length < 3 || names.length > 4) return `screenshots/ holds ${names.length} images (need 3 or 4)`;
  return null;
}

const problem = guardInputs();
if (problem) {
  fail(problem);
} else {
  fs.mkdirSync(outDir, { recursive: true });
  fs.cpSync(path.join(repoRoot, "app"), path.join(outDir, "app"), { recursive: true });
  fs.mkdirSync(path.join(outDir, "screenshots"), { recursive: true });
  fs.cpSync(path.join(repoRoot, "screenshots"), path.join(outDir, "screenshots"), { recursive: true });
  try {
    fs.writeFileSync(path.join(outDir, "dossier.json"), buildDossier(outDir, caps));
  } catch (err) {
    if (err instanceof DossierError) {
      fail(`dossier refused: ${listRefusals(outDir).join(" | ") || err.message}`);
    } else {
      throw err;
    }
  }
  // Post-write sanity check: the dossier must exist, parse as JSON, and
  // carry the site's own text (the story heading), or the hand-in is void.
  const dossierPath = path.join(outDir, "dossier.json");
  try {
    const parsed = JSON.parse(fs.readFileSync(dossierPath, "utf8"));
    const text = JSON.stringify(parsed);
    if (!text.includes("Okafor") || !text.includes("OVER BUDGET")) {
      fail("dossier.json does not contain the site's story text");
    }
  } catch (err) {
    if (err.message.startsWith("dossier.json does not")) throw err;
    fail(`dossier.json is unreadable after writing: ${err.message}`);
  }
}

// Every refusal buildDossier could raise for this output dir, found by
// walking app/ and screenshots/ the same way it does. Only used for the
// error message above; the dossier itself is built by the vendored library.
function listRefusals(dir) {
  const found = [];
  const fmt = (n) => n.toLocaleString("en-US");
  const appDir = path.join(dir, "app");
  let entries = 0;
  let bytes = 0;
  const walk = (rel) => {
    for (const e of fs.readdirSync(rel === "" ? appDir : path.join(appDir, rel), { withFileTypes: true })) {
      const p = rel === "" ? e.name : `${rel}/${e.name}`;
      entries += 1;
      if (Buffer.byteLength(p) > APP_PATH_MAX_BYTES) found.push(`app/${p} path too long`);
      const st = fs.lstatSync(path.join(appDir, p));
      if (st.isDirectory()) walk(p);
      else if (st.isFile()) bytes += st.size;
      else found.push(`app/${p} is not a plain file`);
    }
  };
  try {
    walk("");
  } catch {
    found.push("app/ cannot be read");
  }
  if (entries > caps.app_max_files) found.push(`app/ has ${fmt(entries)} entries (max ${fmt(caps.app_max_files)})`);
  if (bytes > caps.app_max_bytes) found.push(`app/ totals ${fmt(bytes)} bytes (max ${fmt(caps.app_max_bytes)})`);
  const shotsDir = path.join(dir, "screenshots");
  try {
    for (const name of fs.readdirSync(shotsDir).filter((n) => !n.startsWith("."))) {
      const size = fs.statSync(path.join(shotsDir, name)).size;
      if (size > DOSSIER_MAX_BYTES) found.push(`screenshots/${name} is ${fmt(size)} bytes (max ${fmt(DOSSIER_MAX_BYTES)})`);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) found.push(`screenshots/${name} has an invalid name`);
    }
  } catch {
    found.push("screenshots/ cannot be read");
  }
  return found;
}

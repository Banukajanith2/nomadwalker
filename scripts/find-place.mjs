#!/usr/bin/env node
/**
 * Find the real coordinates of a place in Sri Lanka (GeoNames data).
 *
 *   npm run place -- ella
 *   npm run place -- "adams peak"
 *   npm run place -- falls --type waterfall
 *
 * Copy the lat/lon of the right match into the film's `location` in
 * src/data/films.ts. The map pin then lands in the right spot automatically.
 *
 * Matching ignores case, spaces, apostrophes and common spelling variants
 * (th/t, double letters, w/v), since Sri Lankan names are spelled many ways.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const typeIdx = args.indexOf("--type");
const type = typeIdx >= 0 ? args.splice(typeIdx, 2)[1] : null;
const query = args.join(" ").trim();

if (!query) {
  console.log('Usage: npm run place -- <name> [--type waterfall|peak|mountain|town|reservoir|estate|...]');
  process.exit(1);
}

/**
 * Loose spelling key, so common Sri Lankan spelling variants match:
 * Bopaththalawa/Bopattalawa, Madolsima/Madulsima, Ginigathena/Ginigathhena.
 */
const key = (s) =>
  s.toLowerCase()
    .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`\-\s.()]/g, "")
    .replace(/(.)\1+/g, "$1")
    .replace(/th/g, "t").replace(/dh/g, "d").replace(/w/g, "v").replace(/o/g, "u")
    .replace(/(.)\1+/g, "$1");

const { places } = JSON.parse(fs.readFileSync(path.join(root, "data/geo/gazetteer-lk.json"), "utf8"));
const q = key(query);

const matches = places
  .filter((p) => (!type || p.t === type) && (key(p.n).includes(q) || (p.si && p.si.includes(query))))
  .map((p) => ({ ...p, score: key(p.n) === q ? 0 : key(p.n).startsWith(q) ? 1 : 2 }))
  .sort((a, b) => a.score - b.score || a.n.length - b.n.length)
  .slice(0, 25);

if (!matches.length) {
  console.log(`No match for "${query}". Try a shorter or different spelling.`);
  process.exit(0);
}

console.log(`\n${matches.length} match(es) for "${query}"${type ? ` (type: ${type})` : ""}:\n`);
for (const m of matches) {
  const extra = [m.t, m.p && `${m.p} Province`, m.e && `${m.e} m`].filter(Boolean).join(" · ");
  console.log(`  ${m.n}${m.si ? ` (${m.si})` : ""}`);
  console.log(`    lat: ${m.lat}, lon: ${m.lon}    ${extra}`);
  console.log(`    https://www.google.com/maps?q=${m.lat},${m.lon}\n`);
}

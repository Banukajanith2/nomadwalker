#!/usr/bin/env node
/**
 * Copies MapLibre's map worker to public/vendor/ (runs before `npm run dev` and
 * `npm run build`). Under Turbopack MapLibre can't find the worker next to its own
 * bundle, so FullMap.tsx points it here with setWorkerUrl(). The copy is git-ignored
 * and always matches the installed maplibre-gl version.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs");
const out = path.join(root, "public/vendor/maplibre-gl-worker.mjs");
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.copyFileSync(src, out);
console.log("maplibre worker → public/vendor/maplibre-gl-worker.mjs");

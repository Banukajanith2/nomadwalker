#!/usr/bin/env node
/**
 * Turns the owner's scrapbook items (assets/items/*.png: tapes, frames, clips, pins,
 * stamps, paper plane, lantern, tent…; 1080×1080 transparent PNGs) into small WebP files
 * in public/items/, trimmed to their visible edges.
 *
 *   node scripts/build-items.mjs [--size=480]
 *
 * assets/ is git-ignored, so this only runs on the owner's machine; the output is committed.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.join(root, "assets/items");
const out = path.join(root, "public/items");
const size = Number(process.argv.find((a) => a.startsWith("--size="))?.split("=")[1] ?? 480);

fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(src).filter((f) => f.endsWith(".png"))) {
  const dest = path.join(out, f.replace(/\.png$/, ".webp"));
  const info = await sharp(path.join(src, f))
    .trim({ threshold: 1 })
    .resize(size, size, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84, alphaQuality: 90, effort: 6 })
    .toFile(dest);
  console.log(`${f.padEnd(16)} → items/${path.basename(dest)}  ${info.width}×${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}

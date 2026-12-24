#!/usr/bin/env node
/**
 * The rocks and grass of the owner's painted road map, as a see-through tile that is laid over
 * the plain road map (public/textures/road-map.webp) on every page except the home page.
 *
 *   node scripts/build-map-patches.mjs [--strength=1]
 *
 * Writes the picture (public/textures/map-patches.webp) and where each patch stands in it
 * (src/data/map-patches.json: left, top, width, height as shares of the tile).
 *
 * Both paintings have exactly the same trails, so whatever differs between them is a rock or a
 * tuft of grass. The result is the same size as the road map tile, so the two always line up.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const strength = Number(process.argv.find((a) => a.startsWith("--strength="))?.split("=")[1] ?? 1);
const W = 1672;
const H = 941;

const read = (file) =>
  sharp(path.join(root, "assets/Background", file)).removeAlpha().resize(W, H, { fit: "fill" }).raw().toBuffer();
const [painted, plain] = await Promise.all([read("Road Map with Rocks and Grass.jpg"), read("Vintage Parchment Road Map.png")]);

// How different each pixel is from the plain map (0-255).
const diff = Buffer.alloc(W * H);
for (let i = 0; i < W * H; i++) {
  diff[i] = Math.max(...[0, 1, 2].map((c) => Math.abs(painted[i * 3 + c] - plain[i * 3 + c])));
}
// Only the neighbourhood of a strong, solid difference counts; the thin trails never reach it.
const raw = { width: W, height: H, channels: 1 };
const strong = Buffer.from(diff.map((v) => (v > 60 ? 255 : 0)));
const solid = await sharp(strong, { raw }).blur(7).toColourspace("b-w").raw().toBuffer();
const seeds = Buffer.from(solid.map((v) => (v > 30 ? 255 : 0)));
const near = await sharp(seeds, { raw }).blur(12).linear(8, 0).toColourspace("b-w").raw().toBuffer();

// Take the paper out: a pixel is paint of some opacity on top of the paper colour.
const out = Buffer.alloc(W * H * 4);
for (let i = 0; i < W * H; i++) {
  const a = Math.min(1, Math.max(0, (diff[i] - 7) / 55)) * (near[i] / 255);
  if (a < 0.02) continue;
  for (let c = 0; c < 3; c++) {
    const paper = plain[i * 3 + c];
    out[i * 4 + c] = Math.max(0, Math.min(255, Math.round(paper + (painted[i * 3 + c] - paper) / a)));
  }
  out[i * 4 + 3] = Math.round(a * 255 * strength);
}
const file = path.join(root, "public/textures/map-patches.webp");
const info = await sharp(out, { raw: { width: W, height: H, channels: 4 } }).webp({ quality: 84, alphaQuality: 90 }).toFile(file);
console.log(`wrote ${file} (${Math.round(info.size / 1024)} KB)`);

// Where each patch stands: the connected areas of `near`.
const seen = new Uint8Array(W * H);
const boxes = [];
for (let i = 0; i < W * H; i++) {
  if (seen[i] || !near[i]) continue;
  let [x0, y0, x1, y1] = [W, H, 0, 0];
  const stack = [i];
  seen[i] = 1;
  while (stack.length) {
    const p = stack.pop();
    const x = p % W;
    const y = (p / W) | 0;
    if (out[p * 4 + 3] > 12) [x0, y0, x1, y1] = [Math.min(x0, x), Math.min(y0, y), Math.max(x1, x + 1), Math.max(y1, y + 1)];
    for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) {
      if (q >= 0 && near[q] && !seen[q]) { seen[q] = 1; stack.push(q); }
    }
  }
  if (x1 - x0 > 12) boxes.push([x0 / W, y0 / H, (x1 - x0) / W, (y1 - y0) / H].map((v) => +v.toFixed(4)));
}
fs.writeFileSync(path.join(root, "src/data/map-patches.json"), JSON.stringify({ shape: +(W / H).toFixed(4), boxes }, null, 1) + "\n");
console.log(`${boxes.length} patches`);

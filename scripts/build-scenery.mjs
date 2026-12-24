#!/usr/bin/env node
/**
 * Web copies of the painted grass, bush, rocks and trail sign scattered over the paper
 * (src/components/motion/Scenery.tsx). Source: assets/art/items/ (kept local).
 *
 * The rocks and the sign are saved as two pictures: `<name>.webp` (the stones and the ground, which stay
 * still) and `<name>-grass.webp` (the tall grass above the `root` line, which moves in the wind).
 * Prints each picture's shape (width / height) for the ART list in Scenery.tsx.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(root, "public/scenery");
const ART = [
  { file: "grass patch 3.png", name: "grass-wild" },
  { file: "grass patch1.png", name: "grass-clover" },
  { file: "grass patch2.png", name: "bush" },
  // `root`: height (0 = top) where the tall grass meets the stones.
  { file: "rocks patch1.png", name: "rocks-big", root: 0.45 },
  { file: "rocks patch2.png", name: "rocks-low", root: 0.6 },
  { file: "rocks patch3.png", name: "rocks-stack", root: 0.55 },
  // `blades`: the grass beside the post moves (between these heights, outside these left/right edges).
  { file: "trail sign.png", name: "trail-sign", blades: { top: 0.69, bottom: 0.9, left: 0.425, right: 0.605 } },
];
const WIDTH = 380;
const webp = { quality: 84, alphaQuality: 90 };

/** Box blur of a single channel (0-1 values). */
function blur(src, w, h, r) {
  const pass = (a, dx, dy, W, H) => {
    const out = new Float32Array(a.length);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        let sum = 0;
        for (let k = -r; k <= r; k++) {
          const X = Math.min(W - 1, Math.max(0, x + k * dx));
          const Y = Math.min(H - 1, Math.max(0, y + k * dy));
          sum += a[Y * W + X];
        }
        out[y * W + x] = sum / (2 * r + 1);
      }
    return out;
  };
  return pass(pass(src, 1, 0, w, h), 0, 1, w, h);
}

fs.mkdirSync(OUT, { recursive: true });
for (const art of ART) {
  const trimmed = await sharp(path.join(root, "assets/art/items", art.file)).trim().toBuffer();
  const { data, info } = await sharp(trimmed).resize({ width: WIDTH }).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = info;
  const save = (px, name) => sharp(px, { raw: { width: w, height: h, channels: 4 } }).webp(webp).toFile(path.join(OUT, `${name}.webp`));

  if (art.root === undefined && !art.blades) {
    await save(data, art.name);
  } else {
    // Stone = solid areas that aren't green. Thin lines (stalks, ink) count as grass.
    const solid = new Float32Array(w * h);
    const stone = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const [r, g, b, a] = data.subarray(i * 4, i * 4 + 4);
      solid[i] = a / 255;
      const green = g - b > 26 && g >= r - 4;
      stone[i] = green ? 0 : a / 255;
    }
    const solidB = blur(solid, w, h, 5);
    const stoneB = blur(stone, w, h, 5);
    const still = Buffer.from(data);
    const moving = Buffer.from(data);
    const isGrass = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) {
      const y = Math.floor(i / w) / h;
      const isStone = solidB[i] > 0.4 && stoneB[i] / solidB[i] > 0.62;
      const x = (i % w) / w;
      const b = art.blades;
      if (b ? y > b.top && y < b.bottom && (x < b.left || x > b.right) : !isStone && y < art.root) isGrass[i] = 1;
    }
    // The moving layer tucks a few pixels under the still one, so no gap opens when it bends.
    const nearGrass = blur(isGrass, w, h, 6);
    for (let i = 0; i < w * h; i++) {
      if (isGrass[i]) still[i * 4 + 3] = 0;
      else if (nearGrass[i] < 0.06) moving[i * 4 + 3] = 0;
    }
    await save(still, art.name);
    await save(moving, `${art.name}-grass`);
  }
  console.log(`${art.name}: ${(w / h).toFixed(3)}`);
}

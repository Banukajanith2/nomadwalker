#!/usr/bin/env node
/**
 * Finds the standout colour of every trip's YouTube thumbnail (Rathkele → its pink tent)
 * and saves its hue in src/data/thumbnail-hues.json. The film cards use it for their border,
 * softened to a pastel by --frame-lightness / --frame-chroma in globals.css.
 *
 * Runs before `npm run dev` and `npm run build`, so a new trip or a new thumbnail gets its
 * colour by itself. If YouTube can't be reached, the saved hue is kept; it never stops a build.
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TRIPS = path.join(root, "content/trips");
const OUT = path.join(root, "src/data/thumbnail-hues.json");

const linear = (c) => ((c /= 255) <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);

/** sRGB → [lightness, chroma, hue] in OKLCH. */
function oklch(r8, g8, b8) {
  const [r, g, b] = [linear(r8), linear(g8), linear(b8)];
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  return [L, Math.hypot(a, bb), ((Math.atan2(bb, a) * 180) / Math.PI + 360) % 360];
}

/** The hue that stands out most: vivid pixels count far more than dull ones. Null if it's all grey. */
function standoutHue(pixels) {
  const STEP = 5;
  const bins = new Array(360 / STEP).fill(0);
  for (let i = 0; i < pixels.length; i += 3) {
    const [L, C, H] = oklch(pixels[i], pixels[i + 1], pixels[i + 2]);
    if (C < 0.05 || L < 0.2 || L > 0.97) continue; // greys, near black, near white
    bins[Math.floor(H / STEP) % bins.length] += C ** 3;
  }
  const near = [-3, -2, -1, 0, 1, 2, 3];
  const smooth = bins.map((_, i) =>
    near.reduce((sum, k) => sum + bins[(i + k + bins.length) % bins.length] * (1 - Math.abs(k) / 4), 0),
  );
  const best = smooth.indexOf(Math.max(...smooth));
  return smooth[best] > 0 ? Math.round((best + 0.5) * STEP) : null;
}

async function thumbnail(id) {
  for (const size of ["maxresdefault", "hqdefault"]) {
    const res = await fetch(`https://i.ytimg.com/vi/${id}/${size}.jpg`, { signal: AbortSignal.timeout(8000) });
    if (res.ok) return Buffer.from(await res.arrayBuffer());
  }
  throw new Error("no thumbnail");
}

try {
  const { default: sharp } = await import("sharp");
  const saved = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
  const files = fs.readdirSync(TRIPS).filter((f) => f.endsWith(".json")).sort();
  const found = await Promise.all(
    files.map(async (file) => {
      const link = JSON.parse(fs.readFileSync(path.join(TRIPS, file), "utf8")).youtube?.trim() ?? "";
      // Same link formats as parseYoutubeId() in src/data/films.ts.
      const id = link.match(/(?:v=|youtu\.be\/|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/)?.[1] ?? link;
      try {
        const { data } = await sharp(await thumbnail(id))
          .resize(160, 90)
          .toColourspace("srgb")
          .removeAlpha()
          .raw()
          .toBuffer({ resolveWithObject: true });
        return [id, standoutHue(data)];
      } catch (err) {
        console.warn(`thumbnail colours: ${file}: ${err.message}; keeping the saved colour`);
        return [id, saved[id] ?? null];
      }
    }),
  );
  const next = JSON.stringify(Object.fromEntries(found), null, 2) + "\n";
  if (next !== JSON.stringify(saved, null, 2) + "\n") fs.writeFileSync(OUT, next);
  console.log(`thumbnail colours → src/data/thumbnail-hues.json (${found.length} trips)`);
} catch (err) {
  console.warn(`thumbnail colours skipped: ${err.message}`);
}

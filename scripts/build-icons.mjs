// Builds the favicon, Apple touch icon and installable-app (PWA) icons from the logo mark.
// The logo is a white outline + black walker, so it sits on a night-blue badge.
// Usage: node scripts/build-icons.mjs   (re-run after swapping public/brand/logo-mark.png)
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const logo = path.join(root, "public/brand/logo-mark.png");
const NIGHT = "#0c3646";

/** size: output px; pad: share of the size kept empty around the logo; round: corner radius share */
async function icon(out, size, pad, round) {
  const inner = Math.round(size * (1 - pad * 2));
  const mark = await sharp(logo).resize(inner, inner, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } }).toBuffer();
  const r = Math.round(size * round);
  const bg = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"><rect width="${size}" height="${size}" rx="${r}" fill="${NIGHT}"/><circle cx="${size / 2}" cy="${size * 0.47}" r="${size * 0.36}" fill="#f28c28" fill-opacity=".9"/></svg>`,
  );
  await mkdir(path.dirname(out), { recursive: true });
  await sharp(bg).composite([{ input: mark, gravity: "center" }]).png().toFile(out);
  console.log("wrote", path.relative(root, out));
}

await icon(path.join(root, "src/app/icon.png"), 96, 0.08, 0.22);
await icon(path.join(root, "src/app/apple-icon.png"), 180, 0.1, 0);
await icon(path.join(root, "public/icons/icon-192.png"), 192, 0.08, 0.22);
await icon(path.join(root, "public/icons/icon-512.png"), 512, 0.08, 0.22);
await icon(path.join(root, "public/icons/maskable-512.png"), 512, 0.18, 0); // safe zone for Android masks

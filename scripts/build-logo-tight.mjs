// Crops public/brand/logo-mark.png to the mark itself (the file has a wide, uneven empty margin,
// so the mark sat high when centred) and pads it to a square, so it centres cleanly in round badges.
import sharp from "sharp";

const src = "public/brand/logo-mark.png";
const out = "public/brand/logo-mark-tight.png";
const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
let x0 = Infinity, y0 = Infinity, x1 = 0, y1 = 0;
for (let y = 0; y < info.height; y++)
  for (let x = 0; x < info.width; x++)
    if (data[(y * info.width + x) * 4 + 3] > 40) {
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
const w = x1 - x0 + 1, h = y1 - y0 + 1, side = Math.max(w, h);
await sharp(src)
  .extract({ left: x0, top: y0, width: w, height: h })
  .extend({
    left: Math.floor((side - w) / 2), right: Math.ceil((side - w) / 2),
    top: Math.floor((side - h) / 2), bottom: Math.ceil((side - h) / 2),
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  })
  .resize(256)
  .png()
  .toFile(out);
console.log(`wrote ${out} (mark ${w}x${h})`);

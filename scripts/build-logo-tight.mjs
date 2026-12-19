// The brand PNGs have wide, uneven transparent margins, so they never line up with
// text or sit centred in a badge. This crops them to the artwork itself:
//  - logo-mark-tight.png: the mark, padded to a square (for round badges)
//  - logo-full-tight.png: the full logo with lettering, trimmed (for the footer)
import sharp from "sharp";

async function trim(src, out, { square, width }) {
  const { data, info } = await sharp(src).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  let x0 = Infinity, y0 = Infinity, x1 = 0, y1 = 0;
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++)
      if (data[(y * info.width + x) * 4 + 3] > 40) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
  const w = x1 - x0 + 1, h = y1 - y0 + 1;
  let img = sharp(src).extract({ left: x0, top: y0, width: w, height: h });
  if (square) {
    const side = Math.max(w, h);
    img = img.extend({
      left: Math.floor((side - w) / 2), right: Math.ceil((side - w) / 2),
      top: Math.floor((side - h) / 2), bottom: Math.ceil((side - h) / 2),
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    });
  }
  // Resize in a second pass: sharp always resizes before extend within one pipeline,
  // which would make the "square" image non-square.
  const cropped = await img.png().toBuffer();
  const meta = await sharp(cropped).resize({ width }).png().toFile(out);
  console.log(`wrote ${out} (${meta.width}x${meta.height})`);
}

await trim("public/brand/logo-mark.png", "public/brand/logo-mark-tight.png", { square: true, width: 256 });
await trim("public/brand/logo-full.png", "public/brand/logo-full-tight.png", { square: false, width: 480 });

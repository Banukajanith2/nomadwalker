/**
 * Turns the owner's wave-pattern drawing into the map section's sea texture:
 * a SEAMLESS tile, so it can repeat at a small size.
 *
 *  1. Finds each wave as a blob of ink (strokes and crests that differ from the paper).
 *  2. Paints a clean paper sheet (the drawing's median colour + matching grain).
 *  3. Puts back every whole wave. Waves cut off by the image edge are dropped, and in
 *     their place a whole wave is pasted wrapping around the edge, so the tile's
 *     opposite edges meet and the seams cross through waves, not along a line.
 *  4. Matches the paper colour to --color-ocean (#2f9fcc), so the shoreline waves
 *     above the section still meet it, and fades the drawing by --strength.
 *
 * --spread=F (default 1) lays the same waves out on a sheet F times wider and taller, so
 * there is more open sea between them (show the tile smaller to get smaller waves).
 *
 *   node scripts/build-ocean-texture.mjs <in.png> <out.webp> [--strength=0.5] [--spread=1] [--debug=mask.png]
 */
import sharp from "sharp";

const args = process.argv.slice(2);
const [input, output] = args.filter((a) => !a.startsWith("--"));
const opt = (name, dflt) => args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? dflt;
const strength = Number(opt("strength", 0.5));
const debug = opt("debug", null);
const spread = Number(opt("spread", 1));
if (!input || !output) {
  console.error("usage: node scripts/build-ocean-texture.mjs <in.png> <out.webp> [--strength=0.5]");
  process.exit(1);
}

const OCEAN = [0x2f, 0x9f, 0xcc];

const { data: src, info } = await sharp(input).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const W = info.width;
const H = info.height;
const N = W * H;

// Paper colour = median per channel.
const stats = await sharp(input).removeAlpha().stats();
const median = stats.channels.slice(0, 3).map((c) => c.median ?? c.mean);

// --- 1. Ink mask: blurred difference from the paper, thresholded, then grown so a
// wave's strokes, crest and spray join into one blob.
const { data: soft } = await sharp(input).removeAlpha().blur(1.5).raw().toBuffer({ resolveWithObject: true });
const diff = new Float32Array(N);
for (let i = 0; i < N; i++) {
  let d = 0;
  for (let c = 0; c < 3; c++) d += Math.abs(soft[i * 3 + c] - median[c]);
  diff[i] = d;
}
const sorted = Float32Array.from(diff).sort();
const grain = sorted[Math.floor(N * 0.5)];
const threshold = Math.max(18, grain * 3);
let ink = new Uint8Array(N);
for (let i = 0; i < N; i++) ink[i] = diff[i] > threshold ? 1 : 0;

function grow(mask, r) {
  // separable square dilation
  const tmp = new Uint8Array(N);
  for (let y = 0; y < H; y++) {
    let run = 0;
    for (let x = -r; x < W; x++) {
      if (x + r < W && mask[y * W + x + r]) run++;
      if (x - r - 1 >= 0 && mask[y * W + x - r - 1]) run--;
      if (x >= 0) tmp[y * W + x] = run > 0 ? 1 : 0;
    }
  }
  const out = new Uint8Array(N);
  for (let x = 0; x < W; x++) {
    let run = 0;
    for (let y = -r; y < H; y++) {
      if (y + r < H && tmp[(y + r) * W + x]) run++;
      if (y - r - 1 >= 0 && tmp[(y - r - 1) * W + x]) run--;
      if (y >= 0) out[y * W + x] = run > 0 ? 1 : 0;
    }
  }
  return out;
}
const blobMask = grow(ink, 14);

// Connected blobs.
const label = new Int32Array(N).fill(-1);
const blobs = [];
const stack = [];
for (let i = 0; i < N; i++) {
  if (!blobMask[i] || label[i] >= 0) continue;
  const id = blobs.length;
  const b = { id, x0: W, y0: H, x1: 0, y1: 0, area: 0 };
  label[i] = id;
  stack.push(i);
  while (stack.length) {
    const p = stack.pop();
    const x = p % W;
    const y = (p - x) / W;
    b.area++;
    if (x < b.x0) b.x0 = x;
    if (x > b.x1) b.x1 = x;
    if (y < b.y0) b.y0 = y;
    if (y > b.y1) b.y1 = y;
    for (const q of [p - 1, p + 1, p - W, p + W]) {
      if (q < 0 || q >= N) continue;
      if ((q === p - 1 && x === 0) || (q === p + 1 && x === W - 1)) continue;
      if (blobMask[q] && label[q] < 0) {
        label[q] = id;
        stack.push(q);
      }
    }
  }
  blobs.push(b);
}
const real = blobs.filter((b) => b.area > 400);
const touches = (b) => b.x0 <= 1 || b.y0 <= 1 || b.x1 >= W - 2 || b.y1 >= H - 2;
const whole = real.filter((b) => !touches(b));
const cut = real.filter(touches);
console.log(`waves: ${whole.length} whole, ${cut.length} cut by the edge (replaced)`);

// --- 2. Clean paper: median colour + grain with the drawing's own spread.
let sd = [0, 0, 0];
let n = 0;
for (let i = 0; i < N; i += 7) {
  if (blobMask[i]) continue;
  for (let c = 0; c < 3; c++) sd[c] += (src[i * 3 + c] - median[c]) ** 2;
  n++;
}
sd = sd.map((v) => Math.sqrt(v / n));
let seed = 7;
const rand = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const gauss = () => Math.sqrt(-2 * Math.log(rand() + 1e-9)) * Math.cos(2 * Math.PI * rand());
// Output sheet (bigger than the drawing when spread > 1).
const TW = Math.round(W * spread);
const TH = Math.round(H * spread);
const TN = TW * TH;
const out = new Float32Array(TN * 3);
for (let i = 0; i < TN; i++) {
  const g = gauss();
  for (let c = 0; c < 3; c++) out[i * 3 + c] = median[c] + g * sd[c];
}

// Feathered copy of one blob's pixels, placed with its top-left at (dx, dy), wrapping.
function paste(b, dx, dy) {
  const pad = 6;
  for (let y = b.y0 - pad; y <= b.y1 + pad; y++) {
    if (y < 0 || y >= H) continue;
    for (let x = b.x0 - pad; x <= b.x1 + pad; x++) {
      if (x < 0 || x >= W) continue;
      const i = y * W + x;
      if (label[i] !== b.id) continue;
      // fade the blob's outer ring so pasted paper melts into the new paper
      const a = Math.min(1, 0.15 + diff[i] / threshold);
      const tx = (((x - b.x0 + dx) % TW) + TW) % TW;
      const ty = (((y - b.y0 + dy) % TH) + TH) % TH;
      const o = (ty * TW + tx) * 3;
      for (let c = 0; c < 3; c++) out[o + c] = out[o + c] * (1 - a) + src[i * 3 + c] * a;
    }
  }
}

// --- 3. Whole waves keep their place (centres scaled by spread; waves keep their size).
const at = (b, cx, cy) => [Math.round(cx - (b.x1 - b.x0) / 2), Math.round(cy - (b.y1 - b.y0) / 2)];
const placed = [];
for (const b of whole) {
  const [x0, y0] = at(b, ((b.x0 + b.x1) / 2) * spread, ((b.y0 + b.y1) / 2) * spread);
  paste(b, x0, y0);
  placed.push([x0, y0, x0 + b.x1 - b.x0, y0 + b.y1 - b.y0]);
}

// In place of each big cut wave, a whole wave of similar size near the same spot,
// wrapping around the edge, but never overlapping a wave that is already there.
const MARGIN = 12;
function clashes([x0, y0, x1, y1]) {
  for (const [a0, b0, a1, b1] of placed) {
    for (const ox of [-TW, 0, TW]) {
      for (const oy of [-TH, 0, TH]) {
        if (x0 < a1 + ox + MARGIN && x1 > a0 + ox - MARGIN && y0 < b1 + oy + MARGIN && y1 > b0 + oy - MARGIN) return true;
      }
    }
  }
  return false;
}
const used = new Set();
for (const b of cut.filter((c) => c.area > 5000).sort((p, q) => q.area - p.area)) {
  const cx = ((b.x0 + b.x1) / 2) * spread;
  const cy = ((b.y0 + b.y1) / 2) * spread;
  const donors = [...whole]
    .filter((d) => d.area > 3000)
    .sort((p, q) => (used.has(p.id) - used.has(q.id)) || Math.abs(p.area - b.area) - Math.abs(q.area - b.area));
  let done = false;
  for (const d of donors) {
    const w = d.x1 - d.x0;
    const h = d.y1 - d.y0;
    for (const [sx, sy] of [[0, 0], [0, -60], [0, 60], [-80, 0], [80, 0], [0, -120], [0, 120], [-80, -80], [80, 80], [80, -80], [-80, 80]]) {
      const x0 = Math.round(cx - w / 2 + sx);
      const y0 = Math.round(cy - h / 2 + sy);
      const box = [x0, y0, x0 + w, y0 + h];
      if (clashes(box)) continue;
      paste(d, x0, y0);
      placed.push(box);
      used.add(d.id);
      done = true;
      break;
    }
    if (done) break;
  }
  if (!done) console.log('no room for a wave near', Math.round(cx), Math.round(cy));
}

// --- 4. Colour match + fade: out = strength * matched + (1 - strength) * ocean.
const px = Buffer.alloc(TN * 3);
for (let i = 0; i < TN; i++) {
  for (let c = 0; c < 3; c++) {
    const matched = (out[i * 3 + c] * OCEAN[c]) / median[c];
    px[i * 3 + c] = Math.max(0, Math.min(255, Math.round(strength * matched + (1 - strength) * OCEAN[c])));
  }
}
await sharp(px, { raw: { width: TW, height: TH, channels: 3 } }).webp({ quality: 80, effort: 6 }).toFile(output);

if (debug) {
  const m = Buffer.alloc(N);
  for (let i = 0; i < N; i++) m[i] = label[i] < 0 ? 0 : touches(blobs[label[i]]) ? 120 : 255;
  await sharp(m, { raw: { width: W, height: H, channels: 1 } }).png().toFile(debug);
}
console.log(`${TW}x${TH}, strength ${strength}, spread ${spread}`);

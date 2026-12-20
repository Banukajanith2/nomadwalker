/**
 * Turns sketched map images (ink on paper) into one faint, seamlessly repeating
 * background tile on the site's paper colour.
 *
 *   node scripts/build-map-texture.mjs <output.webp> <a.png> [b.png]
 *        [--strength=0.35] [--ramp=0.08] [--spread] [--debug]
 *
 * The images must be the same size and share one trail layout (same roads and
 * junctions), with different landmarks drawn on top.
 *
 *   - one image:  a single seamless tile.
 *   - two images: a 2x2 checkerboard A B / B A, so landmarks repeat half as often.
 *   - --spread:   A P / P B, where P is a plain map of only the shared trails, so
 *                 every landmark map is surrounded by empty map.
 *
 * How it works:
 *  1. Ink: how much darker each pixel is than the paper (0..1).
 *  2. Landmarks: dense hatching. A blurred ink density finds them; each landmark
 *     is one connected blob of that mask.
 *  3. Trails: the ink all images share (min over images), with every landmark
 *     area removed. This is the clean "plain map".
 *  4. Shift: a wrap-around copy of the trails, shifted by (dx, dy), goes at the
 *     tile edges. Its edges are the trails' own middle, so every tile ends in the
 *     same strip of trail and they fit together in any order.
 *  5. Each tile: in the middle its own drawing, at the edges the shifted trails,
 *     cross-fading over `ramp` of the size (lines only, so no foggy band).
 *     Landmarks are kept whole even inside that edge zone; only one that touches
 *     the image's very edge (it would be cut off) is dropped, whole.
 *  6. The ink, times `strength`, is laid onto the paper colour (#fbf6ea).
 */
import sharp from "sharp";

const args = process.argv.slice(2);
const flag = (name, fallback) => Number(args.find((a) => a.startsWith(`--${name}=`))?.split("=")[1] ?? fallback);
const [output, ...inputs] = args.filter((a) => !a.startsWith("--"));
if (!output || inputs.length < 1 || inputs.length > 2) {
  console.error("Usage: node scripts/build-map-texture.mjs <output.webp> <a.png> [b.png] [--strength=0.35] [--ramp=0.08] [--spread] [--debug]");
  process.exit(1);
}
const strength = flag("strength", 0.35);
const ramp = flag("ramp", 0.08);
const spread = args.includes("--spread");
const debug = args.includes("--debug");
const PAPER = [0xfb, 0xf6, 0xea];

// ---------------------------------------------------------------- helpers
/** Box blur (radius r, separable, wrap-around so the tile stays seamless). */
function boxBlur(src, W, H, r) {
  const tmp = new Float32Array(W * H);
  const out = new Float32Array(W * H);
  const n = 2 * r + 1;
  for (let y = 0; y < H; y++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += src[y * W + ((k + W) % W)];
    for (let x = 0; x < W; x++) {
      tmp[y * W + x] = s / n;
      s += src[y * W + ((x + r + 1) % W)] - src[y * W + ((x - r + W) % W)];
    }
  }
  for (let x = 0; x < W; x++) {
    let s = 0;
    for (let k = -r; k <= r; k++) s += tmp[((k + H) % H) * W + x];
    for (let y = 0; y < H; y++) {
      out[y * W + x] = s / n;
      s += tmp[((y + r + 1) % H) * W + x] - tmp[((y - r + H) % H) * W + x];
    }
  }
  return out;
}
const blur2 = (a, W, H, r) => boxBlur(boxBlur(a, W, H, r), W, H, r); // ≈ gaussian

/** Label connected blobs of a 0/1 mask (4-neighbour flood fill). */
function label(mask, W, H) {
  const lab = new Int32Array(W * H).fill(-1);
  const blobs = [];
  const stack = [];
  for (let i = 0; i < W * H; i++) {
    if (!mask[i] || lab[i] >= 0) continue;
    const id = blobs.length;
    const pixels = [];
    lab[i] = id;
    stack.push(i);
    while (stack.length) {
      const p = stack.pop();
      pixels.push(p);
      const x = p % W, y = (p / W) | 0;
      for (const q of [x > 0 ? p - 1 : -1, x < W - 1 ? p + 1 : -1, y > 0 ? p - W : -1, y < H - 1 ? p + W : -1]) {
        if (q >= 0 && mask[q] && lab[q] < 0) { lab[q] = id; stack.push(q); }
      }
    }
    blobs.push(pixels);
  }
  return blobs;
}

// ---------------------------------------------------------------- 1. ink
async function readInk(file) {
  const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const n = info.width * info.height;
  const lum = new Float32Array(n);
  for (let i = 0; i < n; i++) lum[i] = 0.3 * data[i * 3] + 0.59 * data[i * 3 + 1] + 0.11 * data[i * 3 + 2];
  const paperLum = Float32Array.from(lum).sort()[Math.floor(n * 0.6)]; // most pixels are paper
  const ink = new Float32Array(n);
  let sr = 0, sg = 0, sb = 0, sw = 0;
  for (let i = 0; i < n; i++) {
    ink[i] = Math.max(0, Math.min(1, (paperLum - lum[i] - 6) / (paperLum - 40)));
    if (ink[i] > 0.4) { sr += data[i * 3]; sg += data[i * 3 + 1]; sb += data[i * 3 + 2]; sw++; }
  }
  return { W: info.width, H: info.height, ink, inkColour: [sr / sw, sg / sw, sb / sw] };
}

const maps = await Promise.all(inputs.map(readInk));
const { W, H } = maps[0];
if (maps.some((m) => m.W !== W || m.H !== H)) throw new Error("Both images must be the same size.");
const N = W * H;
const INK = [0, 1, 2].map((c) => maps.reduce((s, m) => s + m.inkColour[c], 0) / maps.length);

// ---------------------------------------------------------------- 2. landmarks
const DENSITY = flag("density", 0.1);
for (const m of maps) {
  const density = blur2(m.ink, W, H, 9);
  const mask = new Uint8Array(N);
  for (let i = 0; i < N; i++) mask[i] = density[i] > DENSITY ? 1 : 0;
  // Grow the blobs a little so a landmark's loose strokes join its blob.
  const grown = blur2(Float32Array.from(mask), W, H, 10);
  for (let i = 0; i < N; i++) mask[i] = grown[i] > 0.05 ? 1 : 0;
  m.landmark = mask;
  m.blobs = label(mask, W, H).filter((b) => b.length > 400); // ignore specks
}

// ---------------------------------------------------------------- 3. trails
const anyLandmark = new Float32Array(N);
for (let i = 0; i < N; i++) anyLandmark[i] = maps.some((m) => m.landmark[i]) ? 1 : 0;
const landmarkSoft = blur2(anyLandmark, W, H, 6); // soft cut-out edge
const trails = new Float32Array(N);
for (let i = 0; i < N; i++) {
  trails[i] = Math.min(...maps.map((m) => m.ink[i])) * Math.max(0, 1 - landmarkSoft[i] * 1.6);
}

// ---------------------------------------------------------------- 4. shift
// The column and row (middle 30–70%) where the trails layer is emptiest.
function emptiest(len, at) {
  let best = 0, bestVal = Infinity;
  for (let k = Math.floor(len * 0.3); k < len * 0.7; k++) {
    let s = 0;
    for (let w = -20; w <= 20; w++) s += at(k + w);
    if (s < bestVal) { bestVal = s; best = k; }
  }
  return best;
}
const dx = emptiest(W, (x) => { let s = 0; for (let y = 0; y < H; y++) s += anyLandmark[y * W + x] * 4 + trails[y * W + x]; return s; });
const dy = emptiest(H, (y) => { let s = 0; for (let x = 0; x < W; x++) s += anyLandmark[y * W + x] * 4 + trails[y * W + x]; return s; });
const shifted = new Float32Array(N);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) shifted[y * W + x] = trails[((y + dy) % H) * W + ((x + dx) % W)];
console.log(`${maps.length} image(s), ${W}x${H}, shift ${dx},${dy}`);

// ---------------------------------------------------------------- 5. tiles
const smooth = (t) => t * t * (3 - 2 * t);
const edgeWeight = (p, len) => smooth(Math.min(1, Math.min(p, len - 1 - p) / (len * ramp)));
const weight = new Float32Array(N);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) weight[y * W + x] = Math.min(edgeWeight(x, W), edgeWeight(y, H));

/** Ink for one tile: its drawing (minus landmarks that reach the edge zone) + shifted trails at the edges. */
function tileInk(m) {
  const drop = new Float32Array(N);
  const keep = new Float32Array(N);
  if (m) {
    const MARGIN = 4; // a landmark touching the image's very edge would be cut by the next tile
    const touchesEdge = (p) => { const x = p % W, y = (p / W) | 0; return x < MARGIN || y < MARGIN || x >= W - MARGIN || y >= H - MARGIN; };
    for (const blob of m.blobs) {
      const target = blob.some(touchesEdge) ? drop : keep;
      for (const p of blob) target[p] = 1;
    }
  }
  const dropSoft = blur2(drop, W, H, 4);
  const keepSoft = blur2(keep, W, H, 3);
  const own = m ? m.ink : trails;
  const ink = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const mine = own[i] * Math.max(0, 1 - dropSoft[i] * 1.5);
    // Where a landmark was dropped, show the clean trails instead.
    const base = m ? Math.max(mine, trails[i] * Math.min(1, dropSoft[i] * 1.5)) : mine;
    // Kept landmarks stay whole even inside the edge zone (never half-faded).
    const w = Math.max(weight[i], Math.min(1, keepSoft[i] * 1.5));
    ink[i] = Math.max(base * w, shifted[i] * (1 - w));
  }
  return ink;
}

function toImage(ink, s = strength) {
  const out = Buffer.alloc(N * 3);
  for (let i = 0; i < N; i++) {
    const a = ink[i] * s;
    for (let c = 0; c < 3; c++) out[i * 3 + c] = Math.round(PAPER[c] + (INK[c] - PAPER[c]) * a);
  }
  return sharp(out, { raw: { width: W, height: H, channels: 3 } }).png().toBuffer();
}

const tiles = await Promise.all(maps.map((m) => toImage(tileInk(m))));
const plain = await toImage(tileInk(null));

if (debug) {
  const dir = output.replace(/[^/\\]+$/, "");
  await sharp(await toImage(trails, 1)).toFile(`${dir}debug-trails.png`);
  await sharp(await toImage(anyLandmark, 0.5)).toFile(`${dir}debug-landmarks.png`);
  for (const [i, m] of maps.entries()) await sharp(await toImage(tileInk(m), 1)).toFile(`${dir}debug-tile${i + 1}.png`);
}

// ---------------------------------------------------------------- 6. output
if (tiles.length === 1) {
  await sharp(tiles[0]).webp({ quality: 82 }).toFile(output);
} else {
  const [a, b] = tiles;
  // A B / B A, or with --spread A P / P B.
  const grid = spread ? [a, plain, plain, b] : [a, b, b, a];
  await sharp({ create: { width: W * 2, height: H * 2, channels: 3, background: "#fbf6ea" } })
    .composite(grid.map((input, i) => ({ input, left: (i % 2) * W, top: Math.floor(i / 2) * H })))
    .webp({ quality: 82 })
    .toFile(output);
}
console.log(`wrote ${output}`);

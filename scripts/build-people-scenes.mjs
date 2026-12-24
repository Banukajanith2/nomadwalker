/**
 * Pictures for the moving people paintings, into public/scenes/<name>/ :
 *   ride/mask.png    red = wheel spokes you can see, green = hair
 *   ride/wheel.webp  one clean set of spokes, taken from the painted front wheel
 *   ride/disc.webp   its brake disc, a separate piece because its centre is not quite the wheel's
 *   camera/mask.png  red = loose straps, green = grass (walk/mask.png too)
 *   the others: red = straps, green = grass, blue = hair (see components/scenes/wind.ts)
 * The paintings themselves are public/people/couple1, hike4 and hike3.webp. If one is
 * replaced, trace its shapes again (they are in that file's own pixels).
 *
 * Usage: node scripts/build-people-scenes.mjs
 */
import { mkdirSync } from "node:fs";
import sharp from "sharp";

const poly = (points, fill) => `<polygon points="${points}" fill="${fill}"/>`;
/** Hangs from the top edge: still there, moving most at the bottom. */
const hanging = (points) => poly(points, "url(#down)");
/** Grows from the bottom edge: moving most at the top. */
const tuft = (x1, y1, x2, y2) => `<rect x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}" fill="url(#up)"/>`;
const svg = (w, h, body) => Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><defs>
  <linearGradient id="down" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>
  <linearGradient id="up" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f0"/><stop offset="1" stop-color="#000"/></linearGradient>
  <linearGradient id="hairLeft" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient>
  <linearGradient id="hairRight" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient>
  <linearGradient id="hairDown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#00f"/></linearGradient>
  <linearGradient id="aside" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#f00"/></linearGradient>
  <linearGradient id="back" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#0f0"/></linearGradient>
</defs><rect width="${w}" height="${h}"/>${body}</svg>`);
const save = async (picture, blur, file) => sharp(await sharp(picture).blur(blur).png().toBuffer()).removeAlpha().png({ compressionLevel: 9 }).toFile(file);

mkdirSync("public/scenes/ride", { recursive: true });
mkdirSync("public/scenes/camera", { recursive: true });
mkdirSync("public/scenes/walk", { recursive: true });

// ---- the ride (720 x 654) ----
// The wheel centres and sizes are also in components/scenes/rideScene.ts.
const FRONT = { x: 601, y: 521.5, rx: 71, ry: 79 };
// The openings of both wheels, right up to the rim and round everything in front of them
// (fork, brake, exhaust). Any painted spoke left outside these would be seen standing still.
const spokes = [
  "573,459 580,452 596,447 612,447 628,452 645,464 656,480 663,495 669,512 671,527 669,545 664,560 655,577 645,589 630,596 612,598 596,597 580,590 565,579 552,566 543,552 538,540 536,533 540,522 547,528 553,525 564,518 576,513 582,527 587,534 594,534 601,530 599,516 594,514 590,500 583,480",
  "139,470 134,485 133,500 136,515 141,528 147,537 153,530 155,513 146,512 145,495 143,480",
  "161,536 170,532 178,533 181,537 187,537 191,532 205,524 213,528 229,535 226,543 217,553 205,559 187,562 175,561 165,556 158,549",
].map((points) => poly(points, "#f00")).join("");
const hair = poly("160,88 196,92 214,112 222,136 196,130 176,134 160,136", "url(#back)");
await save(svg(720, 654, spokes + hair), 1.2, "public/scenes/ride/mask.png");

const { data, info } = await sharp("public/people/couple1.webp").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const N = 256;
/** A round picture made by asking, for each spot in it, where in the painting to look. */
async function round(where, file) {
  const out = Buffer.alloc(N * N * 4);
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const u = (i + 0.5) / N * 2 - 1, v = (j + 0.5) / N * 2 - 1;
      const r = Math.hypot(u, v);
      if (r > 1) continue;
      const [x, y] = where(r, Math.atan2(v, u));
      // Blend the four nearest pixels, weighted by how solid each one is.
      const x0 = Math.floor(x), y0 = Math.floor(y);
      const sum = [0, 0, 0, 0];
      for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
        const at = ((y0 + dy) * info.width + x0 + dx) * 4;
        const a = data[at + 3] * Math.abs(1 - dx - (x - x0)) * Math.abs(1 - dy - (y - y0));
        for (let k = 0; k < 3; k++) sum[k] += data[at + k] * a;
        sum[3] += a;
      }
      const to = (j * N + i) * 4;
      for (let k = 0; k < 3; k++) out[to + k] = sum[3] ? sum[k] / sum[3] : 0;
      out[to + 3] = sum[3];
    }
  }
  await sharp(out, { raw: { width: N, height: N, channels: 4 } }).webp({ quality: 90 }).toFile(file);
}
// Both pieces repeat five times, so one clean slice, painted with nothing in front, makes all of each.
const slice = (a, from) => ((((a - from) % (Math.PI * 0.4)) + Math.PI * 0.4) % (Math.PI * 0.4)) + from;
// The spokes carry on to the middle (behind the disc) and out past the rim, so the picture is 6% larger than the wheel.
await round((r, a) => {
  const b = slice(a, -Math.PI / 9);
  const out = Math.min(Math.max(r * 1.06, 0.72), 0.96);
  return [FRONT.x + Math.cos(b) * out * FRONT.rx, FRONT.y + Math.sin(b) * out * FRONT.ry];
}, "public/scenes/ride/wheel.webp");
await round((r, a) => {
  const b = slice(a, -Math.PI / 18);
  return [598.5 + Math.cos(b) * r * 45.2, 526.5 + Math.sin(b) * r * 49];
}, "public/scenes/ride/disc.webp");

// ---- the camera (458 x 720) ----
await save(svg(458, 720, [
  hanging("92,272 120,268 142,322 142,372 92,372"),
  hanging("143,322 178,322 178,455 143,455"),
  hanging("179,335 187,335 200,366 200,440 179,440"),
  hanging("288,358 331,344 331,420 288,420"),
  tuft(44, 632, 102, 664), tuft(136, 594, 154, 614), tuft(342, 628, 378, 662),
].join("")), 2.5, "public/scenes/camera/mask.png");

// ---- the walk (510 x 720) ----
await save(svg(510, 720, [
  hanging("315,302 331,300 347,330 347,354 319,354 320,328"),
  hanging("147,326 169,326 169,362 147,362"),
  hanging("127,190 140,188 138,217 124,217"),
  `<g opacity=".6">${hanging("264,308 284,308 285,362 262,362")}</g>`,
  tuft(76, 588, 134, 636), tuft(221, 564, 250, 602), tuft(281, 564, 306, 590), tuft(373, 505, 402, 554),
  tuft(418, 505, 440, 540), tuft(431, 566, 478, 624), tuft(314, 624, 346, 660),
].join("")), 2, "public/scenes/walk/mask.png");

// ---- the others: [width, height, shapes] ----
const half = (shape) => `<g opacity=".6">${shape}</g>`;
const WINDY = {
  // couple2: hair both sides of her face
  arms: [514, 720, [poly("286,26 306,26 344,46 344,84 304,90 288,66", "url(#hairRight)"), poly("228,34 228,94 204,94 204,34", "url(#hairLeft)")]],
  // couple5
  shoulders: [512, 720, [
    poly("289,32 312,38 314,74 291,76", "url(#hairRight)"), poly("234,34 234,82 202,78 202,36", "url(#hairLeft)"),
    tuft(56, 542, 98, 622), tuft(154, 554, 188, 608), tuft(254, 564, 293, 614), tuft(390, 548, 442, 626), tuft(443, 588, 472, 622), tuft(84, 616, 118, 646), tuft(140, 616, 166, 642),
  ]],
  // couple4: long hair, hanging
  piggyback: [565, 720, [poly("100,66 126,84 150,106 174,128 174,172 140,188 88,176 90,110", "url(#hairDown)")]],
  // bike1: nothing in the wind, only its light
  hello: [720, 621, []],
  // hike1-sticker
  rock: [561, 680, [
    poly("418,136 448,140 448,166 418,158", "url(#aside)"), hanging("421,160 444,164 444,200 424,200"), hanging("234,200 256,200 256,246 234,248"),
    half(hanging("250,284 292,274 276,330 268,394 246,394")), half(hanging("334,284 352,284 376,330 376,372 352,372")),
  ]],
  // couple6
  cheer: [492, 720, [
    poly("312,90 334,90 358,110 358,168 338,160 322,148 312,130", "url(#hairRight)"), poly("250,84 250,138 232,140 226,130 226,96", "url(#hairLeft)"),
    tuft(58, 576, 106, 640), tuft(166, 588, 200, 634), tuft(200, 598, 228, 634), tuft(313, 590, 333, 628), tuft(394, 574, 442, 642), tuft(414, 648, 448, 684), tuft(54, 630, 80, 654),
  ]],
  // couple3-heart
  heart: [576, 720, [
    poly("230,124 256,144 258,200 234,220", "url(#hairRight)"),
    tuft(20, 552, 57, 626), tuft(114, 542, 158, 604), tuft(414, 548, 474, 606), tuft(544, 562, 576, 630), tuft(332, 552, 354, 588),
  ]],
};
for (const [name, [w, h, shapes]] of Object.entries(WINDY)) {
  mkdirSync(`public/scenes/${name}`, { recursive: true });
  await save(svg(w, h, shapes.join("")), 2, `public/scenes/${name}/mask.png`);
}

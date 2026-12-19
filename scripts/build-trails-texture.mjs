#!/usr/bin/env node
/**
 * Generates public/textures/trails.svg: the map-like page background.
 * Winding trails, connecting roads, dashed footpaths, topographic contour
 * rings and a few map symbols, drawn very faintly.
 *
 * The tile repeats vertically: every trail leaves the bottom at the same x
 * it enters the top, so there is no visible seam. Tweak and re-run:
 *   node scripts/build-trails-texture.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const W = 1440, H = 1800;

// Deterministic random so the texture is the same every build.
let seed = 7;
const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

const TRAIL = "#9c8158";
const ROAD = "#9c8158";
const CONTOUR = "#4f8a4a";

// Main trails: top edge → bottom edge at the same x, with vertical tangents at both ends.
const trails = [
  "M180 0 C180 120 60 220 90 380 S320 560 260 760 S40 980 120 1180 S300 1500 220 1640 S180 1740 180 1800",
  "M620 0 C620 140 760 240 720 420 S500 640 560 860 S820 1080 760 1300 S560 1560 600 1700 S620 1740 620 1800",
  "M1060 0 C1060 160 900 300 960 480 S1220 700 1160 920 S940 1180 1010 1400 S1060 1740 1060 1800",
  "M1330 0 C1330 100 1400 260 1360 420 S1240 620 1300 800 S1420 1100 1360 1300 S1330 1740 1330 1800",
];

// Roads linking the trails.
const roads = [
  "M90 380 C300 420 480 330 720 420",
  "M560 860 C760 900 900 820 1160 920",
  "M120 1180 Q400 1250 760 1300",
  "M960 480 C1100 520 1200 440 1360 420",
  "M1010 1400 C1150 1460 1250 1380 1360 1300",
];

// Dashed footpaths.
const paths = [
  "M260 760 C380 700 450 760 560 860",
  "M220 1640 C400 1600 480 1720 600 1700",
  "M720 420 Q840 330 960 480",
  "M1300 800 C1380 860 1420 900 1430 1000",
  "M760 1300 C820 1380 900 1360 1010 1400",
];

/** A wobbly closed ring, like a contour line around a hill. */
function ring(cx, cy, r, wobble) {
  const n = 9;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const rr = r * (1 + (rand() - 0.5) * wobble);
    return [cx + Math.cos(a) * rr * 1.35, cy + Math.sin(a) * rr];
  });
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1.map((v) => v.toFixed(1)).join(" ")} ${c2.map((v) => v.toFixed(1)).join(" ")} ${p2.map((v) => v.toFixed(1)).join(" ")}`;
  }
  return d + "Z";
}

const hills = [
  [420, 600, 5], [1180, 1150, 6], [330, 1450, 3], [880, 170, 4], [820, 1600, 3], [1250, 560, 3],
];
const contours = hills.flatMap(([cx, cy, count]) =>
  Array.from({ length: count }, (_, i) => ring(cx, cy, 18 + i * 17, 0.35)),
);

// Small map symbols: peaks (▲) and villages (•).
const peaks = [[420, 600], [1180, 1150], [880, 170], [1250, 560]];
const villages = [[90, 380], [720, 420], [560, 860], [1160, 920], [120, 1180], [760, 1300], [1360, 420], [1010, 1400]];

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<g fill="none" stroke-linecap="round" stroke-linejoin="round">
<g stroke="${CONTOUR}" stroke-width="1.1" opacity=".16">${contours.map((d) => `<path d="${d}"/>`).join("")}</g>
<g stroke="${ROAD}" stroke-width="1.4" opacity=".28">${roads.map((d) => `<path d="${d}"/>`).join("")}</g>
<g stroke="${TRAIL}" stroke-width="1.8" opacity=".34">${trails.map((d) => `<path d="${d}"/>`).join("")}</g>
<g stroke="${TRAIL}" stroke-width="1.4" stroke-dasharray="2 7" opacity=".4">${paths.map((d) => `<path d="${d}"/>`).join("")}</g>
</g>
<g fill="${TRAIL}" opacity=".35">${peaks.map(([x, y]) => `<path d="M${x} ${y - 7} l6.5 11h-13z"/>`).join("")}${villages
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2"/>`)
  .join("")}</g>
</svg>
`;

fs.mkdirSync(path.join(root, "public/textures"), { recursive: true });
fs.writeFileSync(path.join(root, "public/textures/trails.svg"), svg);
console.log(`trails.svg written (${(svg.length / 1024).toFixed(1)} KB)`);

/**
 * Map projection for the illustrated Sri Lanka map.
 *
 * The coastline is real data: Natural Earth 1:10m (public domain), saved in
 * src/data/geo/sri-lanka-outline.json by scripts/build-geo.mjs.
 *
 * `project()` turns real lat/lon into x/y inside an SVG box MAP_W wide.
 * It is an equirectangular projection corrected for Sri Lanka's latitude,
 * so the island keeps its true proportions. Any film with real coordinates
 * gets its pin in the right place automatically.
 * Look coordinates up with: npm run place -- <name>
 */
import outline from "@/data/geo/sri-lanka-outline.json";

// Drawing area: the island plus some sea around it for decorations.
const LON_MIN = 79.42;
const LON_MAX = 82.12;
const LAT_MIN = 5.75;
const LAT_MAX = 10.0;
/** Longitude degrees are shorter than latitude degrees at ~8°N. */
const COS_LAT = Math.cos((7.9 * Math.PI) / 180);

export const MAP_W = 600;
const SCALE = MAP_W / ((LON_MAX - LON_MIN) * COS_LAT); // units per degree of latitude
export const MAP_H = Math.round((LAT_MAX - LAT_MIN) * SCALE);

/** The projection's numbers, for client code that can't import this file (it pulls in the coastline). */
export const GEO_BOX = { lonMin: LON_MIN, latMax: LAT_MAX, cosLat: COS_LAT, scale: SCALE };

export function project(lat: number, lon: number): { x: number; y: number } {
  return {
    x: (lon - LON_MIN) * COS_LAT * SCALE,
    y: (LAT_MAX - lat) * SCALE,
  };
}

type Point = { x: number; y: number };
const f = (v: number) => v.toFixed(1);

/** Real coastline as one SVG path (mainland + larger islands such as Mannar and the Jaffna islands). */
export const islandPath = (outline.polygons as [number, number][][])
  .map(
    (ring) =>
      ring
        .map(([lon, lat], i) => {
          const p = project(lat, lon);
          return `${i ? "L" : "M"}${f(p.x)},${f(p.y)}`;
        })
        .join("") + "Z",
  )
  .join(" ");

/** Smooth closed path through points (Catmull-Rom → Bézier). Gives a soft, hand-drawn shape. */
function smoothClosed(points: Point[]): string {
  const n = points.length;
  let d = `M${f(points[0].x)},${f(points[0].y)}`;
  for (let i = 0; i < n; i++) {
    const p0 = points[(i - 1 + n) % n], p1 = points[i], p2 = points[(i + 1) % n], p3 = points[(i + 2) % n];
    d += ` C${f(p1.x + (p2.x - p0.x) / 6)},${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)},${f(
      p2.y - (p3.y - p1.y) / 6,
    )} ${f(p2.x)},${f(p2.y)}`;
  }
  return `${d} Z`;
}

/** Smooth open path through points, used for the dotted journey route. */
export function smoothOpenPath(points: Point[]): string {
  if (points.length < 2) return "";
  let d = `M${f(points[0].x)},${f(points[0].y)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(i - 1, 0)], p1 = points[i], p2 = points[i + 1];
    const p3 = points[Math.min(i + 2, points.length - 1)];
    d += ` C${f(p1.x + (p2.x - p0.x) / 6)},${f(p1.y + (p2.y - p0.y) / 6)} ${f(p2.x - (p3.x - p1.x) / 6)},${f(
      p2.y - (p3.y - p1.y) / 6,
    )} ${f(p2.x)},${f(p2.y)}`;
  }
  return d;
}

/**
 * The central highlands, drawn as a soft darker-green zone.
 * Stylised (roughly the land above ~900 m), not a survey contour.
 */
const HIGHLANDS: [number, number][] = [
  [7.55, 80.62], [7.45, 80.95], [7.27, 81.2], [6.98, 81.22], [6.72, 81.05],
  [6.6, 80.8], [6.62, 80.45], [6.92, 80.34], [7.3, 80.44],
];
export const hillsPath = smoothClosed(HIGHLANDS.map(([lat, lon]) => project(lat, lon)));

/** Reference towns shown as small labels for orientation (real coordinates, GeoNames). */
export const TOWNS: { name: string; lat: number; lon: number; anchor: "start" | "end" }[] = [
  { name: "Jaffna", lat: 9.6615, lon: 80.0255, anchor: "start" },
  { name: "Anuradhapura", lat: 8.3114, lon: 80.4037, anchor: "start" },
  { name: "Trincomalee", lat: 8.5874, lon: 81.2152, anchor: "end" },
  { name: "Batticaloa", lat: 7.7102, lon: 81.6924, anchor: "end" },
  { name: "Kandy", lat: 7.2906, lon: 80.6337, anchor: "end" },
  { name: "Colombo", lat: 6.9271, lon: 79.8612, anchor: "start" },
  { name: "Galle", lat: 6.0535, lon: 80.221, anchor: "start" },
];

// ---------- Automatic card placement ----------

export interface CardBox {
  w: number;
  h: number;
}

/**
 * Places a label card near each pin without overlapping other cards, pins or
 * the map edge. Tries rings of positions around the pin, preferring
 * directions that point away from the group's centre (so clustered
 * hill-country stops fan outwards) and shorter leader lines.
 * A film can still force a position with `map.offset` in films.ts.
 */
export function placeCards(
  pins: Point[],
  card: CardBox,
  fixed: (Point | undefined)[] = [],
  /** Extra areas to keep clear (compass, town labels...), as centre + size. */
  obstacles: (Point & CardBox)[] = [],
): Point[] {
  const cx = pins.reduce((s, p) => s + p.x, 0) / pins.length;
  const cy = pins.reduce((s, p) => s + p.y, 0) / pins.length;
  const placed: Point[] = [];
  const gap = 8;

  const overlapsCard = (c: Point) =>
    placed.some((o) => Math.abs(o.x - c.x) < card.w + gap && Math.abs(o.y - c.y) < card.h + gap);
  const coversPin = (c: Point) =>
    pins.some((p) => Math.abs(p.x - c.x) < card.w / 2 + 12 && Math.abs(p.y - c.y) < card.h / 2 + 12);
  const hitsObstacle = (c: Point) =>
    obstacles.some((o) => Math.abs(o.x - c.x) < (card.w + o.w) / 2 + 4 && Math.abs(o.y - c.y) < (card.h + o.h) / 2 + 4);
  const inBounds = (c: Point) =>
    c.x - card.w / 2 > 4 && c.x + card.w / 2 < MAP_W - 4 && c.y - card.h / 2 > 4 && c.y + card.h / 2 < MAP_H - 4;

  pins.forEach((pin, i) => {
    const forced = fixed[i];
    if (forced) {
      placed.push({ x: pin.x + forced.x, y: pin.y + forced.y });
      return;
    }
    const away = Math.atan2(pin.y - cy, pin.x - cx);
    let best: Point | null = null;
    let bestScore = Infinity;
    for (let r = 80; r <= 260 && !best; r += 20) {
      for (let a = 0; a < 24; a++) {
        const ang = (a / 24) * Math.PI * 2;
        const c = { x: pin.x + Math.cos(ang) * r, y: pin.y + Math.sin(ang) * r * 0.85 };
        if (!inBounds(c) || overlapsCard(c) || coversPin(c) || hitsObstacle(c)) continue;
        const turn = Math.abs(Math.atan2(Math.sin(ang - away), Math.cos(ang - away))); // 0 = pointing outwards
        const score = turn * 40 + r;
        if (score < bestScore) {
          bestScore = score;
          best = c;
        }
      }
    }
    placed.push(best ?? { x: pin.x, y: pin.y - 90 });
  });
  return placed;
}

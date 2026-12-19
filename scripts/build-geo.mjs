#!/usr/bin/env node
/**
 * Builds the map data used by the site from real, openly licensed sources.
 * You only need this if you want to regenerate the data. The outputs are committed.
 *
 * Sources (download these first, then pass their paths):
 *  1. Natural Earth 1:10m Admin 0 countries (public domain)
 *     https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_10m_admin_0_countries.geojson
 *  2. GeoNames Sri Lanka dump (CC BY 4.0, credit "GeoNames")
 *     https://download.geonames.org/export/dump/LK.zip   (unzip → LK.txt)
 *  3. GeoNames admin1 names
 *     https://download.geonames.org/export/dump/admin1CodesASCII.txt
 *
 * Usage:
 *   node scripts/build-geo.mjs <ne_10m_admin_0_countries.geojson> <LK.txt> <admin1CodesASCII.txt>
 *
 * Outputs:
 *   src/data/geo/sri-lanka-outline.json : coastline polygons [lon, lat], simplified (~150 m)
 *   data/geo/gazetteer-lk.json          : searchable list of real places (see scripts/find-place.mjs)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const [nePath, gnPath, admin1Path] = process.argv.slice(2);
if (!nePath || !gnPath || !admin1Path) {
  console.error("Usage: node scripts/build-geo.mjs <ne_10m_admin_0_countries.geojson> <LK.txt> <admin1CodesASCII.txt>");
  process.exit(1);
}
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// ---------- 1. Coastline ----------

/** Douglas–Peucker line simplification (tolerance in degrees). */
function simplify(points, tol) {
  if (points.length < 3) return points;
  const sqTol = tol * tol;
  const keep = new Uint8Array(points.length);
  keep[0] = keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    let maxD = 0, idx = -1;
    const [ax, ay] = points[a], [bx, by] = points[b];
    const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
    for (let i = a + 1; i < b; i++) {
      const [px, py] = points[i];
      let t = len ? ((px - ax) * dx + (py - ay) * dy) / len : 0;
      t = Math.max(0, Math.min(1, t));
      const ex = ax + t * dx - px, ey = ay + t * dy - py;
      const d = ex * ex + ey * ey;
      if (d > maxD) { maxD = d; idx = i; }
    }
    if (maxD > sqTol) { keep[idx] = 1; stack.push([a, idx], [idx, b]); }
  }
  return points.filter((_, i) => keep[i]);
}

/** Polygon area in square degrees (shoelace), used to drop specks of islands. */
const area = (ring) => Math.abs(ring.reduce((s, [x1, y1], i) => {
  const [x2, y2] = ring[(i + 1) % ring.length];
  return s + x1 * y2 - x2 * y1;
}, 0) / 2);

const ne = JSON.parse(fs.readFileSync(nePath, "utf8"));
const lka = ne.features.find((f) => f.properties.ADM0_A3 === "LKA");
if (!lka) throw new Error("Sri Lanka (LKA) not found in Natural Earth file");
const polys = lka.geometry.type === "Polygon" ? [lka.geometry.coordinates] : lka.geometry.coordinates;

const outline = polys
  .map((poly) => poly[0]) // outer rings only (Sri Lanka has no lakes at this scale)
  .filter((ring) => area(ring) > 0.0004) // ignore islets smaller than ~5 km²
  .map((ring) => simplify(ring, 0.0014).map(([x, y]) => [+x.toFixed(4), +y.toFixed(4)]))
  .sort((a, b) => area(b) - area(a));

const allPts = outline.flat();
const bbox = [
  Math.min(...allPts.map((p) => p[0])), Math.min(...allPts.map((p) => p[1])),
  Math.max(...allPts.map((p) => p[0])), Math.max(...allPts.map((p) => p[1])),
];

fs.mkdirSync(path.join(root, "src/data/geo"), { recursive: true });
fs.writeFileSync(
  path.join(root, "src/data/geo/sri-lanka-outline.json"),
  JSON.stringify({
    source: "Natural Earth 1:10m Admin 0 Countries (public domain), simplified ~150 m",
    bbox, // [minLon, minLat, maxLon, maxLat]
    polygons: outline, // largest first: [0] is the mainland
  }),
);
console.log(`outline: ${outline.length} polygons, ${allPts.length} points, bbox ${bbox.join(", ")}`);

// ---------- 2. Gazetteer ----------

const admin1 = Object.fromEntries(
  fs.readFileSync(admin1Path, "utf8").split("\n")
    .filter((l) => l.startsWith("LK."))
    .map((l) => { const [code, name] = l.split("\t"); return [code.slice(3), name.replace(" Province", "")]; }),
);

/** Which GeoNames feature codes are useful for a travel channel, with a friendly type. */
const TYPES = {
  "P.PPL": "town", "P.PPLA": "town", "P.PPLA2": "town", "P.PPLA3": "town", "P.PPLA4": "town",
  "P.PPLC": "city", "P.PPLX": "area", "P.PPLL": "village", "A.ADM4": "village", "L.LCTY": "locality",
  "T.MT": "mountain", "T.PK": "peak", "T.HLL": "hill", "T.MTS": "mountains", "T.RDGE": "ridge",
  "T.PASS": "pass", "T.CLF": "cliff", "T.ISL": "island", "T.PT": "point", "T.RK": "rock",
  "H.FLLS": "waterfall", "H.RSV": "reservoir", "H.LK": "lake", "H.LGN": "lagoon", "H.BAY": "bay",
  "L.RES": "reserve", "L.RESF": "forest reserve", "L.RESN": "nature reserve", "L.PRK": "park",
  "V.GRSLD": "grassland", "V.FRST": "forest",
  "S.EST": "estate", "S.ESTT": "tea estate", "S.TMPL": "temple", "S.SHRN": "shrine",
  "S.RUIN": "ruin", "S.HSTS": "historic site", "S.CMP": "campsite", "S.TRIG": "trig point",
};

const SINHALA = /[\u0D80-\u0DFF]/;
const places = [];
for (const line of fs.readFileSync(gnPath, "utf8").split("\n")) {
  const c = line.split("\t");
  if (c.length < 19) continue;
  const type = TYPES[`${c[6]}.${c[7]}`];
  if (!type) continue;
  const si = c[3].split(",").find((n) => SINHALA.test(n));
  const elev = Number(c[15] || c[16]) || undefined;
  places.push({
    n: c[1], // name
    ...(si ? { si } : {}),
    lat: +(+c[4]).toFixed(5),
    lon: +(+c[5]).toFixed(5),
    t: type,
    p: admin1[c[10]] ?? "", // province
    ...(elev && elev > 0 ? { e: elev } : {}),
  });
}

fs.mkdirSync(path.join(root, "data/geo"), { recursive: true });
fs.writeFileSync(
  path.join(root, "data/geo/gazetteer-lk.json"),
  JSON.stringify({ source: "GeoNames (CC BY 4.0), geonames.org", fields: "n=name si=Sinhala t=type p=province e=elevation(m)", places }),
);
console.log(`gazetteer: ${places.length} places`);

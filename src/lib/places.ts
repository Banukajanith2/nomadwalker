/**
 * Place search for "Get directions" on /map (server only).
 *
 * Searches the GeoNames gazetteer (data/geo/gazetteer-lk.json, about 50k places, built
 * by `npm run build-geo`) so a visitor can type where they start from. Nothing goes to
 * an outside service. Main towns (data/geo/major-towns.json) come first, so "Kandy"
 * finds the city before a village with the same name.
 *
 * Matching ignores case, spaces, apostrophes and common Sri Lankan spelling variants
 * (th/t, double letters, w/v, o/u), the same as `npm run place`.
 */
import "server-only";
import fs from "node:fs";
import path from "node:path";

export interface PlaceHit {
  name: string;
  /** Province, or "Main town". */
  detail: string;
  lat: number;
  lon: number;
}

interface RawPlace {
  n: string;
  si?: string;
  lat: number;
  lon: number;
  t: string;
  p?: string;
}

/** Kinds of place someone could start a trip from. */
const START_TYPES = new Set(["city", "town", "village", "locality", "estate", "tea estate"]);

const key = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’`\-\s.(),]/g, "")
    .replace(/(.)\1+/g, "$1")
    .replace(/th/g, "t")
    .replace(/dh/g, "d")
    .replace(/w/g, "v")
    .replace(/o/g, "u")
    .replace(/(.)\1+/g, "$1");

let index: { k: string; place: RawPlace; major: number }[] | null = null;

function load() {
  if (index) return index;
  const dir = path.join(process.cwd(), "data/geo");
  const { places } = JSON.parse(fs.readFileSync(path.join(dir, "gazetteer-lk.json"), "utf8")) as { places: RawPlace[] };
  const { towns } = JSON.parse(fs.readFileSync(path.join(dir, "major-towns.json"), "utf8")) as {
    towns: { n: string; lat: number; lon: number; rank: number }[];
  };
  const majors = towns.map((t) => ({ k: key(t.n), place: { n: t.n, lat: t.lat, lon: t.lon, t: "city" }, major: t.rank }));
  const near = (a: RawPlace, b: RawPlace) => Math.abs(a.lat - b.lat) < 0.03 && Math.abs(a.lon - b.lon) < 0.03;
  const rest = places
    .filter((p) => START_TYPES.has(p.t))
    // the main town's own gazetteer entry would be a duplicate
    .filter((p) => !majors.some((m) => m.place.n === p.n && near(m.place, p)))
    .map((p) => ({ k: key(p.n), place: p, major: 9 }));
  index = [...majors, ...rest];
  return index;
}

export function searchPlaces(query: string, limit = 8): PlaceHit[] {
  const q = key(query.trim());
  if (q.length < 2) return [];
  return load()
    .filter((e) => e.k.includes(q) || (e.place.si && e.place.si.includes(query.trim())))
    .map((e) => ({ e, score: (e.k === q ? 0 : e.k.startsWith(q) ? 10 : 20) + e.major }))
    .sort((a, b) => a.score - b.score || a.e.place.n.length - b.e.place.n.length)
    // the gazetteer has some places twice (same name, same province)
    .filter(({ e }, i, all) => all.findIndex((o) => o.e.place.n === e.place.n && o.e.place.p === e.place.p && o.e.major === e.major) === i)
    .slice(0, limit)
    .map(({ e }) => ({
      name: e.place.n,
      detail: e.major < 9 ? "Main town" : e.place.p ? `${e.place.p} Province` : "Sri Lanka",
      lat: e.place.lat,
      lon: e.place.lon,
    }));
}

/** Sri Lanka with a margin: routes are only planned between points inside it. */
export function inSriLanka(lat: number, lon: number) {
  return lat > 5.7 && lat < 10.1 && lon > 79.4 && lon < 82.1;
}

/**
 * Loads the trips from content/trips/*.json: the files the Keystatic admin
 * (/keystatic) edits. One file per trip; the file name is the URL slug.
 *
 * Server only (reads the file system at build time). Pages read films through
 * the helpers in src/lib/films.ts; client components get them as props.
 *
 * Trips with "Show on site" turned off are left out completely, so they
 * vanish from every page, the map and the sitemap.
 */
import fs from "node:fs";
import path from "node:path";
import type { Category, Chapter, Film, Landmark, Region } from "@/lib/types";

const TRIPS_DIR = path.join(process.cwd(), "content", "trips");

/** The shape Keystatic writes (see keystatic.config.ts). */
interface TripEntry {
  title: string;
  show?: boolean;
  featured?: boolean;
  titleSi?: string;
  youtube: string;
  published: string;
  duration: string;
  location: { name: string; full: string; region: Region; lat: number; lon: number };
  categories?: Category[];
  landmark?: Landmark;
  summary: string;
  story?: string;
  storySi?: string;
  highlights?: string[];
  tips?: string[];
  chapters?: Chapter[];
  photos?: (string | null)[];
  previewVideo?: string | null;
}

/** Accepts a full YouTube link (watch, youtu.be, shorts, embed, live) or a bare video ID. */
export function parseYoutubeId(input: string): string {
  const s = input.trim();
  const m = s.match(/(?:v=|youtu\.be\/|\/shorts\/|\/embed\/|\/live\/)([\w-]{11})/);
  if (m) return m[1];
  if (/^[\w-]{11}$/.test(s)) return s;
  throw new Error(`Can't find a YouTube video ID in "${input}"`);
}

function toFilm(slug: string, t: TripEntry): Film {
  return {
    slug,
    youtubeId: parseYoutubeId(t.youtube),
    titleEn: t.title,
    titleSi: t.titleSi || undefined,
    published: t.published,
    duration: t.duration,
    location: t.location,
    categories: t.categories ?? [],
    summary: t.summary,
    story: (t.story ?? "")
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean),
    storySi: t.storySi || undefined,
    highlights: (t.highlights ?? []).filter(Boolean),
    tips: (t.tips ?? []).filter(Boolean),
    chapters: (t.chapters ?? []).filter((c) => c.time && c.title),
    previewVideo: t.previewVideo || undefined,
    stills: (t.photos ?? []).filter((p): p is string => !!p),
    map: { landmark: t.landmark ?? "tent" },
    featured: t.featured || undefined,
  };
}

/**
 * All visible trips (unsorted; use the helpers in src/lib/films.ts). Read fresh
 * on every call so edits saved in the admin show up without a restart; pages
 * are prerendered at build time, so the live site doesn't pay for this.
 */
export function loadFilms(): Film[] {
  return fs
    .readdirSync(TRIPS_DIR)
    .filter((f) => f.endsWith(".json"))
    .map((file) => {
      const slug = file.slice(0, -".json".length);
      const entry = JSON.parse(fs.readFileSync(path.join(TRIPS_DIR, file), "utf8")) as TripEntry;
      return { entry, film: toFilm(slug, entry) };
    })
    .filter(({ entry }) => entry.show !== false)
    .map(({ film }) => film);
}

/**
 * Read-only access to film data. Components should use these helpers instead
 * of importing /src/data/films.ts directly, so the source can change later
 * (CMS, YouTube API...) without touching the UI.
 */
import { films } from "@/data/films";
import type { Category, Film, Region } from "@/lib/types";

export const CATEGORY_LABELS: Record<Category, string> = {
  camping: "Camping",
  hiking: "Hiking",
  waterfalls: "Waterfalls",
  motorcycle: "Motorcycle trips",
  sacred: "Sacred / pilgrimage",
};

export const REGION_LABELS: Record<Region, string> = {
  "hatton-nuwara-eliya": "Hatton / Nuwara Eliya",
  kandy: "Kandy",
  "badulla-madolsima": "Badulla / Madolsima",
  "ginigathena-kegalle": "Ginigathena / Kegalle",
  galle: "Galle",
  maskeliya: "Maskeliya",
};

/** All films, newest first. */
export function getAllFilms(): Film[] {
  return [...films].sort((a, b) => b.published.localeCompare(a.published));
}

export function getFilm(slug: string): Film | undefined {
  return films.find((f) => f.slug === slug);
}

/** The film marked `featured`, or the newest one. */
export function getFeaturedFilm(): Film {
  return films.find((f) => f.featured) ?? getAllFilms()[0];
}

/** Films in the order they were made (oldest first): the journey route on the map. */
export function getJourneyOrder(): Film[] {
  return [...films].sort((a, b) => a.published.localeCompare(b.published));
}

/** Other films sharing a category or region, best matches first. */
export function getRelatedFilms(film: Film, limit = 3): Film[] {
  return getAllFilms()
    .filter((f) => f.slug !== film.slug)
    .map((f) => ({
      f,
      score:
        f.categories.filter((c) => film.categories.includes(c)).length +
        (f.location.region === film.location.region ? 2 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ f }) => f);
}

/** Only categories/regions that at least one film uses, so filters never show empty results. */
export function getUsedCategories(): Category[] {
  const used = new Set(films.flatMap((f) => f.categories));
  return (Object.keys(CATEGORY_LABELS) as Category[]).filter((c) => used.has(c));
}

export function getUsedRegions(): Region[] {
  const used = new Set(films.map((f) => f.location.region));
  return (Object.keys(REGION_LABELS) as Region[]).filter((r) => used.has(r));
}

/** "2026-11-16" → "16 Nov 2026" (fixed locale so server and browser match). */
export function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${d} ${months[m - 1]} ${y}`;
}

/**
 * Read-only access to film data. Components should use these helpers instead
 * of importing /src/data/films.ts directly. The trips themselves are edited in
 * the Keystatic admin (/keystatic) and stored in content/trips/*.json.
 */
import { loadFilms } from "@/data/films";
import { CATEGORY_LABELS, REGION_LABELS } from "@/lib/labels";
import type { Category, Film, Region } from "@/lib/types";

export { CATEGORY_LABELS, REGION_LABELS, formatDate } from "@/lib/labels";

/** All films, newest first. */
export function getAllFilms(): Film[] {
  return loadFilms().sort((a, b) => b.published.localeCompare(a.published));
}

export function getFilm(slug: string): Film | undefined {
  return loadFilms().find((f) => f.slug === slug);
}

/** The film marked `featured`, or the newest one. */
export function getFeaturedFilm(): Film {
  return loadFilms().find((f) => f.featured) ?? getAllFilms()[0];
}

/** Films in the order they were made (oldest first): the journey route on the map. */
export function getJourneyOrder(): Film[] {
  return loadFilms().sort((a, b) => a.published.localeCompare(b.published));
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
  const used = new Set(loadFilms().flatMap((f) => f.categories));
  return (Object.keys(CATEGORY_LABELS) as Category[]).filter((c) => used.has(c));
}

export function getUsedRegions(): Region[] {
  const used = new Set(loadFilms().map((f) => f.location.region));
  return (Object.keys(REGION_LABELS) as Region[]).filter((r) => used.has(r));
}

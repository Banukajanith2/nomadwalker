"use client";

/**
 * All films with category + region filters.
 *
 * Filtering happens in the browser (no URL search params), which keeps the
 * Films page fully static and instant. Filter options are derived from the
 * data, so a category only appears once a film uses it.
 */
import { useMemo, useState } from "react";
import { FilmCard } from "@/components/film/FilmCard";
import { CATEGORY_LABELS, REGION_LABELS } from "@/lib/films";
import type { Category, Film, Region } from "@/lib/types";

interface Props {
  films: Film[];
  categories: Category[];
  regions: Region[];
}

const TILTS = [-1.5, 1, -0.5, 1.5, -1, 0.5];

export function FilmGrid({ films, categories, regions }: Props) {
  const [category, setCategory] = useState<Category | "all">("all");
  const [region, setRegion] = useState<Region | "all">("all");

  const visible = useMemo(
    () =>
      films.filter(
        (f) =>
          (category === "all" || f.categories.includes(category)) &&
          (region === "all" || f.location.region === region),
      ),
    [films, category, region],
  );

  return (
    <div>
      <div className="flex flex-col gap-4 rounded-2xl bg-white/70 p-4 shadow-sm ring-1 ring-ink/5 sm:p-5">
        <FilterRow
          label="Type"
          value={category}
          options={categories.map((c) => ({ value: c, label: CATEGORY_LABELS[c] }))}
          onChange={setCategory}
        />
        <FilterRow
          label="Region"
          value={region}
          options={regions.map((r) => ({ value: r, label: REGION_LABELS[r] }))}
          onChange={setRegion}
        />
      </div>

      <p className="mt-6 text-sm font-semibold text-muted" aria-live="polite">
        {visible.length} {visible.length === 1 ? "film" : "films"}
      </p>

      {visible.length > 0 ? (
        <ul className="mt-6 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((film, i) => (
            <li key={`${category}-${region}-${film.slug}`} data-reveal="pin" style={{ "--d": `${(i % 3) * 120}ms` } as React.CSSProperties}>
              <FilmCard film={film} tilt={TILTS[i % TILTS.length]} eager={i < 3} as="h2" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 rounded-2xl border-2 border-dashed border-ink/15 p-10 text-center">
          <p className="font-display text-xl font-bold">No films here yet</p>
          <p className="mt-1 text-muted">Try another filter. New trips are on the way.</p>
          <button
            type="button"
            onClick={() => {
              setCategory("all");
              setRegion("all");
            }}
            className="mt-4 rounded-full bg-night px-5 py-2 text-sm font-bold text-white"
          >
            Show all films
          </button>
        </div>
      )}
    </div>
  );
}

function FilterRow<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | "all";
  options: { value: T; label: string }[];
  onChange: (v: T | "all") => void;
}) {
  const all = [{ value: "all" as const, label: "All" }, ...options];
  return (
    <fieldset className="flex flex-wrap items-center gap-2">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden className="w-16 text-xs font-bold uppercase tracking-wider text-muted">
        {label}
      </span>
      {all.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-semibold transition ${
              active ? "bg-night text-white" : "bg-mist text-ocean-deep hover:bg-[#d6ebf1]"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </fieldset>
  );
}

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
import { CATEGORY_LABELS, REGION_LABELS } from "@/lib/labels";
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
      {/* Filters on a taped strip of journal paper */}
      <div className="paper stitched relative flex flex-col gap-4 rounded-2xl p-5 sm:p-6">
        <span aria-hidden className="tape tape-leaf -left-8 top-1 w-24 -rotate-[35deg]" />
        <span aria-hidden className="tape tape-ocean -right-8 top-0 rotate-[45deg]" />
        <FilterRow
          label="Type"
          note="What kind of trip?"
          value={category}
          options={categories.map((c) => ({ value: c, label: CATEGORY_LABELS[c] }))}
          onChange={setCategory}
        />
        <FilterRow
          label="Region"
          note="Where to?"
          value={region}
          options={regions.map((r) => ({ value: r, label: REGION_LABELS[r] }))}
          onChange={setRegion}
        />
      </div>

      <p className="mt-8 font-hand text-2xl text-campfire-deep" aria-live="polite">
        {visible.length} {visible.length === 1 ? "film" : "films"} in the journal
        {visible.length !== films.length && <span className="text-muted"> (of {films.length})</span>}
      </p>

      {visible.length > 0 ? (
        <ul className="mt-6 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((film, i) => (
            // suppressHydrationWarning: ScrollReveal (in the layout) can mark this item
            // data-shown="true" before this client component hydrates; that's expected.
            <li
              key={`${category}-${region}-${film.slug}`}
              data-reveal="pin"
              suppressHydrationWarning
              style={{ "--d": `${(i % 3) * 120}ms` } as React.CSSProperties}
            >
              <FilmCard film={film} tilt={TILTS[i % TILTS.length]} eager={i < 3} as="h2" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="sticky-note relative mx-auto mt-12 max-w-md -rotate-1 p-8 text-center">
          <span aria-hidden className="tape tape-leaf -top-3 left-1/2 -translate-x-1/2 -rotate-3" />
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative painting */}
          <img src="/people/bike1.webp" alt="" className="mx-auto mb-3 h-32 w-auto" />
          <p className="font-hand text-3xl font-bold text-forest">No films here yet</p>
          <p className="mt-1 text-ink/75">Try another filter. New trips are on the way.</p>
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
  note,
  value,
  options,
  onChange,
}: {
  label: string;
  /** Handwritten prompt shown beside the chips. */
  note: string;
  value: T | "all";
  options: { value: T; label: string }[];
  onChange: (v: T | "all") => void;
}) {
  const all = [{ value: "all" as const, label: "All" }, ...options];
  return (
    <fieldset className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden className="w-44 shrink-0 font-hand text-2xl leading-none text-campfire-deep">
        {note}
      </span>
      <div className="flex flex-wrap gap-2">
      {all.map((o) => {
        const active = value === o.value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`rounded-full border-2 px-3.5 py-1 text-sm font-semibold transition duration-300 ${
              active
                ? "-rotate-2 border-night bg-night text-white shadow-[0_4px_10px_-4px_rgba(12,54,70,.6)]"
                : "border-dashed border-ink/20 bg-white/60 text-ink hover:-rotate-1 hover:border-campfire hover:text-campfire-deep"
            }`}
          >
            {o.label}
          </button>
        );
      })}
      </div>
    </fieldset>
  );
}

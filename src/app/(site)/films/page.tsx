import type { Metadata } from "next";
import { FilmGrid } from "@/components/film/FilmGrid";
import { PassportStamp } from "@/components/ui/PassportStamp";
import { getAllFilms, getUsedCategories, getUsedRegions } from "@/lib/films";

export const metadata: Metadata = {
  title: "Films",
  description:
    "Every long-form Nomad Walker film: camping, hiking, waterfalls and pilgrimages from all over Sri Lanka, from the misty hill country to the coast.",
  alternates: { canonical: "/films" },
};

export default function FilmsPage() {
  const films = getAllFilms();
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
      <header className="mb-12 flex items-center justify-between gap-10">
        <div className="calm max-w-3xl">
          <p className="hero-write font-hand text-2xl text-campfire-deep">Pull up a camp chair</p>
          <h1 className="hero-fade font-display text-5xl font-extrabold tracking-tight sm:text-6xl">Films</h1>
          <p lang="si" className="mt-1 text-lg text-muted">චිත්‍රපට</p>
          <p className="mt-4 text-lg leading-relaxed text-muted">
            Long, slow films from the trail: misty campsites, sacred peaks and waterfalls, all shot and graded by me.
          </p>
        </div>
        {/* Archive stamp inked on the page */}
        <PassportStamp
          id="films"
          ring="NOMAD WALKER · FILM ARCHIVE · SRI LANKA ·"
          label={`${String(films.length).padStart(2, "0")} FILMS`}
          rough={0.8}
          className="stamp-thump mr-6 hidden w-40 shrink-0 -rotate-12 text-campfire-deep/80 md:block lg:w-44"
        />
      </header>
      <FilmGrid films={films} categories={getUsedCategories()} regions={getUsedRegions()} />
    </div>
  );
}

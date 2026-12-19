import type { Metadata } from "next";
import { FilmGrid } from "@/components/film/FilmGrid";
import { getAllFilms, getUsedCategories, getUsedRegions } from "@/lib/films";

export const metadata: Metadata = {
  title: "Films",
  description:
    "Every long-form Nomad Walker film: camping, hiking, waterfalls and pilgrimages across Sri Lanka's hill country.",
  alternates: { canonical: "/films" },
};

export default function FilmsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
      <header className="mb-10 max-w-3xl">
        <p className="hero-write font-hand text-2xl text-campfire-deep">Pull up a camp chair</p>
        <h1 className="hero-fade font-display text-5xl font-extrabold tracking-tight sm:text-6xl">Films</h1>
        <p lang="si" className="mt-1 text-lg text-muted">චිත්‍රපට</p>
        <p className="mt-4 text-lg leading-relaxed text-muted">
          Long, slow films from the trail: misty campsites, sacred peaks and waterfalls, all shot and graded by me.
        </p>
      </header>
      <FilmGrid films={getAllFilms()} categories={getUsedCategories()} regions={getUsedRegions()} />
    </div>
  );
}

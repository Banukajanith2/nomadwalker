/**
 * Film detail page: /films/<slug>
 * Cinematic still → player + chapters → location, highlights, tips → related films.
 * Every film is prerendered at build time from src/data/films.ts.
 */
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ViewTransition } from "react";
import { FilmCard } from "@/components/film/FilmCard";
import { FilmWatch } from "@/components/film/FilmWatch";
import { ClockIcon, PinIcon } from "@/components/ui/icons";
import { ShareButton } from "@/components/ui/ShareButton";
import { BackLink } from "@/components/ui/BackLink";
import { site } from "@/config/site";
import { CATEGORY_LABELS, REGION_LABELS, formatDate, getAllFilms, getFilm, getRelatedFilms } from "@/lib/films";
import { thumbnailUrl, toIsoDuration, watchUrl } from "@/lib/youtube";

export function generateStaticParams() {
  return getAllFilms().map((f) => ({ slug: f.slug }));
}

export async function generateMetadata({ params }: PageProps<"/films/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const film = getFilm(slug);
  if (!film) return {};
  const title = film.titleSi ? `${film.titleEn} | ${film.titleSi}` : film.titleEn;
  return {
    title,
    description: film.summary,
    alternates: { canonical: `/films/${film.slug}` },
    openGraph: {
      type: "video.other",
      title,
      description: film.summary,
      videos: [{ url: watchUrl(film.youtubeId) }],
    },
  };
}

export default async function FilmPage({ params }: PageProps<"/films/[slug]">) {
  const { slug } = await params;
  const film = getFilm(slug);
  if (!film) notFound();

  const related = getRelatedFilms(film);

  // VideoObject structured data, which helps the film show up in Google video results.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: film.titleSi ? `${film.titleEn} | ${film.titleSi}` : film.titleEn,
    description: film.summary,
    thumbnailUrl: [thumbnailUrl(film.youtubeId)],
    uploadDate: film.published,
    duration: toIsoDuration(film.duration),
    embedUrl: `https://www.youtube.com/embed/${film.youtubeId}`,
    contentUrl: watchUrl(film.youtubeId),
    contentLocation: { "@type": "Place", name: film.location.full },
    author: { "@type": "Person", name: "Banuka", url: site.social.youtube },
    publisher: { "@type": "Organization", name: site.name, url: site.url },
  };

  return (
    <article>
      <script
        type="application/ld+json"
        // JSON.stringify output with "<" escaped so it can't close the script tag.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      {/* Cinematic header still */}
      <header className="grain relative isolate flex min-h-[48svh] items-center overflow-hidden bg-night text-white w-full md:aspect-[2.39/1] md:min-h-0 md:max-h-[70vh]">
        {/* Same name as the FilmCard thumbnail, so the card morphs into this header. */}
        <ViewTransition name={`film-${film.slug}`} share="morph" default="none">
          <div className="absolute inset-0">
            <Image
              src={thumbnailUrl(film.youtubeId)}
              alt=""
              fill
              sizes="100vw"
              preload
              className="animate-kenburns object-cover blur-[2px]"
            />
          </div>
        </ViewTransition>
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-night via-night/55 to-night/10" />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
          <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3">
            <BackLink fallbackHref="/films" label="Back" />
            <nav aria-label="Breadcrumb" className="text-sm text-white/70">
              <Link href="/films" className="hover:text-white">Films</Link> <span aria-hidden>/</span> {film.location.name}
            </nav>
          </div>
          <h1 className="hero-fade max-w-4xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">{film.titleEn}</h1>
          {film.titleSi && (
            <p lang="si" className="mt-2 text-lg text-white/80 sm:text-xl">
              {film.titleSi}
            </p>
          )}
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-white/80">
            <li className="flex items-center gap-1.5"><PinIcon className="size-4 text-campfire" />{film.location.full}</li>
            <li className="flex items-center gap-1.5"><ClockIcon className="size-4 text-campfire" />{film.duration}</li>
            <li>{formatDate(film.published)}</li>
          </ul>
          <ShareButton title={film.titleEn} text={`${film.titleEn} by ${site.name}`} className="mt-6" />
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <FilmWatch film={film} />

        <div className="mt-14 grid gap-12 lg:grid-cols-[1fr_320px]">
          <div>
            <h2 data-reveal className="font-display text-3xl font-extrabold tracking-tight">About this trip</h2>
            <p data-reveal className="mt-4 text-lg leading-relaxed">{film.summary}</p>

            {film.highlights.length > 0 && (
              <section className="mt-10">
                <h3 className="font-display text-xl font-bold">Along the way</h3>
                <ol className="mt-4 flex flex-wrap gap-2">
                  {film.highlights.map((h, i) => (
                    <li key={h} data-reveal="zoom" style={{ "--d": `${i * 70}ms` } as React.CSSProperties} className="flex items-center gap-2 rounded-full bg-white px-3.5 py-1.5 text-sm font-semibold shadow-sm ring-1 ring-ink/5">
                      <span className="grid size-5 place-items-center rounded-full bg-campfire text-[10px] font-extrabold text-night">{i + 1}</span>
                      {h}
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <section data-reveal className="mt-10 rounded-2xl border-2 border-dashed border-forest/30 bg-[#eef6e8] p-6">
              <h3 className="flex items-center gap-2 font-display text-xl font-bold text-forest">
                {/* eslint-disable-next-line @next/next/no-img-element -- decorative */}
                <img src="/illustrations/compass.svg" alt="" className="size-7" />
                Field notes
              </h3>
              {film.tips.length > 0 ? (
                <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
                  {film.tips.map((t) => <li key={t}>{t}</li>)}
                </ul>
              ) : (
                <p className="mt-3 text-muted">Practical tips for this trip (access, permits, best season) are coming soon.</p>
              )}
            </section>
          </div>

          {/* Location card */}
          <aside data-reveal="right" className="h-fit rounded-2xl bg-white p-6 shadow-sm ring-1 ring-ink/5">
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative */}
            <img src={`/illustrations/${film.map.landmark}.svg`} alt="" className="mx-auto h-24 w-auto" />
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="font-bold uppercase tracking-wider text-muted">Location</dt>
                <dd className="mt-0.5 text-base font-semibold">{film.location.full}</dd>
              </div>
              <div>
                <dt className="font-bold uppercase tracking-wider text-muted">Region</dt>
                <dd className="mt-0.5 text-base font-semibold">{REGION_LABELS[film.location.region]}</dd>
              </div>
              <div>
                <dt className="font-bold uppercase tracking-wider text-muted">Type</dt>
                <dd className="mt-0.5 text-base font-semibold">{film.categories.map((c) => CATEGORY_LABELS[c]).join(", ")}</dd>
              </div>
            </dl>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${film.location.lat},${film.location.lon}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 block rounded-full border-2 border-night py-2.5 text-center text-sm font-bold hover:bg-night hover:text-white"
            >
              Open in Google Maps
            </a>
            <a
              href={watchUrl(film.youtubeId)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 block rounded-full bg-campfire py-2.5 text-center text-sm font-bold text-night hover:bg-[#ff9d3d]"
            >
              Watch on YouTube
            </a>
          </aside>
        </div>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="bg-mist py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 id="related-heading" className="font-display text-3xl font-extrabold tracking-tight">More trips like this</h2>
            <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((f, i) => (
                <li key={f.slug} data-reveal="pin" style={{ "--d": `${i * 130}ms` } as React.CSSProperties}>
                  <FilmCard film={f} tilt={[-1, 1, -0.5][i]} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </article>
  );
}

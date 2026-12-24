/**
 * Film detail page: /films/<slug>
 * Styled as a journal entry: a stamped photo header, the film as a taped print with
 * lined-paper chapters, the story zig-zagging with two big photos, field notes on a
 * sticky note beside the location's luggage tag, the photo diary, then related films.
 * Every film is prerendered at build time from src/data/films.ts.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FilmCard } from "@/components/film/FilmCard";
import { FilmWatch } from "@/components/film/FilmWatch";
import { PhotoLightbox } from "@/components/film/PhotoLightbox";
import { TripMiniMap } from "@/components/film/TripMiniMap";
import { PhotoDiary, TripPrint, viewerPhotos } from "@/components/film/TripPhotos";
import { ClockIcon, PinIcon } from "@/components/ui/icons";
import { FacebookShare } from "@/components/ui/FacebookShare";
import { ShareButton } from "@/components/ui/ShareButton";
import { BackLink } from "@/components/ui/BackLink";
import { LivingPainting } from "@/components/scenes/LivingPainting";
import { PassportStamp } from "@/components/ui/PassportStamp";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { site } from "@/config/site";
import { CATEGORY_LABELS, REGION_LABELS, formatDate, getAllFilms, getFilm, getRelatedFilms } from "@/lib/films";
import { thumbnailUrl, toIsoDuration, watchUrl } from "@/lib/youtube";
import { illustration, snugMargins } from "@/lib/illustrations";
import { sceneFor } from "@/lib/scenes";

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
      // The film's own YouTube thumbnail, so a shared link looks like a shared video
      images: [{ url: thumbnailUrl(film.youtubeId), width: 1280, height: 720, alt: film.titleEn }],
      videos: [{ url: watchUrl(film.youtubeId) }],
    },
  };
}

export default async function FilmPage({ params }: PageProps<"/films/[slug]">) {
  const { slug } = await params;
  const film = getFilm(slug);
  if (!film) notFound();

  const related = getRelatedFilms(film);
  // The story is split in two blocks that sit beside the two main photos.
  const half = Math.ceil(film.story.length / 2);
  const storyA = film.story.slice(0, half);
  const storyB = film.story.slice(half);
  // Journal entry number: the oldest film is entry 01 (same numbering as the home page stamp).
  const all = getAllFilms();
  const entry = all.length - all.findIndex((f) => f.slug === film.slug);

  // The trip's painting brought to life, if there is a scene for it.
  const living = sceneFor(film.map.landmark);
  const stamp = (id: string, className: string) => (
    <PassportStamp
      id={id}
      ring={`${film.location.name.toUpperCase()} · ${formatDate(film.published).toUpperCase()} ·`}
      label={`ENTRY ${String(entry).padStart(2, "0")}`}
      rough={0.6}
      className={`stamp-thump rotate-12 text-campfire-deep/80 ${className}`}
    />
  );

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

      {/* Header: the title written straight onto the paper */}
      <header className="relative">
        <div className="mx-auto flex w-full max-w-6xl items-center gap-10 px-4 pb-2 pt-10 sm:px-6 lg:pt-14">
          <div className="calm min-w-0 flex-1">
          <div className="mb-5 flex flex-wrap items-center gap-x-4 gap-y-3">
            <BackLink fallbackHref="/films" label="Back" />
            <nav aria-label="Breadcrumb" className="text-sm text-muted">
              <Link href="/films" className="hover:text-ink">Films</Link> <span aria-hidden>/</span> {film.location.name}
            </nav>
          </div>
          <h1 className="hero-fade max-w-4xl font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl">{film.titleEn}</h1>
          {film.titleSi && (
            <p lang="si" className="mt-2 text-lg text-muted sm:text-xl">
              {film.titleSi}
            </p>
          )}
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-ink/75">
            <li className="flex items-center gap-1.5"><PinIcon className="size-4 text-campfire-deep" />{film.location.full}</li>
            <li className="flex items-center gap-1.5"><ClockIcon className="size-4 text-campfire-deep" />{film.duration}</li>
            <li>{formatDate(film.published)}</li>
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <ShareButton title={film.titleEn} text={`${film.titleEn} by ${site.name}`} />
            <FacebookShare path={`/films/${film.slug}`} />
          </div>
          </div>
          {/* Passport stamp for the day this entry was filmed */}
          {stamp("film", `hidden w-40 shrink-0 md:block lg:w-48 ${living ? "lg:hidden" : ""}`)}
          {/* Desktop: the living painting takes the stamp's place; the stamp goes on the chapters card */}
          {living && (
            <LivingPainting scene={living} className="hidden w-[400px] shrink-0 lg:block" />
          )}
        </div>
      </header>

      <PhotoLightbox photos={viewerPhotos(film)} title={film.titleEn}>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <FilmWatch film={film} stamp={living && stamp("chapters", "pointer-events-none absolute -right-4 -top-6 z-10 hidden w-32 lg:block")} />

        {/* Phones and tablets: the trip's painting opens the story (on desktop it's on the luggage tag) */}
        {living ? (
          <LivingPainting scene={living} style={snugMargins(film.map.landmark, 256, 56, 14)} className="mx-auto w-full max-w-64 lg:hidden" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element -- decorative
          <img src={illustration(film.map.landmark)} alt="" width={512} height={512} loading="lazy" data-reveal="zoom" style={snugMargins(film.map.landmark, 256, 56, 14)} className="mx-auto aspect-square w-full max-w-64 lg:hidden" />
        )}

        {/* The story zig-zags with the two main photos:
            text | photo 1, then photo 2 | more text (on phones: text, photo, text, photo). */}
        <div className="grid items-start lg:mt-[100px] gap-x-14 gap-y-10 lg:grid-cols-[1fr_440px] xl:grid-cols-[1fr_480px]">
          <div>
            <SectionHeading kicker="The story" title="About this trip" />
            <div data-reveal className="calm mt-5 max-w-2xl space-y-4 text-lg leading-relaxed">
              {storyA.map((para) => (
                <p key={para}>{para}</p>
              ))}
            </div>
          </div>
          <TripPrint film={film} index={0} tilt="2.5deg" tapeSide="right" className="mx-auto w-full max-w-xl lg:mt-6" />
        </div>

        <div className="mt-14 grid items-start gap-x-14 gap-y-10 lg:mt-16 lg:grid-cols-[440px_1fr] xl:grid-cols-[480px_1fr]">
          {(storyB.length > 0 || film.storySi) && (
            <div data-reveal className="calm max-w-2xl space-y-4 text-lg leading-relaxed lg:order-last lg:pt-6">
              {storyB.map((para) => (
                <p key={para}>{para}</p>
              ))}
              {film.storySi && (
                <p lang="si" className="border-l-2 border-campfire/50 pl-4 text-base text-muted">
                  {film.storySi}
                </p>
              )}
            </div>
          )}
          <TripPrint film={film} index={1} tilt="-2.5deg" tapeSide="left" className="mx-auto w-full max-w-xl lg:mt-6" />
        </div>

        {/* Field notes, then "you are here". Desktop only: the trip's luggage tag in its own column beside them. */}
        <div className="mt-20 grid items-start gap-14 lg:grid-cols-[1fr_320px] lg:grid-rows-[auto_1fr] lg:gap-y-0">
          {/* Field notes on a taped sticky note */}
          <section data-reveal className="sticky-note relative -rotate-[0.6deg] p-7 pt-9 sm:p-10 sm:pt-11">
            <span aria-hidden className="tape tape-leaf -top-3 left-1/2 -translate-x-1/2 -rotate-3" />
            <h3 className="flex items-center gap-3 font-hand text-4xl font-bold text-forest sm:text-5xl">
              {/* eslint-disable-next-line @next/next/no-img-element -- decorative */}
              <img src={illustration("compass")} alt="" className="size-10 sm:size-12" />
              Field notes
            </h3>
            {film.tips.length > 0 ? (
              <ul className="mt-5 list-disc space-y-3 pl-6 text-lg leading-relaxed marker:text-forest">
                {film.tips.map((t) => <li key={t}>{t}</li>)}
              </ul>
            ) : (
              <p className="mt-4 text-lg leading-relaxed text-ink/75">Practical tips for this trip (access, permits, best season) are coming soon.</p>
            )}
          </section>

          {/* Location as a luggage tag tied on with twine */}
          <aside data-reveal="right" aria-label="Trip details" className="relative hidden h-fit pt-10 lg:col-start-2 lg:block lg:row-span-2 lg:row-start-1 lg:mt-2">
            <div className="paper stitched rotate-1 rounded-2xl px-6 pb-6 pt-9">
              <span aria-hidden className="absolute left-1/2 top-3.5 size-4 -translate-x-1/2 rounded-full bg-paper shadow-[inset_0_1px_2px_rgba(12,54,70,.35)] ring-2 ring-[#b98a4e]/60" />
              {/* Twine: two strands come up out of the punched hole and meet in a knot. Inside the
                  tag so it tilts with it; the strands end at the hole's centre (top-3.5 + 8px). */}
              <svg aria-hidden viewBox="0 0 60 64" className="absolute left-1/2 -top-10 z-10 h-16 w-15 -translate-x-1/2 text-[#b98a4e]">
                <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M27 62C25 46 24 28 29 15" />
                  <path d="M33 62C35 46 35 28 31 15" />
                  <path d="M29 14c-5 1-9 6-10 14" />
                  <path d="M31 14c5 0 9 5 11 12" />
                </g>
                <circle cx="30" cy="14" r="3.2" fill="currentColor" />
              </svg>
              {/* A living painting is already at the top of the page, so the tag doesn't repeat it */}
              {!living && (
                // eslint-disable-next-line @next/next/no-img-element -- decorative
                <img src={illustration(film.map.landmark)} alt="" loading="lazy" className="mx-auto -mt-2 -mb-3 aspect-square w-full max-w-64" />
              )}
              <dl className={`text-sm ${living ? "mt-1" : "mt-5"}`}>
                {[
                  ["Where", film.location.full],
                  ["Region", REGION_LABELS[film.location.region]],
                  ["Trip type", film.categories.map((c) => CATEGORY_LABELS[c]).join(", ")],
                ].map(([k, v]) => (
                  <div key={k} className="flex items-baseline justify-between gap-4 border-b border-dashed border-ink/15 py-2.5 last:border-0">
                    <dt className="shrink-0 font-hand text-xl text-campfire-deep">{k}</dt>
                    <dd className="text-right font-semibold">{v}</dd>
                  </div>
                ))}
              </dl>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${film.location.lat},${film.location.lon}`}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 block rounded-full border-2 border-night py-2.5 text-center text-sm font-bold transition hover:bg-night hover:text-white"
              >
                Open in Google Maps
              </a>
              <a
                href={watchUrl(film.youtubeId)}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 block rounded-full bg-campfire py-2.5 text-center text-sm font-bold text-night transition hover:bg-[#ff9d3d]"
              >
                Watch on YouTube
              </a>
            </div>
          </aside>

          {/* "You are here": where this trip is on the island */}
          <TripMiniMap film={film} others={all.filter((f) => f.slug !== film.slug)} />
        </div>
      </div>

      {/* Every other photo: the scrapbook wall */}
      <PhotoDiary film={film} />
      </PhotoLightbox>

      {related.length > 0 && (
        <section aria-labelledby="related-heading" className="pb-20 pt-8">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <SectionHeading id="related-heading" kicker="Keep wandering" title="More trips like this" />
            <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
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

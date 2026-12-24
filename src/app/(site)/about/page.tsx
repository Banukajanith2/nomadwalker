/**
 * About page, laid out as journal pages: a taped portrait with the intro,
 * ticket stubs with the numbers, why the hill country (a sticky note beside a
 * print), how a trip goes (a dotted route of six stops), the kit I carry (a
 * packing list on lined paper) and a sign-off.
 *
 * Words live in src/data/about.ts; the numbers come from the films data.
 */
import { LivingPainting } from "@/components/scenes/LivingPainting";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { SubscribeButton } from "@/components/layout/SiteHeader";
import { Doodle } from "@/components/ui/Doodle";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { site } from "@/config/site";
import { about } from "@/data/about";
import { getSettings } from "@/data/settings";
import { getAllFilms, getUsedRegions } from "@/lib/films";
import { shortCount } from "@/lib/labels";
import { toSeconds } from "@/lib/youtube";

export const metadata: Metadata = {
  title: "About",
  description:
    "The story behind Nomad Walker, by Banuka Janith: slow, cinematic camping, hiking and travel films from all over Sri Lanka, most often its hill country.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  const films = getAllFilms();
  const hours = films.reduce((sum, f) => sum + toSeconds(f.duration), 0) / 3600;
  const stats = [
    { value: String(films.length), label: "films so far" },
    { value: hours.toFixed(1), label: "hours of trail" },
    { value: String(new Set(films.map((f) => f.location.name)).size), label: "places filmed" },
    { value: String(getUsedRegions().length), label: "regions explored" },
  ];
  const community = getSettings().facebookCommunity;
  if (community) {
    stats.push({ value: shortCount(community), label: "Facebook community" });
  }

  return (
    <div className="relative">
      {/* ---------------------------------------------------------------- */}
      {/* Intro: portrait print + the story                                */}
      {/* ---------------------------------------------------------------- */}
      <section className="mx-auto grid max-w-6xl items-center gap-14 px-4 pb-16 pt-12 sm:px-6 md:grid-cols-[5fr_6fr] md:gap-16 lg:pt-16">
        {/* Portrait in the owner's kraft photo frame (items/frame4, with its own tape).
            The photo sits behind the frame's see-through window: insets measured from the PNG. */}
        <div className="relative mx-auto w-full max-w-xs sm:max-w-sm">
          <figure className="diary-drop relative aspect-[666/1100] drop-shadow-[0_18px_22px_rgba(12,54,70,.35)] [--r:-2deg]">
            <div className="absolute bottom-[17.6%] left-[7.4%] right-[7.3%] top-[12.8%] overflow-hidden bg-ocean/30">
              <Image
                src={about.portrait.src}
                alt={about.portrait.alt}
                fill
                preload
                sizes="(min-width: 768px) 42vw, 90vw"
                className="object-cover"
              />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative frame over the photo */}
            <img src="/items/frame4-lg.webp" alt="" aria-hidden className="pointer-events-none absolute inset-0 size-full" />
            <figcaption className="absolute inset-x-0 bottom-[5%] text-center font-hand text-3xl text-[#fdf6e6] [text-shadow:0_1px_2px_rgba(0,0,0,.35)]">
              {about.portrait.caption}
            </figcaption>
          </figure>
          {/* A star sticker on the print's corner (owner's scrapbook item) */}
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative sticker */}
          <img
            src="/items/star.webp"
            alt=""
            aria-hidden
            className="stamp-thump pointer-events-none absolute -bottom-8 -right-2 w-20 rotate-12 drop-shadow-md sm:-bottom-6 sm:-right-7 sm:w-28"
          />
        </div>

        <div className="calm">
          <p className="hero-write font-hand text-3xl text-campfire-deep">Hello, I&apos;m Banuka</p>
          <h1 className="hero-fade mt-1 font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl">
            The one behind the lens
          </h1>
          <div className="hero-fade mt-6 space-y-4 text-lg leading-relaxed text-ink/85 [animation-delay:.25s]">
            {about.story.map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>
          <p lang="si" className="mt-5 border-l-2 border-campfire/50 pl-4 text-muted">
            {site.taglineSi}
          </p>
          <div className="relative mt-6 flex items-center justify-between gap-4 sm:mb-10">
            <p className="font-hand text-2xl leading-snug text-ink/80">
              See you on the trail,
              <br />
              <span className="text-3xl text-ink">{site.name}</span>
            </p>
            <div className="hero-fade w-[137px] shrink-0 [animation-delay:.5s] sm:absolute sm:-bottom-[7.5rem] sm:right-14 sm:w-[183px]">
              <LivingPainting scene="arms" />
            </div>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* The numbers, as ticket stubs                                     */}
      {/* ---------------------------------------------------------------- */}
      <section aria-label="The journal so far" className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <ul className={`grid grid-cols-2 gap-4 sm:gap-6 ${stats.length > 4 ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
          {stats.map((s, i) => (
            <li
              key={s.label}
              data-reveal="pin"
              style={{ "--d": `${i * 90}ms`, rotate: `${[-1.5, 1, -0.8, 1.6, -1][i]}deg` } as React.CSSProperties}
              className="paper stitched flex flex-col items-center rounded-xl px-4 py-6 text-center max-lg:last:odd:col-span-2"
            >
              <span className="font-display text-5xl font-extrabold tracking-tight text-campfire-deep sm:text-6xl">{s.value}</span>
              <span className="mt-2 w-full border-t-2 border-dashed border-ink/15 pt-2 font-hand text-2xl text-ink/75">
                {s.label}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Why the hill country: sticky note beside a taped print           */}
      {/* ---------------------------------------------------------------- */}
      <section aria-labelledby="hills-heading" className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <Doodle name="compass" className="right-10 top-10 hidden w-20 lg:block" />
        <SectionHeading id="hills-heading" kicker="Where I end up most" title="Why the hill country" />
        <div className="mt-10 grid items-center gap-12 md:grid-cols-2 md:items-start md:gap-14">
          <div>
          <div className="sticky-note relative -rotate-[0.8deg] p-7 pt-9 sm:p-10 sm:pt-11 md:px-8 md:pb-7 md:pt-9" data-reveal>
            <span aria-hidden className="tape tape-leaf -top-3 left-1/2 -translate-x-1/2 -rotate-3" />
            <p className="font-hand text-3xl text-forest sm:text-4xl">What keeps me going back</p>
            <ul className="mt-5 list-disc space-y-3 pl-6 text-lg marker:text-forest md:mt-4 md:space-y-2 md:text-base">
              {about.whyHills.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </div>
          <div data-reveal="pin" className="mx-auto mt-10 hidden w-[199px] md:-mb-[92px] md:block">
            <LivingPainting scene="shoulders" />
          </div>
          </div>
          <figure data-reveal="right" className="relative rotate-[1.5deg] bg-white p-2.5 pb-12 shadow-[0_18px_40px_-18px_rgba(12,54,70,.55)] sm:p-3 sm:pb-14">
            <span aria-hidden className="tape tape-ocean -top-4 left-1/2 -translate-x-1/2 rotate-[8deg]" />
            <div className="relative aspect-[4/3] overflow-hidden bg-ocean/30">
              <Image
                src="/photos/hero/highland-walker.png"
                alt="A walker on a ridge above the clouds in Sri Lanka's hill country"
                fill
                sizes="(min-width: 768px) 45vw, 90vw"
                className="object-cover object-[66%_60%]"
              />
            </div>
            <figcaption className="absolute inset-x-0 bottom-3 text-center font-hand text-2xl text-ink/75 sm:bottom-4">
              out in the highlands…
            </figcaption>
          </figure>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* How a trip goes: six stops on a dotted route                     */}
      {/* ---------------------------------------------------------------- */}
      <section aria-labelledby="trip-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 md:pt-[57px]">
        <SectionHeading id="trip-heading" kicker="Most of my films go like this" title="A typical trip" />
        <ol className="relative mt-12 flex flex-wrap justify-center gap-y-10">
          {/* The dotted trail joining the stops (one row on desktop). Flex-wrap + centring keeps an odd last stop centred on phones. */}
          <span
            aria-hidden
            className="absolute inset-x-[10%] top-10 hidden border-t-[3px] border-dotted border-campfire/70 lg:block"
          />
          {about.trip.map((step, i) => (
            <li
              key={step.title}
              data-reveal="pin"
              style={{ "--d": `${i * 110}ms` } as React.CSSProperties}
              className="relative flex w-1/2 flex-col items-center px-2 text-center sm:w-1/3 lg:w-1/5 lg:px-3"
            >
              <span className="relative grid size-20 place-items-center rounded-full bg-ocean shadow-[0_10px_20px_-10px_rgba(12,54,70,.6)] ring-4 ring-white">
                {/* eslint-disable-next-line @next/next/no-img-element -- decorative SVG */}
                <img src={`/illustrations/icons/${step.icon}.svg`} alt="" className="size-12" />
                <span className="absolute -right-1 -top-1 grid size-7 place-items-center rounded-full bg-night text-xs font-extrabold text-white">
                  {i + 1}
                </span>
              </span>
              <h3 className="mt-4 font-display text-lg font-bold leading-tight">{step.title}</h3>
              <p className="mt-1 text-sm leading-snug text-muted">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Kit: a packing list on lined paper                               */}
      {/* ---------------------------------------------------------------- */}
      <section aria-labelledby="gear-heading" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="grid items-start gap-10 md:grid-cols-[2fr_3fr] md:gap-14 lg:grid-cols-[2fr_1.2fr_2.6fr] lg:gap-8">
          <div>
            <SectionHeading id="gear-heading" kicker="In my pack" title="What I film with" />
            <p data-reveal className="calm mt-4 max-w-sm text-lg leading-relaxed text-muted">
              Everything is shot in 4K and colour graded by me. A full list of my camping gear is coming soon.
            </p>
          </div>
          <div data-reveal="pin" className="-mt-2 w-[132px] sm:w-[153px] md:col-start-1 md:row-start-2 lg:col-start-2 lg:row-start-1 lg:mx-auto lg:mt-0 lg:w-[183px] lg:self-center">
            <LivingPainting scene="camera" />
          </div>
          <div data-reveal="right" className="paper stitched relative min-w-0 md:col-start-2 md:row-start-1 md:row-span-2 lg:col-start-3 lg:row-span-1 rotate-[0.6deg] rounded-xl px-5 pb-6 pt-5">
            <span aria-hidden className="tape tape-yellow -top-3 left-1/2 z-10 -translate-x-1/2 rotate-2" />
            <p className="pl-[2.6rem] font-hand text-2xl text-campfire-deep">packing list</p>
            <ul className="lined -mx-3 mt-2" style={{ "--line": "3.5rem" } as React.CSSProperties}>
              {about.gear.map((g) => (
                <li key={g.name} className="flex h-(--line) items-center">
                  <span className="grid w-(--margin) shrink-0 place-items-center text-campfire-deep">
                    <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 12.5l5 5L20 6.5" />
                    </svg>
                  </span>
                  <span className="min-w-0 pl-3">
                    <span className="block truncate font-display font-bold leading-tight">{g.name}</span>
                    <span className="block truncate text-sm text-muted">
                      {g.kind} <span className="font-hand text-lg text-ink/60">· {g.note}</span>
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Sign-off                                                         */}
      {/* ---------------------------------------------------------------- */}
      <section className="mx-auto flex max-w-6xl flex-col items-center px-4 pb-24 pt-10 text-center sm:px-6 md:pt-[84px] lg:flex-row lg:items-start lg:justify-center lg:gap-20">
        <div data-reveal="pin" className="mb-6 w-[151px] shrink-0 sm:w-[176px] lg:mb-0 lg:mt-4 lg:w-[201px]">
          <LivingPainting scene="piggyback">
            <span aria-hidden className="foot-shadow" />
          </LivingPainting>
        </div>
        <div className="min-w-0">
        <SectionHeading kicker="Pack light" title="Come along on the next one" />
        <div data-reveal className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <SubscribeButton variant="ticket" className="px-1 text-base" />
          <Link href="/films" className="rounded-full border-2 border-night px-6 py-2.5 font-bold transition hover:bg-night hover:text-white">
            Watch the films
          </Link>
        </div>
        <p data-reveal className="mt-6 text-muted">
          Want to work together?{" "}
          <Link href="/contact" className="font-semibold text-ink underline decoration-campfire decoration-2 underline-offset-4 hover:text-campfire-deep">
            Write to me
          </Link>
        </p>
        </div>
      </section>
    </div>
  );
}

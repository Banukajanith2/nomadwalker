/**
 * Home page:
 * hero → featured film → latest films → journey map → places strip → about → subscribe.
 *
 * Everything after the hero sits on the map-paper background with a dotted
 * route (ScrollRoute) that draws itself as you scroll. Blocks animate in via
 * data-reveal (see ScrollReveal + globals.css).
 */
import { HeadlightBeam } from "@/components/home/HeadlightBeam";
import { LivingPainting } from "@/components/scenes/LivingPainting";
import Image from "next/image";
import Link from "next/link";
import { FilmCard } from "@/components/film/FilmCard";
import { CardGrass } from "@/components/home/CardGrass";
import { FacebookNote } from "@/components/home/FacebookNote";
import { FeaturedFilm } from "@/components/home/FeaturedFilm";
import { Hero } from "@/components/home/Hero";
import { LocationStrip } from "@/components/home/LocationStrip";
import { SubscribeButton } from "@/components/layout/SiteHeader";
import { JourneyMap } from "@/components/map/JourneyMap";
import { PlantedPatch, Scenery } from "@/components/motion/Scenery";
import { ScrollRoute } from "@/components/motion/ScrollRoute";
import { ShoreWaves } from "@/components/home/ShoreWaves";
import { ArrowIcon } from "@/components/ui/icons";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { site } from "@/config/site";
import { getAllFilms, getFeaturedFilm, getJourneyOrder } from "@/lib/films";

const TILTS = [-1.5, 1, -0.5];
const d = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export default function HomePage() {
  const all = getAllFilms();
  const featured = getFeaturedFilm();
  const latest = all.filter((f) => f.slug !== featured.slug).slice(0, 3);

  return (
    <>
      <Hero latest={all[0]} />

      <div className="relative isolate overflow-x-clip">
        <ScrollRoute />
        {/* Grass and rocks: placed by hand on laptops and up (the PlantedPatch lines below), automatic on phones and tablets.
            "right-full" / "left-full" stand in the margin beside the content, so they need a wide screen (1440px, the `margins` breakpoint). */}
        <Scenery />

        {/* Featured film */}
        <section aria-labelledby="featured-heading" className="relative mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:pb-28 lg:pt-64">
          {/* The bike's row: grass behind it, rocks ahead, on the same ground as the wheels */}
          <PlantedPatch name="grass-clover" className="right-[calc(87%+14px)] top-[127px] w-[clamp(92px,9vw,130px)]" />
          <PlantedPatch name="rocks-stack" className="right-[calc(50%-43vw)] top-[95px] w-32" />
          <div data-reveal="ride" className="absolute left-[13%] -top-2 hidden lg:block">
            <LivingPainting scene="ride" className="w-[246px]">
              <HeadlightBeam />
            </LivingPainting>
          </div>
          <h2 id="featured-heading" className="sr-only">Featured film</h2>
          <FeaturedFilm film={featured} />
        </section>

        {/* Latest films */}
        <section aria-labelledby="latest-heading" className="relative mx-auto max-w-6xl px-4 pb-12 sm:px-6">
          <PlantedPatch name="trail-sign" className="left-[355px] -top-[29px] w-[102px]" />
          <PlantedPatch name="rocks-low" wide flip className="right-full top-[407px] mr-[30px] w-[155px]" />
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="relative">
              <SectionHeading id="latest-heading" kicker="Fresh from the trail" title="Latest films" titleSi="අලුත්ම ගමන්" />
                          </div>
                        <div className="relative">
              {/* hike3 walks toward "All films", clear of the link */}
              <div data-reveal="zoom" className="absolute -bottom-3 right-full mr-6 hidden w-[147px] lg:block">
                <LivingPainting scene="walk" />
              </div>
              <Link href="/films" data-reveal="left" className="group inline-flex items-center gap-2 font-bold text-ocean-deep hover:text-night">
                All films <ArrowIcon className="size-5 transition group-hover:translate-x-1.5" />
              </Link>
            </div>
          </div>
          <ul className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {latest.map((film, i) => (
              <li key={film.slug} data-reveal="pin" style={d(i * 140)}>
                <FilmCard film={film} tilt={TILTS[i]} />
              </li>
            ))}
          </ul>
        </section>

        {/* Shoreline: the paper meets the sea */}
        <ShoreWaves />

        {/* Journey map */}
        <section id="map" data-no-scenery aria-label="Journey map" className="relative scroll-mt-16 overflow-hidden bg-ocean ocean-bg pb-72 pt-20 sm:pb-76 lg:pt-24">
          {/* soft light moving through the water */}
          <div aria-hidden className="absolute inset-y-0 -left-1/2 w-[200%] animate-[drift_40s_ease-in-out_infinite_alternate] bg-[radial-gradient(closest-side,rgba(255,255,255,.2),transparent)] [mask-image:linear-gradient(to_bottom,transparent,#000_240px)]" />
          <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
            <JourneyMap
              films={getJourneyOrder()}
              heading={
                <SectionHeading
                  light
                  kicker="Every film is a stop on the route"
                  title="The Walker's Map of Sri Lanka"
                  titleSi="ගමන් සිතියම"
                  className="max-w-2xl"
                />
              }
            />
          </div>
        </section>

        {/* Places strip */}
        <section data-no-scenery aria-label="Places">
          <LocationStrip films={all} />
        </section>

        {/* About teaser */}
        <section aria-labelledby="about-heading" className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 py-24 sm:px-6 md:grid-cols-[minmax(0,380px)_1fr] lg:gap-20">
          <PlantedPatch name="rocks-stack" wide className="right-full top-1 mr-6 w-[119px]" />
          <PlantedPatch name="grass-clover" wide className="-right-24 top-[515px] w-[102px]" />
                    <div data-reveal="pin" className="relative mx-auto w-full max-w-sm">
            <div className="relative rotate-2 bg-white p-3 pb-12 shadow-[0_20px_45px_-20px_rgba(12,54,70,.5)] transition duration-500 hover:rotate-0 hover:scale-[1.02]">
              <span aria-hidden className="absolute -top-3 left-8 h-6 w-24 -rotate-6 bg-sand/90 shadow-sm" />
              <div className="relative aspect-square overflow-hidden">
                <Image src="/brand/channel-dp.png" alt="Banuka, the creator of Nomad Walker, looking out over the hills" fill sizes="380px" className="object-cover" />
              </div>
              <p className="absolute bottom-3 left-0 right-0 text-center font-hand text-2xl text-muted">the wanderer</p>
            </div>
          </div>
          <div>
            <SectionHeading id="about-heading" kicker="Hi, I'm Banuka" title="Slow trips around Sri Lanka" />
            <div className="calm mt-6 max-w-2xl space-y-4 text-lg leading-relaxed">
              <p data-reveal style={d(150)}>
                Most of my trips head into Sri Lanka&apos;s hill country, where I pitch my tent in the fog and film the slow, quiet
                moments: cold mornings, campfire tea, the mist lifting off the peaks at sunrise. Other times it&apos;s down to Galle,
                over to Trinco or wherever else the road goes.
              </p>
            </div>
            {/* The second paragraph + link sit beside bike1 (standing by the bike), which has a column of its own; stacked on phones */}
            <div className="mt-4 flex max-w-2xl flex-col gap-6 sm:flex-row sm:items-start lg:gap-8">
              <div className="min-w-0 flex-1">
                <p data-reveal style={d(250)} className="calm text-lg leading-relaxed">
                  No rush, no shouting. Just long, colour-graded films that make you feel like you were there. Most trips my
                  girlfriend comes along and helps me film, and sometimes friends join too.
                </p>
                <a
                  href={site.social.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-reveal
                  style={d(350)}
                  className="group mt-8 inline-flex items-center gap-2 font-bold text-ocean-deep hover:text-night"
                >
                  Visit the channel <ArrowIcon className="size-5 transition group-hover:translate-x-1.5" />
                </a>
              </div>
              <div data-reveal="zoom" style={d(300)} className="pointer-events-none w-[204px] shrink-0 self-center sm:mr-4 sm:w-[241px] sm:self-start lg:mr-8">
                <LivingPainting scene="hello" />
              </div>
            </div>
          </div>
        </section>

        {/* Subscribe */}
        <section aria-labelledby="subscribe-heading" className="relative px-4 pb-24 sm:px-6">
          <PlantedPatch name="rocks-low" wide className="left-[1.7%] top-[236px] w-[150px]" />
          <PlantedPatch name="grass-wild" className="-right-3 top-[312px] w-[127px]" />
          <div data-no-scenery data-reveal="zoom" className="relative mx-auto max-w-5xl overflow-hidden rounded-3xl bg-forest px-6 py-14 text-center text-white sm:px-12">
            {/* a few tufts of grass, never behind the words, and faint trails */}
            <CardGrass />
            <div aria-hidden className="absolute inset-0 bg-[url('/textures/trails.svg')] bg-size-[900px_auto] opacity-40 invert" />
            <div className="absolute bottom-1 left-1 w-24 -scale-x-100 sm:bottom-3 sm:left-3 sm:w-32 lg:w-44">
              <LivingPainting scene="rock" />
            </div>
            <p data-reveal="write" className="relative font-hand text-2xl text-campfire"><span className="write">Join the journey</span></p>
            <h2 id="subscribe-heading" data-reveal style={d(120)} className="relative mx-auto max-w-2xl font-display text-3xl font-extrabold tracking-tight sm:text-5xl">
              Never miss the next trip
            </h2>
            <p lang="si" data-reveal style={d(220)} className="relative mt-2 text-white/75">ගමනට එක්වන්න</p>
            <div data-reveal style={d(320)} className="relative mt-8 flex justify-center">
              <SubscribeButton className="glow-pulse px-7 py-3.5 text-base" />
            </div>
          </div>
          <FacebookNote />
        </section>
      </div>
    </>
  );
}

/**
 * The Trail Shop (/store). Until "Open the shop" is switched on in the admin
 * (Site settings), it's hidden from the nav, left out of the sitemap and noindex.
 *
 * - Hero: the merch pegged on a swinging washing line, an "opening soon" stamp.
 *   (The only waitlist button is at the bottom, owner.)
 * - The drops: product cards (src/data/products.ts) with colour swatches.
 * - Your trail, on your wall: a live custom wall-map maker.
 * - Three sticky-note promises and a waitlist sign-off.
 * The waitlist signs up to Kit (WaitlistForm); orders go out by email (BagDrawer).
 */
import type { Metadata } from "next";
import { Clothesline } from "@/components/store/Clothesline";
import { MapPosterMaker } from "@/components/store/MapPosterMaker";
import { ProductCard } from "@/components/store/ProductCard";
import { WaitlistForm } from "@/components/store/WaitlistForm";
import { PassportStamp } from "@/components/ui/PassportStamp";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { products, store } from "@/data/products";
import { getSettings } from "@/data/settings";
import { getAllFilms } from "@/lib/films";
import { GEO_BOX, MAP_H, MAP_W, hillsPath, islandPath } from "@/lib/geo";
import { storeStills } from "@/lib/store";

export const metadata: Metadata = {
  title: "Store",
  description: "The Nomad Walker Trail Shop: tees, hoodies, caps and custom Sri Lanka wall maps, drawn from the trips. Opening soon.",
  alternates: { canonical: "/store" },
  robots: getSettings().shopOpen ? undefined : { index: false, follow: false },
};

const TINTS = ["#e6f1f4", "#f5e8cc", "#e2eed6"];
const TILTS = [-1.2, 0.9, -0.6, 1.1, -0.9, 0.7];

export default function StorePage() {
  const films = getAllFilms();
  const stills = storeStills();
  const trips = films
    .slice()
    .reverse() // oldest first, so the trail follows the order I made them
    .map((f) => ({ slug: f.slug, name: f.location.name, lat: f.location.lat, lon: f.location.lon }));

  return (
    <div className="relative">
      {/* ---------------------------------------------------------------- */}
      {/* Hero: the washing line                                           */}
      {/* ---------------------------------------------------------------- */}
      <section className="mx-auto max-w-6xl px-4 pt-24 sm:px-6 sm:pt-12 lg:pt-16">
        <header className="calm relative mx-auto max-w-2xl text-center">
          <p className="hero-write font-hand text-3xl text-campfire-deep">{store.kicker}</p>
          <h1 className="hero-fade mt-1 font-display text-6xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl">{store.title}</h1>
          <p className="hero-fade mx-auto mt-5 max-w-xl text-lg leading-relaxed text-ink/80 [animation-delay:.25s]">{store.intro}</p>
          <PassportStamp
            id="store"
            ring="THE TRAIL SHOP · NOMAD WALKER ·"
            label="OPENING SOON"
            rough={0.7}
            className="stamp-thump pointer-events-none absolute -top-[5.5rem] left-0 w-24 -rotate-[10deg] sm:left-auto sm:rotate-[14deg] text-campfire-deep/85 sm:-right-24 sm:-top-6 sm:w-36 [--d:1.1s]"
          />
        </header>

        <div className="mt-10 sm:mt-14">
          <Clothesline />
        </div>

      </section>

      {/* ---------------------------------------------------------------- */}
      {/* The drops                                                        */}
      {/* ---------------------------------------------------------------- */}
      <section aria-labelledby="drops" className="mx-auto mt-16 sm:mt-20 max-w-6xl px-4 sm:px-6">
        <SectionHeading id="drops" kicker="Pegged on the line" title="The first drops" className="text-center" />
        <div className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p, i) => (
            <ProductCard key={p.slug} product={p} stills={stills} tint={TINTS[i % TINTS.length]} tilt={TILTS[i % TILTS.length]} delay={(i % 3) * 120} />
          ))}
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Custom wall map                                                  */}
      {/* ---------------------------------------------------------------- */}
      <section aria-labelledby="wall-map" className="mx-auto mt-32 max-w-6xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <SectionHeading id="wall-map" kicker="Made to order" title="Your trail, on your wall" />
          <p data-reveal className="calm mt-4 text-lg leading-relaxed text-ink/80">
            A map of Sri Lanka with the places that matter to you: your trips, your hometown, the beach where it all started.
            Try it below and send it to me when it looks right.
          </p>
        </div>
        <div className="mt-14">
          <MapPosterMaker islandPath={islandPath} hillsPath={hillsPath} mapW={MAP_W} mapH={MAP_H} geo={GEO_BOX} trips={trips} />
        </div>
      </section>

      {/* ---------------------------------------------------------------- */}
      {/* Promises + waitlist                                              */}
      {/* ---------------------------------------------------------------- */}
      <section aria-label="How the shop will work" className="mx-auto mt-32 max-w-5xl px-4 sm:px-6">
        <ul className="grid gap-8 sm:grid-cols-3">
          {store.notes.map((n, i) => (
            <li
              key={n.title}
              data-reveal="pin"
              style={{ "--d": `${i * 120}ms`, rotate: `${[-2, 1.5, -1][i]}deg` } as React.CSSProperties}
              className="sticky-note relative px-6 pb-7 pt-8"
            >
              <span aria-hidden className={`tape ${["tape-yellow", "tape-dots", "tape-kraft"][i]} -top-3 left-1/2 w-24 -translate-x-1/2 ${["-rotate-3", "rotate-[8deg]", "rotate-2"][i]}`} />
              <h3 className="font-hand text-3xl leading-tight text-ink">{n.title}</h3>
              <p className="mt-2 leading-relaxed text-ink/80">{n.text}</p>
            </li>
          ))}
        </ul>

        <div className="mb-24 mt-24 flex justify-center lg:items-center lg:justify-start lg:gap-32">
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative painting */}
        <img src="/people/couple3.webp" alt="" aria-hidden data-reveal="pin" className="hidden h-[340px] w-auto max-w-none shrink-0 lg:block" />
        <div className="calm w-full max-w-xl text-center">
          <p className="font-hand text-3xl text-campfire-deep">Want first pick?</p>
          <h2 className="mt-1 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Get on the list</h2>
          <p className="mt-4 text-lg leading-relaxed text-ink/80">
            The first batches will be small. Leave your email and I&apos;ll tell you before anyone else when they&apos;re ready.
          </p>
          <WaitlistForm />
        </div>
        </div>
      </section>
    </div>
  );
}

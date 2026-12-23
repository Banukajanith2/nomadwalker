/**
 * /map: every trip as a photo pin on a real map of Sri Lanka. Clicking a pin zooms in
 * on its area and opens the trip, with directions. See components/map/FullMap.tsx.
 */
import { site } from "@/config/site";
import type { Metadata } from "next";
import { FullMap, type FullMapTrip } from "@/components/map/FullMap";
import { REGION_LABELS, formatDate, getAllFilms } from "@/lib/films";
import { thumbnailUrl, toSeconds } from "@/lib/youtube";

/** "38:14" → "38 min film", "1:05:20" → "1 h 5 min film". */
function filmLength(time: string) {
  const min = Math.round(toSeconds(time) / 60);
  return `${min >= 60 ? `${Math.floor(min / 60)} h ${min % 60} min` : `${min} min`} film`;
}

export const metadata: Metadata = {
  title: "The full map",
  description: "Every Nomad Walker trip on one map of Sri Lanka: open a place to see the film, where it is, and how to get there.",
  alternates: { canonical: "/map" },
  // Repeats the root layout's shared fields: a page's openGraph replaces them
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_LK",
    images: [{ url: "/share/map.jpg", width: 1200, height: 630, alt: "Every Nomad Walker trip on one map of Sri Lanka" }],
  },
};

export default function MapPage() {
  const trips: FullMapTrip[] = getAllFilms().map((f) => ({
    slug: f.slug,
    title: f.titleEn,
    titleSi: f.titleSi,
    place: f.location.name,
    placeFull: f.location.full,
    region: REGION_LABELS[f.location.region],
    date: formatDate(f.published),
    duration: filmLength(f.duration),
    summary: f.summary,
    image: f.mainPhotos[0]?.src ?? thumbnailUrl(f.youtubeId, "maxresdefault"),
    lat: f.location.lat,
    lon: f.location.lon,
  }));

  return (
    <>
      <header className="mx-auto max-w-6xl px-4 pb-10 pt-10 text-center sm:px-6 sm:pb-12 sm:pt-12">
        {/* Text + pin are one centred group; the pin sits beside the text, centred on it vertically */}
        <div className="inline-flex items-center gap-3 sm:gap-10">
          <div className="calm">
            <p className="font-hand text-2xl text-campfire-deep sm:text-3xl">Every trip, on one map</p>
            <h1 className="mt-1 font-display text-4xl font-extrabold leading-tight sm:text-6xl">The full map</h1>
            <p className="mt-2 text-base text-muted sm:text-lg">
              {trips.length} {trips.length === 1 ? "trip" : "trips"} · tap a photo to open it
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative scrapbook item */}
          <img
            src="/items/pin3.webp"
            alt=""
            aria-hidden
            className="pointer-events-none w-10 shrink-0 rotate-[14deg] drop-shadow-md sm:w-16"
          />
        </div>
      </header>

      {/* One big card with rounded top corners. It reaches down under the footer waves
          (--map-foot = their height), so the bottom has no hard edge; isolate: the waves
          paint over the whole map, panel included. Height: a full screen below the header.
          The wrapper holds the washi tape on both top corners (the card itself clips). */}
      <div className="relative -mb-16 sm:-mb-20">
        <section
          aria-label="Map of every trip"
          className="relative isolate h-[calc(100svh-5.25rem+4rem)] min-h-[560px] overflow-hidden rounded-t-[20px] shadow-[0_-14px_30px_-20px_rgba(12,54,70,.6)] [--map-foot:4rem] sm:h-[calc(100svh-5.25rem+5rem)] sm:rounded-t-[32px] sm:[--map-foot:5rem]"
        >
          <FullMap trips={trips} />
        </section>
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative washi tape */}
        <img src="/items/tape1.webp" alt="" aria-hidden className="pointer-events-none absolute -left-6 -top-5 z-10 w-28 -rotate-[20deg] drop-shadow-sm sm:-left-12 sm:-top-7 sm:w-48" />
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative washi tape */}
        <img src="/items/tape3.webp" alt="" aria-hidden className="pointer-events-none absolute -right-6 -top-5 z-10 w-28 rotate-[20deg] drop-shadow-sm sm:-right-12 sm:-top-7 sm:w-48" />
      </div>
    </>
  );
}

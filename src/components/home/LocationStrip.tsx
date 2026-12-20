/**
 * Places strip: a row of polaroid prints taped across the bottom edge of the
 * map section (pulled up over it), each
 * with the place name handwritten on its white border. Gentle alternating tilts;
 * a print straightens and lifts on hover. Drifts slowly and endlessly; pauses on
 * hover/focus. With reduced motion it stops and the row can be swiped.
 * Uses YouTube thumbnails until stills exist in /public/photos/places.
 */
import Image from "next/image";
import Link from "next/link";
import type { Film } from "@/lib/types";
import { thumbnailUrl } from "@/lib/youtube";

const TILTS = ["-rotate-2", "rotate-1", "-rotate-1", "rotate-2"];
// straight tapes only: the dotted ones (ocean, dots) are drawn tilted and look too slanted here
const TAPES = ["tape-plain", "tape-yellow", "tape-leaf", "tape-kraft"];

function Print({ film, i, hidden }: { film: Film; i: number; hidden?: boolean }) {
  return (
    <li className="-mx-1.5 w-64 shrink-0 pt-4 sm:w-80" aria-hidden={hidden}>
      <Link
        href={`/films/${film.slug}`}
        tabIndex={hidden ? -1 : undefined}
        className={`group relative block bg-white p-3 pb-3.5 shadow-[0_14px_30px_-14px_rgba(12,54,70,.6)] transition duration-500 hover:-translate-y-1.5 hover:rotate-0 hover:shadow-[0_18px_30px_-16px_rgba(12,54,70,.6)] ${TILTS[i % TILTS.length]}`}
      >
        <span aria-hidden className={`tape ${TAPES[i % TAPES.length]} -top-3 left-1/2 w-20 -translate-x-1/2 ${i % 2 ? "rotate-3" : "-rotate-2"}`} />
        <div className="relative aspect-4/3 overflow-hidden bg-mist">
          <Image
            src={film.stills[0] ?? thumbnailUrl(film.youtubeId)}
            alt={hidden ? "" : `${film.location.name}, Sri Lanka`}
            fill
            sizes="320px"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
        </div>
        <p className="mt-2.5 truncate text-center font-hand text-[1.7rem] leading-none text-ink/80">{film.location.name}</p>
      </Link>
    </li>
  );
}

export function LocationStrip({ films }: { films: Film[] }) {
  return (
    // Pulled up over the bottom of the map section, so the prints cover its edge.
    <div className="relative z-10 -mt-36 pb-10 sm:-mt-40">
      {/* Sits on the open sea at the bottom of the map section */}
      <p className="mx-auto max-w-6xl px-4 font-hand text-3xl text-[#fff4dc] drop-shadow-[0_1px_2px_rgba(12,54,70,.4)] sm:px-6">Places I&apos;ve filmed, so far</p>
      {/* Room below the prints so their soft shadows aren't clipped by the scroll container */}
      <div className="no-scrollbar -mb-10 mt-5 overflow-x-auto pb-14">
        {/* Two copies side by side; the track slides by exactly one copy, then loops. */}
        <ul
          className="marquee flex w-max"
          style={{ "--marquee-duration": `${films.length * 12}s` } as React.CSSProperties}
          aria-label="Places I have filmed"
        >
          {films.map((film, i) => (
            <Print key={film.slug} film={film} i={i} />
          ))}
          {films.map((film, i) => (
            <Print key={`dup-${film.slug}`} film={film} i={i} hidden />
          ))}
        </ul>
      </div>
    </div>
  );
}

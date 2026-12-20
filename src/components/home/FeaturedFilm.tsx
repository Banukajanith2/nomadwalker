/** Big "featured film" block: postcard-style still on one side, story on the other. */
import Image from "next/image";
import Link from "next/link";
import { ClockIcon, PinIcon, PlayIcon } from "@/components/ui/icons";
import { formatDate } from "@/lib/films";
import type { Film } from "@/lib/types";
import { thumbnailUrl, watchUrl } from "@/lib/youtube";

export function FeaturedFilm({ film }: { film: Film }) {
  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
      <Link
        href={`/films/${film.slug}`}
        data-reveal="pin"
        className="group relative block -rotate-1 rounded-sm bg-white p-3 shadow-[0_20px_50px_-20px_rgba(12,54,70,.5)] transition duration-500 hover:rotate-0 motion-reduce:transform-none"
      >
        {/* Tape */}
        <span aria-hidden className="absolute -top-3 left-1/2 h-6 w-28 -translate-x-1/2 rotate-2 bg-sand/90 shadow-sm" />
        <div className="relative aspect-video overflow-hidden bg-mist">
          <Image
            src={thumbnailUrl(film.youtubeId)}
            alt={`Still from ${film.titleEn}`}
            fill
            sizes="(min-width: 1024px) 700px, 100vw"
            className="object-cover transition duration-700 group-hover:scale-105"
          />
          <span className="absolute inset-0 grid place-items-center bg-night/10 transition group-hover:bg-night/25">
            <span className="relative grid size-20 place-items-center rounded-full bg-white/90 text-night shadow-xl transition group-hover:scale-110">
              <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-white/40 [animation-duration:2.4s]" />
              <PlayIcon className="ml-1 size-9" />
            </span>
          </span>
        </div>
      </Link>

      <div data-reveal="right" className="calm" style={{ "--d": "150ms" } as React.CSSProperties}>
        <p data-reveal="write" style={{ "--d": "350ms" } as React.CSSProperties} className="font-hand text-2xl text-campfire-deep"><span className="write">Featured film</span></p>
        <h3 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">{film.titleEn}</h3>
        {film.titleSi && (
          <p lang="si" className="mt-1 text-lg text-muted">
            {film.titleSi}
          </p>
        )}
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-muted">
          <li className="flex items-center gap-1.5">
            <PinIcon className="size-4 text-campfire-deep" />
            {film.location.full}
          </li>
          <li className="flex items-center gap-1.5">
            <ClockIcon className="size-4 text-campfire-deep" />
            {film.duration}
          </li>
          <li>{formatDate(film.published)}</li>
        </ul>
        <p className="mt-5 text-lg leading-relaxed">{film.summary}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href={`/films/${film.slug}`} className="rounded-full bg-night px-6 py-3 font-bold text-white transition hover:bg-ocean-deep">
            Watch &amp; explore
          </Link>
          <a
            href={watchUrl(film.youtubeId)}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border-2 border-night px-6 py-3 font-bold text-night transition hover:bg-night hover:text-white"
          >
            Open on YouTube
          </a>
        </div>
      </div>
    </div>
  );
}

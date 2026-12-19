"use client";

/**
 * YouTube player with a thumbnail "facade" + clickable chapter list.
 *
 * - Nothing from YouTube loads until the visitor presses play (fast + private).
 * - Clicking a chapter starts the video at that time, or seeks if it is already
 *   playing (via the YouTube iframe postMessage API, no extra script).
 */
import Image from "next/image";
import { useRef, useState } from "react";
import { PlayIcon } from "@/components/ui/icons";
import type { Film } from "@/lib/types";
import { embedUrl, thumbnailUrl, toSeconds } from "@/lib/youtube";

export function FilmWatch({ film }: { film: Film }) {
  const [start, setStart] = useState<number | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  function playAt(seconds: number) {
    const frame = iframeRef.current;
    if (start !== null && frame?.contentWindow) {
      // Already loaded: seek without reloading.
      const send = (func: string, args: unknown[] = []) =>
        frame.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
      send("seekTo", [seconds, true]);
      send("playVideo");
    } else {
      setStart(seconds);
    }
    frame?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div className="relative aspect-video overflow-hidden rounded-lg bg-night shadow-2xl">
        {start === null ? (
          <button
            type="button"
            onClick={() => setStart(0)}
            className="group absolute inset-0 size-full"
            aria-label={`Play ${film.titleEn}`}
          >
            <Image
              src={thumbnailUrl(film.youtubeId)}
              alt=""
              fill
              sizes="(min-width: 1024px) 900px, 100vw"
              className="object-cover"
            />
            <span className="absolute inset-0 grid place-items-center bg-night/20 transition group-hover:bg-night/35">
              <span className="grid size-20 place-items-center rounded-full bg-campfire text-night shadow-xl transition group-hover:scale-110 sm:size-24">
                <PlayIcon className="ml-1 size-10" />
              </span>
            </span>
          </button>
        ) : (
          <iframe
            ref={iframeRef}
            src={embedUrl(film.youtubeId, start)}
            title={film.titleEn}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 size-full"
          />
        )}
      </div>

      <aside aria-labelledby="chapters-heading" className="rounded-lg bg-white p-5 shadow-sm ring-1 ring-ink/5">
        <h2 id="chapters-heading" className="font-display text-xl font-bold">
          Chapters
        </h2>
        {film.chapters.length > 0 ? (
          <ol className="mt-3 max-h-105 space-y-1 overflow-y-auto pr-1">
            {film.chapters.map((c) => (
              <li key={c.time}>
                <button
                  type="button"
                  onClick={() => playAt(toSeconds(c.time))}
                  className="flex w-full gap-3 rounded-md px-2 py-2 text-left text-sm hover:bg-mist"
                >
                  <span className="w-14 shrink-0 font-bold tabular-nums text-ocean-deep">{c.time}</span>
                  <span>{c.title}</span>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          // Placeholder until real chapters are added to src/data/films.ts
          <ol className="mt-3 space-y-1" aria-label="Chapters coming soon">
            {["Intro", "The ride", "Arrival", "Setting up camp", "Night", "Sunrise", "The hike", "Outro"].map((t) => (
              <li key={t} className="flex gap-3 px-2 py-2 text-sm text-muted/70">
                <span className="w-14 shrink-0 font-bold tabular-nums">--:--</span>
                <span>{t}</span>
              </li>
            ))}
            <li className="px-2 pt-2 text-xs italic text-muted">Chapter times coming soon.</li>
          </ol>
        )}
      </aside>
    </div>
  );
}

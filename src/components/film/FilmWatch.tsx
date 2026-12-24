"use client";

/**
 * YouTube player with a thumbnail "facade" + clickable chapter list.
 *
 * - Nothing from YouTube loads until the visitor presses play (fast + private).
 * - Clicking a chapter starts the video at that time, or seeks if it is already
 *   playing (via the YouTube iframe postMessage API, no extra script).
 */
import Image from "next/image";
import { useLayoutEffect, useRef, useState, ViewTransition } from "react";
import { PlayIcon } from "@/components/ui/icons";
import type { Film } from "@/lib/types";
import { embedUrl, thumbnailUrl, toSeconds } from "@/lib/youtube";

/** `stamp`: an optional passport stamp for the corner of the chapters card. */
export function FilmWatch({ film, stamp }: { film: Film; stamp?: React.ReactNode }) {
  const [start, setStart] = useState<number | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  // Next keeps a page you leave hidden in memory (so Back is instant), and a hidden
  // YouTube player would go on playing sound. Cleanup runs when the page is hidden:
  // take the player away, and the poster is back when the visitor returns.
  useLayoutEffect(() => {
    if (start === null) return;
    const frame = iframeRef.current;
    return () => {
      // Silent at once, even mid-load. replace(), because setting src would add a step to the Back button.
      frame?.contentWindow?.location.replace("about:blank");
      setStart(null);
    };
  }, [start]);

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
      {/* The film as a big taped print */}
      <div className="relative self-start -rotate-[0.4deg] bg-white p-2 shadow-[0_18px_40px_-18px_rgba(12,54,70,.6),0_2px_6px_rgba(12,54,70,.12)] sm:p-3">
      <span aria-hidden className="tape tape-yellow -left-5 top-3 z-10 -rotate-[35deg] sm:-left-7" />
      <span aria-hidden className="tape tape-dots -right-5 -top-3 z-10 rotate-[45deg] sm:-right-7" />
      <div className="relative aspect-video overflow-hidden bg-night">
        {start === null ? (
          <button
            type="button"
            onClick={() => setStart(0)}
            className="group absolute inset-0 size-full"
            aria-label={`Play ${film.titleEn}`}
          >
            {/* Same name as the FilmCard thumbnail, so the card morphs into this poster. */}
            <ViewTransition name={`film-${film.slug}`} share="morph" default="none">
              <Image
                src={thumbnailUrl(film.youtubeId)}
                alt=""
                fill
                preload
                sizes="(min-width: 1024px) 900px, 100vw"
                className="object-cover"
              />
            </ViewTransition>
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
      </div>

      {/* Chapters on a lined notebook page. On desktop the video sets the row height
          (h-0 + min-h-full stops the list from stretching it) and the list scrolls inside. */}
      <aside aria-labelledby="chapters-heading" className="paper stitched flex rotate-[0.6deg] flex-col rounded-xl px-5 pb-5 pt-5 lg:h-0 lg:min-h-full">
        {stamp}
        <p className="pl-[2.6rem] font-hand text-xl leading-none text-campfire-deep">skip ahead</p>
        <h2 id="chapters-heading" className="pl-[2.6rem] font-display text-2xl font-extrabold tracking-tight">
          Chapters
        </h2>
        {film.chapters.length > 0 ? (
          <ol data-lenis-prevent className="lined diary-scroll -mx-3 mt-3 max-h-105 min-h-0 flex-1 overflow-y-auto overscroll-contain lg:max-h-none">
            {film.chapters.map((c) => (
              <li key={c.time}>
                <button
                  type="button"
                  onClick={() => playAt(toSeconds(c.time))}
                  className="flex h-(--line) w-full items-center text-left text-sm transition hover:bg-campfire/10"
                >
                  <span className="w-(--margin) shrink-0 pr-1.5 text-right text-xs font-bold tabular-nums text-ocean-deep">{c.time}</span>
                  <span className="truncate pl-3">{c.title}</span>
                </button>
              </li>
            ))}
          </ol>
        ) : (
          // Placeholder until real chapters are added to src/data/films.ts
          <>
            <ol className="lined -mx-3 mt-3" aria-label="Chapters coming soon">
              {["Intro", "The ride", "Arrival", "Setting up camp", "Night", "Sunrise", "The hike", "Outro"].map((t) => (
                <li key={t} className="flex h-(--line) items-center text-sm text-muted/70">
                  <span className="w-(--margin) shrink-0 pr-1.5 text-right text-xs font-bold tabular-nums">--:--</span>
                  <span className="pl-3">{t}</span>
                </li>
              ))}
            </ol>
            <p className="mt-3 pl-[2.6rem] font-hand text-lg text-muted">chapter times coming soon…</p>
          </>
        )}
      </aside>
    </div>
  );
}

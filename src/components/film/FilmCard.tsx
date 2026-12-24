"use client";

/**
 * A film as a polaroid: the photo on top, and the title on the white part
 * below it, with the place and an inked date stamp.
 *
 * It develops like a real polaroid (pale to full colour) when it comes into view
 * (.pola-* in globals.css).
 *
 * Hover behaviour:
 *  - Always: the card lifts and straightens, the photo stack behind it fans out.
 *  - Desktop (real mouse) + film has `previewVideo`: a short muted clip plays.
 *    The clip is only downloaded on first hover, so phones never load it.
 *
 * Stills: uses `film.stills` when present, otherwise soft placeholder cards.
 */
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, ViewTransition } from "react";
import { CATEGORY_LABELS, formatDate } from "@/lib/labels";
import type { Film } from "@/lib/types";
import { thumbnailUrl } from "@/lib/youtube";
import { PinIcon } from "@/components/ui/icons";

interface Props {
  film: Film;
  /** Rotation in degrees for the "pinned" look. 0 = straight. */
  tilt?: number;
  /** Load the thumbnail eagerly (only for cards visible on first paint). */
  eager?: boolean;
  /** Heading level for the title, to keep the page outline correct. */
  as?: "h2" | "h3";
}

const PLACEHOLDER_BACKS = [
  "linear-gradient(135deg,#cfe6ee,#8fc3d6)",
  "linear-gradient(135deg,#d9ead0,#9cc58a)",
];

export function FilmCard({ film, tilt = 0, eager = false, as: Heading = "h3" }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoSrc, setVideoSrc] = useState<string>();
  const [playing, setPlaying] = useState(false);

  // Play once the <video> exists (it is only rendered after the first hover).
  useEffect(() => {
    if (playing) videoRef.current?.play().catch(() => {});
  }, [playing, videoSrc]);

  const canPreview = () =>
    !!film.previewVideo &&
    window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function startPreview() {
    if (!canPreview()) return;
    if (!videoSrc) setVideoSrc(film.previewVideo); // first hover: start downloading
    setPlaying(true);
  }

  function stopPreview() {
    setPlaying(false);
    const v = videoRef.current;
    if (v) {
      v.pause();
      v.currentTime = 0;
    }
  }

  const backs = [0, 1].map((i) => film.stills[i] ?? null);

  // 3D tilt towards the cursor (desktop only). Writes CSS variables, so no re-render.
  function onMove(e: React.MouseEvent<HTMLElement>) {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", `${(x * 10).toFixed(2)}deg`);
    el.style.setProperty("--rx", `${(-y * 8).toFixed(2)}deg`);
    el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
  }
  function onLeave(e: React.MouseEvent<HTMLElement>) {
    const el = e.currentTarget;
    el.style.setProperty("--rx", "0deg");
    el.style.setProperty("--ry", "0deg");
    stopPreview();
  }

  return (
    <article
      className="group relative h-full [perspective:900px]"
      style={{ "--tilt": `${tilt}deg` } as React.CSSProperties}
      onMouseEnter={startPreview}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      onFocus={startPreview}
      onBlur={stopPreview}
    >
      {/* Photo stack behind the card */}
      <div aria-hidden className="absolute inset-x-3 top-2 aspect-video">
        {backs.map((src, i) => (
          <div
            key={i}
            className={`absolute inset-0 overflow-hidden rounded-sm border-[6px] border-white shadow-md transition-transform duration-500 ease-out motion-reduce:transition-none ${
              i
                ? "rotate-4 group-hover:translate-x-4 group-hover:rotate-9"
                : "-rotate-3 group-hover:-translate-x-4 group-hover:-rotate-8"
            }`}
            style={{ background: src ? undefined : PLACEHOLDER_BACKS[i] }}
          >
            {src && <Image src={src} alt="" fill sizes="300px" className="object-cover" />}
          </div>
        ))}
      </div>

      {/* The polaroid */}
      <Link
        href={`/films/${film.slug}`}
        style={film.hue === undefined ? undefined : ({ "--hue": film.hue } as React.CSSProperties)}
        className="pola relative flex h-full rotate-(--tilt) flex-col rounded-[3px] p-2.5 pb-3.5 shadow-[0_10px_30px_-12px_rgba(12,54,70,.45)] transition-[rotate,translate,box-shadow,transform] duration-500 ease-out [transform:rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] [transform-style:preserve-3d] group-hover:-translate-y-2 group-hover:rotate-0 group-hover:shadow-[0_28px_45px_-18px_rgba(12,54,70,.6)] motion-reduce:transform-none"
      >
        {/* Glare that follows the cursor */}
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 z-10 rounded-sm opacity-0 transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: "radial-gradient(circle at var(--gx,50%) var(--gy,50%), rgba(255,255,255,.35), transparent 55%)" }}
        />
        <div className="pola-photo relative aspect-video overflow-hidden rounded-[2px] bg-mist">
          {/* Morphs into the film page header when the card is clicked (View Transitions). */}
          <ViewTransition name={`film-${film.slug}`} share="morph" default="none">
            <div className="pola-develop absolute inset-0">
              <Image
                src={thumbnailUrl(film.youtubeId)}
                alt=""
                fill
                sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                loading={eager ? "eager" : "lazy"}
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
            </div>
          </ViewTransition>
          {videoSrc && (
            <video
              ref={videoRef}
              src={videoSrc}
              muted
              loop
              playsInline
              aria-hidden
              className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${playing ? "opacity-100" : "opacity-0"}`}
            />
          )}
          <span className="absolute bottom-2 right-2 rounded bg-night/85 px-1.5 py-0.5 text-xs font-bold text-white tabular-nums">
            {film.duration}
          </span>
        </div>

        <div className="flex grow flex-col px-1.5 pt-4">
          <Heading className="font-display text-lg font-bold leading-snug text-ink">{film.titleEn}</Heading>
          {film.titleSi && (
            <p lang="si" className="mt-1.5 text-sm leading-relaxed text-muted">
              {film.titleSi}
            </p>
          )}
          <div className="mt-auto flex items-end justify-between gap-2 pt-4">
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-sm font-bold text-ink">
                <PinIcon className="size-4 shrink-0 text-campfire-deep" />
                {film.location.name}
              </p>
              <ul className="mt-0.5 flex flex-wrap gap-x-1.5 font-hand text-lg leading-tight text-ocean-deep" aria-label="Categories">
                {film.categories.map((c, i) => (
                  <li key={c}>
                    {CATEGORY_LABELS[c].toLowerCase()}
                    {i < film.categories.length - 1 && <span aria-hidden> ·</span>}
                  </li>
                ))}
              </ul>
            </div>
            <time dateTime={film.published} className="pola-stamp shrink-0 -rotate-6 rounded-[4px] border-2 px-2 py-1 font-display text-xs font-extrabold uppercase tracking-wider">
              {formatDate(film.published)}
            </time>
          </div>
        </div>
      </Link>
    </article>
  );
}

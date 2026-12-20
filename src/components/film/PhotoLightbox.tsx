"use client";

/**
 * Full-screen photo viewer for a trip's photos.
 *
 * <PhotoLightbox photos> wraps the parts of the page that show photos; any
 * <PhotoTrigger index> inside it opens the viewer at that photo. Arrows,
 * ← → keys, swipe and the film strip move between photos; Esc, the close
 * button or a click on the dark backdrop closes it.
 *
 * Portalled to <body>: the page-enter animation transforms the page, which
 * would trap a `fixed` element inside it.
 */
import Image from "next/image";
import { createContext, use, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { getLenis } from "@/components/motion/SmoothScroll";
import type { TripPhoto } from "@/lib/types";

const OpenContext = createContext<(index: number) => void>(() => {});
const subscribe = () => () => {};

export function PhotoLightbox({
  photos,
  title,
  children,
}: {
  photos: TripPhoto[];
  /** Trip title, for alt text when a photo has no caption. */
  title: string;
  children: React.ReactNode;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const opener = useRef<HTMLElement | null>(null);
  const open = useCallback((i: number) => {
    opener.current = document.activeElement as HTMLElement | null;
    setIndex(i);
  }, []);

  return (
    <OpenContext value={open}>
      {children}
      {index !== null && photos.length > 0 && (
        <Viewer
          photos={photos}
          title={title}
          index={index}
          setIndex={setIndex}
          onClose={() => {
            setIndex(null);
            opener.current?.focus();
          }}
        />
      )}
    </OpenContext>
  );
}

/** Makes its children (a photo) open the viewer at `index`. */
export function PhotoTrigger({
  index,
  label,
  className = "",
  children,
}: {
  index: number;
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  const open = use(OpenContext);
  return (
    <button type="button" onClick={() => open(index)} aria-label={`Open photo: ${label}`} className={`block w-full cursor-zoom-in text-left ${className}`}>
      {children}
    </button>
  );
}

function Viewer({
  photos,
  title,
  index,
  setIndex,
  onClose,
}: {
  photos: TripPhoto[];
  title: string;
  index: number;
  setIndex: (i: number) => void;
  onClose: () => void;
}) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const n = photos.length;
  const go = useCallback((d: number) => setIndex((index + d + n) % n), [index, n, setIndex]);

  // Lock page scroll while open (Lenis and native), and focus the close button.
  useEffect(() => {
    const lenis = getLenis();
    lenis?.stop();
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    closeBtn.current?.focus();
    return () => {
      html.style.overflow = prev;
      lenis?.start();
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose]);

  // Keep the current frame of the film strip in view.
  useEffect(() => {
    strip.current?.querySelector<HTMLElement>(`[data-i="${index}"]`)?.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" });
  }, [index]);

  if (!mounted) return null;
  const photo = photos[index];
  const alt = photo.caption ?? `Photo ${index + 1} from ${title}`;
  const neighbours = n > 1 ? [photos[(index + 1) % n], photos[(index - 1 + n) % n]] : [];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      data-lenis-prevent
      className="lb-fade fixed inset-0 z-[1000] flex flex-col bg-night/95 text-white backdrop-blur-sm"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {/* Top bar: counter and close */}
      <div className="flex items-center justify-between px-4 pb-2 pt-4 sm:px-6">
        <p className="font-hand text-2xl text-white/85" aria-live="polite">
          {String(index + 1).padStart(2, "0")} <span className="text-white/45">/ {String(n).padStart(2, "0")}</span>
        </p>
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          aria-label="Close photo viewer"
          className="grid size-11 place-items-center rounded-full bg-white/10 text-2xl leading-none transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-campfire"
        >
          ×
        </button>
      </div>

      {/* The photo, as a white print */}
      <div
        className="relative flex min-h-0 flex-1 items-center justify-center px-3 sm:px-20"
        onClick={(e) => e.target === e.currentTarget && onClose()}
        onPointerDown={(e) => (swipe.current = { x: e.clientX, y: e.clientY })}
        onPointerUp={(e) => {
          const s = swipe.current;
          swipe.current = null;
          if (!s) return;
          const dx = e.clientX - s.x;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(dx < 0 ? 1 : -1);
        }}
      >
        <figure key={photo.src} className="lb-print flex max-h-full flex-col bg-white p-2 pb-1 shadow-2xl sm:p-3 sm:pb-2">
          <Image
            src={photo.src}
            alt={alt}
            width={photo.width}
            height={photo.height}
            sizes="(min-width: 1024px) 80vw, 100vw"
            draggable={false}
            className="h-auto max-h-[calc(100svh-15rem)] w-auto max-w-[calc(100vw-2.5rem)] select-none object-contain sm:max-w-[calc(100vw-12rem)]"
          />
          <figcaption className="min-h-9 px-1 pt-1 text-center font-hand text-xl text-ink/80 sm:text-2xl">
            {photo.caption ?? " "}
          </figcaption>
        </figure>
        {neighbours.map((p) => (
          // Warm the cache for the next/previous photo so flipping feels instant.
          <Image key={p.src} src={p.src} alt="" width={p.width} height={p.height} sizes="(min-width: 1024px) 80vw, 100vw" loading="eager" className="hidden" />
        ))}

        {n > 1 && (
          <>
            <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="lb-arrow left-2 sm:left-5">
              ←
            </button>
            <button type="button" onClick={() => go(1)} aria-label="Next photo" className="lb-arrow right-2 sm:right-5">
              →
            </button>
          </>
        )}
      </div>

      {/* Film strip of every photo */}
      {n > 1 && (
        <div ref={strip} className="film-strip mt-3 flex gap-2 overflow-x-auto px-4 py-3.5 sm:justify-center">
          {photos.map((p, i) => (
            <button
              key={p.src}
              type="button"
              data-i={i}
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-current={i === index}
              className={`relative h-12 w-[4.5rem] shrink-0 overflow-hidden rounded-sm transition ${i === index ? "opacity-100 ring-2 ring-campfire" : "opacity-50 hover:opacity-90"}`}
            >
              <Image src={p.src} alt="" fill sizes="72px" className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>,
    document.body,
  );
}

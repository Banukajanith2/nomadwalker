"use client";

/**
 * A pile of travel prints you can flip through (the home hero's right side).
 *
 *  - Drag / swipe the top print sideways and let go: it is tossed aside and
 *    tucked under the pile. Arrows (and ← → keys) do the same.
 *  - Flips on its own every few seconds; pauses on hover, focus or drag.
 *  - The caption and the "Now showing" ticket follow whichever print is on top.
 *  - Also drives the hero's subtle motion through CSS variables on the <section>:
 *    --hero-p (0 → 1 as the hero scrolls away) and --mx / --my (mouse, -1 → 1).
 *  - Reduced motion: no auto-flip, no parallax; buttons still work.
 */
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { PlayIcon } from "@/components/ui/icons";

export interface PileItem {
  id: string;
  src: string;
  alt: string;
  /** Handwritten line under the photo. */
  caption: string;
  objectPosition?: string;
  preload?: boolean;
  /** Drawn on top of the photo (e.g. the passport stamp). */
  overlay?: React.ReactNode;
  film: { slug: string; title: string; place: string; duration: string };
}

/**
 * Resting spots: the top print sits straight-ish; the ones underneath fan out
 * neatly to the lower right in even steps, as plain white prints.
 */
const SPOTS = [
  { x: 0, y: 0, r: -2, s: 1 },
  { x: 14, y: 10, r: 1.5, s: 0.985 },
  { x: 28, y: 20, r: 5, s: 0.97 },
];

export function PhotoPile({ items }: { items: PileItem[] }) {
  const n = items.length;
  const [order, setOrder] = useState(() => items.map((_, i) => i));
  const [toss, setToss] = useState<0 | 1 | -1>(0);
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const [paused, setPaused] = useState(false);
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const moved = useRef(false);
  const root = useRef<HTMLDivElement>(null);

  const top = items[order[0]];

  /** dir 1 = next (toss right), -1 = previous (bring the bottom print back on top). */
  const flip = useCallback(
    (dir: 1 | -1, fromX = 0) => {
      if (toss) return;
      if (dir === -1) {
        setOrder((o) => [o[n - 1], ...o.slice(0, n - 1)]);
        return;
      }
      setToss(fromX < 0 ? -1 : 1);
      setTimeout(() => {
        setOrder((o) => [...o.slice(1), o[0]]);
        setToss(0);
      }, 420);
    },
    [n, toss],
  );

  // Auto-flip.
  useEffect(() => {
    if (paused || drag || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => flip(1), 5500);
    return () => clearTimeout(t);
  }, [order, paused, drag, flip]);

  // Hero motion variables (scroll + mouse) on the enclosing <section>.
  useEffect(() => {
    const section = root.current?.closest("section");
    if (!section || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let mx = 0;
    let my = 0;
    const update = () => {
      raf = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / section.offsetHeight));
      section.style.setProperty("--hero-p", p.toFixed(3));
      section.style.setProperty("--mx", mx.toFixed(3));
      section.style.setProperty("--my", my.toFixed(3));
    };
    const schedule = () => (raf ||= requestAnimationFrame(update));
    const onMove = (e: PointerEvent) => {
      mx = (e.clientX / window.innerWidth) * 2 - 1;
      my = (e.clientY / window.innerHeight) * 2 - 1;
      schedule();
    };
    update();
    addEventListener("scroll", schedule, { passive: true });
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (fine) section.addEventListener("pointermove", onMove);
    return () => {
      removeEventListener("scroll", schedule);
      section.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, []);

  // ---- Dragging the top print ----
  function onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (toss || e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    moved.current = false;
  }
  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const s = start.current;
    if (!s || s.id !== e.pointerId) return;
    const x = e.clientX - s.x;
    const y = e.clientY - s.y;
    if (!moved.current && Math.hypot(x, y) < 6) return;
    if (!moved.current) e.currentTarget.setPointerCapture(e.pointerId);
    moved.current = true;
    setDrag({ x, y: y * 0.4 });
  }
  function onPointerUp() {
    const d = drag;
    start.current = null;
    setDrag(null);
    if (d && Math.abs(d.x) > 90) flip(1, d.x);
  }

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label="Photos from my trips"
      className="relative"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") flip(1);
        if (e.key === "ArrowLeft") flip(-1);
      }}
    >
      {/* Invisible print that gives the pile its size */}
      <div aria-hidden className="invisible p-3 pb-12 sm:p-4 sm:pb-14">
        <div className="aspect-[4/3]" />
      </div>

      {/* The prints, bottom of the pile first so the top one paints last */}
      {/* DOM order never changes (no re-shuffling mid-animation); z-index does the stacking. */}
      {items.map((item, idx) => {
        const pos = order.indexOf(idx);
        const isTop = pos === 0;
        // While the top print is dragged or tossed, the next one already shows its photo.
        const showPhoto = isTop || (pos === 1 && (toss !== 0 || drag !== null));
        const spot = SPOTS[Math.min(pos, SPOTS.length - 1)];
        const tilt = spot.r;
        let transform = `translate3d(${spot.x}px, ${spot.y}px, 0) rotate(${tilt}deg) scale(${spot.s})`;
        if (isTop && drag) transform = `translate3d(${drag.x}px, ${drag.y}px, 0) rotate(${tilt + drag.x * 0.04}deg)`;
        if (isTop && toss) transform = `translate3d(${toss * 115}%, -40px, 0) rotate(${tilt + toss * 22}deg)`;

        return (
          <div
            key={item.id}
            aria-hidden={!isTop}
            className={`absolute inset-0 select-none bg-white p-3 pb-12 sm:p-4 sm:pb-14 ${
              isTop ? "cursor-grab touch-pan-y shadow-[0_30px_60px_-25px_rgba(12,54,70,.7)] active:cursor-grabbing" : "shadow-[0_18px_40px_-22px_rgba(12,54,70,.55)]"
            }`}
            style={{
              transform,
              zIndex: n - pos,
              opacity: isTop && toss ? 0 : pos >= SPOTS.length ? 0 : 1,
              transition: drag && isTop ? "none" : isTop && toss ? "transform .45s cubic-bezier(.4,0,.6,1), opacity .4s ease-in" : "transform .6s cubic-bezier(.16,1,.3,1), opacity .4s",
            }}
            onPointerDown={isTop ? onPointerDown : undefined}
            onPointerMove={isTop ? onPointerMove : undefined}
            onPointerUp={isTop ? onPointerUp : undefined}
            onPointerCancel={isTop ? onPointerUp : undefined}
          >
            <div className={`relative size-full overflow-hidden bg-night ${showPhoto ? "opacity-100" : "opacity-0"}`}>
              <Image
                src={item.src}
                alt={isTop ? item.alt : ""}
                fill
                draggable={false}
                sizes="(min-width: 1024px) 600px, 92vw"
                preload={item.preload}
                loading="eager"
                fetchPriority={item.preload ? "high" : "auto"}
                className={`pointer-events-none object-cover ${item.preload ? "animate-kenburns" : ""}`}
                style={{ objectPosition: item.objectPosition }}
              />
              {item.overlay}
            </div>
            <p className={`absolute bottom-3 left-4 right-[45%] truncate font-hand text-xl text-ink/70 transition-opacity duration-300 sm:bottom-4 sm:text-2xl ${isTop ? "opacity-100" : "opacity-0"}`}>{item.caption}</p>
            {isTop && (
              <>
                <span aria-hidden className="tape -left-5 top-2 -rotate-[35deg]" />
                <span aria-hidden className="tape tape-ocean -right-5 top-2 rotate-[35deg]" />
              </>
            )}
          </div>
        );
      })}

      {/* Flip controls */}
      <div className="absolute -bottom-[4.25rem] left-0 z-30 flex items-center gap-1 whitespace-nowrap font-hand text-xl text-ink/80">
        <button type="button" onClick={() => flip(-1)} aria-label="Previous photo" className="grid size-10 place-items-center rounded-full transition hover:bg-ink/5 hover:text-campfire-deep">
          <HandArrow flip />
        </button>
        <span aria-live="polite" className="min-w-14 text-center tabular-nums">
          <span className="sr-only">Photo </span>
          {String(order[0] + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
        </span>
        <button type="button" onClick={() => flip(1)} aria-label="Next photo" className="grid size-10 place-items-center rounded-full transition hover:bg-ink/5 hover:text-campfire-deep">
          <HandArrow />
        </button>
      </div>

      {/* "Now showing" ticket for the print on top */}
      <Link href={`/films/${top.film.slug}`} className="group absolute -bottom-9 right-0 z-30 w-52 sm:-right-4 sm:w-72" style={{ transform: "translate3d(calc(var(--mx, 0) * 14px), calc(var(--my, 0) * 14px), 0)" }}>
        <div key={`ticket-${top.id}`} className="pile-swap rotate-2">
          <div className="ticket flex bg-paper shadow-[0_14px_30px_-12px_rgba(12,54,70,.6)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:-rotate-2">
            <div className="min-w-0 flex-1 py-3 pl-5 pr-3">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-campfire-deep">Now showing</p>
              <p className="mt-0.5 truncate font-display text-[15px] font-bold leading-snug text-ink">{top.film.title}</p>
              <p className="truncate font-hand text-lg leading-none text-muted">
                {top.film.place} · {top.film.duration}
              </p>
            </div>
            <div className="grid w-14 place-items-center border-l-2 border-dashed border-ink/20 bg-campfire/15 sm:w-16">
              <span className="grid size-9 place-items-center rounded-full bg-campfire text-night transition group-hover:scale-110">
                <PlayIcon className="size-4" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </div>
  );
}

function HandArrow({ flip = false }: { flip?: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 32 20" className={`h-5 w-8 ${flip ? "-scale-x-100" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 11c7-3 15-3 26-1M21 4l7 6-7 6" />
    </svg>
  );
}

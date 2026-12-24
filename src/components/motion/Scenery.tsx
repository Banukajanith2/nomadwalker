"use client";

/**
 * Painted grass, bushes and rocks growing here and there on the paper, so the page
 * between the sections feels alive.
 *
 * - Laptops and up: <PlantedPatch>, each one placed by hand.
 * - Phones and tablets: <Scenery>. Places and sizes are random, but the page is measured
 *   first: nothing ever lands on or near text, cards, buttons or other drawings. The random
 *   numbers are seeded, so the scenery is the same on every visit. Mark areas that must
 *   stay empty (colour bands, the map) with `data-no-scenery`.
 *
 * Both go inside a `relative isolate` wrapper.
 * Each patch fades into the paper at the bottom and stands on a soft paint wash. The grass
 * bends in the wind; stones never move (their grass is a separate picture behind them).
 * The pictures come from scripts/build-scenery.mjs. Look and movement: .scenery-* in globals.css.
 */
import { useEffect, useRef, useState } from "react";
import { takenBoxes, type Box } from "@/components/motion/freeSpots";

/** `w`: width range in px. `sway`: how far the wind bends it (deg). `root`: where the grass starts, for rocks. */
type ArtName = "grass-wild" | "grass-clover" | "bush" | "rocks-low" | "rocks-stack" | "rocks-big" | "trail-sign";
interface Art { name: ArtName; shape: number; w: [number, number]; sway: number; root?: number }
const ART: Art[] = [
  { name: "grass-wild", shape: 1.343, w: [68, 102], sway: 6 },
  { name: "rocks-low", shape: 1.338, w: [68, 105], sway: 8, root: 60 },
  { name: "grass-clover", shape: 1.727, w: [59, 90], sway: 6 },
  { name: "rocks-stack", shape: 1.108, w: [62, 87], sway: 7, root: 55 },
  { name: "bush", shape: 1.854, w: [80, 118], sway: 3 },
  { name: "rocks-big", shape: 1.315, w: [68, 102], sway: 9, root: 45 },
];

/** The trail sign is only placed by hand, never at random. Its boards stay still; the grass at its foot moves. */
const SIGN: Art = { name: "trail-sign", shape: 0.727, w: [100, 130], sway: 5, root: 92 };

const CLEAR = 20; // px kept free around everything on the page
const APART = 300; // px between two patches
const MOST = 7;
const LAPTOP = 1024; // from here on the patches are placed by hand

interface Item extends Box { art: Art; flip: boolean; pace: number }

function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

function scatter(host: HTMLElement, seed: number): Item[] {
  const W = host.offsetWidth;
  const H = host.offsetHeight;
  const taken = takenBoxes(host);
  const rand = seeded(seed);
  const items: Item[] = [];
  const TRIES = 9000;
  for (let tries = 0; tries < TRIES && items.length < MOST; tries++) {
    const art = ART[items.length % ART.length];
    // The big ones go first; later tries get smaller, so the narrow gaps get something too.
    const shrink = 1 - 0.45 * (tries / TRIES);
    const w = Math.round((art.w[0] + rand() * (art.w[1] - art.w[0])) * shrink);
    const h = Math.round(w / art.shape);
    // Up to a quarter may run off the side of the paper.
    const x = Math.round(-w * 0.25 + rand() * (W - w * 0.5));
    const y = Math.round(20 + rand() * (H - h - 40));
    const hits = taken.some((b) => x < b.x + b.w + CLEAR && x + w > b.x - CLEAR && y < b.y + b.h + CLEAR && y + h > b.y - CLEAR);
    const crowded = items.some((o) => Math.hypot(o.x + o.w / 2 - x - w / 2, o.y + o.h / 2 - y - h / 2) < APART);
    if (hits || crowded) continue;
    items.push({ x, y, w, h, art, flip: rand() < 0.5, pace: rand() });
  }
  return items;
}

export function Scenery({ seed = 7 }: { seed?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    const host = ref.current?.parentElement;
    if (!host) return;
    let timer = 0;
    let size = "";
    const place = () => {
      const now = `${host.offsetWidth}x${host.offsetHeight}`;
      if (now === size) return;
      size = now;
      setItems(window.innerWidth >= LAPTOP ? [] : scatter(host, seed));
    };
    // Wait for the layout to settle (fonts, resizing) before measuring.
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(place, 250);
    });
    document.fonts.ready.then(() => ro.observe(host));
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
    };
  }, [seed]);

  return (
    <div ref={ref} aria-hidden data-scenery className="pointer-events-none absolute inset-0 -z-10">
      {items.map((it) => (
        <div key={`${it.x}-${it.y}`} data-reveal="grow" className="absolute" style={{ left: it.x, top: it.y, width: it.w, height: it.h }}>
          <Patch art={it.art} flip={it.flip} pace={it.pace} gust={it.x / 1200} />
        </div>
      ))}
    </div>
  );
}

/**
 * One patch planted by hand, on laptops and up. Give it a place and a width with `className`.
 * `wide`: it stands in the page margin, so it only shows when the screen has room for it.
 */
export function PlantedPatch({ name, flip = false, wide = false, className }: { name: ArtName; flip?: boolean; wide?: boolean; className: string }) {
  const art = [...ART, SIGN].find((a) => a.name === name)!;
  return (
    <div aria-hidden data-reveal="grow" className={`pointer-events-none absolute -z-10 hidden ${wide ? "margins:block" : "lg:block"} ${className}`} style={{ aspectRatio: art.shape }}>
      <Patch art={art} flip={flip} pace={0.4} gust={0.5} />
    </div>
  );
}

/** The painting itself, filling its parent. `gust` (0-1, left to right): when the wind reaches it. */
function Patch({ art, flip, pace, gust }: { art: Art; flip: boolean; pace: number; gust: number }) {
  return (
    <>
      <div className="scenery-wash" />
      <div
        className="scenery-patch"
        style={
          {
            scale: flip ? "-1 1" : undefined,
            "--sway": `${art.sway}deg`,
            "--root": `${art.root ?? 90}%`,
            "--pace": `${(4.2 + pace * 1.8).toFixed(1)}s`,
            "--gust": `${(gust * 1.6 - 6).toFixed(2)}s`,
          } as React.CSSProperties
        }
      >
        <Picture name={art.root ? `${art.name}-grass` : art.name} sways />
        {art.root && <Picture name={art.name} />}
      </div>
    </>
  );
}

function Picture({ name, sways }: { name: string; sways?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small decorative picture, already sized
    <img
      src={`/scenery/${name}.webp`}
      alt=""
      loading="lazy"
      decoding="async"
      className={`absolute inset-0 size-full ${sways ? "scenery-sway" : ""}`}
    />
  );
}

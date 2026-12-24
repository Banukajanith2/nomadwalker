"use client";

/**
 * Rocks and grass painted on the paper, on every page except the home page (which has its own,
 * placed by hand: components/motion/Scenery.tsx). They are cut from the owner's painted road map
 * (scripts/build-map-patches.mjs). The page is measured first, then a few are scattered at random
 * over the empty paper: never behind text, a card or a drawing, never around the headings further
 * down, never on the first screen of the store and film pages, and well apart from each other.
 */
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { layoutBox, takenBoxes, type Box } from "@/components/motion/freeSpots";
import patches from "@/data/map-patches.json";

const CLEAR = 14; // px kept free around everything on the page
const APART = 430; // px between two patches: higher = fewer
/** Only the store and each film's page keep their first screen empty (owner). */
const cleanTop = (pathname: string) => pathname.startsWith("/store") || pathname.startsWith("/films/");
const CONTENT_WIDTH = 1180; // px; the max-w-6xl column plus a little
const BAND = 400; // px; each strip of the page gets its own random numbers

/** Width of the painted map the patches are cut from: it sets how big they are. */
const mapWidth = () => (window.matchMedia("(min-width: 768px)").matches ? 1152 : 720);

interface Spot extends Box { map: number; left: number; top: number }

function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** What stays clean (owner): the whole first screen (`emptyTop`), and the strips around the headings further down. */
function cleanAreas(body: HTMLElement, emptyTop: boolean): Box[] {
  const w = Math.min(body.offsetWidth, CONTENT_WIDTH);
  const x = (body.offsetWidth - w) / 2;
  const firstScreen = { x: 0, y: 0, w: body.offsetWidth, h: window.innerHeight };
  const headings = [...body.querySelectorAll<HTMLElement>(emptyTop ? "main h1, main h2" : "main h2")]
    .filter((el) => el.offsetWidth > 1 && !el.closest(".paper, .sticky-note"))
    .map((el) => {
      const block = layoutBox(el.closest<HTMLElement>(".calm") ?? el.parentElement ?? el, body);
      const top = el.tagName === "H1" ? 0 : block.y - 90;
      return { x, y: top, w, h: block.y + block.h + (el.tagName === "H1" ? 100 : 40) - top };
    });
  return emptyTop ? [firstScreen, ...headings] : headings;
}

function scatter(body: HTMLElement, pathname: string): Spot[] {
  const [W, H] = [body.offsetWidth, body.offsetHeight];
  const map = mapWidth();
  const mapH = map / patches.shape;
  const apart = W < 768 ? APART * 0.7 : APART;
  const taken = [...takenBoxes(body, { also: "header, footer, .paper, .sticky-note, input", tight: true }), ...cleanAreas(body, cleanTop(pathname))];
  const spots: Spot[] = [];
  // Seeded per page and strip: the same on every visit, and a page that grows keeps its upper patches.
  const page = [...pathname].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 99991, 7);
  for (let band = 0; band * BAND < H; band++) {
    const rand = seeded(page * 131 + band * 7577 + 1);
    for (let i = 0; i < 6; i++) rand();
    for (let tries = 0; tries < 160; tries++) {
      const p = patches.boxes[Math.floor(rand() * patches.boxes.length)];
      const [left, top, w, h] = [p[0] * map, p[1] * mapH, p[2] * map, p[3] * mapH];
      const x = Math.round(10 + rand() * (W - w - 20));
      const y = Math.round((band + rand()) * BAND);
      if (y + h > H) continue;
      const hits = taken.some((b) => x < b.x + b.w + CLEAR && x + w > b.x - CLEAR && y < b.y + b.h + CLEAR && y + h > b.y - CLEAR);
      const crowded = spots.some((s) => Math.hypot(s.x + s.w / 2 - x - w / 2, s.y + s.h / 2 - y - h / 2) < apart);
      if (!hits && !crowded) spots.push({ x, y, w, h, map, left, top });
    }
  }
  return spots;
}

export function MapPatches() {
  const pathname = usePathname();
  const home = pathname === "/";
  const [spots, setSpots] = useState<Spot[]>([]);

  useEffect(() => {
    if (home) return;
    const body = document.body;
    let timer = 0;
    // Wait for the layout to settle (fonts, resizing, a new page) before measuring.
    const ro = new ResizeObserver(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setSpots(scatter(body, pathname)), 200);
    });
    document.fonts.ready.then(() => ro.observe(body));
    return () => {
      ro.disconnect();
      window.clearTimeout(timer);
      setSpots([]);
    };
  }, [home, pathname]);

  if (home) return null;
  return (
    <div aria-hidden data-scenery className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {spots.map((s) => (
        <div
          key={`${s.x}-${s.y}`}
          className="map-patch absolute"
          style={{ left: s.x, top: s.y, width: s.w, height: s.h, backgroundSize: `${s.map}px auto`, backgroundPosition: `${-s.left}px ${-s.top}px` }}
        />
      ))}
    </div>
  );
}

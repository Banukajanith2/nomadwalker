"use client";

/**
 * The full map arrives folded, as a narrow zigzag of paper, and is pulled open sideways
 * until it lies flat, except for a small zigzag left along its top and bottom edge. It never turns (owner).
 *
 *  - It starts opening right away, as blank green paper, and is about half open while the
 *    map loads. Then the map appears on it and the same movement carries on until flat.
 *  - `sheet` is a picture of the loaded map. Each fold shows its own slice of it, so when
 *    the folds lie flat they match the live map underneath, which then takes over.
 *  - The number of folds is --folds in globals.css (.map-frame): fewer on phones.
 */
import { useLayoutEffect, useRef, useState } from "react";

const FOLDED = 80; // degrees each fold leans at the start: about a sixth of the full width (owner's picture)
const HALFWAY = 48; // as far as it opens before the map has loaded
const PULL = { loading: 2, loaded: 4.2 }; // how firmly it's pulled open

/**
 * Lay the folds hinge by hinge, each starting where the one before it ends. The top and
 * bottom edges always keep a dip of at least --zig px at every second fold line, and the shading never
 * drops below that of the open map's folds (.map-creases), so the live map matches it.
 */
function pose(box: HTMLElement, lean: number) {
  const panels = [...box.querySelectorAll<HTMLElement>("[data-fold]")];
  const w = box.clientWidth / panels.length;
  const r = (lean * Math.PI) / 180;
  const depth = w * Math.sin(r);
  const style = getComputedStyle(box);
  const distance = parseFloat(style.perspective) || 1500;
  const dip = Math.max(0, (parseFloat(style.getPropertyValue("--zig")) || 0) - (box.clientHeight / 2) * (depth / (distance + depth)));
  const rim = parseFloat(style.getPropertyValue("--rim")) || 0;
  const left = (box.clientWidth * (1 - Math.cos(r))) / 2;
  panels.forEach((panel, i) => {
    const back = i % 2 === 1; // every second fold starts at the back and comes forward
    panel.style.transform = `translate3d(${left + i * w * Math.cos(r)}px, 0, ${back ? -depth : 0}px) rotateY(${back ? -lean : lean}deg)`;
    panel.querySelector<HTMLElement>("[data-shade]")!.style.opacity = String(back ? Math.max(0.1, Math.sin(r) * 0.6) : Math.max(0.01, Math.sin(r) * 0.18));
    panel.style.clipPath = `polygon(0 ${back ? dip : 0}px, calc(100% + 1px) ${back ? 0 : dip}px, calc(100% + 1px) calc(100% - ${back ? 0 : dip}px), 0 calc(100% - ${back ? dip : 0}px))`;
    // the map is printed inside a paper margin: along the top and bottom, and at both outer sides
    const from = i === 0 ? rim : 0;
    const to = i === panels.length - 1 ? w - rim : w + 1;
    const top = (x: number) => rim + dip * (back ? 1 - x / w : x / w);
    panel.querySelector<HTMLElement>("[data-print]")!.style.clipPath = `polygon(${from}px ${top(from)}px, ${to}px ${top(to)}px, ${to}px calc(100% - ${top(to)}px), ${from}px calc(100% - ${top(from)}px))`;
  });
}

interface Props {
  sheet: HTMLCanvasElement | null;
  onOpen: () => void;
}

export function MapFold({ sheet, onOpen }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [folds, setFolds] = useState(0);
  const loaded = useRef(false);
  const done = useRef(onOpen);
  useLayoutEffect(() => {
    done.current = onOpen;
  });

  useLayoutEffect(() => {
    // A link to one trip, or reduced motion, goes straight to the live map: no folds
    // (unless a picture of the map does come, e.g. after refreshing a trip's link).
    const straight = window.matchMedia("(prefers-reduced-motion: reduce)").matches || new URLSearchParams(window.location.search).has("trip");
    if (straight && !sheet) return;
    setFolds(Number(getComputedStyle(ref.current!).getPropertyValue("--folds")) || 6);
  }, [sheet]);

  // Pulled open like by a soft spring, so it speeds up smoothly when the map arrives.
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box || !folds) return;
    let lean = FOLDED;
    let speed = 0;
    let frame = 0;
    let last = 0;
    pose(box, lean);
    const tick = (now: number) => {
      const dt = Math.min((now - (last || now)) / 1000, 0.04);
      last = now;
      const pull = loaded.current ? PULL.loaded : PULL.loading;
      speed += (pull * pull * ((loaded.current ? 0 : HALFWAY) - lean) - 2 * pull * speed) * dt;
      lean += speed * dt;
      const flat = loaded.current && lean < 0.4;
      pose(box, flat ? 0 : lean);
      if (flat) done.current();
      else frame = requestAnimationFrame(tick);
    };
    // Opens once a good part of it is on screen, so nobody scrolls down to miss it.
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        seen.disconnect();
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.2 },
    );
    seen.observe(box);
    // The slices only fit the size they were cut for: a resize then goes straight to the live map.
    const onResize = () => loaded.current && done.current();
    window.addEventListener("resize", onResize);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", onResize);
    };
  }, [folds]);

  // The map is here: print it on the folds.
  useLayoutEffect(() => {
    const box = ref.current;
    if (!box || !sheet || !folds) return;
    const w = box.clientWidth / folds;
    const px = sheet.width / box.clientWidth;
    box.querySelectorAll("canvas").forEach((slice, i) => {
      // a hair wider than its fold, so no gap shows between two folds
      slice.width = Math.ceil((w + 1) * px);
      slice.height = sheet.height;
      slice.style.width = `${slice.width / px}px`;
      slice.getContext("2d")!.drawImage(sheet, -i * w * px, 0);
      slice.style.opacity = "1";
    });
    loaded.current = true;
  }, [sheet, folds]);

  return (
    <div ref={ref} data-folded aria-hidden className="map-fold pointer-events-none absolute inset-0 z-10">
      {Array.from({ length: folds }, (_, i) => (
        <div key={i} data-fold className="absolute inset-y-0 left-0 map-rim origin-left" style={{ width: `${100 / folds}%` }}>
          <div data-print className="absolute inset-y-0 left-0 w-[calc(100%+1px)] bg-island">
            <canvas className="block h-full max-w-none opacity-0 transition-opacity duration-500" />
          </div>
          <span data-shade className="absolute inset-0 bg-night" />
        </div>
      ))}
    </div>
  );
}

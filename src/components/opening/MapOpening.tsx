"use client";

/**
 * How a visit to the home page starts, like a travel map being painted (owner's idea):
 *  1. wet watercolour spreads over blank paper from the middle of the screen (watercolour.ts),
 *  2. as it dries it uncovers the background map, whose roads grow outward (roads.ts),
 *  3. the header drops in and the hero plays its own entrance; then the page is as usual.
 *
 * openingScript.ts decides whether it plays (data-opening on <html>); the page waits, hidden, behind
 * it (globals.css, "Opening"). The paint lies between the page background and the content and ends
 * up fully see-through. A tap, scroll or key press skips to the page.
 */
import { useEffect, useRef } from "react";
import { roadArrivals } from "./roads";
import { watercolour } from "./watercolour";

const LENGTH = 3000; // ms, the whole painting
const PAGE_AT = 0.52; // the page starts coming in when it's this far

declare global {
  interface Window {
    __opening?: number;
  }
}

export function MapOpening() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const html = document.documentElement;
    const canvas = ref.current;
    if (!canvas || html.dataset.opening !== "map") return;
    window.clearTimeout(window.__opening);
    let frame = 0;
    let cleanUp = 0;
    let over = false;

    const showPage = () => {
      if (html.dataset.opening === "map") html.dataset.opening = "page";
    };
    const skips = ["pointerdown", "wheel", "touchmove", "keydown", "resize"] as const;
    const end = () => {
      if (over) return;
      over = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(guard);
      skips.forEach((s) => window.removeEventListener(s, end));
      showPage();
      canvas.dataset.done = ""; // fades out whatever paint is left
      cleanUp = window.setTimeout(() => {
        delete html.dataset.opening;
        canvas.getContext("webgl")?.getExtension("WEBGL_lose_context")?.loseContext();
      }, 1000);
    };
    const guard = window.setTimeout(end, 7000);
    skips.forEach((s) => window.addEventListener(s, end, { passive: true }));

    const map = new Image();
    map.src = "/textures/road-map.webp";
    map
      .decode()
      .then(async () => {
        if (over) return;
        const tile = parseFloat(getComputedStyle(document.body).backgroundSize) || 1152;
        const paint = await watercolour(canvas, roadArrivals(map, canvas.clientWidth, canvas.clientHeight, tile));
        if (over) return;
        if (!paint) return end();
        let t = 0;
        let last = 0;
        const tick = (now: number) => {
          // A slow moment (the page is still loading) pauses the paint instead of making it jump.
          t += Math.min(now - (last || now), 50) / LENGTH;
          last = now;
          paint(Math.min(1, t));
          canvas.dataset.painting = "";
          if (t >= PAGE_AT) showPage();
          if (t < 1) frame = requestAnimationFrame(tick);
          else end();
        };
        frame = requestAnimationFrame(tick);
      })
      .catch(end);

    return () => {
      over = true;
      cancelAnimationFrame(frame);
      window.clearTimeout(guard);
      window.clearTimeout(cleanUp);
      skips.forEach((s) => window.removeEventListener(s, end));
      if (html.dataset.opening === "page") delete html.dataset.opening;
    };
  }, []);

  return <canvas ref={ref} aria-hidden className="opening" />;
}

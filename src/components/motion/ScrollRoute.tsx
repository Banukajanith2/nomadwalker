"use client";

/**
 * A dotted trail that winds down behind the page and draws itself as you
 * scroll, like following a route on a map. Opaque sections (hero, ocean map)
 * cover it, so it seems to pass under them.
 *
 * Usage: put it as the first child of a `relative isolate` wrapper.
 * Scroll progress is written to a CSS variable (no React re-renders).
 */
import { useEffect, useRef } from "react";

// A meandering path in a 100 × 1000 box, stretched to the wrapper's size.
const PATH =
  "M20 0 C20 40 80 60 78 110 S15 170 22 230 S85 300 80 360 S12 430 18 500 S88 570 82 640 S15 700 25 770 S85 840 78 900 S50 970 50 1000";

export function ScrollRoute() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    const host = svg?.parentElement;
    if (!svg || !host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      svg.style.setProperty("--progress", "1");
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = host.getBoundingClientRect();
      // 0 when the wrapper's top reaches the middle of the screen, 1 at its bottom.
      const p = (innerHeight * 0.6 - r.top) / r.height;
      svg.style.setProperty("--progress", Math.min(1, Math.max(0, p)).toFixed(4));
    };
    const onScroll = () => (raf ||= requestAnimationFrame(update));
    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox="0 0 100 1000"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 -z-10 size-full"
    >
      <defs>
        <mask id="scroll-route-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="100" height="1000">
          <path d={PATH} pathLength={1} className="scroll-route-mask" fill="none" stroke="#fff" strokeWidth="40" vectorEffect="non-scaling-stroke" />
        </mask>
      </defs>
      {/* faint full trail (the route ahead) */}
      <path d={PATH} fill="none" stroke="#9c8158" strokeOpacity=".18" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {/* the walked part, drawn by scroll */}
      <path d={PATH} mask="url(#scroll-route-mask)" fill="none" stroke="var(--color-campfire)" strokeOpacity=".75" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

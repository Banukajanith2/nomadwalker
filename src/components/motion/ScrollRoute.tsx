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
// It starts a little above the box (y −24, in the hero, just under the
// "Watch the latest film" button), so the SVG reaches 2.4% above the wrapper.
const LEAD = 24;
const PATH =
  "M16 -17 C16 25 80 55 78 110 S15 170 22 230 S85 300 80 360 S12 430 18 500 S88 570 82 640 S15 700 25 770 S85 840 78 900 S50 970 50 1000";

export function ScrollRoute() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current;
    const host = svg?.parentElement;
    if (!svg || !host) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      svg.querySelector<SVGPathElement>("path[data-probe]")?.style.setProperty("stroke-dasharray", "none");
      return;
    }
    // The mask stroke is non-scaling, so the browser lays its dash out in
    // screen pixels, not in the stretched 100 × 1000 box. Sample the path once,
    // then on each update measure its on-screen length up to the height the
    // reader has scrolled to, and reveal exactly that much (in px).
    const probe = svg.querySelector<SVGPathElement>("path[data-probe]");
    const pts: [number, number][] = [];
    if (probe) {
      const total = probe.getTotalLength();
      const N = 600;
      for (let i = 0; i <= N; i++) {
        const q = probe.getPointAtLength((total * i) / N);
        pts.push([q.x, q.y]);
      }
    }

    let raf = 0;
    const update = () => {
      raf = 0;
      if (!probe || pts.length < 2) return;
      const r = svg.getBoundingClientRect();
      const sx = r.width / 100;
      const sy = r.height / (1000 + LEAD);
      // The tip follows a point 60% of the way down the screen.
      const targetY = ((innerHeight * 0.6 - r.top) / r.height) * (1000 + LEAD) - LEAD;
      let full = 0;
      let walked = -1;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1];
        const [x1, y1] = pts[i];
        const seg = Math.hypot((x1 - x0) * sx, (y1 - y0) * sy);
        if (walked < 0 && y1 >= targetY) {
          const t = y1 === y0 ? 1 : Math.min(1, Math.max(0, (targetY - y0) / (y1 - y0)));
          walked = full + seg * t;
        }
        full += seg;
      }
      if (walked < 0) walked = full;
      probe.style.strokeDasharray = `${full.toFixed(1)} ${full.toFixed(1)}`;
      probe.style.strokeDashoffset = (full - walked).toFixed(1);
    };
    const onScroll = () => (raf ||= requestAnimationFrame(update));

    // Fade the trail behind text boxes: a soft dark patch in the "dim" mask over
    // each text block (the `.calm` boxes: headings, the featured film text, the
    // About teaser), plus any `[data-trail-dim]`. Rebuilt when the layout changes.
    const dimGroup = svg.querySelector<SVGGElement>("g[data-dim]");
    const blur = svg.querySelector<SVGFEGaussianBlurElement>("feGaussianBlur[data-dim-blur]");
    const NS = "http://www.w3.org/2000/svg";
    const buildDim = () => {
      if (!dimGroup) return;
      const r = svg.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const sx = r.width / 100;
      const sy = r.height / (1000 + LEAD);
      const pad = 20; // px around the box
      blur?.setAttribute("stdDeviation", `${(6 / sx).toFixed(3)} ${(6 / sy).toFixed(3)}`);
      dimGroup.replaceChildren();
      host.querySelectorAll<HTMLElement>(".calm, [data-trail-dim]").forEach((el) => {
        if (el.parentElement?.closest(".calm, [data-trail-dim]")) return; // only the outer box
        const b = el.getBoundingClientRect();
        if (!b.width || !b.height) return;
        const rect = document.createElementNS(NS, "rect");
        rect.setAttribute("x", ((b.left - r.left - pad) / sx).toFixed(3));
        rect.setAttribute("y", ((b.top - r.top - pad) / sy - LEAD).toFixed(3));
        rect.setAttribute("width", ((b.width + pad * 2) / sx).toFixed(3));
        rect.setAttribute("height", ((b.height + pad * 2) / sy).toFixed(3));
        dimGroup.appendChild(rect);
      });
    };
    let dimRaf = 0;
    const onLayout = () => {
      cancelAnimationFrame(dimRaf);
      dimRaf = requestAnimationFrame(buildDim);
    };
    const ro = new ResizeObserver(onLayout);
    ro.observe(host);
    // Reveal animations move text into place; measure again once they settle.
    host.addEventListener("transitionend", onLayout);
    addEventListener("load", onLayout);
    buildDim();

    update();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(dimRaf);
      ro.disconnect();
      host.removeEventListener("transitionend", onLayout);
      removeEventListener("load", onLayout);
    };
  }, []);

  return (
    <svg
      ref={ref}
      aria-hidden
      viewBox={`0 ${-LEAD} 100 ${1000 + LEAD}`}
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 -z-10 h-[102.4%] w-full"
      style={{ top: "-2.4%" }}
    >
      <defs>
        <mask id="scroll-route-mask" maskUnits="userSpaceOnUse" x="0" y={-LEAD} width="100" height={1000 + LEAD}>
          <path d={PATH} data-probe className="scroll-route-mask" fill="none" stroke="#fff" strokeWidth="40" vectorEffect="non-scaling-stroke" />
        </mask>
        {/* white = trail fully shown; the patches over text boxes hide it completely */}
        <filter id="scroll-route-dim-blur" x="-20%" y="-5%" width="140%" height="110%">
          <feGaussianBlur data-dim-blur stdDeviation="1 3" />
        </filter>
        <mask id="scroll-route-dim" maskUnits="userSpaceOnUse" x="0" y={-LEAD} width="100" height={1000 + LEAD}>
          <rect x="0" y={-LEAD} width="100" height={1000 + LEAD} fill="#fff" />
          <g data-dim fill="#000" filter="url(#scroll-route-dim-blur)" />
        </mask>
      </defs>
      <g mask="url(#scroll-route-dim)">
      {/* faint full trail (the route ahead) */}
      <path d={PATH} fill="none" stroke="#9c8158" strokeOpacity=".18" strokeWidth="2" strokeDasharray="2 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      {/* the walked part, drawn by scroll */}
      <path d={PATH} mask="url(#scroll-route-mask)" fill="none" stroke="var(--color-campfire)" strokeOpacity=".75" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  );
}

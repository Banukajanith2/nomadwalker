/**
 * "The Walker's Map of Sri Lanka": the real island outline (Natural Earth data)
 * with every film pinned at its real coordinates, joined by a dotted route in
 * the order the trips happened.
 *
 * How it is built:
 *  - Island, decorations and route: one SVG (see lib/geo.ts for the projection).
 *  - Pins: numbered HTML dots on top (positioned in %), so they are real links.
 *    Only pins on the map (no cards), so it stays calm however many trips there are.
 *  - The list beside it shows the latest 5 trips, newest first, with the same
 *    numbers as their pins, then a "View the full map" button (/map, to be built).
 *  - Animation: when the map scrolls into view, the island fades in, the route
 *    draws itself and each pin pops up as the route reaches it.
 *    Pure CSS (see "Map" in globals.css); respects reduced motion.
 *
 * Illustrations come from /public/illustrations and can be swapped for final art.
 */
import Link from "next/link";
import { RevealOnView } from "@/components/ui/RevealOnView";
import { formatDate } from "@/lib/films";
import { MAP_H, MAP_W, TOWNS, hillsPath, islandPath, project, smoothOpenPath } from "@/lib/geo";
import type { Film } from "@/lib/types";
import { illustration } from "@/lib/illustrations";

/** Decorative pieces in map units: [file, x, y, width, animation class]. */
const DECOR: [string, number, number, number, string][] = [
  ["wave", 20, 330, 60, "map-bob"],
  ["wave", 480, 420, 64, "map-bob [animation-delay:-1.5s]"],
  ["wave", 500, 760, 60, "map-bob [animation-delay:-2.6s]"],
  ["wave", 300, 905, 56, "map-bob [animation-delay:-0.8s]"],
  ["wave", 420, 70, 50, "map-bob [animation-delay:-3.1s]"],
  ["boat", 20, 520, 70, "map-rock"],
  ["boat", 470, 850, 64, "map-rock [animation-delay:-2s]"],
  ["boat", 470, 230, 58, "map-rock [animation-delay:-4s]"],
  ["palm", 150, 60, 34, ""],
  ["palm", 400, 300, 34, ""],
  ["palm", 500, 490, 32, ""],
  ["palm", 112, 590, 32, ""],
  ["palm", 215, 850, 34, ""],
  ["palm", 430, 820, 32, ""],
];

/** How many trips the list beside the map shows. */
const LIST_COUNT = 5;
const ROUTE_START = 0.4; // s: when the route starts drawing
const PER_STOP = 0.6; // s: time between pins popping up

/** Map units → % of the map box. */
const pct = (x: number, y: number) => ({ left: `${(x / MAP_W) * 100}%`, top: `${(y / MAP_H) * 100}%` });

export function JourneyMap({ films, heading }: { films: Film[]; heading?: React.ReactNode }) {
  // films arrive in journey order (oldest first)
  const pins = films.map((f) => project(f.location.lat, f.location.lon));
  const stops = films.map((film, i) => ({ film, n: i + 1, pin: pins[i], delay: ROUTE_START + 0.3 + i * PER_STOP }));
  const latest = [...stops].reverse().slice(0, LIST_COUNT);
  const route = smoothOpenPath(pins);
  const ratio = MAP_W / MAP_H;

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[auto_1fr] lg:gap-16">
      {/* Mobile: heading above the map. Desktop: heading sits in the right column. */}
      <div className="lg:hidden">{heading}</div>

      {/* Width is capped so the whole island always fits on screen. */}
      <RevealOnView
        className="relative mx-auto w-full max-w-(--map-w) lg:w-(--map-w)"
        style={
          {
            aspectRatio: `${MAP_W} / ${MAP_H}`,
            "--map-w": `min(560px, calc((100svh - 6rem) * ${ratio.toFixed(3)}))`,
          } as React.CSSProperties
        }
      >
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="absolute inset-0 size-full overflow-visible" role="img" aria-label="Map of Sri Lanka showing where each film was made">
          <defs>
            <filter id="island-shadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="0" dy="10" stdDeviation="10" floodColor="#0c3646" floodOpacity=".35" />
            </filter>
            <mask id="route-mask" maskUnits="userSpaceOnUse">
              <path
                d={route}
                pathLength={1}
                className="route-reveal"
                style={{ transitionDelay: `${ROUTE_START}s`, transitionDuration: `${films.length * PER_STOP}s` }}
                fill="none"
                stroke="#fff"
                strokeWidth="16"
                strokeLinecap="round"
              />
            </mask>
          </defs>

          {/* Island: sand beach (thick stroke behind), green land, darker highlands */}
          <g className="map-island">
            <path d={islandPath} fill="var(--color-sand)" stroke="var(--color-sand)" strokeWidth="14" strokeLinejoin="round" filter="url(#island-shadow)" />
            <path d={islandPath} fill="var(--color-island)" />
            <path d={hillsPath} fill="var(--color-forest)" opacity=".5" />
            <text x="395" y="555" fontSize="24" textAnchor="middle" className="font-hand" fill="#173b20" opacity=".75">
              Hill Country
            </text>
          </g>

          {/* Decorations */}
          {DECOR.map(([file, x, y, w, anim], i) => (
            <image key={i} href={illustration(file)} x={x} y={y} width={w} height={w} preserveAspectRatio="xMidYMid meet" className={anim} />
          ))}

          {/* Compass: the needle swings into place when the map appears */}
          <g transform="translate(496 12)">
            <image href="/illustrations/compass.svg" width="92" height="92" className="map-compass" />
          </g>

          {/* Handwritten sea labels */}
          <g className="font-hand" fill="#ffffff" opacity=".9">
            <text x="470" y="170" fontSize="28" textAnchor="middle">Bay of Bengal</text>
            <text x="470" y="725" fontSize="28" textAnchor="middle" transform="rotate(-8 470 725)">Indian Ocean</text>
            <text x="70" y="250" fontSize="22" textAnchor="middle" transform="rotate(-70 70 250)">Gulf of Mannar</text>
          </g>

          {/* Reference towns */}
          {TOWNS.map((t) => {
            const p = project(t.lat, t.lon);
            const end = t.anchor === "end";
            return (
              <g key={t.name}>
                <circle cx={p.x} cy={p.y} r="4" fill="#fff" stroke="#17302f" strokeWidth="2" />
                <text
                  x={end ? p.x - 9 : p.x + 9}
                  y={p.y + 5}
                  textAnchor={t.anchor}
                  fontSize="15"
                  fontWeight="700"
                  fill="#17302f"
                  opacity=".7"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  {t.name}
                </text>
              </g>
            );
          })}

          {/* Journey route: dotted line, revealed by the mask */}
          <path d={route} mask="url(#route-mask)" fill="none" stroke="var(--color-campfire)" strokeWidth="4.5" strokeDasharray="0.1 10" strokeLinecap="round" />

        </svg>

        {/* Pins: numbered waypoint dots at the real location */}
        {stops.map((s) => (
          <Link
            key={`pin-${s.film.slug}`}
            href={`/map?trip=${s.film.slug}`}
            aria-label={`${s.n}. ${s.film.titleEn}, ${s.film.location.name}: show on the full map`}
            title={s.film.location.name}
            className="map-pop absolute z-10 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-campfire text-[11px] font-extrabold text-night shadow-md hover:scale-125! md:size-5 md:text-[10px]"
            style={{ ...pct(s.pin.x, s.pin.y), transitionDelay: `${s.delay}s` }}
          >
            <span aria-hidden className="map-ping absolute inset-0 rounded-full bg-campfire" style={{ animationDelay: `${s.delay + 0.4}s` }} />
            <span className="relative">{s.n}</span>
          </Link>
        ))}

      </RevealOnView>

      {/* The route as a list: readable on every screen, and the accessible version of the map */}
      <div>
        <div className="mb-8 hidden lg:block">{heading}</div>
        <ol className="space-y-3">
          {latest.map((s, i) => (
            <li key={s.film.slug} data-reveal="right" style={{ "--d": `${i * 90}ms` } as React.CSSProperties}>
              <Link
                href={`/map?trip=${s.film.slug}`}
                className="group flex items-center gap-4 rounded-2xl bg-white/10 p-3 pr-5 ring-1 ring-white/15 transition duration-300 hover:translate-x-1.5 hover:bg-white/20"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-full bg-campfire font-extrabold text-night transition group-hover:rotate-12">{s.n}</span>
                {/* eslint-disable-next-line @next/next/no-img-element -- small decorative SVG */}
                <img src={illustration(s.film.map.landmark)} alt="" className="size-12 shrink-0 transition duration-300 group-hover:-translate-y-1 group-hover:scale-110" />
                <span className="min-w-0">
                  <span className="block text-xs font-bold uppercase tracking-wider text-white/70">
                    {s.film.location.name} · {formatDate(s.film.published)}
                  </span>
                  <span className="block font-display text-lg font-bold leading-snug text-white">{s.film.titleEn}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
        {/* /map (every trip on one big map) is still to be built */}
        <Link
          href="/map"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-campfire px-5 py-2.5 font-extrabold text-night shadow-lg transition hover:-translate-y-0.5 hover:shadow-xl"
        >
          View the full map <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  );
}

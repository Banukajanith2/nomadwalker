/**
 * "You are here": a small taped card under the field notes with the island,
 * this trip's pin (highlighted, with a ping) and the other trips as faded
 * pins, plus how far it is from Colombo and a link to the full map.
 */
import Link from "next/link";
import { MAP_H, MAP_W, hillsPath, islandPath, project } from "@/lib/geo";
import { REGION_LABELS } from "@/lib/labels";
import type { Film } from "@/lib/types";

const COLOMBO = { lat: 6.9271, lon: 79.8612 };

/** Great-circle distance in km. */
function distanceKm(a: { lat: number; lon: number }, b: { lat: number; lon: number }) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

export function TripMiniMap({ film, others }: { film: Film; others: Film[] }) {
  const here = project(film.location.lat, film.location.lon);
  const km = Math.round(distanceKm(COLOMBO, film.location) / 5) * 5;
  const colombo = project(COLOMBO.lat, COLOMBO.lon);
  // Keep the label inside the map: put it on the side with more room.
  const labelLeft = here.x > MAP_W * 0.45;
  // A long name that would run off the card goes under the pin instead, nudged to stay inside.
  const nameWidth = film.location.name.length * 32; // about 0.45em a letter at 72px
  const fits = labelLeft ? here.x - 40 - nameWidth >= -20 : here.x + 40 + nameWidth <= MAP_W + 20;
  const label = fits
    ? { x: here.x + (labelLeft ? -40 : 40), y: here.y, anchor: labelLeft ? ("end" as const) : ("start" as const) }
    : {
        x: Math.min(Math.max(here.x, nameWidth / 2 - 10), MAP_W + 10 - nameWidth / 2),
        y: here.y + 76,
        anchor: "middle" as const,
      };

  return (
    <div data-reveal="pin" style={{ "--d": "150ms", "--tilt": "-1.2deg" } as React.CSSProperties} className="pt-3 lg:mt-12">
      <div className="print-tilt paper stitched relative flex items-center gap-5 rounded-2xl p-4 sm:gap-8 sm:p-6">
        <span aria-hidden className="tape tape-ocean -top-4 left-1/2 -translate-x-1/2 rotate-[8deg]" />

        <svg
          viewBox={`-30 -30 ${MAP_W + 60} ${MAP_H + 60}`}
          role="img"
          aria-label={`Map of Sri Lanka showing ${film.location.name}`}
          className="h-52 w-auto shrink-0 sm:h-64"
        >
          <rect x="-30" y="-30" width={MAP_W + 60} height={MAP_H + 60} rx="40" fill="var(--color-ocean)" opacity=".16" />
          <path d={islandPath} fill="var(--color-sand)" stroke="var(--color-sand)" strokeWidth="14" strokeLinejoin="round" />
          <path d={islandPath} fill="var(--color-island)" />
          <path d={hillsPath} fill="var(--color-forest)" opacity=".45" />

          {/* Colombo, for scale */}
          <circle cx={colombo.x} cy={colombo.y} r="9" fill="#fff" stroke="var(--color-ink)" strokeWidth="4" />

          {/* The other trips, faded */}
          {others.map((o) => {
            const p = project(o.location.lat, o.location.lon);
            return <circle key={o.slug} cx={p.x} cy={p.y} r="11" fill="var(--color-night)" opacity=".35" />;
          })}

          {/* This trip: a ping, the pin and its label */}
          <circle cx={here.x} cy={here.y} r="26" fill="var(--color-campfire)" className="mini-ping" />
          <circle cx={here.x} cy={here.y} r="22" fill="var(--color-campfire)" stroke="#fff" strokeWidth="7" />
          <g transform={`translate(${label.x} ${label.y})`}>
            <text
              textAnchor={label.anchor}
              dominantBaseline="middle"
              className="font-hand"
              fontSize="72"
              fill="var(--color-campfire-deep)"
              stroke="var(--color-paper)"
              strokeWidth="14"
              paintOrder="stroke"
            >
              {film.location.name}
            </text>
          </g>
        </svg>

        <div className="min-w-0">
          <p className="font-hand text-2xl text-campfire-deep sm:text-3xl">you are here</p>
          <p className="font-display text-2xl font-extrabold leading-tight sm:text-3xl">{film.location.name}</p>
          <p className="mt-1 text-sm font-semibold text-ink/65">{REGION_LABELS[film.location.region]}</p>
          <p className="mt-4 border-t border-dashed border-ink/20 pt-3 font-hand text-xl leading-snug text-ink/75">
            about {km} km from Colombo, as the crow flies
          </p>
          <Link
            href="/#map"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-ocean-deep underline-offset-4 hover:underline"
          >
            See every trip on the map <span aria-hidden>→</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

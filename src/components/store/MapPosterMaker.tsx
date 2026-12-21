"use client";

/**
 * "Your trail, on your wall": a live preview of a custom Sri Lanka wall map.
 * Visitors pick a style and frame, choose which of my trips to pin, add their
 * own places (search over /api/places), name it, and email me the order.
 *
 * The island comes from lib/geo.ts (passed in as path strings, so the coastline
 * data isn't shipped twice); places are projected here with the same numbers.
 */
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { bag, useMoney } from "@/components/store/cartStore";
import { posterOptions } from "@/data/products";
import { site } from "@/config/site";

export interface PosterTrip {
  slug: string;
  name: string;
  lat: number;
  lon: number;
}

interface Props {
  islandPath: string;
  hillsPath: string;
  mapW: number;
  mapH: number;
  geo: { lonMin: number; latMax: number; cosLat: number; scale: number };
  trips: PosterTrip[];
}

interface Place {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

interface Hit {
  name: string;
  detail: string;
  lat: number;
  lon: number;
}

// Poster sheet in SVG units (A-series shape, 1 : √2).
const PW = 600;
const PH = 848;
const MAP_SCALE = 0.68;
const LABEL = 22; // label font size on the poster

export function MapPosterMaker({ islandPath, hillsPath, mapW, geo, trips }: Props) {
  const uid = useId().replace(/:/g, "");
  const [styleId, setStyleId] = useState(posterOptions.styles[0].id);
  const [frameId, setFrameId] = useState(posterOptions.frames[0].id);
  const [size, setSize] = useState(posterOptions.sizes[1]);
  const [title, setTitle] = useState("My Sri Lanka");
  const [picked, setPicked] = useState<string[]>(trips.map((t) => t.slug));
  const [own, setOwn] = useState<Place[]>([]);
  const [route, setRoute] = useState(true);

  const { fmt } = useMoney();
  const price = posterOptions.pricesLKR[size];
  const style = posterOptions.styles.find((s) => s.id === styleId)!;
  const frame = posterOptions.frames.find((f) => f.id === frameId)!;

  const places: Place[] = useMemo(
    () => [...trips.filter((t) => picked.includes(t.slug)).map((t) => ({ id: t.slug, name: t.name, lat: t.lat, lon: t.lon })), ...own],
    [trips, picked, own],
  );
  const subtitle = `Sri Lanka · ${places.length} ${places.length === 1 ? "place" : "places"}`;

  // Island box on the poster: centred, near the top.
  const iw = mapW * MAP_SCALE;
  const ix = (PW - iw) / 2;
  const iy = 18;
  const toPoster = (lat: number, lon: number) => ({
    x: ix + (lon - geo.lonMin) * geo.cosLat * geo.scale * MAP_SCALE,
    y: iy + (geo.latMax - lat) * geo.scale * MAP_SCALE,
  });
  const pts = places.map((p) => ({ ...p, ...toPoster(p.lat, p.lon) }));
  const labels = placeLabels(pts);
  const routeD = pts.length > 1 ? `M${pts.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" L")}` : "";

  const toggleTrip = (slug: string) => setPicked((p) => (p.includes(slug) ? p.filter((s) => s !== slug) : [...p, slug]));
  const full = places.length >= posterOptions.maxPlaces;

  const order = `mailto:${site.email}?subject=${encodeURIComponent(`Custom wall map: ${title || "My Sri Lanka"}`)}&body=${encodeURIComponent(
    [
      "Hi! I'd like a custom wall map like this one:",
      "",
      `Title: ${title || "My Sri Lanka"}`,
      `Style: ${style.name}`,
      `Frame: ${frame.name}`,
      `Size: ${size}`,
      `Join the dots: ${route ? "yes" : "no"}`,
      `Places: ${places.map((p) => p.name).join(", ") || "(none yet)"}`,
    ].join("\n"),
  )}`;

  return (
    <div className="grid items-center gap-12 lg:grid-cols-[1fr_1.05fr] lg:gap-16">
      {/* ---------- The preview: a framed poster on the wall ---------- */}
      <div className="relative mx-auto w-full max-w-[26rem]">
        {/* the nail and wire it hangs from */}
        <svg aria-hidden viewBox="0 0 200 60" className="mx-auto -mb-2 block w-1/2 overflow-visible">
          <path d="M8 60 L100 8 L192 60" fill="none" stroke="#6f7a7c" strokeWidth="1.6" />
          <circle cx="100" cy="7" r="5" fill="#8f9698" stroke="#5d6466" strokeWidth="1.2" />
        </svg>
        <div className="poster-frame rotate-[-1deg]" style={{ "--frame": frame.colour } as React.CSSProperties}>
          <div className="bg-[#fffdf7] p-[5%] shadow-[inset_0_0_0_1px_rgba(0,0,0,.08),inset_0_3px_8px_rgba(0,0,0,.12)]">
            <svg viewBox={`0 0 ${PW} ${PH}`} className="block w-full" role="img" aria-label={`Preview: ${title}, ${subtitle}, ${style.name} style`}>
              <defs>
                <filter id={`grain-${uid}`}>
                  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" />
                  <feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .07 0" />
                  <feComposite in2="SourceGraphic" operator="in" />
                </filter>
              </defs>
              <rect width={PW} height={PH} fill={style.sea} style={{ transition: "fill .5s" }} />
              {/* faint latitude lines */}
              {[160, 300, 440, 580].map((y) => (
                <line key={y} x1="0" x2={PW} y1={y} y2={y} stroke={style.ink} strokeOpacity=".07" strokeDasharray="2 8" />
              ))}
              <g transform={`translate(${ix} ${iy}) scale(${MAP_SCALE})`}>
                <path d={islandPath} fill={style.land} stroke={style.ink} strokeOpacity=".25" strokeWidth={2 / MAP_SCALE} style={{ transition: "fill .5s" }} />
                <path d={hillsPath} fill={style.hills} opacity=".45" style={{ transition: "fill .5s" }} />
              </g>
              {route && routeD && (
                <path d={routeD} fill="none" stroke={style.accent} strokeWidth="3" strokeDasharray="1 9" strokeLinecap="round" strokeLinejoin="round" />
              )}
              {pts.map((p, i) => {
                const l = labels[i];
                return (
                  <g key={p.id} className="poster-pin">
                    <circle cx={p.x} cy={p.y} r="9" fill={style.accent} opacity=".22" />
                    <circle cx={p.x} cy={p.y} r="5" fill={style.accent} stroke={style.sea} strokeWidth="2" />
                    {l.leader && (
                      <path d={`M${p.x} ${p.y} L${l.x + (l.left ? 4 : -4)} ${l.y - 6}`} stroke={style.ink} strokeOpacity=".35" strokeWidth="1" />
                    )}
                    <text
                      x={l.x}
                      y={l.y}
                      textAnchor={l.left ? "end" : "start"}
                      fontSize={LABEL}
                      fill={style.ink}
                      style={{ fontFamily: "var(--font-hand)" }}
                    >
                      {p.name}
                    </text>
                  </g>
                );
              })}
              {/* compass */}
              <g transform="translate(528 82)" fill="none" stroke={style.ink} strokeOpacity=".6">
                <circle r="22" strokeWidth="1.5" />
                <path d="M0 -30 L6 0 L0 30 L-6 0 Z" fill={style.ink} fillOpacity=".55" stroke="none" />
                <text y="-36" textAnchor="middle" fontSize="14" fontWeight="800" fill={style.ink} stroke="none" style={{ fontFamily: "var(--font-display)" }}>
                  N
                </text>
              </g>
              {/* title block */}
              <line x1="210" x2="390" y1="686" y2="686" stroke={style.ink} strokeOpacity=".35" />
              <text
                x={PW / 2}
                y="744"
                textAnchor="middle"
                fontSize={title.length > 18 ? 40 : 54}
                fontWeight="800"
                letterSpacing="-1"
                fill={style.ink}
                style={{ fontFamily: "var(--font-display)", transition: "fill .5s" }}
              >
                {title || "My Sri Lanka"}
              </text>
              <text x={PW / 2} y="784" textAnchor="middle" fontSize="17" fontWeight="700" letterSpacing="5" fill={style.ink} fillOpacity=".7" style={{ fontFamily: "var(--font-display)" }}>
                {subtitle.toUpperCase()}
              </text>
              <text x={PW / 2} y="818" textAnchor="middle" fontSize="13" letterSpacing="3" fill={style.ink} fillOpacity=".45" style={{ fontFamily: "var(--font-display)" }}>
                7.8731° N · 80.7718° E
              </text>
              <rect width={PW} height={PH} filter={`url(#grain-${uid})`} />
            </svg>
          </div>
        </div>
        <p className="mt-4 text-center font-hand text-xl text-muted">preview · {size} · {frame.name.toLowerCase()} frame</p>
      </div>

      {/* ---------- The options, on a paper card ---------- */}
      <div className="paper stitched relative rounded-md p-6 sm:p-8">
        <span aria-hidden className="tape tape-leaf -left-6 top-2 w-24 -rotate-[35deg]" />
        <ol className="space-y-7">
          <Step n={1} label="Name it">
            <input
              value={title}
              maxLength={28}
              onChange={(e) => setTitle(e.target.value)}
              aria-label="Map title"
              className="w-full rounded-md border-[1.5px] border-dashed border-ink/25 bg-white/70 px-3.5 py-2.5 font-display text-lg font-bold outline-none transition focus:border-campfire focus:bg-white"
            />
          </Step>

          <Step n={2} label="Pick the look">
            <div className="flex flex-wrap gap-2.5" role="radiogroup" aria-label="Map style">
              {posterOptions.styles.map((s) => (
                <Choice key={s.id} on={s.id === styleId} onClick={() => setStyleId(s.id)}>
                  <span aria-hidden className="relative size-5 overflow-hidden rounded-full border border-ink/15" style={{ background: s.sea }}>
                    <span className="absolute inset-[30%_20%_10%_35%] rounded-[40%_60%_50%_50%]" style={{ background: s.land }} />
                  </span>
                  {s.name}
                </Choice>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5" role="radiogroup" aria-label="Frame">
              {posterOptions.frames.map((f) => (
                <Choice key={f.id} on={f.id === frameId} onClick={() => setFrameId(f.id)}>
                  <span aria-hidden className="size-5 rounded-[3px] border-[3px]" style={{ borderColor: f.colour, background: "#fffdf7" }} />
                  {f.name} frame
                </Choice>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2.5" role="radiogroup" aria-label="Size">
              {posterOptions.sizes.map((s) => (
                <Choice key={s} on={s === size} onClick={() => setSize(s)}>
                  {s}
                </Choice>
              ))}
            </div>
          </Step>

          <Step n={3} label="Pin your places">
            <p className="mb-2.5 text-sm text-muted">My trips are pinned to start with. Tap to remove them, or add places you&apos;ve been.</p>
            <div className="flex flex-wrap gap-2">
              {trips.map((t) => {
                const on = picked.includes(t.slug);
                return (
                  <button
                    key={t.slug}
                    type="button"
                    aria-pressed={on}
                    disabled={!on && full}
                    onClick={() => toggleTrip(t.slug)}
                    className={`rounded-full border-[1.5px] border-dashed px-3 py-1 text-sm font-bold transition disabled:opacity-40 ${
                      on ? "border-campfire bg-campfire/15 text-campfire-deep" : "border-ink/25 text-ink/55 line-through decoration-ink/30 hover:text-ink"
                    }`}
                  >
                    {t.name}
                  </button>
                );
              })}
              {own.map((p) => (
                <span key={p.id} className="inline-flex items-center gap-1 rounded-full bg-ocean/15 py-1 pl-3 pr-1.5 text-sm font-bold text-ocean-deep">
                  {p.name}
                  <button
                    type="button"
                    aria-label={`Remove ${p.name}`}
                    onClick={() => setOwn((o) => o.filter((x) => x.id !== p.id))}
                    className="grid size-5 place-items-center rounded-full transition hover:bg-ocean/25"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
            <PlaceSearch
              disabled={full}
              onPick={(h) =>
                setOwn((o) => (o.some((x) => x.name === h.name) ? o : [...o, { id: `own-${h.name}-${h.lat}`, name: h.name, lat: h.lat, lon: h.lon }]))
              }
            />
            {full && <p className="mt-2 font-hand text-lg text-campfire-deep">That&apos;s {posterOptions.maxPlaces} places, a full map!</p>}
            <label className="mt-4 flex cursor-pointer items-center gap-2.5 text-sm font-bold text-ink/80">
              <input type="checkbox" checked={route} onChange={(e) => setRoute(e.target.checked)} className="size-4 accent-[var(--color-campfire)]" />
              Join the dots with a trail
            </label>
          </Step>
        </ol>

        <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 border-t-2 border-dashed border-ink/15 pt-6">
          <p className="font-display text-2xl font-extrabold">{fmt(price)}</p>
          <button
            type="button"
            disabled={places.length === 0}
            onClick={() =>
              bag.add({
                slug: "custom-wall-map",
                name: `Wall map: ${title || "My Sri Lanka"}`,
                kind: "poster",
                size,
                options: [`${style.name} style`, `${frame.name} frame`, route ? "trail joined" : "no trail", `Places: ${places.map((p) => p.name).join(", ")}`],
                priceLKR: price,
              })
            }
            className="ticket inline-flex items-center gap-2 bg-campfire px-7 py-3 font-display font-bold text-night transition hover:bg-[#ff9d3d] disabled:opacity-50"
          >
            Add to bag
          </button>
          <a href={order} className="font-hand text-xl leading-tight text-muted underline decoration-dotted underline-offset-4 hover:text-ink">
            or ask me about it first
          </a>
        </div>
      </div>
    </div>
  );
}

/**
 * Place each pin's name so names never overlap: try right of the pin, then left,
 * then step further down (with a thin leader line back to the pin).
 * Width is estimated from the handwriting font (about 0.42em per letter).
 */
function placeLabels(pts: { x: number; y: number; name: string }[]) {
  type Box = { x0: number; x1: number; y0: number; y1: number };
  const boxes: Box[] = [];
  const hit = (b: Box) => boxes.some((o) => b.x0 < o.x1 && b.x1 > o.x0 && b.y0 < o.y1 && b.y1 > o.y0);
  // also keep clear of the other pins
  pts.forEach((p) => boxes.push({ x0: p.x - 6, x1: p.x + 6, y0: p.y - 6, y1: p.y + 6 }));
  const out: { x: number; y: number; left: boolean; leader: boolean }[] = new Array(pts.length);
  const order = pts.map((p, i) => i).sort((a, b) => pts[a].y - pts[b].y);
  for (const i of order) {
    const p = pts[i];
    const w = p.name.length * LABEL * 0.42 + 4;
    const prefer = p.x > PW * 0.6 ? [true, false] : [false, true];
    let placed = false;
    for (let step = 0; step < 14 && !placed; step++) {
      const dy = step === 0 ? 0 : Math.ceil(step / 2) * (step % 2 ? 1 : -1) * (LABEL * 0.9);
      for (const left of prefer) {
        const x = p.x + (left ? -12 : 12);
        const y = p.y + 7 + dy;
        const box = { x0: left ? x - w : x, x1: left ? x : x + w, y0: y - LABEL * 0.75, y1: y + LABEL * 0.2 };
        if (box.x0 < 8 || box.x1 > PW - 8 || hit(box)) continue;
        boxes.push(box);
        out[i] = { x, y, left, leader: Math.abs(dy) > LABEL * 0.6 };
        placed = true;
        break;
      }
    }
    if (!placed) out[i] = { x: p.x + 12, y: p.y + 7, left: false, leader: false };
  }
  return out;
}

function Step({ n, label, children }: { n: number; label: string; children: React.ReactNode }) {
  return (
    <li>
      <p className="mb-3 flex items-baseline gap-2.5">
        <span className="font-hand text-3xl leading-none text-campfire-deep">{n}.</span>
        <span className="font-display text-lg font-extrabold">{label}</span>
      </p>
      {children}
    </li>
  );
}

function Choice({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={`inline-flex items-center gap-2 rounded-full border-[1.5px] px-3.5 py-1.5 text-sm font-bold transition ${
        on ? "border-ink bg-ink text-paper" : "border-dashed border-ink/25 bg-white/50 text-ink/75 hover:border-ink/50"
      }`}
    >
      {children}
    </button>
  );
}

/** "Add a place": search our own place list (/api/places), arrow keys + Enter. */
function PlaceSearch({ onPick, disabled }: { onPick: (h: Hit) => void; disabled: boolean }) {
  const listId = useId();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    clearTimeout(timer.current);
    if (q.trim().length < 2) return;
    const ctrl = new AbortController();
    timer.current = setTimeout(() => {
      fetch(`/api/places?q=${encodeURIComponent(q.trim())}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((d: { places: Hit[] }) => {
          setHits(d.places);
          setActive(0);
        })
        .catch(() => {});
    }, 180);
    return () => {
      clearTimeout(timer.current);
      ctrl.abort();
    };
  }, [q]);

  const shown = q.trim().length >= 2 ? hits : [];

  const pick = (h: Hit) => {
    onPick(h);
    setQ("");
    setHits([]);
    setOpen(false);
  };

  return (
    <div className="relative mt-3">
      <input
        value={q}
        disabled={disabled}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={(e) => {
          if (!shown.length) return;
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => (a + 1) % shown.length);
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => (a - 1 + shown.length) % shown.length);
          } else if (e.key === "Enter") {
            e.preventDefault();
            pick(shown[active]);
          } else if (e.key === "Escape") setOpen(false);
        }}
        placeholder="+ Add a place you've been (e.g. Ella)"
        role="combobox"
        aria-expanded={open && shown.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={open && shown.length ? `${listId}-${active}` : undefined}
        aria-label="Add a place"
        className="w-full rounded-md border-[1.5px] border-dashed border-ink/25 bg-white/70 px-3.5 py-2 text-sm outline-none transition placeholder:text-ink/45 focus:border-ocean focus:bg-white disabled:opacity-50"
      />
      {open && shown.length > 0 && (
        <ul id={listId} role="listbox" className="paper absolute inset-x-0 top-full z-20 mt-1.5 max-h-64 overflow-auto rounded-md py-1.5">
          {shown.map((h, i) => (
            <li
              key={`${h.name}-${h.lat}`}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(h);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-baseline justify-between gap-3 px-3.5 py-1.5 text-sm ${i === active ? "bg-ocean/12" : ""}`}
            >
              <span className="font-bold">{h.name}</span>
              <span className="text-xs text-muted">{h.detail}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

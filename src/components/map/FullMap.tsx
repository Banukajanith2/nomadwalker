"use client";

/**
 * The full map (/map): every trip as a photo pin on a real map of Sri Lanka.
 *
 *  - Map: MapLibre with OpenFreeMap's free OpenStreetMap tiles, recoloured to match the
 *    site (mapStyle.ts). Loaded only on this page.
 *  - Photo pins: a small white card with the trip's photo whose bottom narrows into an
 *    arrow at the real spot (.photo-pin in globals.css). Pins that would overlap become
 *    a stack with a count; clicking a stack zooms in until they separate.
 *  - Clicking a pin flies the map in close (real roads, villages) with the spot in the
 *    free part of the map, and opens the trip panel: on the right on desktop, as a sheet
 *    at the bottom on phones. The open trip is kept in the address (?trip=slug), so
 *    the view can be shared.
 *  - "Get directions" in the panel: type a starting place (searched in our own Sri
 *    Lanka gazetteer, /api/places) or use the phone's location, and the driving route
 *    is drawn on the map with its distance and time (/api/route, OpenRouteService).
 *    "Open in Google Maps" always works, even without a starting point.
 *  - It arrives as a folded paper zigzag and is pulled open once loaded (MapFold.tsx). A link to
 *    one trip skips that and goes straight to the place.
 */
import "maplibre-gl/dist/maplibre-gl.css";
import type { GeoJSONSource, Map as MLMap, StyleSpecification } from "maplibre-gl";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { MapFold } from "@/components/map/MapFold";
import { ROUTE, STYLE_URL, recolour } from "@/components/map/mapStyle";

export interface FullMapTrip {
  slug: string;
  title: string;
  titleSi?: string;
  place: string;
  placeFull: string;
  region: string;
  date: string;
  duration: string;
  summary: string;
  image: string;
  lat: number;
  lon: number;
}

interface Group {
  key: string;
  lat: number;
  lon: number;
  members: FullMapTrip[];
}

type LngLat = [number, number];

const PIN_W = 76;
const PIN_H = 92;
const PANEL_W = 420; // desktop panel width + gap, in px
const TRIP_ZOOM = 12;
/**
 * The most of Sri Lanka the map ever shows at once, in degrees: the overview the owner
 * approved (about Kurunegala to Pottuvil, Matale to Ratnapura). On a bigger screen, or
 * with the browser zoomed out, the map zooms in to keep to it.
 */
const MAX_SPAN = { lon: 3.2, lat: 1.45 }; // how close a trip opens

const boundsOf = (pts: { lat: number; lon: number }[]): [LngLat, LngLat] => [
  [Math.min(...pts.map((p) => p.lon)), Math.min(...pts.map((p) => p.lat))],
  [Math.max(...pts.map((p) => p.lon)), Math.max(...pts.map((p) => p.lat))],
];

/**
 * How much of the map's bottom the paper margin and its zigzag take, in px (the page sets
 * --map-foot on the section). Controls, the panel and every fit stay above it.
 */
const footPx = (el: HTMLElement | null) => {
  const v = el ? getComputedStyle(el).getPropertyValue("--map-foot").trim() : "";
  const n = parseFloat(v) || 0;
  return v.endsWith("rem") ? n * parseFloat(getComputedStyle(document.documentElement).fontSize) : n;
};

/** A clip-path whose top edge runs through these points, and whose bottom edge mirrors it. */
const zigzag = (points: [number, number][]) =>
  `polygon(${[
    ...points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`),
    ...[...points].reverse().map(([x, y]) => `${x.toFixed(1)}px calc(100% - ${y.toFixed(1)}px)`),
  ].join(", ")})`;

const ISLAND: [LngLat, LngLat] = [
  [79.6, 5.9],
  [81.9, 9.85],
];

export function FullMap({ trips }: { trips: FullMapTrip[] }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const creasesRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null); // the map's paper, cut to a zigzag along the top and bottom
  const shadowRef = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLDivElement>(null); // the map itself, printed inside the paper margin
  const foldRef = useRef<{ west: number; east: number } | null>(null); // two folds of the paper, as longitudes

  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sheet, setSheet] = useState<HTMLCanvasElement | null>(null); // the loaded map as a picture, for the folds
  const [open, setOpen] = useState(false); // unfolded: the live map, pins and buttons take over
  const [groups, setGroups] = useState<Group[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [intro, setIntro] = useState(true);
  const trip = trips.find((t) => t.slug === selected) ?? null;

  /** Space the open panel takes, so the map centres things in the free part. */
  const padding = useCallback(() => {
    const el = boxRef.current;
    const h = el?.clientHeight ?? 800;
    const wide = (el?.clientWidth ?? 0) >= 1024;
    const foot = footPx(el);
    return wide ? { top: 130, bottom: 50 + foot, left: 60, right: PANEL_W + 60 } : { top: 120, bottom: Math.round((h - foot) * 0.6) + foot, left: 40, right: 40 };
  }, []);

  /** Pins that would overlap on screen become one stack. */
  const regroup = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const out: (Group & { px: { x: number; y: number } })[] = [];
    for (const t of trips) {
      const px = map.project([t.lon, t.lat]);
      const g = out.find((o) => Math.abs(o.px.x - px.x) < PIN_W * 0.9 && Math.abs(o.px.y - px.y) < PIN_H * 0.9);
      if (g) g.members.push(t);
      else out.push({ key: "", lat: t.lat, lon: t.lon, members: [t], px });
    }
    setGroups(out.map((g) => ({ key: g.members.map((m) => m.slug).join("|"), lat: g.lat, lon: g.lon, members: g.members })));
  }, [trips]);

  /** Move every pin, and the paper's fold lines, to their spots for the current view. */
  const place = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    layerRef.current?.querySelectorAll<HTMLElement>("[data-lon]").forEach((el) => {
      const p = map.project([Number(el.dataset.lon), Number(el.dataset.lat)]);
      el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0)`;
    });
    // The folds belong to the paper: fixed to the map where they were when it opened, so
    // they move with it and spread apart when zooming in.
    const creases = creasesRef.current;
    if (!creases) return;
    if (!foldRef.current) {
      const pair = (creases.clientWidth * 2) / (Number(getComputedStyle(creases).getPropertyValue("--folds")) || 6);
      foldRef.current = { west: map.unproject([0, 0]).lng, east: map.unproject([pair, 0]).lng };
    }
    const lat = map.getCenter().lat;
    const x = map.project([foldRef.current.west, lat]).x;
    const pair = map.project([foldRef.current.east, lat]).x - x;
    creases.style.backgroundPositionX = `${x.toFixed(1)}px`;
    creases.style.backgroundSize = `${pair.toFixed(1)}px 100%`;
    // The top and bottom edges follow the same folds: out at one line, --zig in at the next.
    const width = creases.clientWidth;
    const zig = parseFloat(getComputedStyle(creases).getPropertyValue("--zig")) || 0;
    const half = pair / 2;
    const edge: [number, number][] = [];
    for (let k = Math.floor(-x / half); ; k++) {
      edge.push([x + k * half, k % 2 ? zig : 0]);
      if (x + k * half >= width) break;
    }
    const cut = zigzag(edge);
    if (sheetRef.current) sheetRef.current.style.clipPath = cut;
    if (shadowRef.current) shadowRef.current.style.clipPath = cut;
    // The margin (--rim) runs along both zigzags and down both sides.
    const rim = parseFloat(getComputedStyle(creases).getPropertyValue("--rim")) || 0;
    const top = (at: number) => {
      const f = (at - x) / half;
      const k = Math.floor(f);
      return rim + zig * (k % 2 ? 1 - (f - k) : f - k);
    };
    const inner = [rim];
    for (let k = Math.ceil((rim - x) / half); x + k * half < width - rim; k++) inner.push(x + k * half);
    inner.push(width - rim);
    if (printRef.current) printRef.current.style.clipPath = zigzag(inner.map((at) => [at, top(at)]));
  }, []);

  /** The overview: every trip in view. */
  const overview = useCallback(
    () => ({ bounds: trips.length ? boundsOf(trips) : ISLAND, padding: { top: 130, bottom: 60 + footPx(boxRef.current), left: 80, right: 80 }, maxZoom: 9.5 }),
    [trips],
  );

  const showAll = useCallback(
    (animate = true) => {
      const map = mapRef.current;
      if (!map) return;
      const o = overview();
      map.fitBounds(o.bounds, { padding: o.padding, maxZoom: o.maxZoom, duration: animate ? 1200 : 0 });
    },
    [overview],
  );

  /**
   * The overview is as far out as the map goes (owner). Worked out again whenever the
   * map's size changes (browser zoom, a resized window, a turned phone), so it always
   * covers the same area: zooming the page out never reveals India or open sea.
   */
  const lockZoomOut = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    const o = overview();
    const cam = map.cameraForBounds(o.bounds, { padding: o.padding, maxZoom: o.maxZoom });
    const el = map.getContainer();
    const w = el.clientWidth;
    const h = el.clientHeight - footPx(boxRef.current);
    // zoom at which the view is MAX_SPAN wide / tall (1° of latitude ≈ 1.01° of longitude here)
    const spanZoom = Math.min(Math.log2((w * 360) / (256 * MAX_SPAN.lon)), Math.log2((h * 360) / (256 * MAX_SPAN.lat * 1.01)));
    const min = Math.max(cam?.zoom ?? 0, spanZoom);
    if (Number.isFinite(min)) map.setMinZoom(Math.floor(min * 100) / 100);
  }, [overview]);

  const clearRoute = useCallback(() => {
    const src = mapRef.current?.getSource("route") as GeoJSONSource | undefined;
    src?.setData({ type: "FeatureCollection", features: [] });
  }, []);

  const select = useCallback(
    (slug: string | null) => {
      const map = mapRef.current;
      setSelected(slug);
      clearRoute();
      const t = trips.find((x) => x.slug === slug);
      window.history.replaceState(null, "", t ? `/map?trip=${t.slug}` : "/map");
      if (!map) return;
      if (t) {
        // offset, not padding: flyTo keeps a padding on the map for good, and fitBounds
        // (the route) then adds its own on top, which pushed the route off screen
        const p = padding();
        map.flyTo({ center: [t.lon, t.lat], zoom: TRIP_ZOOM, offset: [(p.left - p.right) / 2, (p.top - p.bottom) / 2], duration: 1600, essential: true });
      } else showAll();
      // a route may have let the map zoom out further or reach further south: lock it again once it settles
      map.once("moveend", () => {
        map.setMaxBounds(MAX_BOUNDS);
        lockZoomOut();
      });
    },
    [trips, padding, showAll, clearRoute, lockZoomOut],
  );

  /** Draw a planned route and fit the map to it. */
  const showRoute = useCallback(
    (coords: LngLat[], from: LngLat) => {
      const map = mapRef.current;
      const src = map?.getSource("route") as GeoJSONSource | undefined;
      if (!map || !src) return;
      src.setData({
        type: "FeatureCollection",
        features: [
          { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: coords } },
          { type: "Feature", properties: { kind: "start" }, geometry: { type: "Point", coordinates: from } },
        ],
      });
      const pts = [...coords, from].map(([lon, lat]) => ({ lon, lat }));
      const bounds = boundsOf(pts);
      const pad = padding();
      // A long route (e.g. from Colombo) needs more room than the overview lock allows:
      // let the map zoom out just enough to show all of it. maxBounds still keeps India out.
      const cam = map.cameraForBounds(bounds, { padding: pad, maxZoom: 14 });
      if (cam?.zoom !== undefined && cam.zoom < map.getMinZoom()) map.setMinZoom(Math.max(6.5, Math.floor(cam.zoom * 100) / 100));
      // On phones the route must sit above the bottom sheet, so the view has to reach past the
      // south coast (open sea, never India). The usual edge comes back when the trip changes.
      map.setMaxBounds(ROUTE_BOUNDS);
      map.fitBounds(bounds, { padding: pad, duration: 1400, maxZoom: 14 });
    },
    [padding],
  );

  // Create the map (MapLibre and the tile style load only now, on this page).
  useEffect(() => {
    let alive = true;
    let map: MLMap | undefined;
    (async () => {
      try {
        const [maplibregl, style] = await Promise.all([
          import("maplibre-gl"),
          fetch(STYLE_URL).then((r) => r.json() as Promise<StyleSpecification>),
        ]);
        if (!alive || !boxRef.current) return;
        // the worker is copied to public/vendor by scripts/copy-maplibre-worker.mjs
        maplibregl.setWorkerUrl(`/vendor/maplibre-gl-worker.mjs?v=${maplibregl.getVersion()}`);
        const m = new maplibregl.Map({
          container: boxRef.current,
          style: recolour(style),
          bounds: trips.length ? boundsOf(trips) : ISLAND,
          fitBoundsOptions: { padding: { top: 130, bottom: 60, left: 80, right: 80 }, maxZoom: 9.5 },
          maxBounds: MAX_BOUNDS,
          minZoom: 6,
          maxZoom: 17,
          attributionControl: false,
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          // the page scrolls past the map: Ctrl + scroll zooms, two fingers move it on phones
          cooperativeGestures: true,
        });
        map = m;
        m.touchZoomRotate.disableRotation();
        m.addControl(new maplibregl.AttributionControl({ compact: true }), "bottom-left");
        mapRef.current = m;
        if (process.env.NODE_ENV === "development") (window as unknown as { __map?: MLMap }).__map = m; // for debugging in dev
        m.on("move", place);
        m.on("moveend", regroup);
        m.on("load", () => {
          m.addSource("route", { type: "geojson", data: { type: "FeatureCollection", features: [] } });
          const line = ["==", ["geometry-type"], "LineString"] as const;
          m.addLayer({ id: "route-casing", type: "line", source: "route", filter: line as never, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": ROUTE.casing, "line-width": ["interpolate", ["linear"], ["zoom"], 7, 6, 14, 12] } });
          m.addLayer({ id: "route-line", type: "line", source: "route", filter: line as never, layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": ROUTE.line, "line-width": ["interpolate", ["linear"], ["zoom"], 7, 3, 14, 6] } });
          m.addLayer({ id: "route-start", type: "circle", source: "route", filter: ["==", ["get", "kind"], "start"], paint: { "circle-radius": 8, "circle-color": ROUTE.line, "circle-stroke-color": "#fff", "circle-stroke-width": 3 } });
          showAll(false);
          lockZoomOut();
          m.on("resize", lockZoomOut);
          regroup();
          setReady(true);
          // A shared /map?trip=<slug> link opens that trip; a refresh starts from the overview.
          // "Refresh" only counts when this page itself was reloaded: the navigation entry
          // describes the first document of the tab, so after refreshing the home page and
          // then clicking a home-map pin, it would still say "reload".
          const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
          const slug = new URLSearchParams(window.location.search).get("trip");
          const reloadedHere = !mapMountedBefore && nav?.type === "reload" && new URL(nav.name).pathname === "/map";
          mapMountedBefore = true;
          if (reloadedHere) {
            if (slug) window.history.replaceState(null, "", "/map");
          } else if (slug && trips.some((t) => t.slug === slug)) {
            setOpen(true);
            setTimeout(() => select(slug), 400);
            return;
          }
          if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setOpen(true);
            return;
          }
          // Take the picture once every tile and name is drawn (or after 2.5 s on a slow
          // connection). It has to be copied during a render: WebGL clears its canvas after.
          let taken = false;
          const take = () => {
            if (taken || !alive) return;
            taken = true;
            m.once("render", () => {
              const from = m.getCanvas();
              const copy = document.createElement("canvas");
              copy.width = from.width;
              copy.height = from.height;
              copy.getContext("2d")!.drawImage(from, 0, 0);
              setSheet(copy);
            });
            m.triggerRepaint();
          };
          m.once("idle", take);
          setTimeout(take, 2500);
        });
      } catch {
        if (alive) {
          setFailed(true);
          setOpen(true);
        }
      }
    })();
    return () => {
      alive = false;
      map?.remove();
      mapRef.current = null;
    };
    // the map is created once; the handlers only read refs and stable data
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pins drop in one by one the first time only.
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => setIntro(false), 2700);
    return () => clearTimeout(t);
  }, [open]);

  // Put pins in place after each render (new groups).
  useLayoutEffect(() => {
    place();
  });

  // Ctrl + scroll (and trackpad pinch, which sends the same) never zooms the page while
  // the mouse is over the map. MapLibre handles it on the map itself; over a photo pin
  // or a button it zooms the map around the mouse, as if the pin weren't there; over
  // the trip panel it does nothing.
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      const target = e.target as Element;
      if (target.closest(".maplibregl-canvas-container")) return; // MapLibre's own
      e.preventDefault();
      const map = mapRef.current;
      if (!map || target.closest("aside")) return;
      const box = map.getContainer().getBoundingClientRect();
      const around = map.unproject([e.clientX - box.left, e.clientY - box.top]);
      const step = Math.max(-1, Math.min(1, -e.deltaY / (e.deltaMode === 1 ? 6 : 200)));
      map.easeTo({ zoom: map.getZoom() + step, around, duration: 120, easing: (t) => t });
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, []);

  // Escape closes the panel.
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && select(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected, select]);

  const onPinClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const g = groups.find((x) => x.key === e.currentTarget.dataset.group);
    if (!g) return;
    if (g.members.length === 1) select(g.members[0].slug);
    else mapRef.current?.fitBounds(boundsOf(g.members), { padding: { top: 140, bottom: 120 + footPx(boxRef.current), left: 140, right: 140 }, maxZoom: 15, duration: 1200 });
  };

  return (
    <div ref={rootRef} className={`relative size-full ${open && !sheet ? "map-appear" : ""}`}>
      {/* The paper's shadow: its own piece, since the cut edge would clip a box-shadow */}
      {open && (
        <div aria-hidden className="map-shadow pointer-events-none absolute inset-0">
          <div ref={shadowRef} className="map-rim size-full" />
        </div>
      )}
      <div ref={sheetRef} className={`absolute inset-0 overflow-hidden ${failed ? "bg-island" : open ? "map-rim" : ""}`}>
      {/* The container's className must never change after MapLibre adds its own classes
          (a React re-render would wipe them), so showing it is on a wrapper. size-full as
          well: MapLibre's CSS makes the container position: relative. */}
      <div ref={printRef} inert={!open} className={`absolute inset-0 ${ready && open ? "" : "opacity-0"}`}>
        <div ref={boxRef} className="absolute inset-0 size-full" />
      </div>

      {/* The folds stay faintly visible on the open map, like on real paper */}
      {ready && open && <div ref={creasesRef} aria-hidden className="map-creases pointer-events-none absolute inset-0" />}
      {!open && <MapFold sheet={sheet} onOpen={() => setOpen(true)} />}

      {/* Photo pins */}
      <div ref={layerRef} className="pointer-events-none absolute inset-0">
        {ready &&
          open &&
          groups.map((g, i) => {
            const top = g.members.find((m) => m.slug === selected) ?? g.members[0];
            const n = g.members.length;
            const on = n === 1 && top.slug === selected;
            return (
              <div key={g.key} data-lon={g.lon} data-lat={g.lat} className={`absolute left-0 top-0 ${on ? "z-30" : "z-10 hover:z-20 focus-within:z-20"}`}>
                <div className={intro ? "pin-drop" : "pin-shadow"} style={intro ? { animationDelay: `${1000 + Math.min(i * 90, 900)}ms` /* after the tapes */ } : undefined}>
                  <button
                    type="button"
                    data-group={g.key}
                    onClick={onPinClick}
                    aria-label={n === 1 ? `${top.title}, ${top.place}` : `${n} trips around ${top.place}. Zoom in`}
                    aria-pressed={n === 1 ? on : undefined}
                    className="group pointer-events-auto block"
                  >
                    <PhotoPin trip={top} stack={n} on={on} />
                  </button>
                </div>
              </div>
            );
          })}
      </div>

      {failed && <p className="absolute inset-0 grid place-items-center font-hand text-3xl text-white/90">The map couldn&apos;t load. Try again in a moment.</p>}
      {!open && !sheet && (
        <p role="status" className="map-wait absolute inset-x-0 top-24 z-20 text-center font-hand text-3xl text-white/90">
          Unfolding the map…
        </p>
      )}

      {/* Back to the overview (the page title sits above the map, on the paper) */}
      {trip && (
        <button
          type="button"
          onClick={() => select(null)}
          className="pile-swap absolute left-[4.75rem] top-4 z-20 rounded-full bg-paper px-4 py-2 text-sm font-extrabold text-ink shadow-[0_8px_20px_-8px_rgba(12,54,70,.6)] ring-1 ring-ink/10 transition hover:-translate-y-0.5 sm:left-[6.75rem] sm:top-12 max-lg:hidden"
        >
          ← Show all trips
        </button>
      )}

      {/* Zoom buttons: top-left corner of the map, the first part of it on screen */}
      <div className={`${open ? "pile-swap" : "invisible"} absolute left-5 top-7 z-20 flex flex-col overflow-hidden rounded-xl bg-paper shadow-[0_8px_20px_-8px_rgba(12,54,70,.6)] ring-1 ring-ink/10 sm:left-10 sm:top-12`}>
        <button type="button" aria-label="Zoom in" onClick={() => mapRef.current?.zoomIn()} className="grid size-11 place-items-center text-2xl font-bold text-ink transition hover:bg-campfire/20">
          +
        </button>
        <span aria-hidden className="mx-2 h-px bg-ink/15" />
        <button type="button" aria-label="Zoom out" onClick={() => mapRef.current?.zoomOut()} className="grid size-11 place-items-center text-2xl font-bold text-ink transition hover:bg-campfire/20">
          −
        </button>
      </div>

      {trip && <TripPanel key={trip.slug} trip={trip} onClose={() => select(null)} onRoute={showRoute} onClearRoute={clearRoute} />}
      </div>
    </div>
  );
}

/** A photo pin: the trip's photo on a white card whose bottom narrows into an arrow. */
function PhotoPin({ trip, stack, on }: { trip: FullMapTrip; stack: number; on: boolean }) {
  return (
    <span
      className={`relative block -translate-x-1/2 -translate-y-full transition-transform duration-300 group-hover:-translate-y-[calc(100%+6px)] group-focus-visible:-translate-y-[calc(100%+6px)] ${on ? "scale-115" : ""}`}
      style={{ width: PIN_W, height: PIN_H, transformOrigin: "50% 100%" }}
    >
      {stack > 1 && (
        <>
          <span className="photo-pin absolute inset-0 rotate-[9deg] bg-white/90" />
          {stack > 2 && <span className="photo-pin absolute inset-0 -rotate-[8deg] bg-white/80" />}
        </>
      )}
      <span className={`photo-pin absolute inset-0 ${on ? "bg-campfire" : "bg-white"}`}>
        <span className="absolute left-[5px] right-[5px] top-[5px] block h-[54px] overflow-hidden rounded-[5px] bg-night">
          <Image src={trip.image} alt="" fill sizes="80px" loading="eager" className="object-cover" draggable={false} />
        </span>
      </span>
      {stack > 1 && (
        <span className="absolute -right-2.5 -top-2.5 grid size-7 place-items-center rounded-full border-2 border-white bg-campfire text-xs font-extrabold text-night shadow-md">
          {stack}
        </span>
      )}
    </span>
  );
}

interface PlaceHit {
  name: string;
  detail: string;
  lat: number;
  lon: number;
}

const hm = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h${min % 60 ? ` ${min % 60} min` : ""}`);

/** The trip's details and "Get directions". */
/** Sri Lanka only: the view can never reach India (north of 10°N, or west past Mannar). */
const MAX_BOUNDS: [[number, number], [number, number]] = [
  [79.2, 5.7],
  [82.6, 10],
];
/** While a route shows: the same, but further south over the open sea. */
const ROUTE_BOUNDS: [[number, number], [number, number]] = [
  [79.2, 2.5],
  [82.6, 10],
];

/** Set once the map has mounted in this tab, so later visits are never treated as a refresh. */
let mapMountedBefore = false;

const TABS = [
  { id: "trip", label: "The trip" },
  { id: "route", label: "How to get there" },
] as const;
type TabId = (typeof TABS)[number]["id"];

function TripPanel({
  trip,
  onClose,
  onRoute,
  onClearRoute,
}: {
  trip: FullMapTrip;
  onClose: () => void;
  onRoute: (coords: LngLat[], from: LngLat) => void;
  onClearRoute: () => void;
}) {
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<PlaceHit[]>([]);
  const [active, setActive] = useState(0);
  const [listOpen, setListOpen] = useState(false);
  const [from, setFrom] = useState<PlaceHit | null>(null);
  const [status, setStatus] = useState<"idle" | "locating" | "loading" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [result, setResult] = useState<{ km: number; minutes: number } | null>(null);
  const [tab, setTab] = useState<TabId>("trip");
  const scrollRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<Partial<Record<TabId, HTMLButtonElement | null>>>({});

  const openTab = (id: TabId) => {
    setTab(id);
    scrollRef.current?.scrollTo({ top: 0 });
  };
  // arrow keys move between tabs (the usual tablist pattern)
  const onTabKey = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const i = TABS.findIndex((t) => t.id === tab);
    const n = e.key === "Home" ? 0 : e.key === "End" ? TABS.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + TABS.length) % TABS.length;
    openTab(TABS[n].id);
    tabRefs.current[TABS[n].id]?.focus();
  };

  // Suggestions while typing.
  useEffect(() => {
    const term = q.trim();
    // nothing to suggest once a place is picked (typing again clears the pick)
    if (term.length < 2 || from) return;
    const ctl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/places?q=${encodeURIComponent(term)}`, { signal: ctl.signal })
        .then((r) => r.json() as Promise<{ places: PlaceHit[] }>)
        .then((d) => {
          setHits(d.places);
          setActive(0);
          setListOpen(true);
        })
        .catch(() => {});
    }, 180);
    return () => {
      clearTimeout(t);
      ctl.abort();
    };
  }, [q, from]);

  const plan = async (start: PlaceHit) => {
    setFrom(start);
    setQ(start.name);
    setHits([]);
    setListOpen(false);
    setStatus("loading");
    setResult(null);
    onClearRoute();
    try {
      const r = await fetch(`/api/route?from=${start.lat},${start.lon}&to=${trip.lat},${trip.lon}`);
      const d = (await r.json()) as { coords?: LngLat[]; km?: number; minutes?: number; error?: string };
      if (r.ok && d.coords) {
        onRoute(d.coords, [start.lon, start.lat]);
        setResult({ km: d.km ?? 0, minutes: d.minutes ?? 0 });
        setStatus("done");
        return;
      }
      setStatus("error");
      setMessage(
        d.error === "not-set-up"
          ? "The route preview isn't switched on yet. Google Maps will show you the way."
          : d.error === "no-route"
            ? "I couldn't find a road route from there. Try a nearby town."
            : d.error === "busy"
              ? "Too many routes planned today. Google Maps will show you the way."
              : "Something went wrong planning the route. Try again, or use Google Maps.",
      );
    } catch {
      setStatus("error");
      setMessage("Something went wrong planning the route. Try again, or use Google Maps.");
    }
  };

  const locate = () => {
    if (!navigator.geolocation) {
      setStatus("error");
      setMessage("This browser can't share your location. Type a town instead.");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const inside = coords.latitude > 5.7 && coords.latitude < 10.1 && coords.longitude > 79.4 && coords.longitude < 82.1;
        if (!inside) {
          setStatus("error");
          setMessage("You seem to be outside Sri Lanka. Type the town you'll start from instead.");
          return;
        }
        setQ("My location");
        void plan({ name: "My location", detail: "", lat: +coords.latitude.toFixed(5), lon: +coords.longitude.toFixed(5) });
      },
      () => {
        setStatus("error");
        setMessage("I couldn't get your location. Type a town instead.");
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!listOpen || !hits.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % hits.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + hits.length) % hits.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      void plan(hits[active]);
    } else if (e.key === "Escape") {
      e.stopPropagation();
      setListOpen(false);
    }
  };

  const google = `https://www.google.com/maps/dir/?api=1${from ? `&origin=${from.lat},${from.lon}` : ""}&destination=${trip.lat},${trip.lon}&travelmode=driving`;

  return (
    <aside
      aria-label={`${trip.title}: details and directions`}
      className="panel-in absolute inset-x-2 bottom-[calc(var(--map-foot,0px)+0.5rem)] z-40 flex max-h-[55%] flex-col sm:inset-x-4 lg:inset-x-auto lg:bottom-[calc(var(--map-foot,0px)+1rem)] lg:right-4 lg:top-8 lg:max-h-none lg:w-[400px]"
    >
      <div className="paper stitched flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl shadow-[0_30px_60px_-20px_rgba(12,54,70,.6)]">
      {/* Two tabs, like index tabs in a notebook. They stay put while the sheet scrolls. */}
      <div className="flex shrink-0 items-center gap-1.5 border-b border-dashed border-ink/20 px-4 py-3 sm:px-5 sm:py-4">
        <div role="tablist" aria-label="Trip panel" className="flex gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[t.id] = el;
            }}
            type="button"
            role="tab"
            id={`panel-tab-${t.id}`}
            aria-selected={tab === t.id}
            aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => openTab(t.id)}
            onKeyDown={onTabKey}
            className={`rounded-full px-3.5 py-1.5 text-sm font-extrabold transition ${tab === t.id ? "border border-night bg-night text-white shadow-md" : "border border-dashed border-ink/30 text-ink/70 hover:bg-ink/5 hover:text-ink"}`}
          >
            {t.label}
          </button>
        ))}
        </div>
        {/* the close button sits in the tab row, level with the tabs */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="ml-auto grid size-[34px] shrink-0 place-items-center rounded-full bg-[#d13913] text-lg font-bold leading-none text-white shadow-md transition hover:scale-105"
        >
          ×
        </button>
      </div>
      <div ref={scrollRef} data-lenis-prevent className="diary-scroll min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
      <div role="tabpanel" id="panel-trip" aria-labelledby="panel-tab-trip" hidden={tab !== "trip"}>

      <div className="relative aspect-video overflow-hidden rounded-xl bg-night shadow-md">
        <Image src={trip.image} alt="" fill sizes="(min-width: 1024px) 360px, 90vw" className="object-cover" />
      </div>

      <p className="mt-4 font-hand text-xl leading-tight text-campfire-deep">{trip.placeFull}</p>
      <h2 className="mt-1 font-display text-2xl font-extrabold leading-tight">{trip.title}</h2>
      {trip.titleSi && (
        <p lang="si" className="mt-1 font-si text-base text-muted">
          {trip.titleSi}
        </p>
      )}
      <p className="mt-2 text-sm font-bold text-ink/70">
        {trip.date} · {trip.duration} · {trip.region}
      </p>
      <p className="mt-3 text-[15px] leading-relaxed text-ink/85">{trip.summary}</p>
      <Link
        href={`/films/${trip.slug}`}
        className="mt-4 inline-flex items-center gap-2 rounded-full bg-campfire px-5 py-2.5 font-extrabold text-night shadow-md transition hover:-translate-y-0.5"
      >
        Watch the film <span aria-hidden>→</span>
      </Link>

      <button type="button" onClick={() => openTab("route")} className="ml-4 text-sm font-bold text-ink/75 underline decoration-ink/30 underline-offset-4 hover:text-ink">
        How do I get there?
      </button>
      </div>

      {/* Directions (kept mounted, so a planned route survives switching tabs) */}
      <div role="tabpanel" id="panel-route" aria-labelledby="panel-tab-route" hidden={tab !== "route"}>
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p className="font-hand text-xl leading-tight text-campfire-deep">{trip.placeFull}</p>
            <h3 className="mt-1 font-display text-xl font-extrabold leading-tight">Getting to {trip.place}</h3>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative painting */}
          <img src="/people/hike3.webp" alt="" className="h-24 w-auto shrink-0" />
        </div>
        <label htmlFor="route-from" className="mt-3 block text-sm font-bold text-ink/80">
          Where are you starting from?
        </label>
        <div className="relative mt-1.5">
          <input
            id="route-from"
            type="text"
            role="combobox"
            aria-expanded={listOpen && hits.length > 0}
            aria-controls="route-from-list"
            aria-activedescendant={listOpen && hits[active] ? `route-hit-${active}` : undefined}
            autoComplete="off"
            placeholder="A town, e.g. Colombo or Kandy"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setFrom(null);
              if (e.target.value.trim().length < 2) setListOpen(false);
            }}
            onKeyDown={onKeyDown}
            onFocus={() => hits.length && !from && setListOpen(true)}
            onBlur={() => setTimeout(() => setListOpen(false), 150)}
            className="w-full rounded-xl border-2 border-dashed border-ink/25 bg-white px-3.5 py-2.5 text-base outline-none transition focus:border-solid focus:border-campfire"
          />
          {listOpen && hits.length > 0 && (
            <ul id="route-from-list" role="listbox" className="absolute inset-x-0 top-full z-10 mt-1 overflow-hidden rounded-xl bg-white shadow-xl ring-1 ring-ink/10">
              {hits.map((h, i) => (
                <li
                  key={`${h.name}-${h.lat}-${h.lon}`}
                  id={`route-hit-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    void plan(h);
                  }}
                  onMouseEnter={() => setActive(i)}
                  className={`flex cursor-pointer items-baseline justify-between gap-3 px-3.5 py-2 ${i === active ? "bg-campfire/15" : ""}`}
                >
                  <span className="font-bold">{h.name}</span>
                  <span className="shrink-0 text-xs text-muted">{h.detail}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button type="button" onClick={locate} className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-ink/75 underline decoration-ink/30 underline-offset-4 hover:text-ink">
          <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <circle cx="12" cy="12" r="7" />
            <circle cx="12" cy="12" r="2.5" fill="currentColor" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
          </svg>
          Use my location
        </button>

        <div aria-live="polite" className="mt-3 text-sm">
          {status === "locating" && <p className="text-muted">Finding where you are…</p>}
          {status === "loading" && <p className="text-muted">Planning the route from {from?.name}…</p>}
          {status === "error" && <p className="font-semibold text-campfire-deep">{message}</p>}
          {status === "done" && result && (
            <p className="rounded-xl bg-white/70 px-3.5 py-2.5 ring-1 ring-ink/10">
              <span className="font-display text-lg font-extrabold">
                {result.km} km · about {hm(result.minutes)}
              </span>
              <span className="block text-muted">by road from {from?.name}</span>
            </p>
          )}
        </div>

        <a
          href={google}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-2 rounded-full bg-night px-5 py-2.5 text-sm font-extrabold text-white shadow-md transition hover:-translate-y-0.5"
        >
          Open in Google Maps <span aria-hidden>↗</span>
        </a>
        <p className="mt-3 text-xs leading-relaxed text-muted">
          Routes by OpenRouteService. Your starting point is only used to plan this route, never stored. Roads to campsites can be rough: check before you drive.
        </p>
      </div>
      </div>
      </div>
    </aside>
  );
}

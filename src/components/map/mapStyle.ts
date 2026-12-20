/**
 * The look of the full map (/map): OpenFreeMap's free "Liberty" style (OpenStreetMap
 * data in the OpenMapTiles format), recoloured to match the site: green land, ocean
 * blue water, campfire-orange highways, cream main roads and ink labels.
 *
 * Done by rewriting the style's layers in the browser after it loads, so OpenFreeMap's
 * updates to tiles and fonts keep working.
 */
import type { StyleSpecification, LayerSpecification } from "maplibre-gl";

export const STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

const C = {
  land: "#86be62",
  wood: "#5f9c45",
  grass: "#9fd078",
  town: "#b4cf86",
  sand: "#f2e3bf",
  water: "#2f9fcc",
  waterLine: "#3a98c2",
  building: "#d8cfae",
  motorway: "#f28c28",
  motorwayCase: "#9a4d0c",
  major: "#ffd98a",
  majorCase: "#a77a2c",
  road: "#fff4dc",
  roadCase: "#5d8a45",
  ink: "#17302f",
  halo: "#fff4dc",
};

/** Layers left out: shaded relief, 3D buildings, most icons, one-way arrows, US shields, country names. */
const DROP = /^(natural_earth|building-3d|poi_r(7|20)|poi_transit|road_one_way|highway-shield-us|road_shield_us|aeroway|label_country)/;

export function recolour(style: StyleSpecification): StyleSpecification {
  const layers: LayerSpecification[] = [];
  for (const layer of style.layers) {
    const id = layer.id;
    if (DROP.test(id)) continue;
    const l = structuredClone(layer) as LayerSpecification & { paint?: Record<string, unknown> };
    const paint = (l.paint ??= {}) as Record<string, unknown>;

    if (l.type === "background") paint["background-color"] = C.land;
    else if (l.type === "fill") {
      if (id === "water") paint["fill-color"] = C.water;
      else if (id.includes("wood") || id === "park") {
        paint["fill-color"] = C.wood;
        paint["fill-opacity"] = 0.45;
      } else if (id.includes("grass") || id.includes("wetland")) {
        paint["fill-color"] = C.grass;
        paint["fill-opacity"] = 0.45;
      } else if (id === "landuse_residential") {
        paint["fill-color"] = C.town;
        paint["fill-opacity"] = 0.55;
      } else if (id.includes("sand")) paint["fill-color"] = C.sand;
      else if (id === "building") {
        paint["fill-color"] = C.building;
        paint["fill-outline-color"] = "#bfb38f";
        paint["fill-opacity"] = 0.8;
      }
    } else if (l.type === "line") {
      if (id.startsWith("waterway")) paint["line-color"] = C.waterLine;
      else if (id.startsWith("boundary")) {
        paint["line-color"] = C.halo;
        paint["line-opacity"] = 0.8;
      } else if (/^(road|bridge|tunnel)_/.test(id) && !id.includes("rail")) {
        const casing = id.includes("casing");
        if (id.includes("motorway")) paint["line-color"] = casing ? C.motorwayCase : C.motorway;
        else if (id.includes("trunk_primary")) paint["line-color"] = casing ? C.majorCase : C.major;
        else if (id.includes("path_pedestrian")) paint["line-color"] = C.road;
        else paint["line-color"] = casing ? C.roadCase : C.road;
      } else if (id === "park_outline") paint["line-opacity"] = 0;
    } else if (l.type === "symbol") {
      const water = id.startsWith("water");
      paint["text-color"] = water ? "#e8f6fb" : C.ink;
      paint["text-halo-color"] = water ? "#15688a" : C.halo;
      paint["text-halo-width"] = 1.4;
    }
    layers.push(l);
  }
  return { ...style, layers };
}

/** Line colours for a planned route (night blue on a white casing, so it stands out from orange highways). */
export const ROUTE = { line: "#0c3646", casing: "#ffffff" };

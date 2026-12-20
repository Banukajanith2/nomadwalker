/**
 * GET /api/route?from=lat,lon&to=lat,lon → the driving route between two points in
 * Sri Lanka: { coords: [lon, lat][], km, minutes }.
 *
 * Planned by OpenRouteService (free plan: 2,000 routes a day). The key stays on the
 * server: set ORS_API_KEY in .env (local) and on Vercel. Without it the answer is
 * 503 { error: "not-set-up" } and /map offers only the Google Maps button.
 *
 * The visitor's starting point is only passed on to plan this one route; it is not
 * stored or logged.
 */
import type { NextRequest } from "next/server";
import { inSriLanka } from "@/lib/places";

const parse = (v: string | null) => {
  const [lat, lon] = (v ?? "").split(",").map(Number);
  return Number.isFinite(lat) && Number.isFinite(lon) && inSriLanka(lat, lon) ? { lat, lon } : null;
};

export async function GET(request: NextRequest) {
  const from = parse(request.nextUrl.searchParams.get("from"));
  const to = parse(request.nextUrl.searchParams.get("to"));
  if (!from || !to) return Response.json({ error: "bad-points" }, { status: 400 });

  // trimmed: a key pasted into Vercel with a stray space, newline or quotes fails silently
  const key = process.env.ORS_API_KEY?.trim().replace(/^["']|["']$/g, "");
  if (!key) return Response.json({ error: "not-set-up" }, { status: 503 });

  try {
    const res = await fetch("https://api.heigit.org/openrouteservice/v2/directions/driving-car/geojson", {
      method: "POST",
      headers: { authorization: key, "content-type": "application/json", accept: "application/geo+json" },
      body: JSON.stringify({
        coordinates: [
          [from.lon, from.lat],
          [to.lon, to.lat],
        ],
        // the trip spot may be off-road (a campsite, a peak): snap to a road up to 5 km away
        radiuses: [5000, 5000],
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      const status = res.status === 404 ? 404 : res.status === 429 ? 429 : 502;
      // log the upstream answer (never the key) so a failure can be read in the Vercel logs
      console.error(`[route] OpenRouteService ${res.status}: ${(await res.text()).slice(0, 300)}`);
      return Response.json({ error: status === 404 ? "no-route" : status === 429 ? "busy" : "failed", upstream: res.status }, { status });
    }
    const data = (await res.json()) as {
      features: { geometry: { coordinates: [number, number][] }; properties: { summary: { distance?: number; duration?: number } } }[];
    };
    const f = data.features[0];
    if (!f) return Response.json({ error: "no-route" }, { status: 404 });
    return Response.json(
      {
        // 5 decimals is about 1 m, plenty for a line on the map
        coords: f.geometry.coordinates.map(([lon, lat]) => [+lon.toFixed(5), +lat.toFixed(5)]),
        km: Math.round((f.properties.summary.distance ?? 0) / 100) / 10,
        minutes: Math.round((f.properties.summary.duration ?? 0) / 60),
      },
      { headers: { "cache-control": "private, max-age=600" } },
    );
  } catch (e) {
    console.error(`[route] request failed: ${e instanceof Error ? e.message : String(e)}`);
    return Response.json({ error: "failed", upstream: "unreachable" }, { status: 502 });
  }
}

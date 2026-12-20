/**
 * GET /api/places?q=kandy → up to 8 matching places in Sri Lanka (from our own
 * gazetteer; see lib/places.ts). Used by "Get directions" on /map.
 */
import type { NextRequest } from "next/server";
import { searchPlaces } from "@/lib/places";

export function GET(request: NextRequest) {
  const q = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 60);
  return Response.json(
    { places: searchPlaces(q) },
    { headers: { "cache-control": "public, max-age=3600, s-maxage=86400" } },
  );
}

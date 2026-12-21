/**
 * GET /api/rate → { lkrPerUsd, updated, source } for the store's USD prices.
 *
 * From ExchangeRate-API's free open feed (no key; updated once a day; their terms
 * ask for a credit, shown under the store's currency switch). Cached for 12 hours
 * here and on Vercel's CDN. If the feed is down, it answers 503 and the store
 * stays in rupees.
 */
import { connection } from "next/server";

const FEED = "https://open.er-api.com/v6/latest/USD";
const HALF_DAY = 60 * 60 * 12;

let memo: { at: number; body: { lkrPerUsd: number; updated: string; source: string } } | null = null;

export async function GET() {
  await connection(); // fetch on request, never at build time
  const now = Date.now();
  if (!memo || now - memo.at > HALF_DAY * 1000) {
    try {
      const res = await fetch(FEED, { signal: AbortSignal.timeout(6000) });
      const data = (await res.json()) as { result?: string; rates?: Record<string, number>; time_last_update_utc?: string };
      const rate = data.rates?.LKR;
      if (data.result !== "success" || !rate || rate < 50 || rate > 2000) throw new Error("bad rate");
      memo = { at: now, body: { lkrPerUsd: rate, updated: data.time_last_update_utc ?? "", source: "ExchangeRate-API" } };
    } catch (err) {
      console.error("[rate] exchange feed failed", err);
      if (!memo) return Response.json({ error: "unavailable" }, { status: 503 });
    }
  }
  return Response.json(memo!.body, {
    headers: { "cache-control": `public, max-age=3600, s-maxage=${HALF_DAY}, stale-while-revalidate=${HALF_DAY}` },
  });
}

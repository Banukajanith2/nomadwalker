/** Small helpers for YouTube URLs and timestamps. */

export type ThumbQuality = "maxresdefault" | "hqdefault" | "mqdefault";

export function thumbnailUrl(id: string, quality: ThumbQuality = "maxresdefault"): string {
  return `https://i.ytimg.com/vi/${id}/${quality}.jpg`;
}

export function watchUrl(id: string, seconds?: number): string {
  return `https://www.youtube.com/watch?v=${id}${seconds ? `&t=${seconds}s` : ""}`;
}

/**
 * Privacy-friendly embed URL. `enablejsapi=1` lets the chapter list seek
 * the player with postMessage instead of reloading it.
 */
export function embedUrl(id: string, start = 0): string {
  const params = new URLSearchParams({
    autoplay: "1",
    rel: "0",
    modestbranding: "1",
    playsinline: "1",
    enablejsapi: "1",
    start: String(start),
  });
  return `https://www.youtube-nocookie.com/embed/${id}?${params}`;
}

/** "1:02:10" → 3730, "12:05" → 725. */
export function toSeconds(time: string): number {
  return time
    .split(":")
    .map(Number)
    .reduce((total, part) => total * 60 + part, 0);
}

/** "38:14" → "PT38M14S" (ISO 8601 duration, used in VideoObject structured data). */
export function toIsoDuration(time: string): string {
  const s = toSeconds(time);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `PT${h ? `${h}H` : ""}${m}M${s % 60}S`;
}

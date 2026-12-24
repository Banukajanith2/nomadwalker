/**
 * When each point of the background map is reached by a walker who starts in the middle of the
 * screen. Walking along a road is quick, crossing open paper is slow, so roads uncovered in this
 * order draw themselves from junction to junction instead of appearing in a circle.
 */
const PAPER_COST = 7; // how much slower open paper is than a road
const MAX_CELLS = 160_000;

export interface Arrivals {
  width: number;
  height: number;
  /** 0 = the middle, 255 = reached last. */
  time: Uint8Array;
}

/** `w`, `h`: size of the screen. `tile`: width of one background tile, as set on `body` in globals.css. */
export function roadArrivals(map: HTMLImageElement, w: number, h: number, tile: number): Arrivals {
  // A small copy of the background to walk on.
  const scale = Math.min(0.6, Math.sqrt(MAX_CELLS / (w * h)));
  const W = Math.ceil(w * scale);
  const H = Math.ceil(h * scale);
  const tileH = (tile * map.naturalHeight) / map.naturalWidth;
  const small = document.createElement("canvas");
  small.width = W;
  small.height = H;
  const ctx = small.getContext("2d", { willReadFrequently: true })!;
  for (let y = 0; y < h; y += tileH) {
    for (let x = 0; x < w; x += tile) ctx.drawImage(map, x * scale, y * scale, tile * scale, tileH * scale);
  }
  const { data } = ctx.getImageData(0, 0, W, H);
  const light = (i: number) => data[i * 4] + data[i * 4 + 1] + data[i * 4 + 2];
  let paper = 0;
  for (let i = 0; i < W * H; i += 7) paper = Math.max(paper, light(i));

  // Shortest walk to every point (Dijkstra; whole-number costs, so a ring of lists is the queue).
  const time = new Int32Array(W * H).fill(-1);
  const best = new Int32Array(W * H).fill(0x7fffffff);
  const RING = PAPER_COST * 7 + 1;
  const ring: number[][] = Array.from({ length: RING }, () => []);
  const start = (H >> 1) * W + (W >> 1);
  best[start] = 0;
  ring[0].push(start);
  let waiting = 1;
  for (let now = 0; waiting > 0; now++) {
    const list = ring[now % RING];
    for (let k = 0; k < list.length; k++) {
      const i = list[k];
      if (time[i] >= 0 || best[i] !== now) continue;
      time[i] = now;
      const x = i % W;
      const y = (i / W) | 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if ((!dx && !dy) || x + dx < 0 || x + dx >= W || y + dy < 0 || y + dy >= H) continue;
          const j = i + dy * W + dx;
          if (time[j] >= 0) continue;
          const at = now + (dx && dy ? 7 : 5) * (paper - light(j) > 14 ? 1 : PAPER_COST);
          if (at < best[j]) {
            best[j] = at;
            ring[at % RING].push(j);
            waiting++;
          }
        }
      }
    }
    waiting -= list.length;
    list.length = 0;
  }

  let last = 1;
  for (let i = 0; i < W * H; i++) last = Math.max(last, time[i]);
  return { width: W, height: H, time: Uint8Array.from(time, (t) => (t / last) * 255) };
}

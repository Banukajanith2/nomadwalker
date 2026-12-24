/**
 * The store's washing line as real cloth. Each piece is a net of small weights joined by
 * threads (Verlet integration): it hangs from its two pegs, ripples in the wind, and sways
 * when the mouse or a finger brushes it.
 *
 * The cloth's picture and its shape both come from the drawing already on the page
 * (`[data-cloth]`): only squares with some drawing in them become fabric, so sleeves and
 * bag handles move on their own. Swapping in new art needs no change here.
 */
import { BufferAttribute, BufferGeometry, Vector4, type IUniform, type Mesh, type Texture } from "three";
import { CLOTHS, LINE_H, LINE_W, hang, type ClothPiece } from "@/components/store/washingLine";
import { openStage, type CreateScene, type Stage } from "./stage";

/** Squares along each side of the net. */
const GRID = 22;
const SIDE = GRID + 1;
const ART = 640; // pixels of the cloth's picture
const STEP = 1 / 120;
const GRAVITY = 950;
const TIGHTEN = 14; // more = less stretchy

/** Room around the line for swaying cloth, as a share of it. Must match the canvas box in Clothesline.tsx. */
const ROOM = { x: 0.04, top: 0.06, bottom: 0.1 };

/** Paints an on-page SVG drawing onto a canvas. */
async function picture(svg: SVGSVGElement): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = ART;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("no 2d canvas");

  // An SVG used as an image can't load the logo or the site's fonts, so those go on afterwards.
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copy.querySelectorAll("image, text").forEach((el) => el.remove());
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(ART));
  copy.setAttribute("height", String(ART));
  copy.removeAttribute("class");
  copy.removeAttribute("style");
  const art = new Image();
  art.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`;
  await art.decode();
  ctx.drawImage(art, 0, 0, ART, ART);
  ctx.scale(ART / 200, ART / 200);

  const read = (el: Element, name: string) => Number(el.getAttribute(name));
  for (const el of svg.querySelectorAll("image")) {
    const logo = new Image();
    logo.src = el.getAttribute("href") ?? "";
    await logo.decode();
    ctx.drawImage(logo, read(el, "x"), read(el, "y"), read(el, "width"), read(el, "height"));
  }
  for (const el of svg.querySelectorAll("text")) {
    const size = read(el, "font-size");
    const gap = read(el, "letter-spacing");
    // Measured at 10x: tiny canvas text sizes get rounded.
    ctx.save();
    ctx.scale(0.1, 0.1);
    ctx.font = `${el.getAttribute("font-weight") ?? 400} ${size * 10}px ${getComputedStyle(el).fontFamily}`;
    ctx.fillStyle = el.getAttribute("fill") ?? "#000";
    const letters = [...(el.textContent ?? "")].map((c) => ({ c, w: ctx.measureText(c).width + gap * 10 }));
    let x = read(el, "x") * 10 - letters.reduce((sum, l) => sum + l.w, 0) / 2;
    for (const l of letters) {
      ctx.fillText(l.c, x, read(el, "y") * 10);
      x += l.w;
    }
    ctx.restore();
  }
  return canvas;
}

/** Which squares of the net have any drawing in them. */
function fabric(canvas: HTMLCanvasElement): boolean[] {
  const { data } = canvas.getContext("2d")!.getImageData(0, 0, ART, ART);
  const filled = new Array<boolean>(GRID * GRID).fill(false);
  for (let y = 0; y < ART; y += 2) {
    for (let x = 0; x < ART; x += 2) {
      if (data[(y * ART + x) * 4 + 3] > 6) filled[Math.floor((y / ART) * GRID) * GRID + Math.floor((x / ART) * GRID)] = true;
    }
  }
  return filled;
}

const VERTEX = /* glsl */ `
  uniform vec4 uView; // left, top, width, height of the canvas on the line
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vUv = uv;
    vNormal = normal;
    vec2 p = (position.xy - uView.xy) / uView.zw;
    gl_Position = vec4(p.x * 2.0 - 1.0, 1.0 - p.y * 2.0, 0.0, 1.0);
  }
`;
// Matte cotton: never brighter than the drawing, only soft shadows where a fold turns away
// from the light. Highlights, or stronger shadows, flash in the wind and look like satin.
const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform sampler2D uArt;
  varying vec2 vUv;
  varying vec3 vNormal;
  void main() {
    vec4 paint = texture2D(uArt, vUv);
    vec3 n = normalize(vNormal);
    n *= sign(n.z + 0.0001);
    float light = dot(n, vec3(-0.62, -0.42, 0.66)) / 0.66;
    float away = max(1.0 - light, 0.0);
    float shade = 1.0 - min(0.26 * away * away / (away + 0.15), 0.16);
    gl_FragColor = vec4(paint.rgb * shade, paint.a);
  }
`;

interface Cloth {
  mesh: Mesh;
  move(dt: number, time: number, wind: number): void;
  brush(x: number, y: number, dx: number, dy: number): void;
  settle(): void;
}

function makeCloth(stage: Stage, piece: ClothPiece, art: IUniform<Texture>, filled: boolean[], view: Vector4): Cloth {
  const spot = hang(piece);
  const count = SIDE * SIDE;
  const now = new Float32Array(count * 3); // x, y down, z towards the visitor
  const before = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  const used = new Uint8Array(count);
  const index: number[] = [];

  for (let r = 0; r < SIDE; r++) {
    for (let c = 0; c < SIDE; c++) {
      const i = r * SIDE + c;
      const p = spot.place((c / GRID) * 200, (r / GRID) * 200);
      now.set([p.x, p.y, 0], i * 3);
      uv.set([c / GRID, 1 - r / GRID], i * 2);
    }
  }
  before.set(now);

  // Threads: pairs of weights, their length, and how firmly they hold.
  const pairs: number[] = [], lengths: number[] = [], firm: number[] = [];
  const seen = new Set<number>();
  function tie(a: number, b: number, hold: number) {
    const key = Math.min(a, b) * count + Math.max(a, b);
    if (seen.has(key)) return;
    seen.add(key);
    pairs.push(a, b);
    lengths.push(Math.hypot(now[a * 3] - now[b * 3], now[a * 3 + 1] - now[b * 3 + 1]));
    firm.push(hold);
  }
  const is = (r: number, c: number) => r >= 0 && c >= 0 && r < GRID && c < GRID && filled[r * GRID + c];
  for (let r = 0; r < GRID; r++) {
    for (let c = 0; c < GRID; c++) {
      if (!is(r, c)) continue;
      const a = r * SIDE + c, b = a + 1, d = a + SIDE, e = d + 1;
      for (const i of [a, b, d, e]) used[i] = 1;
      index.push(a, d, b, b, d, e);
      tie(a, b, 1); tie(d, e, 1); tie(a, d, 1); tie(b, e, 1);
      tie(a, e, 0.5); tie(b, d, 0.5);
      // Longer threads: stop the cloth crumpling, or curling up until a sleeve is hidden.
      if (is(r, c + 1)) { tie(a, a + 2, 0.3); tie(d, d + 2, 0.3); }
      if (is(r + 1, c)) { tie(a, a + SIDE * 2, 0.12); tie(b, b + SIDE * 2, 0.12); }
      if (r % 2 === 0 && [1, 2, 3, 4, 5].every((n) => is(r, c + n))) tie(a, a + 6, 0.25);
    }
  }

  // The weights nearest each peg are held still.
  const held = new Map<number, [number, number]>();
  [piece.pegs.left, piece.pegs.right].forEach((ax, k) => {
    const from = spot.place(ax, piece.pegs.y);
    const near = [...used.keys()]
      .filter((i) => used[i])
      .map((i) => ({ i, d: Math.hypot(now[i * 3] - from.x, now[i * 3 + 1] - from.y) }))
      .sort((p, q) => p.d - q.d)
      .slice(0, 4);
    for (const { i } of near) held.set(i, [now[i * 3] + spot.pegs[k].x - from.x, now[i * 3 + 1] + spot.pegs[k].y - from.y]);
  });
  const free = new Uint8Array(count);
  for (let i = 0; i < count; i++) free[i] = used[i] && !held.has(i) ? 1 : 0;
  for (const [i, [x, y]] of held) {
    now[i * 3] = before[i * 3] = x;
    now[i * 3 + 1] = before[i * 3 + 1] = y;
  }

  const geometry = new BufferGeometry();
  const position = new BufferAttribute(now, 3);
  geometry.setAttribute("position", position);
  geometry.setAttribute("uv", new BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();

  return {
    mesh: stage.shape(geometry, VERTEX, FRAGMENT, { uArt: art, uView: { value: view } }),
    move(dt, time, wind) {
      const keep = Math.exp(-dt * 1.5);
      const dt2 = dt * dt;
      for (let i = 0; i < count; i++) {
        if (!free[i]) continue;
        const j = i * 3;
        const x = now[j], y = now[j + 1], z = now[j + 2];
        // Ripples that travel down and along the cloth.
        const wave = Math.sin(x * 0.045 - time * 2.2 + y * 0.012) + 0.7 * Math.sin(y * 0.055 - time * 3.0 + x * 0.02);
        now[j] += (x - before[j]) * keep + wind * 65 * dt2;
        now[j + 1] += (y - before[j + 1]) * keep + GRAVITY * dt2;
        now[j + 2] += (z - before[j + 2]) * keep + wind * (55 + 230 * wave) * dt2;
        before[j] = x;
        before[j + 1] = y;
        before[j + 2] = z;
      }
      for (let pass = 0; pass < TIGHTEN; pass++) {
        for (let k = 0; k < lengths.length; k++) {
          const a = pairs[k * 2], b = pairs[k * 2 + 1];
          const share = free[a] + free[b];
          if (!share) continue;
          const p = a * 3, q = b * 3;
          const dx = now[q] - now[p], dy = now[q + 1] - now[p + 1], dz = now[q + 2] - now[p + 2];
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
          const f = ((d - lengths[k]) / d / share) * firm[k];
          if (free[a]) { now[p] += dx * f; now[p + 1] += dy * f; now[p + 2] += dz * f; }
          if (free[b]) { now[q] -= dx * f; now[q + 1] -= dy * f; now[q + 2] -= dz * f; }
        }
      }
    },
    /** A hand passing at (x, y), moving by (dx, dy): drags the cloth along and pushes it back. */
    brush(x, y, dx, dy) {
      const push = Math.min(Math.hypot(dx, dy), 30);
      for (let i = 0; i < count; i++) {
        if (!free[i]) continue;
        const j = i * 3;
        const near = Math.exp(-((now[j] - x) ** 2 + (now[j + 1] - y) ** 2) / 1800);
        if (near < 0.02) continue;
        // Moving the old position changes the speed, not the place.
        before[j] -= dx * near * 0.02;
        before[j + 1] -= dy * near * 0.011;
        before[j + 2] += push * near * 0.018;
      }
    },
    settle() {
      position.needsUpdate = true;
      geometry.computeVertexNormals();
    },
  };
}

export const createScene: CreateScene = async (host, onLost) => {
  const drawings = CLOTHS.map((p) => host.parentElement?.querySelector<SVGSVGElement>(`[data-cloth="${p.kind}"] svg`));
  await document.fonts.ready;
  const art = await Promise.all(drawings.map((svg) => {
    if (!svg) throw new Error("drawing missing");
    return picture(svg);
  }));
  // Let the drawings finish dropping onto the line first.
  await Promise.all(drawings.flatMap((svg) => svg!.closest("[data-cloth]")!.getAnimations({ subtree: true }).map((a) => a.finished)));

  const view = new Vector4(-ROOM.x * LINE_W, -ROOM.top * LINE_H, (1 + ROOM.x * 2) * LINE_W, (1 + ROOM.top + ROOM.bottom) * LINE_H);

  return openStage(host, onLost, art, (stage, pictures) => {
    const cloths = CLOTHS.map((piece, i) => makeCloth(stage, piece, pictures[i], fabric(art[i]), view));
    let owed = 0;
    let clock = 0;
    let last: { x: number; y: number; at: number } | null = null;
    return {
      layers: cloths.map((c) => c.mesh),
      step(dt) {
        owed += dt;
        while (owed >= STEP) {
          owed -= STEP;
          clock += STEP;
          // Calm air with a gust now and then; starts from still, so it takes over unseen.
          const start = Math.min(clock / 2.5, 1);
          cloths.forEach((c, i) => {
            const t = clock - i * 0.35; // a gust reaches the pieces one after another
            const gust = 0.55 + 0.3 * Math.sin(t * 0.7) + 0.25 * Math.max(0, Math.sin(t * 0.31 + 1.0)) ** 3;
            c.move(STEP, clock + i * 5, gust * start);
          });
        }
        cloths.forEach((c) => c.settle());
      },
      onPoint(px, py) {
        const x = view.x + px * view.z, y = view.y + (1 - py) * view.w;
        // Two far apart in time aren't one movement (a finger lifted and put down again).
        if (last && stage.time.value - last.at < 0.15) {
          const dx = x - last.x, dy = y - last.y;
          cloths.forEach((c) => c.brush(x, y, Math.max(-60, Math.min(60, dx)), Math.max(-60, Math.min(60, dy))));
        }
        last = { x, y, at: stage.time.value };
      },
    };
  }, true);
};

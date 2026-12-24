/**
 * What the people paintings share: the wind (hair, straps, grass), a canvas that can reach
 * past the painting, and small things that fly by. Faces and bodies always stay still.
 */
import type { IUniform, Mesh, Texture } from "three";
import type { Stage } from "./stage";

/** How far the canvas reaches past the painting, as shares of its width (sides) and height (up). */
export interface Room {
  left?: number;
  right?: number;
  up?: number;
}

/** Widens the canvas and returns the shader pieces that place things on it in painting coordinates. */
export function makeRoom(host: HTMLElement, { left = 0, right = 0, up = 0 }: Room) {
  host.style.left = `${-left * 100}%`;
  host.style.right = `${-right * 100}%`;
  host.style.top = `${-up * 100}%`;
  host.style.pointerEvents = "none"; // it may lie over links and buttons
  const size = `vec2(${(1 + left + right).toFixed(3)}, ${(1 + up).toFixed(3)})`;
  const start = `vec2(${left.toFixed(3)}, 0.0)`;
  return /* glsl */ `
    vec2 onPainting(vec2 canvas) { return canvas * ${size} - ${start}; }
    vec4 onCanvas(vec2 painting) { return vec4((painting + ${start}) / ${size} * 2.0 - 1.0, 0.0, 1.0); }
  `;
}

/**
 * The painting in the wind. Mask: red = straps, green = grass, blue = hair, brighter where
 * it moves more. `after` can add light: it may change `paint` and knows `uv`.
 */
export function windyPainting(stage: Stage, place: string, uPaint: IUniform<Texture>, uMask: IUniform<Texture>, after = "", uniforms: Record<string, IUniform> = {}): Mesh {
  return stage.sheet(
    /* glsl */ `
    precision highp float;
    varying vec2 vUv;
    uniform sampler2D uPaint, uMask;
    uniform float uTime;
    ${Object.keys(uniforms).map((name) => `uniform float ${name};`).join("\n")}
    ${place}
    void main() {
      vec2 uv = onPainting(vUv);
      vec3 mask = texture2D(uMask, uv).rgb;
      float gust = 0.65 + 0.35 * sin(uTime * 0.6);
      float strap = sin(uTime * 2.2 + uv.x * 19.0 + uv.y * 9.0) + 0.4 * sin(uTime * 3.9 + uv.x * 37.0 + uv.y * 17.0);
      float grass = sin(uTime * 2.5 + uv.x * 26.0) + 0.35 * sin(uTime * 4.3 + uv.x * 60.0);
      float wave = uTime * 2.6 + uv.x * 24.0 + uv.y * 15.0;
      vec2 from = uv;
      from.x += (mask.r * (strap * 0.014 + 0.004) + mask.g * (grass * 0.013 + 0.005) + mask.b * (sin(wave) * 0.013 + sin(wave * 1.7) * 0.005)) * gust;
      from.y += mask.b * (cos(wave * 0.8 + 1.0) * 0.006 + sin(wave * 1.9) * 0.002) * gust;
      vec4 paint = texture2D(uPaint, from) * step(0.0, uv.x) * step(uv.x, 1.0) * step(uv.y, 1.0);
      ${after}
      gl_FragColor = paint;
    }
  `,
    { uPaint, uMask, ...uniforms },
  );
}

/**
 * One small thing in the air. `fragment` draws it from `vAt` (-1..1 both ways), times `uShow`.
 * `shape` is its height as a share of its width; `aspect` the painting's width / height.
 */
export function flyer(stage: Stage, place: string, aspect: number, shape: number, fragment: string, uniforms: Record<string, IUniform> = {}) {
  const uFly = { value: [0, 0, 0, 0] };
  const uSquash = { value: 1 };
  const uShow = { value: 0 };
  const layer = stage.piece(
    /* glsl */ `
    uniform vec4 uFly; // x, y, turn, width
    uniform float uSquash;
    varying vec2 vAt;
    ${place}
    void main() {
      vAt = uv * 2.0 - 1.0;
      float c = cos(uFly.z), s = sin(uFly.z);
      vec2 q = vec2(vAt.x, vAt.y * ${shape.toFixed(3)} * uSquash) * uFly.w * 0.5;
      gl_Position = onCanvas(uFly.xy + vec2(q.x * c - q.y * s, (q.x * s + q.y * c) * ${aspect.toFixed(4)}));
    }
  `,
    `precision highp float;\nvarying vec2 vAt;\nuniform float uShow, uTime;\n${fragment}`,
    { uFly, uSquash, uShow, ...uniforms },
  );
  return {
    layer,
    fly(x: number, y: number, turn: number, width: number, show: number, squash = 1) {
      uFly.value = [x, y, turn, width];
      uShow.value = show;
      uSquash.value = squash;
    },
  };
}

/** Fades in at the start and out at the end of a flight; `t` goes from 0 to 1. */
export const fade = (t: number, speed = 8) => (t <= 0 || t >= 1 ? 0 : Math.min(1, t * speed, (1 - t) * speed));

const LEAF_COLOURS = [[0.85, 0.45, 0.14], [0.89, 0.66, 0.2], [0.55, 0.62, 0.24]];

function leaf(stage: Stage, place: string, aspect: number) {
  const uColour = { value: LEAF_COLOURS[0] };
  const { layer, fly } = flyer(stage, place, aspect, 1, /* glsl */ `
    uniform vec3 uColour;
    void main() {
      float along = vAt.x * 1.25 + 0.2; // the stalk sticks out behind
      float edge = 0.5 * pow(max(1.0 - along * along, 0.0), 0.75) - abs(vAt.y);
      float px = max(fwidth(vAt.y), fwidth(vAt.x)); // one screen pixel, so edges stay smooth at this small size
      float body = smoothstep(-px * 0.6, px * 0.6, edge);
      float ink = 1.0 - smoothstep(0.05, 0.05 + px * 1.3, edge);
      float vein = 1.0 - smoothstep(0.03, 0.03 + px, abs(vAt.y));
      float stalk = vein * step(0.6, vAt.x) * step(vAt.x, 0.97);
      vec3 dark = vec3(0.22, 0.15, 0.1);
      vec3 colour = mix(uColour * (0.9 + 0.18 * step(0.0, vAt.y)), dark, max(ink * 0.7, vein * 0.45));
      float a = max(body, stalk) * uShow;
      gl_FragColor = vec4(mix(colour, dark, stalk * (1.0 - body)) * a, a);
    }
  `, { uColour });
  return {
    layer,
    fly: (x: number, y: number, turn: number, tumble: number, width: number, show: number) => fly(x, y, turn, width, show, 0.55 + 0.45 * Math.abs(Math.cos(tumble))),
    newColour: () => (uColour.value = LEAF_COLOURS[Math.floor(Math.random() * LEAF_COLOURS.length)]),
  };
}

type Flight = "fall" | "blow" | "loop" | "hop";
interface Leaves {
  /** The same room the canvas was given: leaves come and go in it. */
  room: Room;
  /** A leaf's width as a share of the painting's. */
  size: number;
  /** Heights (0..1) leaves may cross at, chosen to stay below every face. */
  between: [number, number];
  /** What they may do here. */
  flights: Flight[];
  /** 1 is a breeze; the ride is faster. */
  speed?: number;
}

/**
 * A few leaves in the wind, never the same twice: at most two at once, with long gaps.
 * They fall beside the painting, blow past, make a loop, or hop along the ground.
 */
export function leaves(stage: Stage, place: string, aspect: number, { room, size, between, flights, speed = 1 }: Leaves) {
  const { left = 0, right = 0 } = room;
  const any = (from: number, to: number) => from + Math.random() * (to - from);
  const flying = [0, 1].map((i) => ({
    leaf: leaf(stage, place, aspect),
    clock: i ? -any(7, 14) : -any(1.2, 3), // seconds into its flight; below zero it waits
    flight: "blow" as Flight,
    lasts: 4,
    x: 0,
    y: 0,
    size,
    lean: 0,
  }));
  function plan(one: (typeof flying)[number]) {
    one.flight = flights[Math.floor(Math.random() * flights.length)];
    one.lasts = (one.flight === "fall" ? any(5, 7.5) : any(3.6, 5.4)) / speed;
    one.size = size * any(0.8, 1.15);
    one.lean = any(0, 6.3);
    one.y = any(between[0], between[1]);
    // Where it falls: in the free space beside the painting, on the side that has room.
    const onLeft = left > 0.15 && (right <= 0.15 || Math.random() < 0.5);
    one.x = onLeft ? -any(0.05, Math.max(0.06, left - 0.15)) : 1 + any(0.05, Math.max(0.06, right - 0.15));
    one.leaf.newColour();
  }
  flying.forEach(plan);
  return {
    layers: flying.map((one) => one.leaf.layer),
    step(dt: number) {
      for (const one of flying) {
        one.clock += dt;
        if (one.clock > one.lasts) {
          one.clock = -any(6, 15);
          plan(one);
        }
        const t = Math.max(one.clock, 0) / one.lasts;
        const w = one.lean;
        // The wind blows from right to left, like on the straps and the hair.
        let x = 1 + right - 0.06 - t * (0.88 + left + right);
        let y = one.y + Math.sin(t * 8 + w) * 0.035;
        let turn = Math.sin(t * 9 + w) * 0.9 + t * 2.5;
        if (one.flight === "fall") {
          x = one.x + Math.sin(t * 10 + w) * 0.09;
          y = 1 - t * 0.96;
          turn = Math.sin(t * 10 + w + 1.2) * 0.8;
        } else if (one.flight === "loop") {
          const k = Math.max(0, Math.min(1, (t - 0.3) / 0.4));
          const round = k * k * (3 - 2 * k) * Math.PI * 2;
          x -= Math.sin(round) * 0.13;
          y += (1 - Math.cos(round)) * 0.085 * aspect;
          turn = w - round + t * 2;
        } else if (one.flight === "hop") {
          y = 0.045 + Math.abs(Math.sin(t * 11 + w)) * 0.075 * (1 - t * 0.5);
          turn = w + t * 9;
        }
        one.leaf.fly(x, y, turn, t * 12 + w, one.size, fade(t));
      }
    },
  };
}

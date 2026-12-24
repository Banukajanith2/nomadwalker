/**
 * Aberdeen Falls: the painted water runs, mist rises, a paper kayak bobs in the pool.
 * Touch makes ripples, parts the mist and nudges the kayak.
 */
import { Vector2 } from "three";
import { NOISE, PARTING, RINGS, makeRipples, openStage, type CreateScene } from "./stage";

/** Middle of the pool the kayak floats in, and its width, as shares of the painting. */
const KAYAK = { x: 0.6, y: 0.245, width: 0.17 };

const WATER = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPainting, uMask;
  uniform float uTime;
  uniform vec2 uKayak;
  ${NOISE}
  ${RINGS}

  vec4 falling(vec2 uv) {
    float phase = uTime * 0.75 + noise(vec2(uv.x * 26.0, uv.y * 3.0));
    float a = fract(phase), b = fract(phase + 0.5);
    vec2 up = vec2(0.0, 0.075);
    vec2 ua = uv + up * (a - 0.5), ub = uv + up * (b - 0.5);
    vec4 here = texture2D(uPainting, uv);
    // only ever borrow paint from the water itself, never from the rocks beside it
    vec4 ca = mix(here, texture2D(uPainting, ua), texture2D(uMask, ua).r);
    vec4 cb = mix(here, texture2D(uPainting, ub), texture2D(uMask, ub).r);
    vec4 c = mix(ca, cb, abs(1.0 - 2.0 * a));
    // loose brush strokes of white and shadow running down with it
    float run = noise(vec2(uv.x * 95.0, uv.y * 7.0 + uTime * 3.2)) * 0.65 + noise(vec2(uv.x * 190.0, uv.y * 16.0 + uTime * 5.0)) * 0.35;
    c.rgb = mix(c.rgb, vec3(0.97, 0.985, 0.98), smoothstep(0.56, 0.8, run) * 0.6);
    c.rgb *= 1.0 - smoothstep(0.42, 0.18, run) * 0.22;
    return c;
  }

  vec4 pool(vec2 uv) {
    vec3 ring = rings(uv, uTime);
    vec2 sway = vec2(
      sin(uv.y * 170.0 + uTime * 1.9) + sin(uv.y * 95.0 - uTime * 1.3 + uv.x * 14.0),
      sin(uv.x * 42.0 + uTime * 1.6) * 0.5
    ) * 0.0028;
    vec2 at = uv + sway + ring.xy;
    vec4 c = mix(texture2D(uPainting, uv), texture2D(uPainting, at), texture2D(uMask, at).g);
    // glints drifting away from the fall
    float g = noise(vec2(uv.x * 26.0 - uTime * 0.5, uv.y * 150.0 + sin(uTime * 0.7 + uv.x * 9.0)));
    c.rgb = mix(c.rgb, vec3(0.93, 0.98, 0.97), smoothstep(0.74, 0.92, g) * 0.55 + ring.z);
    // soft shade under the kayak
    vec2 k = (uv - uKayak - vec2(0.0, -0.026)) / vec2(0.085, 0.015);
    c.rgb *= 1.0 - 0.45 * smoothstep(1.0, 0.1, length(k));
    return c;
  }

  void main() {
    vec4 c = texture2D(uPainting, vUv);
    vec2 water = texture2D(uMask, vUv).rg;
    if (water.g > 0.01) c = mix(c, pool(vUv), water.g);
    if (water.r > 0.01) c = mix(c, falling(vUv), water.r);
    gl_FragColor = vec4(min(c.rgb, vec3(c.a)), c.a);
  }
`;

const KAYAK_VERTEX = /* glsl */ `
  varying vec2 vUv;
  uniform vec2 uKayak;
  uniform float uTilt, uTime;
  void main() {
    vUv = uv;
    vec2 p = (uv - 0.5) * vec2(1.0, 0.4) * ${KAYAK.width.toFixed(3)};
    p.y += sin(uv.x * 5.0 + uTime * 2.2) * 0.0016; // paper gives a little
    float c = cos(uTilt), s = sin(uTilt);
    gl_Position = vec4((uKayak + mat2(c, s, -s, c) * p) * 2.0 - 1.0, 0.0, 1.0);
  }
`;
const KAYAK_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPaper;
  uniform float uTime;
  void main() {
    // the waterline laps at the hull
    float line = 0.27 + sin(vUv.x * 21.0 + uTime * 2.6) * 0.022 + sin(vUv.x * 9.0 - uTime * 1.7) * 0.018;
    gl_FragColor = texture2D(uPaper, vUv) * smoothstep(line - 0.035, line + 0.035, vUv.y);
  }
`;

const SPRAY_VERTEX = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime, uScale;
  varying float vFade;
  void main() {
    float life = fract(uTime * (0.45 + aSeed.x * 0.4) + aSeed.y);
    float side = aSeed.z * 2.0 - 1.0;
    vec2 p = vec2(0.48 + side * 0.06, 0.3);
    p.x += side * life * (0.04 + aSeed.w * 0.08);
    p.y += life * (0.12 + aSeed.x * 0.12) - life * life * (0.17 + aSeed.x * 0.1);
    vFade = smoothstep(0.0, 0.12, life) * smoothstep(1.0, 0.6, life);
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
    gl_PointSize = (0.0035 + aSeed.w * 0.005) * uScale;
  }
`;
const SPRAY_FRAGMENT = /* glsl */ `
  precision highp float;
  varying float vFade;
  void main() {
    float a = smoothstep(0.5, 0.3, length(gl_PointCoord - 0.5)) * vFade * 0.9;
    gl_FragColor = vec4(vec3(0.97, 0.99, 0.985) * a, a);
  }
`;

const MIST = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  ${NOISE}
  ${PARTING}
  void main() {
    vec2 p = vUv;
    float near = parting(p);
    float rise = max(p.y - 0.28, 0.0);
    float puffs = fbm(vec2(p.x * 7.0 + sin(uTime * 0.25 + p.y * 6.0) * 0.5, p.y * 8.0 - uTime * 0.55));
    vec2 c = (p - vec2(0.5 + rise * 0.25, 0.32)) / vec2(0.21 + rise * 0.35, p.y < 0.32 ? 0.07 : 0.27);
    float body = smoothstep(1.0, 0.0, length(c));
    float a = body * smoothstep(0.26, 0.66, puffs + body * 0.2) * 0.92 * (1.0 - near * 0.9);
    gl_FragColor = vec4(vec3(0.965, 0.98, 0.975) * a, a);
  }
`;

export const createScene: CreateScene = (host, onLost) =>
  openStage(host, onLost, ["waterfall/painting.webp", "waterfall/mask.png", "waterfall/kayak.webp"], (stage, [uPainting, uMask, uPaper]) => {
    const { time } = stage;
    const kayak = { value: new Vector2(KAYAK.x, KAYAK.y) };
    const tilt = { value: 0 };
    const ripples = makeRipples(time);
    let shove = 0; // how far a touch has pushed the kayak sideways
    let shoveSpeed = 0;
    let rock = 0; // extra rocking, fades out
    let lastWake = 0;

    return {
      layers: [
        stage.sheet(WATER, { uPainting, uMask, uRipples: ripples.uniform, uKayak: kayak }),
        stage.piece(KAYAK_VERTEX, KAYAK_FRAGMENT, { uPaper, uKayak: kayak, uTilt: tilt }),
        stage.dots(46, SPRAY_VERTEX, SPRAY_FRAGMENT),
        stage.sheet(MIST),
      ],
      onPoint(x, y, pressed) {
        const dx = x - kayak.value.x;
        if (Math.abs(dx) < KAYAK.width / 2 && Math.abs(y - kayak.value.y) < 0.05 && rock < 0.4) {
          shoveSpeed -= Math.sign(dx || 1) * 0.09;
          rock = 1;
          ripples.add(kayak.value.x, kayak.value.y - 0.025, 1);
        } else if (y < 0.3) ripples.trail(x, y, pressed);
      },
      step(dt) {
        const t = time.value;
        rock *= Math.exp(-dt * 0.9);
        shoveSpeed += (-shove * 1.6 - shoveSpeed * 1.3) * dt;
        shove = Math.max(-0.1, Math.min(0.09, shove + shoveSpeed * dt));
        kayak.value.set(KAYAK.x + Math.sin(t * 0.33) * 0.035 + shove, KAYAK.y + Math.sin(t * 1.5) * 0.004);
        tilt.value = Math.sin(t * 1.15) * 0.045 + Math.sin(t * 5.5) * 0.16 * rock;
        if (t - lastWake > 2.2) {
          lastWake = t;
          ripples.add(kayak.value.x, kayak.value.y - 0.025, 0.45);
        }
      },
    };
  });

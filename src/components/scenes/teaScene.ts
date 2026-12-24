/**
 * Rathkele Pathana: night over the tea hills turns to a golden sunrise, then day, then
 * dusk, on a slow loop. It runs on its own clock, not on scrolling: the painting would
 * already be under the header by the time the sun came up. By night a few fireflies
 * wander about and follow a finger or the mouse.
 */
import type { BufferAttribute } from "three";
import { NOISE, openStage, type CreateScene } from "./stage";

/** Seconds of each part of the loop. */
const NIGHT = 6;
/** The first night is short: the sun is fully up about 5 s after the page opens (owner). */
const FIRST_NIGHT = 0.5;
const SUNRISE = 3;
const DAY = 9;
const DUSK = 6;
const FLIES = 14;

const SKY = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime, uDay;
  ${NOISE}
  void main() {
    vec2 p = vUv;
    float torn = fbm(p * 13.0) * 0.1 + noise(p * 48.0) * 0.012;
    float shape = smoothstep(0.035 + torn, 0.05 + torn, p.x) * smoothstep(0.965 - torn, 0.95 - torn, p.x) * smoothstep(0.985 - torn, 0.97 - torn, p.y) * smoothstep(0.5, 0.6, p.y);
    if (shape < 0.004) { gl_FragColor = vec4(0.0); return; }
    float h = clamp((p.y - 0.68) / 0.25, 0.0, 1.0);
    vec3 night = mix(vec3(0.25, 0.36, 0.48), vec3(0.09, 0.16, 0.28), h);
    vec3 dawn = mix(vec3(0.98, 0.62, 0.36), vec3(0.45, 0.45, 0.60), h);
    vec3 day = mix(vec3(1.0, 0.83, 0.50), vec3(0.86, 0.90, 0.90), h);
    vec3 c = mix(night, dawn, smoothstep(0.05, 0.55, uDay));
    c = mix(c, day, smoothstep(0.5, 1.0, uDay));

    // the sun comes up from behind the far hills
    vec2 sun = vec2(0.55, mix(0.70, 0.845, smoothstep(0.2, 1.0, uDay)));
    float d = length(p - sun);
    float up = smoothstep(0.15, 0.5, uDay);
    c = mix(c, vec3(1.0, 0.86, 0.52), exp(-d * d * 60.0) * 0.75 * up);
    c = mix(c, vec3(1.0, 0.95, 0.76), smoothstep(0.048, 0.042, d + (noise(p * 70.0) - 0.5) * 0.004) * up);

    // stars, painted as small dots
    vec2 grid = p * 26.0;
    vec2 cell = floor(grid);
    vec2 spot = vec2(hash(cell), hash(cell + 9.0)) * 0.6 + 0.2;
    float star = smoothstep(0.075, 0.03, length(fract(grid) - spot)) * step(0.62, hash(cell + 4.0));
    star *= 0.6 + 0.4 * sin(uTime * (1.0 + hash(cell) * 2.0) + hash(cell + 2.0) * 6.3);
    c = mix(c, vec3(1.0, 0.96, 0.84), star * smoothstep(0.45, 0.1, uDay));

    c *= 0.93 + 0.14 * fbm(p * vec2(12.0, 20.0)); // the wash dries unevenly
    float a = shape * mix(0.97, 0.8, uDay);
    gl_FragColor = vec4(c * a, a);
  }
`;

const LAND = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPainting;
  uniform float uTime, uDay;
  ${NOISE}
  void main() {
    vec4 c = texture2D(uPainting, vUv);
    vec3 light = mix(vec3(0.30, 0.40, 0.57), vec3(0.94, 0.72, 0.60), smoothstep(0.05, 0.6, uDay));
    light = mix(light, vec3(1.05, 1.0, 0.91), smoothstep(0.5, 1.0, uDay));
    // the sun reaches the far slopes first
    float early = smoothstep(0.35, 0.8, vUv.y) * smoothstep(0.1, 0.45, uDay) * smoothstep(1.0, 0.5, uDay);
    light += vec3(0.40, 0.25, 0.08) * early;
    vec3 rgb = c.rgb * light;

    // mist lying in the valley
    float n = fbm(vec2(vUv.x * 5.0 - uTime * 0.05, vUv.y * 12.0));
    float y = (vUv.y - 0.635 - (n - 0.5) * 0.06) / 0.05;
    float mist = exp(-y * y) * smoothstep(0.35, 0.7, n + 0.08) * smoothstep(0.36, 0.55, vUv.x) * smoothstep(0.95, 0.75, vUv.x) * 0.55 * c.a;
    rgb = mix(rgb, vec3(0.95, 0.97, 0.96) * min(light, vec3(1.0)) * c.a, mist);
    gl_FragColor = vec4(min(rgb, vec3(c.a)), c.a);
  }
`;

const FLY_VERTEX = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime, uScale, uDay;
  varying float vFade;
  void main() {
    vFade = (0.35 + 0.65 * smoothstep(-0.2, 0.8, sin(uTime * (1.2 + aSeed.x) + aSeed.y * 6.3))) * smoothstep(0.55, 0.15, uDay);
    gl_Position = vec4(position.xy * 2.0 - 1.0, 0.0, 1.0);
    gl_PointSize = (0.034 + aSeed.z * 0.018) * uScale;
  }
`;
const FLY_FRAGMENT = /* glsl */ `
  precision highp float;
  varying float vFade;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    float a = (smoothstep(0.24, 0.12, d) + exp(-d * d * 7.0) * 0.42 * smoothstep(1.0, 0.7, d)) * vFade;
    gl_FragColor = vec4(vec3(0.96, 0.93, 0.45) * a, a * 0.75);
  }
`;

export const createScene: CreateScene = (host, onLost) =>
  openStage(host, onLost, ["tea/painting.webp"], (stage, [uPainting]) => {
    const day = { value: 0 }; // 0 night, 1 full day
    const flies = stage.dots(FLIES, FLY_VERTEX, FLY_FRAGMENT, { uDay: day });
    const where = flies.geometry.getAttribute("position") as BufferAttribute;
    const seeds = flies.geometry.getAttribute("aSeed");
    for (let i = 0; i < FLIES; i++) where.setXY(i, 0.15 + seeds.getX(i) * 0.7, 0.2 + seeds.getY(i) * 0.4);

    return {
      layers: [
        stage.sheet(SKY, { uDay: day }),
        stage.sheet(LAND, { uPainting, uDay: day }),
        flies,
      ],
      step(dt) {
        const t = stage.time.value;
        const at = (t + NIGHT - FIRST_NIGHT) % (NIGHT + SUNRISE + DAY + DUSK);
        const up = Math.min(1, Math.max(0, (at - NIGHT) / SUNRISE));
        const down = Math.max(0, (at - NIGHT - SUNRISE - DAY) / DUSK);
        const smooth = (v: number) => v * v * (3 - 2 * v);
        day.value = smooth(up) - smooth(down);
        const follow = Math.min(1, stage.wipe.value * 1.6);
        for (let i = 0; i < FLIES; i++) {
          const a = seeds.getX(i), b = seeds.getY(i), c = seeds.getZ(i);
          // each has its own patch of air, and drifts to a loose ring around a finger
          const homeX = 0.15 + a * 0.7 + Math.sin(t * (0.25 + b * 0.3) + c * 9) * 0.07;
          const homeY = 0.2 + b * 0.4 + Math.sin(t * (0.35 + a * 0.3) + b * 9) * 0.05;
          const ringX = stage.touch.value.x + Math.cos(t * (0.8 + c) + a * 6.3) * (0.04 + b * 0.07);
          const ringY = stage.touch.value.y + Math.sin(t * (0.9 + c) + a * 6.3) * (0.04 + b * 0.06);
          const pull = 1 - Math.exp(-dt * (1.2 + c * 1.4));
          where.setXY(
            i,
            where.getX(i) + (homeX + (ringX - homeX) * follow - where.getX(i)) * pull,
            where.getY(i) + (homeY + (ringY - homeY) * follow - where.getY(i)) * pull,
          );
        }
        where.needsUpdate = true;
      },
    };
  });

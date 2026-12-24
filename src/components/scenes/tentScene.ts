/**
 * Haritha Kanda: the open hills rise once behind the camp, then wind runs over them and
 * through the grass while the fire flickers. The tent itself never moves (owner's
 * choice). Touch bends the grass.
 */
import { Vector2, Vector3 } from "three";
import { FLOWING, NOISE, SPARK_FRAGMENT, SPARK_VERTEX, openStage, type CreateScene } from "./stage";

const HILLS = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime, uWipe;
  uniform vec2 uTouch;
  uniform vec3 uRise;
  ${NOISE}

  float bump(float x, float at, float wide) { x = (x - at) / wide; return exp(-x * x); }
  vec4 over(vec4 below, vec3 colour, float a) { return vec4(colour * a, a) + below * (1.0 - a); }

  // One hill painted in watercolour. The top value is its outline above the ground.
  vec4 hill(vec4 below, vec2 p, float top, float rise, vec3 light, vec3 dark, float seed) {
    if (rise < 0.01) return below;
    float up = (p.y - 0.40) / rise;
    top *= 0.12 + 0.88 * smoothstep(0.0, 0.34, p.x) * smoothstep(1.0, 0.7, p.x); // slopes away at both sides
    float rough = (noise(p * 60.0 + seed) - 0.5) * 0.008;
    float inside = top - up + rough;
    float body = smoothstep(0.0, 0.006, inside);
    // wind: pale bands rolling over the grass
    float gust = noise(vec2(p.x * 6.0 - uTime * 0.9 + up * 5.0, up * 16.0 + seed));
    gust = smoothstep(0.42, 0.8, gust + 0.15 * sin(uTime * 0.6 + p.x * 4.0));
    float hand = exp(-dot(p - uTouch, p - uTouch) * 120.0) * uWipe;
    float wash = fbm(p * vec2(9.0, 15.0) + seed);
    vec3 c = mix(dark, light, clamp((wash - 0.5) * 1.7 + 0.42 + gust * 0.42 + hand * 0.5, 0.0, 1.0));
    c *= 0.93 + 0.14 * noise(p * 210.0) * noise(p * 95.0 + 4.0) * 2.0; // paper grain
    // short brush strokes for the grass, leaning with the wind
    float blade = noise(vec2((p.x - up * 0.3) * 190.0, p.y * 46.0 + seed));
    c = mix(c, dark * 0.78, smoothstep(0.6, 0.9, blade) * 0.24);
    c = mix(c, dark * 0.82, smoothstep(0.018, 0.0, inside) * 0.55); // pigment gathers at the edge
    float ink = smoothstep(0.0035, 0.0012, abs(inside - 0.003)) * smoothstep(0.35, 0.6, noise(vec2(p.x * 28.0, seed)));
    c = mix(c, vec3(0.16, 0.19, 0.16), ink * 0.75);
    // loose, unpainted edges at the sides and foot
    float torn = fbm(p * 14.0 + seed) * 0.05;
    float sides = smoothstep(0.05 + torn, 0.09 + torn, p.x) * smoothstep(0.96 - torn, 0.92 - torn, p.x);
    float foot = smoothstep(0.32, 0.38, p.y + (wash - 0.5) * 0.05);
    return over(below, c, body * sides * foot * (0.82 + wash * 0.14));
  }

  void main() {
    vec2 p = vUv;
    vec4 c = vec4(0.0);
    c = hill(c, p, 0.15 + 0.17 * bump(p.x, 0.70, 0.27) + 0.09 * bump(p.x, 0.24, 0.2) + 0.007 * sin(p.x * 21.0), uRise.x, vec3(0.78, 0.83, 0.66), vec3(0.56, 0.67, 0.55), 3.0);
    c = hill(c, p, 0.09 + 0.13 * bump(p.x, 0.88, 0.2) + 0.11 * bump(p.x, 0.14, 0.17) + 0.008 * sin(p.x * 19.0), uRise.y, vec3(0.76, 0.83, 0.55), vec3(0.50, 0.64, 0.38), 11.0);
    c = hill(c, p, 0.055 + 0.055 * bump(p.x, 0.72, 0.16) + 0.04 * bump(p.x, 0.16, 0.1), uRise.z, vec3(0.72, 0.79, 0.42), vec3(0.42, 0.56, 0.27), 23.0);
    gl_FragColor = c;
  }
`;

const CAMP = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPainting, uMask;
  uniform float uTime, uWipe;
  uniform vec2 uTouch;
  ${NOISE}
  ${FLOWING}
  void main() {
    vec2 uv = vUv;
    vec3 m = texture2D(uMask, uv).rgb;
    float gust = 0.6 + 0.4 * sin(uTime * 0.8 + uv.x * 3.0);
    vec2 away = uv - uTouch;
    float bend = sin(uTime * 2.3 + uv.x * 34.0) * 0.004 * gust + 0.005 * gust;
    bend += sign(away.x) * exp(-dot(away, away) * 110.0) * uWipe * 0.022;
    vec4 c = texture2D(uPainting, uv - vec2(bend * m.r, 0.0));

    if (m.g > 0.01) {
      float lick = noise(vec2(uv.x * 34.0, uv.y * 20.0 - uTime * 2.6)) - 0.5;
      vec2 at = uv + vec2(lick * 0.016 * smoothstep(0.38, 0.5, uv.y), 0.0);
      vec4 f = flowing(uPainting, at, vec2(0.0, 0.035), uTime * 1.5 + noise(uv * 22.0) * 0.6);
      f.rgb *= 1.0 + 0.14 * sin(uTime * 9.0) * sin(uTime * 5.3);
      c = mix(c, f, m.g);
    }
    if (m.b > 0.01) {
      vec2 at = uv + vec2((noise(vec2(uv.x * 7.0, uv.y * 9.0 - uTime * 0.7)) - 0.5) * 0.05, 0.0);
      c = mix(c, flowing(uPainting, at, vec2(0.0, 0.07), uTime * 0.35 + noise(uv * 8.0) * 0.5) * 1.15, m.b * (1.0 - m.g));
    }
    // firelight on the stones and the tent wall
    vec2 d = uv - vec2(0.737, 0.36);
    float glow = exp(-dot(d, d) * 55.0) * (0.75 + 0.25 * sin(uTime * 8.0) * sin(uTime * 4.7));
    c.rgb += c.rgb * vec3(0.55, 0.26, 0.04) * glow * 0.55;
    c.a = min(c.a, 1.0);
    gl_FragColor = vec4(min(c.rgb, vec3(c.a)), c.a);
  }
`;

/** 0 to 1, easing gently to a stop. */
function ease(t: number) {
  const left = 1 - Math.max(0, Math.min(1, t));
  return 1 - left * left * left;
}

export const createScene: CreateScene = (host, onLost) =>
  openStage(host, onLost, ["tent/painting.webp", "tent/mask.png"], (stage, [uPainting, uMask]) => {
    const rise = { value: new Vector3(0, 0, 0) };
    const heat = { value: 1 };

    return {
      layers: [
        stage.sheet(HILLS, { uRise: rise }),
        stage.sheet(CAMP, { uPainting, uMask }),
        stage.dots(16, SPARK_VERTEX, SPARK_FRAGMENT, { uFire: { value: new Vector2(0.737, 0.41) }, uSize: { value: 0.13 }, uHeat: heat }),
      ],
      step() {
        // far hill first, each a beat behind the last
        const t = stage.time.value;
        rise.value.set(ease((t - 0.5) / 1.6), ease((t - 0.8) / 1.6), ease((t - 1.1) / 1.6));
      },
    };
  });

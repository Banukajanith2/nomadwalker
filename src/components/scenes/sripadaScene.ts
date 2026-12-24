/**
 * Sri Pada in the off-season: watercolour rain, drifting cloud, and one torch climbing
 * the painted steps to the temple. At the top it rests, fades, and starts again below.
 * Touch parts the cloud.
 */
import { SplineCurve, Vector2 } from "three";
import { NOISE, PARTING, openStage, type CreateScene } from "./stage";

/** The steps in the painting, bottom to top, traced on a 1024 grid (y down). */
const STEPS = [
  [176, 790], [225, 762], [272, 722], [318, 690], [344, 655], [364, 630], [408, 612], [432, 584], [450, 556], [486, 534],
  [530, 508], [566, 488], [581, 462], [562, 434], [524, 410], [508, 390], [530, 372], [542, 354], [510, 330], [472, 304],
  [500, 284], [530, 262], [544, 238], [528, 214],
];
const CLIMB = 26; // seconds to the top
const REST = 3.5;
const FADE = 1.4;
const WAIT = 0.8;

const CLOUD = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  ${NOISE}
  void main() {
    // one small, light rain cloud by the summit, behind the painting
    vec2 p = vUv;
    float n = fbm(vec2(p.x * 5.0 - uTime * 0.05, p.y * 9.0));
    float shape = 1.0 - length((p - vec2(0.56, 0.875)) / vec2(0.27, 0.065));
    float body = smoothstep(0.0, 0.3, shape + (n - 0.5) * 0.9);
    float rim = body * (1.0 - smoothstep(0.1, 0.5, shape + (n - 0.5) * 0.9)); // pigment gathers at the edge
    float a = (body * (0.2 + n * 0.22) + rim * 0.07) * smoothstep(0.995, 0.955, p.y + (n - 0.5) * 0.05); // never touches the top of the canvas
    gl_FragColor = vec4(mix(vec3(0.74, 0.80, 0.84), vec3(0.58, 0.67, 0.73), n) * a, a);
  }
`;

const MOUNTAIN = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPainting;
  uniform vec2 uTorch;
  uniform float uGlow, uTime;
  void main() {
    vec4 c = texture2D(uPainting, vUv);
    vec2 d = vUv - uTorch;
    float dist = dot(d, d);
    float flicker = 0.9 + 0.1 * sin(uTime * 11.0) * sin(uTime * 7.3);
    float light = exp(-dist * 420.0) * uGlow * flicker;
    float wide = exp(-dist * 70.0) * uGlow * flicker;
    // the painting keeps its own colours; the torch only warms what is near it
    c.rgb = mix(c.rgb, (c.rgb * 0.55 + vec3(0.62, 0.40, 0.10) * c.a), min(light * 0.75 + wide * 0.2, 1.0));
    float core = smoothstep(0.0115, 0.006, length(d * vec2(1.0, 0.75))) * uGlow;
    c.rgb = mix(c.rgb, vec3(1.0, 0.95, 0.72), core);
    c.a = max(c.a, core);
    gl_FragColor = vec4(min(c.rgb, vec3(c.a)), c.a);
  }
`;

const WEATHER = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPainting;
  uniform vec2 uTorch;
  uniform float uTime, uGlow;
  ${NOISE}
  ${PARTING}

  float band(vec2 p, float height, float tall, float speed, float seed) {
    float n = fbm(vec2(p.x * 4.5 - uTime * speed + seed, p.y * 13.0 + seed));
    float across = smoothstep(0.03, 0.22, p.x) * smoothstep(0.97, 0.78, p.x);
    float y = (p.y - height - (n - 0.5) * 0.05) / tall;
    return exp(-y * y) * across * smoothstep(0.32, 0.7, n + 0.12);
  }

  float rain(vec2 uv, float columns, float speed, float seed) {
    vec2 p = vec2((uv.x + uv.y * 0.16) * columns, uv.y);
    float column = floor(p.x);
    float r = hash(vec2(column, seed));
    float y = fract(uv.y * 2.6 + uTime * speed * (0.8 + r * 0.4) + r * 9.0);
    float drop = floor(uv.y * 2.6 + uTime * speed * (0.8 + r * 0.4) + r * 9.0);
    float here = step(0.8, hash(vec2(column + 3.1, drop + seed)));
    float thin = smoothstep(0.16, 0.0, abs(fract(p.x) - 0.5));
    return thin * smoothstep(0.0, 0.06, y) * smoothstep(0.24, 0.1, y) * here;
  }

  void main() {
    vec2 p = vUv;
    float near = parting(p);
    float mist = max(band(p, 0.635, 0.045, 0.10, 0.0), band(p, 0.485, 0.04, -0.07, 5.0) * 0.8) * 0.5;
    mist = max(mist, band(p, 0.27, 0.06, 0.05, 11.0) * 0.12) * (1.0 - near * 0.9);
    vec3 fog = mix(vec3(0.86, 0.895, 0.91), vec3(1.0, 0.86, 0.62), exp(-dot(vUv - uTorch, vUv - uTorch) * 260.0) * uGlow * 0.8);

    float drops = rain(vUv, 58.0, 1.4, 1.0) * 0.45 + rain(vUv, 92.0, 1.1, 7.0) * 0.32;
    // it falls out of the cloud and thins toward the edges of the picture
    float edge = smoothstep(0.02, 0.16, vUv.x) * smoothstep(0.98, 0.84, vUv.x) * smoothstep(0.04, 0.2, vUv.y) * smoothstep(0.93, 0.84, vUv.y);
    drops *= edge;
    vec3 wet = mix(vec3(0.36, 0.46, 0.54), vec3(0.87, 0.92, 0.94), texture2D(uPainting, vUv).a);
    float a = mist + drops * (1.0 - mist * 0.5);
    gl_FragColor = vec4(fog * mist + wet * drops * (1.0 - mist * 0.5), min(a, 1.0));
  }
`;

export const createScene: CreateScene = (host, onLost) =>
  openStage(host, onLost, ["sripada/painting.webp"], (stage, [uPainting]) => {
    const path = new SplineCurve(STEPS.map(([x, y]) => new Vector2(x / 1024, 1 - y / 1024)));
    const torch = { value: new Vector2() };
    const glow = { value: 0 };
    path.getPointAt(0, torch.value);

    return {
      layers: [
        stage.sheet(CLOUD),
        stage.sheet(MOUNTAIN, { uPainting, uTorch: torch, uGlow: glow }),
        stage.sheet(WEATHER, { uPainting, uTorch: torch, uGlow: glow }),
      ],
      step() {
        const t = stage.time.value % (CLIMB + REST + FADE + WAIT);
        const along = Math.min(t / CLIMB, 1);
        path.getPointAt(along, torch.value);
        // a walker's small sway, still once they rest
        if (along < 1) torch.value.y += Math.abs(Math.sin(t * 4.2)) * 0.0022;
        const arrived = Math.max(0, Math.min(1, (t - CLIMB) / 1.2)); // the light warms the temple
        const gone = Math.max(0, Math.min(1, (t - CLIMB - REST) / FADE));
        glow.value = Math.min(t / 1.2, 1) * (1 + arrived * 0.45) * (1 - gone);
      },
    };
  });

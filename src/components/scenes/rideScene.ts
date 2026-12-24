/** The two of us riding: spinning wheels, a soft suspension bounce, wind in her hair, dust behind, headlight on, a leaf sometimes. */
import { openStage, type CreateScene } from "./stage";
import { leaves, makeRoom } from "./wind";

const ROOM = { left: 0.35, right: 0.45 };

const ride = (place: string) => /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPaint, uMask, uWheel, uDisc;
  uniform float uTime, uBounce;
  ${place}
  const vec2 SIZE = vec2(720.0, 654.0);

  // A round picture turning clockwise, smeared a little along the turn the way the eye sees it.
  vec4 turn(sampler2D picture, vec2 px, vec2 centre, vec2 radius, float smear) {
    vec2 p = (px - centre) / radius;
    vec4 sum = vec4(0.0);
    for (int i = 0; i < 9; i++) {
      float a = -uTime * 6.5 + (float(i) - 4.0) * smear;
      float c = cos(a), s = sin(a);
      vec2 q = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
      sum += texture2D(picture, vec2(q.x, -q.y) * 0.5 + 0.5);
    }
    return sum / 9.0 * smoothstep(1.0, 0.97, length(p));
  }

  void main() {
    vec2 uv = onPainting(vUv);
    vec2 px = vec2(uv.x, 1.0 - uv.y) * SIZE;
    // Bike and riders move on the suspension; wheels and ground don't.
    float body = 1.0 - smoothstep(250.0, 440.0, px.y);
    vec2 from = px + vec2(0.0, uBounce * body);
    float hair = texture2D(uMask, vec2(from.x / SIZE.x, 1.0 - from.y / SIZE.y)).g;
    float along = from.x * 0.075 + uTime * 11.0;
    from += hair * vec2(sin(along * 0.7) * 2.5, sin(along) * 5.0 + sin(along * 1.7 + from.y * 0.1) * 2.0);
    vec4 paint = texture2D(uPaint, vec2(from.x / SIZE.x, 1.0 - from.y / SIZE.y)) * step(0.0, uv.x) * step(uv.x, 1.0);

    float seen = texture2D(uMask, uv).r;
    // The front brake disc turns about its own centre, and stays sharper than the spokes.
    vec4 disc = turn(uDisc, px, vec2(598.5, 526.5), vec2(49.5, 53.6), 0.008);
    vec4 front = disc + turn(uWheel, px, vec2(601.0, 521.5), vec2(75.3, 83.7), 0.032) * (1.0 - disc.a);
    vec4 rear = turn(uWheel, px, vec2(185.0, 495.0), vec2(56.2, 72.1), 0.032);
    paint = mix(paint, px.x > 400.0 ? front : rear, seen);

    // The lamp itself glows.
    vec2 lamp = (px - vec2(577.0, 326.0 - uBounce)) / vec2(26.0, 34.0);
    float glow = exp(-dot(lamp, lamp)) * 0.8;
    gl_FragColor = vec4(mix(paint.rgb, vec3(1.0, 0.86, 0.4), glow), max(paint.a, glow));
  }
`;

const dustVertex = (place: string) => /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime, uScale;
  varying float vFade;
  varying float vStone;
  ${place}
  void main() {
    float life = fract(uTime * (0.55 + aSeed.x * 0.5) + aSeed.y);
    vStone = step(0.72, aSeed.w);
    vec2 p = vec2(0.215, 0.1 + aSeed.z * 0.02);
    p.x -= life * (0.13 + aSeed.x * 0.09);
    p.y += mix(sqrt(life) * (0.02 + aSeed.z * 0.075), (life - life * life) * (0.12 + aSeed.z * 0.22), vStone);
    vFade = smoothstep(0.0, 0.12, life) * smoothstep(1.0, 0.35, life);
    gl_Position = onCanvas(p);
    gl_PointSize = mix(0.022 + life * 0.055, 0.0075, vStone) * uScale / ${(1 + ROOM.left + ROOM.right).toFixed(2)};
  }
`;
const DUST_FRAGMENT = /* glsl */ `
  precision highp float;
  varying float vFade;
  varying float vStone;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float puff = smoothstep(0.5, 0.18, d) * 0.3;
    float a = mix(puff, smoothstep(0.5, 0.3, d) * 0.8, vStone) * vFade;
    gl_FragColor = vec4(mix(vec3(0.71, 0.62, 0.5), vec3(0.3, 0.24, 0.19), vStone) * a, a);
  }
`;

export const createScene: CreateScene = (host, onLost) => {
  const place = makeRoom(host, ROOM);
  return openStage(host, onLost, ["/people/couple1.webp", "ride/mask.png", "ride/wheel.webp", "ride/disc.webp"], (stage, [uPaint, uMask, uWheel, uDisc]) => {
    const blown = leaves(stage, place, 720 / 654, { room: ROOM, size: 0.066, between: [0.1, 0.4], flights: ["blow", "loop", "hop"], speed: 1.7 });
    const uBounce = { value: 0 };
    const beam = host.parentElement; // HeadlightBeam reads these two
    return {
      layers: [stage.sheet(ride(place), { uPaint, uMask, uWheel, uDisc, uBounce }), stage.dots(34, dustVertex(place), DUST_FRAGMENT), ...blown.layers],
      step(dt) {
        blown.step(dt);
        const t = stage.time.value;
        // A bumpy road: a steady hum under three slower waves that never quite line up.
        uBounce.value = Math.sin(t * 7) * 0.5 + Math.sin(t * 4.3) * 0.7 + Math.sin(t * 2.7 + 1) * 0.6 + Math.sin(t * 11.3) * 0.25;
        beam?.style.setProperty("--beam-tilt", `${(uBounce.value * -0.45).toFixed(3)}deg`);
        beam?.style.setProperty("--beam-glow", (0.95 + Math.sin(t * 13) * 0.02 + Math.sin(t * 5.1) * 0.03).toFixed(3));
      },
    };
  });
};

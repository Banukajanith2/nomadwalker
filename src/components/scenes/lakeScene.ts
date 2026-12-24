/**
 * Wewathenna: a sea of mist lies over the reservoir and parts as you scroll.
 * The hut, the tree and the shore stand in front of it. Touch parts the mist and
 * ripples the water.
 */
import { NOISE, PARTING, RINGS, makeRipples, openStage, type CreateScene } from "./stage";

const LAKE = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uPainting, uMask;
  uniform float uTime;
  ${NOISE}
  ${RINGS}
  void main() {
    vec4 c = texture2D(uPainting, vUv);
    float water = texture2D(uMask, vUv).g;
    if (water > 0.01) {
      vec3 ring = rings(vUv, uTime);
      float depth = smoothstep(0.48, 0.22, vUv.y); // waves grow toward the shore
      vec2 sway = vec2(
        sin(vUv.y * 190.0 + uTime * 1.5) + sin(vUv.y * 110.0 - uTime * 1.1 + vUv.x * 12.0),
        sin(vUv.x * 36.0 + uTime * 1.2) * 0.4
      ) * mix(0.0016, 0.0034, depth);
      vec2 at = vUv + sway + ring.xy;
      vec4 w = mix(c, texture2D(uPainting, at), texture2D(uMask, at).g);
      float g = noise(vec2(vUv.x * 20.0 - uTime * 0.35, vUv.y * 170.0 + sin(uTime * 0.6 + vUv.x * 8.0)));
      w.rgb = mix(w.rgb, vec3(0.95, 0.975, 0.985), smoothstep(0.7, 0.9, g) * 0.6 + ring.z);
      c = mix(c, w, water);
    }
    gl_FragColor = vec4(min(c.rgb, vec3(c.a)), c.a);
  }
`;

const MIST = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uMask;
  uniform float uTime, uScroll;
  ${NOISE}
  ${PARTING}

  // one layer of the cloud sea, with rolling tops
  float layer(vec2 p, float top, float speed, float seed) {
    float roll = fbm(vec2(p.x * 5.0 - uTime * speed + seed, seed * 3.0 + uTime * 0.03));
    float puff = fbm(vec2(p.x * 7.0 - uTime * speed * 1.4 + seed, p.y * 13.0 + uTime * 0.05));
    float edge = top + (roll - 0.5) * 0.17;
    return smoothstep(edge + 0.02, edge - 0.09, p.y + (puff - 0.5) * 0.06) * smoothstep(0.12, 0.3, p.y) * (0.5 + puff * 0.8);
  }

  void main() {
    vec2 p = vUv;
    float near = parting(p);
    // scrolling opens it from the middle of the lake outward
    float open = uScroll;
    float side = sign(p.x - 0.36);
    float from = abs(p.x - 0.36);
    float gap = smoothstep(open * 0.72, open * 0.72 - 0.3, from) * smoothstep(0.0, 0.12, open);
    p.x -= side * open * 0.22;

    float ends = smoothstep(0.02, 0.1, vUv.x + (fbm(vUv * 11.0) - 0.5) * 0.08) * smoothstep(0.99, 0.84, vUv.x);
    float back = layer(p, 0.63, 0.05, 2.0) * 0.8;
    float front = layer(p, 0.49, 0.085, 8.0);
    float a = clamp(back + front * 0.7, 0.0, 0.96) * ends;
    a *= 1.0 - gap * 0.93;
    // a thin veil stays along the far shore
    float y = (vUv.y - 0.485) / 0.035;
    a = max(a, exp(-y * y) * smoothstep(0.34, 0.68, fbm(vec2(vUv.x * 6.0 - uTime * 0.07, vUv.y * 14.0))) * 0.62 * ends * open);
    a *= 1.0 - near * 0.9;
    a *= 1.0 - texture2D(uMask, vUv).b * 0.94;
    float shade = fbm(p * vec2(9.0, 16.0) - uTime * 0.04);
    gl_FragColor = vec4(mix(vec3(0.84, 0.885, 0.915), vec3(0.985, 0.99, 0.99), smoothstep(0.3, 0.62, shade)) * a, a);
  }
`;

export const createScene: CreateScene = (host, onLost) =>
  openStage(host, onLost, ["lake/painting.webp", "lake/mask.png"], (stage, [uPainting, uMask]) => {
    const ripples = makeRipples(stage.time);
    return {
      layers: [stage.sheet(LAKE, { uPainting, uMask, uRipples: ripples.uniform }), stage.sheet(MIST, { uMask })],
      onPoint(x, y, pressed) {
        if (y > 0.22 && y < 0.46 && x < 0.55) ripples.trail(x, y, pressed);
      },
    };
  });

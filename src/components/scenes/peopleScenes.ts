/** The other people paintings, one small moment each. `ride`, `camera` and `walk` have files of their own. */
import { openStage, type CreateScene } from "./stage";
import { fade, flyer, leaves, makeRoom, windyPainting } from "./wind";

/** About, top: riding toward you. Her hair, a soft glow in the headlight, a little dust. */
export const arms: CreateScene = (host, onLost) => {
  const place = makeRoom(host, {});
  return openStage(host, onLost, ["/people/couple2.webp", "arms/mask.png"], (stage, [uPaint, uMask]) => {
    const uGlow = { value: 0 };
    const light = /* glsl */ `
      vec2 lamp = (uv * vec2(514.0, 720.0) - vec2(198.0, 334.0)) / vec2(37.0, 31.0);
      float glow = exp(-dot(lamp, lamp) * 1.1) * uGlow;
      float halo = exp(-dot(lamp, lamp) * 0.2) * uGlow * 0.3;
      paint.rgb = mix(paint.rgb, vec3(1.0, 0.87, 0.42), glow) + vec3(1.0, 0.8, 0.3) * halo * (1.0 - glow) * (1.0 - paint.rgb);
      paint.a = max(paint.a, halo);
    `;
    const dust = stage.dots(26, /* glsl */ `
      attribute vec4 aSeed;
      uniform float uTime, uScale;
      varying float vFade, vStone;
      ${place}
      void main() {
        float life = fract(uTime * (0.35 + aSeed.x * 0.3) + aSeed.y);
        vStone = step(0.75, aSeed.w);
        float side = aSeed.z < 0.65 ? 1.0 : -1.0; // most of it from the back wheel
        vec2 p = side > 0.0 ? vec2(0.67, 0.105) : vec2(0.31, 0.04);
        p.x += side * life * (0.06 + aSeed.x * 0.14);
        p.y += mix(sqrt(life) * (0.01 + aSeed.w * 0.06), (life - life * life) * 0.16, vStone);
        vFade = smoothstep(0.0, 0.15, life) * smoothstep(1.0, 0.35, life);
        gl_Position = onCanvas(p);
        gl_PointSize = mix(0.035 + life * 0.075, 0.009, vStone) * uScale;
      }
    `, /* glsl */ `
      precision highp float;
      varying float vFade, vStone;
      void main() {
        float d = length(gl_PointCoord - 0.5);
        float a = mix(smoothstep(0.5, 0.18, d) * 0.26, smoothstep(0.5, 0.3, d) * 0.75, vStone) * vFade;
        gl_FragColor = vec4(mix(vec3(0.71, 0.62, 0.5), vec3(0.3, 0.24, 0.19), vStone) * a, a);
      }
    `);
    return {
      layers: [windyPainting(stage, place, uPaint, uMask, light, { uGlow }), dust],
      step() {
        uGlow.value = 0.62 + 0.18 * Math.sin(stage.time.value * 1.3);
      },
    };
  });
};

/** About, hill country: on my shoulders. Her hair and the grass, three birds passing far behind, a leaf now and then. */
export const shoulders: CreateScene = (host, onLost) => {
  const room = { left: 0.7, right: 0.7 };
  const place = makeRoom(host, room);
  return openStage(host, onLost, ["/people/couple5.webp", "shoulders/mask.png"], (stage, [uPaint, uMask]) => {
    const birds = [0, 1, 2].map((i) =>
      flyer(stage, place, 512 / 720, 0.6, /* glsl */ `
        void main() {
          float flap = sin(uTime * 7.5 + ${(i * 2.1).toFixed(1)}) * 0.34 + 0.42;
          float x = abs(vAt.x);
          float wing = flap * (x * 1.9 - x * x * 1.15) * 1.3 - 0.05; // two curved strokes, as birds are drawn from afar
          float px = fwidth(vAt.y);
          float thick = 0.13 * (1.0 - x * 0.75);
          float a = (1.0 - smoothstep(thick, thick + px * 1.4, abs(vAt.y - wing))) * smoothstep(1.0, 0.9, x) * uShow * 0.85;
          gl_FragColor = vec4(vec3(0.17, 0.2, 0.22) * a, a);
        }
      `),
    );
    const blown = leaves(stage, place, 512 / 720, { room, size: 0.085, between: [0.12, 0.42], flights: ["fall", "blow", "hop"] });
    const FLIGHT = 8;
    let clock = -1.5;
    return {
      layers: [...birds.map((b) => b.layer), windyPainting(stage, place, uPaint, uMask), ...blown.layers],
      step(dt) {
        blown.step(dt);
        clock += dt;
        if (clock > FLIGHT + 1.5) clock = -5 - Math.random() * 3;
        birds.forEach((bird, i) => {
          const t = Math.max(0, Math.min(1, (clock - [0, 0.35, 0.8][i]) / FLIGHT));
          bird.fly(-0.62 + t * 2.25, [0.72, 0.755, 0.69][i] + t * 0.17 + Math.sin(t * 9 + i) * 0.012, 0.1, [0.1, 0.085, 0.075][i], fade(t, 7));
        });
      },
    };
  });
};

/** About, bottom: piggyback. Her long hair, and leaves falling or blowing by now and then. */
export const piggyback: CreateScene = (host, onLost) => {
  const room = { left: 0.35, right: 0.35, up: 0.05 };
  const place = makeRoom(host, room);
  return openStage(host, onLost, ["/people/couple4.webp", "piggyback/mask.png"], (stage, [uPaint, uMask]) => {
    const blown = leaves(stage, place, 565 / 720, { room, size: 0.085, between: [0.15, 0.45], flights: ["fall", "fall", "loop", "hop"] });
    return { layers: [windyPainting(stage, place, uPaint, uMask), ...blown.layers], step: blown.step };
  });
};

/** Home, about section: beside the bike. The headlight blinks twice now and then: hello. A leaf sometimes. */
export const hello: CreateScene = (host, onLost) => {
  const room = { left: 0.1, right: 0.35 };
  const place = makeRoom(host, room);
  return openStage(host, onLost, ["/people/bike1.webp", "hello/mask.png"], (stage, [uPaint, uMask]) => {
    const uBlink = { value: 0 };
    const light = /* glsl */ `
      vec2 d = uv * vec2(720.0, 621.0) - vec2(584.0, 293.0);
      vec2 lamp = d / vec2(17.0, 30.0);
      float glow = exp(-dot(lamp, lamp)) * uBlink * 0.9;
      // A short beam ahead, tipped down a little, fading as it widens.
      float along = d.x - 2.0;
      float across = d.y + along * 0.2;
      float wide = 20.0 + along * 0.3;
      float beam = smoothstep(0.0, 14.0, along) * exp(-pow(across / wide, 2.0) * 1.8) * exp(-along / 105.0) * uBlink * 0.6 * smoothstep(1.35, 1.1, uv.x);
      paint.rgb = mix(paint.rgb, vec3(1.0, 0.88, 0.45), glow);
      paint.a = max(paint.a, glow);
      paint += vec4(vec3(1.0, 0.8, 0.24) * beam, beam) * (1.0 - paint.a);
    `;
    const blown = leaves(stage, place, 720 / 621, { room, size: 0.066, between: [0.08, 0.3], flights: ["fall", "blow", "hop"] });
    const EVERY = 7;
    let clock = EVERY - 1.6;
    return {
      layers: [windyPainting(stage, place, uPaint, uMask, light, { uBlink }), ...blown.layers],
      step(dt) {
        blown.step(dt);
        clock = (clock + dt) % EVERY;
        const on = clock < 0.3 || (clock > 0.55 && clock < 0.95);
        uBlink.value += ((on ? 1 : 0) - uBlink.value) * (1 - Math.exp(-dt * (on ? 28 : 11)));
      },
    };
  });
};

/** Home, Subscribe card: on the rock. Only his straps. */
export const rock: CreateScene = (host, onLost) => {
  const place = makeRoom(host, {});
  return openStage(host, onLost, ["/people/hike1-sticker.webp", "rock/mask.png"], (stage, [uPaint, uMask]) => ({
    layers: [windyPainting(stage, place, uPaint, uMask)],
  }));
};

/** Contact: cheering. Her hair and the grass, and a paper plane passing behind, like a letter on its way. */
export const cheer: CreateScene = (host, onLost) => {
  const place = makeRoom(host, { left: 0.9, right: 0.7, up: 0.12 });
  return openStage(host, onLost, ["/people/couple6.webp", "cheer/mask.png", "/items/paperplane.webp"], (stage, [uPaint, uMask, uPlane]) => {
    const plane = flyer(stage, place, 492 / 720, 260 / 480, /* glsl */ `
      uniform sampler2D uPlane;
      void main() { gl_FragColor = texture2D(uPlane, vAt * 0.5 + 0.5) * uShow; }
    `, { uPlane });
    const FLIGHT = 5;
    let clock = -1.8;
    return {
      layers: [plane.layer, windyPainting(stage, place, uPaint, uMask)],
      step(dt) {
        clock += dt;
        if (clock > FLIGHT) clock = -5 - Math.random() * 3;
        const t = Math.max(clock, 0) / FLIGHT;
        const at = (k: number) => [-0.7 + k * 2.2, 0.56 + k * 0.36 + Math.sin(k * 7.5) * 0.05];
        const [x, y] = at(t);
        const [x2, y2] = at(t + 0.01);
        // The picture already points up to the right by about 0.42.
        plane.fly(x, y, Math.atan2((y2 - y) / (492 / 720), x2 - x) - 0.42, 0.3, fade(t, 7));
      },
    };
  });
};

/** Store: making a heart. The grass moves, and small hearts float up from their hands. */
export const heart: CreateScene = (host, onLost) => {
  const place = makeRoom(host, { up: 0.3 });
  return openStage(host, onLost, ["/people/couple3-heart.webp", "heart/mask.png"], (stage, [uPaint, uMask]) => {
    const hearts = [0, 1].map(() =>
      flyer(stage, place, 576 / 720, 1, /* glsl */ `
        void main() {
          vec2 p = vec2(abs(vAt.x), vAt.y + 0.12) * 1.15;
          // Distance to a heart: two round tops and a point.
          float d = p.x + p.y > 0.42
            ? length(p - vec2(0.36, 0.36)) - 0.42
            : max(p.x - p.y - 0.95, min(length(p - vec2(0.36, 0.36)) - 0.42, (p.x - p.y - 0.594) * 0.7071));
          float px = max(fwidth(d), 0.01);
          float body = smoothstep(px, -px, d);
          float ink = smoothstep(-0.1 - px, -0.1 + px, d);
          vec3 colour = mix(vec3(0.86, 0.29, 0.2), vec3(0.94, 0.5, 0.38), smoothstep(-0.2, 0.7, vAt.y - vAt.x * 0.4));
          colour = mix(colour, vec3(0.36, 0.1, 0.08), ink * 0.75);
          float a = body * uShow;
          gl_FragColor = vec4(colour * a, a);
        }
      `),
    );
    const RISE = 3.6;
    let clock = -1.2;
    return {
      layers: [...hearts.map((h) => h.layer), windyPainting(stage, place, uPaint, uMask)],
      step(dt) {
        clock += dt;
        if (clock > RISE + 1.2) clock = -3.5 - Math.random() * 2.5;
        hearts.forEach((h, i) => {
          const t = Math.max(0, Math.min(1, (clock - i * 0.9) / RISE));
          const way = i ? -1 : 1;
          h.fly(0.494 + way * (Math.sin(t * 6) * 0.035 + t * 0.04), 0.94 + t * 0.3, way * Math.sin(t * 6) * 0.22, (i ? 0.062 : 0.08) * (0.5 + Math.min(1, t * 4) * 0.5), fade(t, 5));
        });
      },
    };
  });
};

/** Store, once someone has joined the list: one burst of paper confetti, then still. */
export const confetti: CreateScene = (host, onLost) => {
  const place = makeRoom(host, { left: 1, right: 1, up: 0.15 });
  return openStage(host, onLost, ["/people/couple7.webp"], (stage, [uPaint]) => ({
    layers: [
      stage.sheet(/* glsl */ `
        precision highp float;
        varying vec2 vUv;
        uniform sampler2D uPaint;
        ${place}
        void main() {
          vec2 uv = onPainting(vUv);
          gl_FragColor = texture2D(uPaint, uv) * step(0.0, uv.x) * step(uv.x, 1.0) * step(uv.y, 1.0);
        }
      `, { uPaint }),
      stage.dots(70, /* glsl */ `
        attribute vec4 aSeed;
        uniform float uTime, uScale;
        varying float vFade, vTurn, vFlip;
        varying vec3 vColour;
        ${place}
        void main() {
          float t = max(uTime - 0.35 - aSeed.w * 0.12, 0.0);
          float side = aSeed.y < 0.5 ? -1.0 : 1.0; // two poppers, one on each side
          float push = 1.0 - exp(-t * 3.2);
          vec2 p = vec2(0.5 + side * 0.42, 0.42);
          p.x += side * (aSeed.x * 0.75 - 0.18) * push + sin(t * 3.0 + aSeed.z * 20.0) * 0.03 * t;
          p.y += (0.18 + aSeed.z * 0.48) * push - t * t * 0.055 - t * 0.05;
          vFade = step(0.001, t) * smoothstep(3.6, 2.7, t);
          vTurn = aSeed.w * 6.3 + t * (aSeed.x - 0.5) * 9.0;
          vFlip = 0.3 + 0.7 * abs(cos(t * (3.0 + aSeed.y * 5.0) + aSeed.x * 6.0));
          float pick = floor(aSeed.w * 4.0);
          vColour = pick < 1.0 ? vec3(0.95, 0.53, 0.15) : pick < 2.0 ? vec3(0.98, 0.79, 0.29) : pick < 3.0 ? vec3(0.22, 0.6, 0.68) : vec3(0.5, 0.63, 0.33);
          gl_Position = onCanvas(p);
          gl_PointSize = (0.022 + aSeed.z * 0.012) * uScale;
        }
      `, /* glsl */ `
        precision highp float;
        varying float vFade, vTurn, vFlip;
        varying vec3 vColour;
        void main() {
          vec2 p = gl_PointCoord - 0.5;
          float c = cos(vTurn), s = sin(vTurn);
          p = abs(vec2(p.x * c - p.y * s, p.x * s + p.y * c));
          float d = max(p.x - 0.32, p.y - 0.2 * vFlip);
          float a = smoothstep(0.03, -0.03, d) * vFade;
          gl_FragColor = vec4(vColour * (0.8 + 0.2 * vFlip) * a, a);
        }
      `),
    ],
    finished: () => stage.time.value > 5,
  }));
};

/** Me with the camera: loose straps and grass in the wind, and a flash now and then. Tap for a photo. A leaf sometimes. */
import { openStage, type CreateScene } from "./stage";
import { leaves, makeRoom, windyPainting } from "./wind";

const ROOM = { left: 0.25, right: 0.3 };

const flash = (place: string) => /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uFlash;
  ${place}
  void main() {
    vec2 d = (onPainting(vUv) - vec2(0.728, 0.694)) * vec2(458.0, 720.0) / 458.0;
    float r = length(d);
    float glow = exp(-r * r * 85.0) * 0.75;
    vec2 t = vec2(d.x + d.y, d.x - d.y) * 0.707;
    float star = exp(-abs(d.x) * 95.0 - abs(d.y) * 9.0) + exp(-abs(d.y) * 95.0 - abs(d.x) * 9.0)
               + 0.6 * (exp(-abs(t.x) * 120.0 - abs(t.y) * 17.0) + exp(-abs(t.y) * 120.0 - abs(t.x) * 17.0));
    float a = clamp(glow + star, 0.0, 1.0) * uFlash;
    vec3 colour = mix(vec3(1.0, 0.78, 0.27), vec3(1.0, 0.99, 0.93), clamp(exp(-r * r * 420.0) + star * 0.55, 0.0, 1.0));
    gl_FragColor = vec4(colour * a, a);
  }
`;

const EVERY = 6.5;

export const createScene: CreateScene = (host, onLost) => {
  const place = makeRoom(host, ROOM);
  host.style.pointerEvents = ""; // it can be tapped
  return openStage(host, onLost, ["/people/hike4.webp", "camera/mask.png"], (stage, [uPaint, uMask]) => {
    const blown = leaves(stage, place, 458 / 720, { room: ROOM, size: 0.095, between: [0.15, 0.42], flights: ["fall", "blow", "loop"] });
    const uFlash = { value: 0 };
    let wait = 1.8;
    const shoot = () => {
      uFlash.value = 1;
      wait = EVERY;
    };
    return {
      layers: [windyPainting(stage, place, uPaint, uMask), stage.sheet(flash(place), { uFlash }), ...blown.layers],
      step(dt) {
        blown.step(dt);
        uFlash.value *= Math.exp(-dt * 5.5);
        if ((wait -= dt) <= 0) shoot();
      },
      onPoint(x, _y, pressed) {
        const across = x * (1 + ROOM.left + ROOM.right) - ROOM.left;
        if (pressed && across > 0 && across < 1) shoot();
      },
    };
  });
};

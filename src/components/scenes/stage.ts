/**
 * The shared stage for every living painting: the Three.js canvas, its pictures, the
 * clock, touch, scroll and clean-up. Each scene file only describes its own layers.
 *
 * Layers are flat and place themselves in 0..1 painting coordinates (y up), so there is
 * no real 3D camera. Colours are "premultiplied", which keeps soft paint edges clean:
 * a shader returns vec4(colour * alpha, alpha).
 *
 * Only reached through LivingPainting's dynamic imports, so Three.js stays out of the
 * normal page download.
 */
import {
  BufferAttribute, BufferGeometry, Camera, CanvasTexture, CustomBlending, Mesh, OneFactor, OneMinusSrcAlphaFactor, PlaneGeometry,
  Points, Scene, ShaderMaterial, TextureLoader, Vector2, Vector4, WebGLRenderer, type IUniform, type Texture,
} from "three";

export interface SceneHandle {
  play(): void;
  pause(): void;
  dispose(): void;
}
export type CreateScene = (host: HTMLElement, onLost: () => void) => Promise<SceneHandle>;

export interface Stage {
  /** Seconds the scene has been playing. */
  time: IUniform<number>;
  /** 0 when the painting is first seen, 1 once the visitor has scrolled on a little. Eased. */
  scroll: IUniform<number>;
  /** Last touch in painting coordinates, and how fresh it is (1 now, fading to 0). */
  touch: IUniform<Vector2>;
  wipe: IUniform<number>;
  /** Canvas width in pixels, for sizing points. */
  scale: IUniform<number>;
  /** A sheet covering the whole painting. */
  sheet(fragment: string, uniforms?: Record<string, IUniform>): Mesh;
  /** A sheet that places itself with its own vertex shader. */
  piece(vertex: string, fragment: string, uniforms?: Record<string, IUniform>): Mesh;
  /** A shape of your own, for anything that isn't a flat sheet (cloth). */
  shape(geometry: BufferGeometry, vertex: string, fragment: string, uniforms?: Record<string, IUniform>): Mesh;
  /** `count` dots, each with four random numbers in `aSeed`. */
  dots(count: number, vertex: string, fragment: string, uniforms?: Record<string, IUniform>): Points;
}

export interface SceneParts {
  /** Back to front. */
  layers: (Mesh | Points)[];
  step?(dt: number): void;
  onPoint?(x: number, y: number, pressed: boolean): void;
  /** True once nothing will move any more, so the drawing can stop. */
  finished?(): boolean;
}

export const NOISE = /* glsl */ `
  float hash(vec2 p) { p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 7.0) * 0.3 + noise(p * 4.3 + 19.0) * 0.15; }
`;

/** A finger or the mouse parts the mist: moves `p` aside and returns how close it is. */
export const PARTING = /* glsl */ `
  uniform vec2 uTouch;
  uniform float uWipe;
  float parting(inout vec2 p) {
    vec2 away = p - uTouch;
    float near = exp(-dot(away, away) * 90.0) * uWipe;
    p += away * near * 0.8;
    return near;
  }
`;

/**
 * Carries paint along in direction `flow`. Two copies fade in and out half a turn apart,
 * so the jump back to the start of each is never seen.
 */
export const FLOWING = /* glsl */ `
  vec4 flowing(sampler2D paint, vec2 uv, vec2 flow, float phase) {
    float a = fract(phase), b = fract(phase + 0.5);
    return mix(texture2D(paint, uv - flow * (a - 0.5)), texture2D(paint, uv - flow * (b - 0.5)), abs(1.0 - 2.0 * a));
  }
`;

const RIPPLES = 6;
/** Rings on still water: `xy` is how far to push the paint, `z` how much it shines. */
export const RINGS = /* glsl */ `
  uniform vec4 uRipples[${RIPPLES}]; // x, y, born, strength
  vec3 rings(vec2 uv, float time) {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < ${RIPPLES}; i++) {
      vec4 r = uRipples[i];
      float age = time - r.z;
      if (r.w <= 0.0 || age > 2.6) continue;
      vec2 d = (uv - r.xy) * vec2(1.0, 2.8); // seen from the side, so wider than tall
      float dist = length(d);
      float edge = (dist - age * 0.085) * 95.0;
      float ring = cos(edge) * exp(-edge * edge * 0.09) * exp(-age * 1.3) * r.w;
      sum += vec3((d / max(dist, 0.001)) * ring * 0.013, max(ring, 0.0) * 0.75);
    }
    return sum;
  }
`;
export function makeRipples(time: IUniform<number>) {
  const uniform = { value: Array.from({ length: RIPPLES }, () => new Vector4(0, 0, -10, 0)) };
  let next = 0;
  let last = -1;
  function add(x: number, y: number, strength: number) {
    uniform.value[next].set(x, y, time.value, strength);
    next = (next + 1) % RIPPLES;
  }
  return {
    uniform,
    add,
    /** A finger trailing over the water: a ring now and then, not one per movement. */
    trail(x: number, y: number, pressed: boolean) {
      if (!pressed && time.value - last < 0.28) return;
      last = time.value;
      add(x, y, pressed ? 1.2 : 0.7);
    },
  };
}

/** Sparks jumping out of a fire at `uFire`; `uSize` is the fire's width. */
export const SPARK_VERTEX = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime, uScale, uSize, uHeat;
  uniform vec2 uFire;
  varying float vFade;
  void main() {
    float life = fract(uTime * (0.22 + aSeed.x * 0.25) + aSeed.y);
    vec2 p = uFire + vec2((aSeed.z - 0.5) * 0.45, 0.0) * uSize;
    p.x += (sin(life * 7.0 + aSeed.w * 20.0) * 0.12 + life * (aSeed.z - 0.4) * 0.5) * uSize;
    p.y += life * (0.8 + aSeed.x) * uSize;
    vFade = smoothstep(0.0, 0.1, life) * smoothstep(1.0, 0.45, life) * uHeat;
    gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
    gl_PointSize = (0.004 + aSeed.w * 0.004) * uScale;
  }
`;
export const SPARK_FRAGMENT = /* glsl */ `
  precision highp float;
  varying float vFade;
  void main() {
    float a = smoothstep(0.5, 0.2, length(gl_PointCoord - 0.5)) * vFade;
    gl_FragColor = vec4(vec3(0.98, 0.52, 0.14) * a, a);
  }
`;

const SHEET_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = vec4(uv * 2.0 - 1.0, 0.0, 1.0); }
`;

/** Starts paused with the first frame drawn. Throws when WebGL isn't usable. */
export async function openStage(
  host: HTMLElement,
  onLost: () => void,
  files: (string | HTMLCanvasElement)[],
  build: (stage: Stage, pictures: IUniform<Texture>[]) => SceneParts,
  /** Smooths the edges of shapes. Flat paintings don't need it. */
  antialias = false,
): Promise<SceneHandle> {
  // Refuses slow software drawing: those visitors keep the still painting.
  const renderer = new WebGLRenderer({ alpha: true, antialias, depth: false, stencil: false, failIfMajorPerformanceCaveat: true });
  const canvas = renderer.domElement;
  const loader = new TextureLoader();
  let textures: Texture[];
  try {
    textures = await Promise.all(files.map((f) => (typeof f !== "string" ? new CanvasTexture(f) : loader.loadAsync(f.startsWith("/") ? f : `/scenes/${f}`))));
  } catch (error) {
    renderer.dispose();
    renderer.forceContextLoss();
    throw error;
  }
  textures.forEach((t, i) => {
    const file = files[i];
    t.premultiplyAlpha = typeof file !== "string" || file.endsWith(".webp"); // masks have no transparency
  });

  const time = { value: 0 };
  const scroll = { value: 0 };
  const touch = { value: new Vector2(-1, -1) };
  const wipe = { value: 0 };
  const scale = { value: 1 };
  const shapes: BufferGeometry[] = [];

  const material = (vertexShader: string, fragmentShader: string, uniforms: Record<string, IUniform> = {}) =>
    new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: { uTime: time, uScroll: scroll, uTouch: touch, uWipe: wipe, uScale: scale, ...uniforms },
      transparent: true, depthTest: false, depthWrite: false,
      blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor,
    });
  const plane = () => {
    const g = new PlaneGeometry(1, 1, 16, 1);
    shapes.push(g);
    return g;
  };

  const parts = build(
    {
      time, scroll, touch, wipe, scale,
      sheet: (fragment, uniforms) => new Mesh(plane(), material(SHEET_VERTEX, fragment, uniforms)),
      piece: (vertex, fragment, uniforms) => new Mesh(plane(), material(vertex, fragment, uniforms)),
      shape(geometry, vertex, fragment, uniforms) {
        shapes.push(geometry);
        return new Mesh(geometry, material(vertex, fragment, uniforms));
      },
      dots(count, vertex, fragment, uniforms) {
        const g = new BufferGeometry();
        g.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
        g.setAttribute("aSeed", new BufferAttribute(Float32Array.from({ length: count * 4 }, () => Math.random()), 4));
        shapes.push(g);
        return new Points(g, material(vertex, fragment, uniforms));
      },
    },
    textures.map((value) => ({ value })),
  );
  const scene = new Scene();
  parts.layers.forEach((layer, i) => {
    layer.frustumCulled = false; // the shaders place them, so Three.js can't judge
    layer.renderOrder = i;
    scene.add(layer);
  });
  const camera = new Camera();

  const locate = (e: MouseEvent): [number, number] => {
    const box = canvas.getBoundingClientRect();
    return [(e.clientX - box.left) / box.width, 1 - (e.clientY - box.top) / box.height];
  };
  function onPointer(e: PointerEvent) {
    const [x, y] = locate(e);
    touch.value.set(x, y);
    wipe.value = 1;
    parts.onPoint?.(x, y, e.type === "pointerdown");
  }
  canvas.addEventListener("pointermove", onPointer);
  canvas.addEventListener("pointerdown", onPointer);

  /** How far the visitor has scrolled past the point where they first see the painting. */
  function scrolled() {
    const box = host.getBoundingClientRect();
    const start = Math.min(box.top + window.scrollY, window.innerHeight * 0.62);
    const range = Math.min(window.innerHeight * 0.45, start + box.height * 0.25);
    return Math.max(0, Math.min(1, (start - box.top) / Math.max(range, 1)));
  }

  function step(dt: number) {
    time.value += dt;
    wipe.value *= Math.exp(-dt * 0.9);
    scroll.value += (scrolled() - scroll.value) * (1 - Math.exp(-dt * 4));
    parts.step?.(dt);
  }
  const draw = () => renderer.render(scene, camera);
  function resize() {
    const { clientWidth: width, clientHeight: height } = host;
    if (!width || !height) return;
    // Shrinking the painting inside WebGL makes it soft. So draw close to the painting's own
    // size, and let the browser shrink the finished picture, as it does with a normal image.
    const screen = window.devicePixelRatio;
    const first = textures[0].image as HTMLImageElement | HTMLCanvasElement;
    const own = first instanceof HTMLCanvasElement ? 2 : first.naturalHeight / (host.parentElement?.clientHeight || height); // the canvas can be larger than the painting
    const most = window.matchMedia("(pointer: coarse)").matches ? 2.5 : Math.min(3, Math.max(2, screen * 2)); // phones: save power
    renderer.setPixelRatio(Math.max(Math.min(screen, 2), Math.min(own, most)));
    renderer.setSize(width, height, false);
    scale.value = canvas.width;
    draw();
  }

  let frame = 0;
  let before = 0;
  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    // Fast screens (120 Hz and up) don't need more than about 60 pictures a second.
    if (now - before < 12) return;
    step(Math.min((now - before) / 1000, 0.05));
    before = now;
    draw();
    if (parts.finished?.()) cancelAnimationFrame(frame);
  }
  const lost = () => {
    cancelAnimationFrame(frame);
    onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  canvas.style.cssText = "display:block;width:100%;height:100%;touch-action:pan-y";
  host.append(canvas);
  scroll.value = scrolled();
  step(0.05);
  resize();
  const sizes = new ResizeObserver(resize);
  sizes.observe(host);

  return {
    play() {
      cancelAnimationFrame(frame);
      before = performance.now();
      frame = requestAnimationFrame(tick);
    },
    pause() {
      cancelAnimationFrame(frame);
    },
    dispose() {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      parts.layers.forEach((l) => (l.material as ShaderMaterial).dispose());
      shapes.forEach((g) => g.dispose());
      textures.forEach((t) => t.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}

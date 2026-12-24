/**
 * The paint of the opening: one WebGL picture over the whole screen, drawn by the shader below.
 *
 * It starts as blank watercolour paper that hides the page background. Wet paint spreads from the
 * middle with an uneven edge, drops land ahead of it, and the paper's grain shows in the paint.
 * Behind the edge the paint dries away and the picture turns see-through, first along the roads,
 * so the real background is uncovered. At the end nothing is left of it.
 */
import type { Arrivals } from "./roads";

const VERTEX = `attribute vec2 a; varying vec2 uv; void main(){ uv = a * .5 + .5; gl_Position = vec4(a, 0., 1.); }`;

const FRAGMENT = `precision highp float;
varying vec2 uv;
uniform vec2 size;      // screen in CSS px
uniform float spread;   // how far the paint has come (0 = middle, 1 = the corners)
uniform float walked;   // how far the roads have come
uniform float dry;      // 1 = every bit of paint is gone
uniform sampler2D arrivals;
uniform vec3 paper, tan_, sepia, sea;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// f comes from i, not fract(p): on a grid line the two can round differently, which drew a line across the screen.
float noise(vec2 p){
  vec2 i = floor(p), f = p - i; f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){
  float s = 0., a = .5;
  for (int i = 0; i < 5; i++) { s += a * noise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= .5; }
  return s;
}
// How early a place gets wet: its distance from the middle, pushed around by the paper.
float wetAt(vec2 p, float corner){ return length(p) / corner + .62 * (fbm(p * .0042 + 7.) - .5); }

// Drops of paint: one per cell of a grid, landing a little before the paint arrives there.
// Returns how deep inside a drop this point is, in px (negative = outside).
float drops(vec2 p, float cell, float chance, float ahead, float corner){
  float deep = -99.;
  vec2 g = floor(p / cell);
  float wobble = (noise(p * .09) - .5) * 5. + (noise(p * .3) - .5) * 1.6;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 c = g + vec2(x, y);
    if (hash(c + cell) > chance) continue;
    vec2 at = (c + .15 + .7 * vec2(hash(c + 3.1), hash(c + 8.7))) * cell;
    float when = wetAt(at, corner) - ahead * (.35 + .65 * hash(c + 5.5));
    float land = clamp((spread - when) / .07, 0., 1.);
    float r = cell * (.05 + .17 * pow(hash(c + 1.9), 2.5)) * (1. - pow(1. - land, 3.));
    if (land > 0.) deep = max(deep, r - length(p - at) + wobble * min(1., r / 9.));
  }
  return deep;
}

void main(){
  vec2 p = (uv - .5) * size;
  float corner = length(size) * .5;

  // Paper grain: fine tooth plus soft bumps.
  float grain = .55 * noise(p * .85) + .45 * fbm(p * .22);

  // The big wash. Its edge is ragged in small steps, like paint caught by the grain.
  float in_ = spread - wetAt(p, corner) - .05 * (fbm(p * .03) - .5) - .012 * (grain - .5);
  float wash = smoothstep(0., .007, in_);
  float drop = max(drops(p, 150., .75, .34, corner), drops(p + 40., 56., .5, .24, corner));
  float spot = smoothstep(0., 1.6, drop);

  // Paint: darkest where it dries at the edge, blooming inside, thinner as it dries.
  float drying = exp(-max(in_, 0.) * 3.6);
  float bloom = .55 + .75 * (fbm(p * .008 + 20.) - .25);
  float edge = exp(-pow(max(in_, 0.) / .016, 1.2));
  float back = smoothstep(.05, 0., abs(in_ - .13 - .2 * fbm(p * .007 + 11.))) * .3 * smoothstep(.46, .62, fbm(p * .006 + 47.)); // bits of a second tide line further in
  float paint = wash * (drying * bloom * .62 + edge * .42 + back);
  float ring = exp(-pow(max(drop, 0.) / 2.2, 1.3));
  paint = max(paint, spot * (.42 + .35 * ring) * exp(-max(in_, 0.) * 5.));
  paint *= .72 + .56 * grain;
  paint = clamp(paint * (1. - dry), 0., .92);

  // The colours of an old printed map (owner): tan land, a little faded sea green, brown ink at the edges.
  vec3 colour = mix(tan_, sea, smoothstep(.5, .66, fbm(p * .0034 + 31.)) * .8);
  colour = mix(colour, sepia, max(edge * wash * .55, ring * spot * .3) + .5 * back);

  // The map appears where the paint has settled, along the roads first.
  float road = smoothstep(0., .07, walked * 1.07 - texture2D(arrivals, vec2(uv.x, 1. - uv.y)).r);
  float shown = max(road * smoothstep(.02, .14, in_), dry);
  vec3 blank = paper * (1. - .05 * (grain - .35) * (1. - shown));

  float cover = 1. - shown;
  gl_FragColor = vec4(colour * paint + blank * cover * (1. - paint), paint + cover * (1. - paint));
}`;

const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Gives a function that draws the opening at `t` (0 to 1), or null without WebGL. */
export async function watercolour(canvas: HTMLCanvasElement, arrivals: Arrivals): Promise<((t: number) => void) | null> {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return null;
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  // Sharp enough for paint, and light enough for phones.
  const scale = Math.min(window.devicePixelRatio || 1, 1.5, Math.sqrt(1_300_000 / (w * h)));
  canvas.width = Math.round(w * scale);
  canvas.height = Math.round(h * scale);
  gl.viewport(0, 0, canvas.width, canvas.height);

  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  // Preparing the shader can take over half a second: let the browser do it in the background
  // (asking for LINK_STATUS too early would freeze the page until it is done).
  const background = gl.getExtension("KHR_parallel_shader_compile");
  while (background && !gl.isContextLost() && !gl.getProgramParameter(program, background.COMPLETION_STATUS_KHR)) {
    await new Promise((next) => setTimeout(next, 16));
  }
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "a");
  gl.enableVertexAttribArray(corner);
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, arrivals.width, arrivals.height, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, arrivals.time);
  for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE);
  for (const filter of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, filter, gl.LINEAR);

  const at = (name: string) => gl.getUniformLocation(program, name);
  // The paints are the site's own colours (@theme in globals.css).
  const theme = getComputedStyle(document.documentElement);
  for (const [name, token] of [["paper", "paper"], ["tan_", "parchment"], ["sepia", "sepia"], ["sea", "old-sea"]]) {
    const hex = parseInt(theme.getPropertyValue(`--color-${token}`).trim().slice(1), 16);
    gl.uniform3f(at(name), (hex >> 16) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);
  }
  gl.uniform2f(at("size"), w, h);
  const [spread, walked, dry] = [at("spread"), at("walked"), at("dry")];

  return (t) => {
    gl.uniform1f(spread, -0.3 + 1.75 * (0.25 * t + 0.75 * smooth(-0.15, 0.85, t)));
    gl.uniform1f(walked, smooth(0.12, 0.95, t));
    gl.uniform1f(dry, smooth(0.72, 1, t));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

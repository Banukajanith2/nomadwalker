/**
 * Address of an illustration in /public/illustrations.
 * The owner's painted landmarks are WebP (originals in assets/art/); the rest are
 * still my placeholder SVGs. When a new painting arrives, add its name here.
 */
const PAINTED = new Set(["compass", "lake", "peak", "sripada", "tea", "tent", "waterfall"]);

/**
 * Raise this when a painting is replaced under the same file name: the new address
 * makes browsers fetch the new picture instead of showing their saved copy.
 */
const ART_VERSION = 2;

export function illustration(name: string): string {
  return PAINTED.has(name) ? `/illustrations/${name}.webp?v=${ART_VERSION}` : `/illustrations/${name}.svg`;
}

/**
 * Empty space above and below each landmark painting, as a share of its height.
 * Lets a page pull the painting in so the gaps around it look the same on every trip.
 * Measure again when a painting is replaced.
 */
const BLANK: Record<string, [top: number, bottom: number]> = {
  lake: [0.17, 0.12],
  peak: [0.14, 0.08],
  sripada: [0.12, 0.08],
  tea: [0.17, 0.06],
  tent: [0.24, 0.2],
  waterfall: [0.04, 0.03],
};

/** Margins that leave `top` / `bottom` px around the drawing itself, when it is shown `size` px tall. */
export function snugMargins(name: string, size: number, top: number, bottom: number) {
  const [t, b] = BLANK[name] ?? [0, 0];
  return { marginTop: Math.round(top - t * size), marginBottom: Math.round(bottom - b * size) };
}

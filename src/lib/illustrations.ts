/**
 * Address of an illustration in /public/illustrations.
 * The owner's painted landmarks are WebP (originals in assets/art/); the rest are
 * still my placeholder SVGs. When a new painting arrives, add its name here.
 */
const PAINTED = new Set(["compass", "lake", "peak", "tea", "tent", "waterfall"]);

export function illustration(name: string): string {
  return `/illustrations/${name}.${PAINTED.has(name) ? "webp" : "svg"}`;
}

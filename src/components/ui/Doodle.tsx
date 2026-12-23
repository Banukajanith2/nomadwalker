import { illustration } from "@/lib/illustrations";
/**
 * A small illustration "pinned" on the map-paper background, gently floating.
 * Files live in /public/illustrations (swap for final art).
 * Position it with Tailwind classes, e.g. className="right-4 top-10 w-20".
 */
export function Doodle({ name, className = "", spin = false }: { name: string; className?: string; spin?: boolean }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- decorative SVG
    <img
      src={illustration(name)}
      alt=""
      loading="lazy"
      aria-hidden
      data-reveal="zoom"
      className={`pointer-events-none absolute -z-10 opacity-80 ${className}`}
      style={{ animation: spin ? "spin-slow 40s linear infinite" : "float 6s ease-in-out infinite" }}
    />
  );
}

/**
 * The bike's headlight, shining past the edge of the painting: a short, soft beam and a slight light on the road.
 * Drawn in the painting's own pixels (720 x 654) and placed behind it. rideScene.ts sets
 * --beam-tilt and --beam-glow, so the light follows the bounce.
 */
export function HeadlightBeam() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 800"
      className="pointer-events-none absolute left-0 top-0 w-[200%] max-w-none overflow-visible will-change-transform"
      style={{ transformOrigin: "40.8% 41%", transform: "rotate(var(--beam-tilt, 0deg))", opacity: "var(--beam-glow, 1)" }}
    >
      <defs>
        <linearGradient id="beam-light" gradientUnits="userSpaceOnUse" x1="585" y1="325" x2="930" y2="560">
          <stop offset="0" stopColor="#ffc928" stopOpacity=".6" />
          <stop offset=".4" stopColor="#ffd548" stopOpacity=".32" />
          <stop offset="1" stopColor="#ffe07a" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="beam-pool">
          <stop offset="0" stopColor="#ffd23c" stopOpacity=".34" />
          <stop offset=".55" stopColor="#ffdb62" stopOpacity=".16" />
          <stop offset="1" stopColor="#ffe488" stopOpacity="0" />
        </radialGradient>
        <filter id="beam-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <path d="M580 308 L1000 545 L870 625 L580 346Z" fill="url(#beam-light)" filter="url(#beam-soft)" />
      {/* The pool lies along the painted road, which slopes down a little to the right. */}
      <ellipse cx="945" cy="650" rx="175" ry="22" transform="rotate(3 945 650)" fill="url(#beam-pool)" />
    </svg>
  );
}

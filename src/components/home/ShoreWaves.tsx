/**
 * The shoreline where the paper page meets the ocean-blue map section:
 * a band of wet sand, then three layers of waves rolling at different speeds. The front wave is the exact ocean
 * colour, so it flows straight into the map section below.
 * Also used above the footer with night-blue tones (no sand).
 *
 * Each SVG is 200% wide and holds two identical wave periods, so sliding it
 * by -50% loops seamlessly. Reduced motion: the waves stay still.
 */

const W = 2880; // two periods of 1440
const H = 100;

/** A filled sine-wave band. `waves` crests per 1440 px (integer, so the loop is seamless). */
function wavePath(base: number, amp: number, waves: number, phase = 0) {
  const pts: string[] = [];
  const step = 24;
  for (let x = 0; x <= W; x += step) {
    const y = base + Math.sin((x / 1440) * waves * Math.PI * 2 + phase) * amp;
    pts.push(`${x} ${y.toFixed(1)}`);
  }
  return { line: `M${pts.join(" L")}`, fill: `M0 ${H} L${pts.join(" L")} L${W} ${H} Z` };
}

const back = wavePath(42, 9, 3, 1.2);
const mid = wavePath(56, 8, 4, 2.4);
const front = wavePath(70, 7, 5, 0);

interface Props {
  /** Wave colours, back to front. The front one should match the section below. */
  tones?: { back: string; mid: string; front: string };
  /** Show the wet-sand band above the water. */
  sand?: boolean;
  className?: string;
}

const OCEAN = { back: "#8fd0ea", mid: "#5bb8de", front: "var(--color-ocean)" };

export function ShoreWaves({ tones = OCEAN, sand = true, className = "h-28 sm:h-32" }: Props) {
  return (
    <div aria-hidden data-no-scenery className={`pointer-events-none relative -mb-px overflow-hidden ${className}`}>
      {/* Wet sand darkening towards the water */}
      {sand && <div className="absolute inset-x-0 bottom-0 h-full bg-linear-to-b from-transparent via-[#efe0bd]/60 to-[#e6d3a8]" />}

      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full w-[200%] animate-[shore_26s_linear_infinite] motion-reduce:animate-none">
        <path d={back.fill} fill={tones.back} opacity=".55" />
      </svg>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full w-[200%] animate-[shore_17s_linear_infinite_reverse] motion-reduce:animate-none">
        <path d={mid.fill} fill={tones.mid} opacity=".8" />
        <path d={mid.line} fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full w-[200%] animate-[shore_11s_linear_infinite] motion-reduce:animate-none">
        <path d={front.fill} fill={tones.front} />
      </svg>
    </div>
  );
}

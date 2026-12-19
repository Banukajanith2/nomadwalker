/**
 * Round passport stamp with a rough inked edge, drawn in `currentColor`.
 *
 * - `id` keeps the SVG ids unique when several stamps are on one page.
 * - `ring` is the text around the edge; `label` is the small line under the mountain.
 * - `rough`: 0 = clean ink, 1 = heavily worn.
 */
interface Props {
  id: string;
  label: string;
  ring?: string;
  rough?: number;
  className?: string;
}

export function PassportStamp({ id, label, ring = "SRI LANKA · HILL COUNTRY · ON FOOT ·", rough = 1, className = "" }: Props) {
  return (
    <svg viewBox="0 0 160 160" aria-hidden className={className}>
      <defs>
        <path id={`stamp-ring-${id}`} d="M80 80m-58 0a58 58 0 1 1 116 0a58 58 0 1 1-116 0" />
        <filter id={`stamp-rough-${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
          <feColorMatrix values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${-2.2 * rough} ${1 + 0.6 * rough + (1 - rough) * 0.6}`} />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#stamp-rough-${id})`} fill="none" stroke="currentColor">
        <circle cx="80" cy="80" r="74" strokeWidth="4" />
        <circle cx="80" cy="80" r="44" strokeWidth="2" />
        <text fontSize="15" fontWeight="800" letterSpacing="3" fill="currentColor" stroke="none" style={{ fontFamily: "var(--font-display)" }}>
          {/* textLength spreads any ring text evenly around the whole circle. */}
          <textPath href={`#stamp-ring-${id}`} textLength={350} lengthAdjust="spacing">{ring}</textPath>
        </text>
        <path d="M56 92l16-26 9 13 6-8 17 21z" fill="currentColor" stroke="none" />
        <text x="80" y="108" textAnchor="middle" fontSize="11" fontWeight="800" letterSpacing="2" fill="currentColor" stroke="none" style={{ fontFamily: "var(--font-display)" }}>
          {label}
        </text>
      </g>
    </svg>
  );
}

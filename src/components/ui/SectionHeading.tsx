/**
 * Consistent section title: handwritten kicker that "writes" itself in,
 * big display heading that rises, optional Sinhala line.
 */
interface Props {
  kicker?: string;
  title: string;
  titleSi?: string;
  /** Light text for dark/blue backgrounds. */
  light?: boolean;
  id?: string;
  className?: string;
}

export function SectionHeading({ kicker, title, titleSi, light, id, className = "" }: Props) {
  return (
    <div className={`${light ? "" : "calm "}${className}`}>
      {kicker && (
        <p data-reveal="write" className={`font-hand text-2xl ${light ? "text-campfire" : "text-campfire-deep"}`}>
          <span className="write">{kicker}</span>
        </p>
      )}
      <h2
        id={id}
        data-reveal
        style={{ "--d": "120ms" } as React.CSSProperties}
        className={`font-display text-4xl font-extrabold tracking-tight sm:text-5xl ${light ? "text-white [text-shadow:0_2px_5px_rgba(12,54,70,.4)]" : "text-ink"}`}
      >
        {title}
      </h2>
      {titleSi && (
        <p
          lang="si"
          data-reveal
          style={{ "--d": "220ms" } as React.CSSProperties}
          className={`mt-1 text-lg ${light ? "text-white/70" : "text-muted"}`}
        >
          {titleSi}
        </p>
      )}
    </div>
  );
}

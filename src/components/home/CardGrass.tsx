/**
 * A few tufts of grass for the green Subscribe card, at random places and sizes.
 * They never go behind the words, the button or the hiker: spots inside those areas
 * are thrown away. The random numbers are seeded, so the grass is the same on every visit.
 */
type Tuft = { left: string; top?: string; bottom?: string; size: number; d: string; light: boolean };

function seeded(seed: number) {
  let s = seed;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Curved, pointed blades fanning out from one root, drawn in a 40 x 28 box. */
function blades(rand: () => number) {
  const count = 3 + Math.floor(rand() * 3);
  let d = "";
  for (let i = 0; i < count; i++) {
    const side = (i / (count - 1)) * 2 - 1;
    const root = 20 + side * 4;
    const tipX = 20 + side * 14 + (rand() - 0.5) * 5;
    const tipY = 28 - 25 * (1 - Math.abs(side) * 0.35) * (0.8 + rand() * 0.2);
    const bendX = root + side * 2.5;
    const bendY = 28 - (28 - tipY) * 0.6;
    const n = (v: number) => v.toFixed(1);
    d += `M${n(root - 1.3)} 28Q${n(bendX - 1.1)} ${n(bendY)} ${n(tipX)} ${n(tipY)}Q${n(bendX + 1.4)} ${n(bendY)} ${n(root + 1.3)} 28Z`;
  }
  return d;
}

/** Wide card (about 1000 x 305): anywhere outside the text block and the hiker. */
function wideTufts(count: number, seed: number): Tuft[] {
  const W = 1000;
  const H = 305;
  const rand = seeded(seed);
  const placed: { x: number; y: number }[] = [];
  const tufts: Tuft[] = [];
  for (let tries = 0; tries < 4000 && tufts.length < count; tries++) {
    const size = 14 + rand() * 24; // width in px
    const x = 12 + rand() * (W - 24 - size);
    const y = 12 + rand() * (H - 24 - size * 0.7);
    const behindText = x + size > 200 && x < 800 && y + size * 0.7 > 44 && y < H - 40;
    const behindHiker = x < 205 && y + size * 0.7 > 70;
    const crowded = placed.some((p) => Math.hypot(p.x - x, p.y - y) < 85);
    if (behindText || behindHiker || crowded) continue;
    placed.push({ x, y });
    tufts.push({ left: `${((x / W) * 100).toFixed(1)}%`, top: `${((y / H) * 100).toFixed(1)}%`, size, d: blades(rand), light: rand() < 0.5 });
  }
  return tufts;
}

/** Phones and tablets: the words fill the middle, so only the strips above and below them. */
function narrowTufts(seed: number): Tuft[] {
  const rand = seeded(seed);
  const make = (from: number, to: number, edge: "top" | "bottom"): Tuft => ({
    left: `${(from + rand() * (to - from)).toFixed(1)}%`,
    [edge]: `${(8 + rand() * 14).toFixed(0)}px`,
    size: 14 + rand() * 18,
    d: blades(rand),
    light: rand() < 0.5,
  });
  return [make(6, 28, "top"), make(45, 62, "top"), make(74, 90, "top"), make(48, 62, "bottom"), make(74, 90, "bottom")];
}

const WIDE = wideTufts(11, 77);
const NARROW = narrowTufts(41);

function Tufts({ tufts, className }: { tufts: Tuft[]; className: string }) {
  return (
    <div aria-hidden data-grass className={`pointer-events-none absolute inset-0 ${className}`}>
      {tufts.map((t, i) => (
        <svg
          key={i}
          viewBox="0 0 40 28"
          width={Math.round(t.size)}
          height={Math.round(t.size * 0.7)}
          className="absolute"
          style={{ left: t.left, top: t.top, bottom: t.bottom }}
        >
          <path d={t.d} fill={t.light ? "#b9dc8c" : "#1d4a22"} opacity={t.light ? 0.3 : 0.4} />
        </svg>
      ))}
    </div>
  );
}

export function CardGrass() {
  return (
    <>
      <Tufts tufts={NARROW} className="lg:hidden" />
      <Tufts tufts={WIDE} className="hidden lg:block" />
    </>
  );
}

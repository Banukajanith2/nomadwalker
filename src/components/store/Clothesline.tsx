/**
 * The store hero's washing line: a sagging twine with the merch pegged on it,
 * each piece swinging gently in the breeze (CSS only; still with reduced motion).
 *
 * The twine is a quadratic curve in a 1000×100 box stretched to the width, so
 * the height of the line at a point t (0..1) along it is 8 + 168·t·(1−t) px.
 */
import { MerchArt } from "@/components/store/MerchArt";
import type { ProductKind } from "@/lib/types";

const ITEMS: { kind: ProductKind; colour: string; t: number; lift: string; swing: string }[] = [
  { kind: "tee", colour: "#f28c28", t: 0.13, lift: "-14%", swing: "2.6deg" },
  { kind: "hoodie", colour: "#3f7f3a", t: 0.375, lift: "-16%", swing: "-2deg" },
  { kind: "cap", colour: "#0c3646", t: 0.625, lift: "-33%", swing: "3.4deg" },
  { kind: "tote", colour: "#efe4cc", t: 0.87, lift: "-16%", swing: "-2.8deg" },
];

const lineY = (t: number) => 8 + 168 * t * (1 - t);

function Peg() {
  return (
    <svg viewBox="0 0 20 40" aria-hidden className="relative z-10 mx-auto w-3 drop-shadow-[0_1px_1px_rgba(0,0,0,.25)] sm:w-[18px]">
      <rect x="1" y="0" width="9" height="40" rx="3" fill="#c99a62" />
      <rect x="10" y="0" width="9" height="40" rx="3" fill="#b3834c" />
      <rect x="0" y="15" width="20" height="5" rx="2" fill="#9aa4a6" />
    </svg>
  );
}

export function Clothesline() {
  return (
    <div className="relative mx-auto h-[clamp(140px,26vw,290px)] w-full max-w-5xl">
      <svg viewBox="0 0 1000 100" preserveAspectRatio="none" aria-hidden className="absolute inset-x-0 top-0 h-[100px] w-full overflow-visible [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <path d="M0 8 Q500 92 1000 8" fill="none" stroke="#8a6a44" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        <path d="M0 8 Q500 92 1000 8" fill="none" stroke="#fff4dc" strokeWidth="0.8" strokeDasharray="2 7" vectorEffect="non-scaling-stroke" opacity=".7" />
      </svg>
      {ITEMS.map((it, i) => (
        <div
          key={it.kind}
          className="absolute w-[22%] -translate-x-1/2"
          style={{ left: `${it.t * 100}%`, top: `${lineY(it.t) - 12}px` }}
        >
          <div
            className="line-swing diary-drop"
            style={{ "--a": it.swing, "--dur": `${4.2 + i * 0.7}s`, "--d": `${0.35 + i * 0.15}s` } as React.CSSProperties}
          >
            <Peg />
            <MerchArt kind={it.kind} colour={it.colour} style={{ marginTop: it.lift }} className="w-full drop-shadow-[0_10px_10px_rgba(12,54,70,.22)]" />
          </div>
        </div>
      ))}
    </div>
  );
}

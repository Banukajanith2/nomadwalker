"use client";

/**
 * The store hero's washing line: a sagging twine with the merch pegged on it.
 * The tee, hoodie and tote become real cloth once the scene has loaded
 * (scenes/clothScene.ts); the cap is stiff, so it just swings (CSS). With reduced
 * motion or no WebGL the drawings hang still.
 *
 * Positions come from washingLine.ts. `u()` turns its units into a size that follows the
 * line's width, so the whole thing scales as one picture.
 */
import { useScene } from "@/components/scenes/useScene";
import { MerchArt } from "@/components/store/MerchArt";
import { CAP, CLOTHS, LINE_H, LINE_W, SIZE, TWINE, hang } from "@/components/store/washingLine";

const u = (n: number) => `${(n / 10).toFixed(3)}cqw`;
const SHADOW = "drop-shadow-[0_10px_10px_rgba(12,54,70,.22)]";
const loadCloth = () => import("@/components/scenes/clothScene");

function Peg({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 40" className={`w-[max(9px,1.75cqw)] drop-shadow-[0_1px_1px_rgba(0,0,0,.25)] ${className}`}>
      <rect x="1" y="0" width="9" height="40" rx="3" fill="#c99a62" />
      <rect x="10" y="0" width="9" height="40" rx="3" fill="#b3834c" />
      <rect x="0" y="15" width="20" height="5" rx="2" fill="#9aa4a6" />
    </svg>
  );
}

export function Clothesline() {
  const { hostRef, live } = useScene(loadCloth);

  return (
    <div aria-hidden className="relative mx-auto w-full max-w-5xl [container-type:inline-size]" style={{ aspectRatio: `${LINE_W} / ${LINE_H}` }}>
      <svg viewBox={`0 0 ${LINE_W} ${LINE_H}`} className="absolute inset-0 size-full overflow-visible [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <path d={TWINE} fill="none" stroke="#8a6a44" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        <path d={TWINE} fill="none" stroke="#fff4dc" strokeWidth="0.8" strokeDasharray="2 7" vectorEffect="non-scaling-stroke" opacity=".7" />
      </svg>

      {/* the still drawings */}
      {CLOTHS.map((piece, i) => {
        const { middle, pivot, angle } = hang(piece);
        return (
          <div
            key={piece.kind}
            data-cloth={piece.kind}
            className={`absolute aspect-square transition-opacity duration-300 ${live ? "opacity-0 delay-200" : ""}`}
            style={{
              width: u(SIZE),
              left: u(middle.x - (pivot.x / 200) * SIZE),
              top: u(middle.y - (pivot.y / 200) * SIZE),
              transformOrigin: `${pivot.x / 2}% ${pivot.y / 2}%`,
              transform: `rotate(${angle}rad)`,
            }}
          >
            <div className="diary-drop" style={{ "--d": `${0.35 + i * 0.15}s` } as React.CSSProperties}>
              <MerchArt kind={piece.kind} colour={piece.colour} className={`w-full ${SHADOW}`} />
            </div>
          </div>
        );
      })}

      <div className="absolute w-[22%] -translate-x-1/2" style={{ left: u(CAP.x), top: `calc(${u(CAP.y)} - max(5px, 1.05cqw))` }}>
        <div className="line-swing diary-drop" style={{ "--a": "3.4deg", "--dur": "5.6s", "--d": "0.65s" } as React.CSSProperties}>
          <Peg className="relative z-10 mx-auto" />
          <MerchArt kind={CAP.kind} colour={CAP.colour} style={{ marginTop: "-26%" }} className={`w-full ${SHADOW}`} />
        </div>
      </div>

      {/* the moving cloth: reaches past the line so nothing is cut off (ROOM in clothScene.ts) */}
      <div
        ref={hostRef}
        className={`absolute -inset-x-[4%] bottom-[-10%] top-[-6%] transition-opacity duration-300 ${SHADOW} ${live ? "" : "pointer-events-none opacity-0"}`}
      />

      {/* pegs, on top of the cloth */}
      {CLOTHS.map((piece, i) =>
        hang(piece).pegs.map((p) => (
          <div key={`${piece.kind}${p.x}`} className="pointer-events-none absolute" style={{ left: u(p.x), top: u(p.y) }}>
            <div className="diary-drop" style={{ "--d": `${0.35 + i * 0.15}s` } as React.CSSProperties}>
              <Peg className="-translate-x-1/2 -translate-y-[30%]" />
            </div>
          </div>
        )),
      )}
    </div>
  );
}

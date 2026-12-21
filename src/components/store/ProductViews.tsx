"use client";

/**
 * The product preview: a big print of the drawing with three views to flip
 * between (front, a close-up of the print, and the piece out on a trail photo),
 * and a magnifier that follows the mouse on the front view.
 */
import { useState } from "react";
import { MerchArt } from "@/components/store/MerchArt";
import type { Product, ProductColour } from "@/lib/types";

/** Where the print sits on each drawing (for the close-up), as % of the box. */
const PRINT_AT: Record<Product["kind"], string> = {
  tee: "50% 44%",
  hoodie: "50% 56%",
  cap: "50% 50%",
  tote: "50% 64%",
  stickers: "40% 45%",
  postcards: "50% 42%",
  poster: "50% 50%",
};

interface Props {
  product: Product;
  colour?: ProductColour;
  stills: string[];
  tint: string;
  /** Still used behind the "on the trail" view. */
  scene?: string;
}

export function ProductViews({ product, colour, stills, tint, scene }: Props) {
  const views = ["Front", "Print close-up", ...(scene ? ["On the trail"] : [])];
  const [view, setView] = useState(0);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const title = `${product.name}${colour ? `, ${colour.name}` : ""}: ${views[view].toLowerCase()}`;

  return (
    <div>
      <div
        className="relative aspect-square overflow-hidden rounded-md shadow-[inset_0_0_0_1px_rgba(0,0,0,.05)]"
        style={{ background: tint }}
        onMouseMove={(e) => {
          if (view !== 0 || !window.matchMedia("(hover: hover)").matches) return;
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
      >
        {view === 2 && scene && (
          // eslint-disable-next-line @next/next/no-img-element -- film still behind the product
          <img src={scene} alt="" className="absolute inset-0 size-full object-cover" />
        )}
        {view === 2 && <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />}
        <div
          key={view}
          className="view-in absolute inset-0 transition-transform duration-300 ease-out"
          style={
            view === 1
              ? { transform: "scale(2.3)", transformOrigin: PRINT_AT[product.kind] }
              : view === 2
                ? { transform: "scale(.62) translateY(14%)" }
                : zoom
                  ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%`, cursor: "zoom-in" }
                  : undefined
          }
        >
          <MerchArt
            kind={product.kind}
            colour={colour?.hex}
            stills={stills}
            title={title}
            className={`size-full p-8 ${view === 2 ? "drop-shadow-[0_16px_18px_rgba(0,0,0,.45)]" : "drop-shadow-[0_14px_14px_rgba(12,54,70,.18)]"}`}
          />
        </div>
        {view === 0 && !zoom && (
          <span className="pointer-events-none absolute bottom-3 right-3 hidden rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-bold text-ink/60 [@media(hover:hover)]:block">
            hover to zoom
          </span>
        )}
      </div>

      {/* view picker */}
      <div className="mt-3 flex gap-2.5" role="tablist" aria-label="Views">
        {views.map((v, i) => (
          <button
            key={v}
            type="button"
            role="tab"
            aria-selected={i === view}
            onClick={() => setView(i)}
            className={`relative aspect-square w-16 overflow-hidden rounded-md border-2 transition sm:w-20 ${
              i === view ? "border-campfire" : "border-transparent opacity-75 hover:opacity-100"
            }`}
            style={{ background: tint }}
            title={v}
          >
            {i === 2 && scene && (
              // eslint-disable-next-line @next/next/no-img-element -- thumbnail
              <img src={scene} alt="" className="absolute inset-0 size-full object-cover" />
            )}
            <span
              className="absolute inset-0"
              style={i === 1 ? { transform: "scale(2.3)", transformOrigin: PRINT_AT[product.kind] } : i === 2 ? { transform: "scale(.62) translateY(14%)" } : undefined}
            >
              <MerchArt kind={product.kind} colour={colour?.hex} stills={stills} className="size-full p-1.5" />
            </span>
            <span className="sr-only">{v}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

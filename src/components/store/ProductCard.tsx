"use client";

/**
 * One product on /store: a paper card with the drawing on a tinted backdrop,
 * a kraft hang tag with the price, colour swatches that recolour the drawing,
 * sizes, Quick view, and Add to bag (or Choose size, which opens the quick view).
 * The whole card opens the product's page: the name's link is stretched over it, and the
 * buttons sit above that link (`z-[2]`), so any new control in here needs it too.
 */
import Link from "next/link";
import { useState } from "react";
import { BagIcon } from "@/components/store/BuyBox";
import { bag, ui, useMoney } from "@/components/store/cartStore";
import { MerchArt } from "@/components/store/MerchArt";
import { site } from "@/config/site";
import type { Product } from "@/lib/types";

interface Props {
  product: Product;
  stills: string[];
  /** Backdrop tint and tilt, varied by position so neighbours differ. */
  tint: string;
  tilt: number;
  delay: number;
}

export function ProductCard({ product, stills, tint, tilt, delay }: Props) {
  const [colour, setColour] = useState(product.colours[0]);
  const { fmt } = useMoney();
  const canBuy = product.status === "available" && product.priceLKR != null;
  const notify = `mailto:${site.email}?subject=${encodeURIComponent(`Notify me: ${product.name}`)}&body=${encodeURIComponent(
    `Hi! Please let me know when the ${product.name} is available${colour ? ` (${colour.name})` : ""}.`,
  )}`;

  return (
    // suppressHydrationWarning: ScrollReveal can mark data-shown before this hydrates (expected).
    <article
      data-reveal="pin"
      suppressHydrationWarning
      style={{ "--d": `${delay}ms`, "--tilt": `${tilt}deg` } as React.CSSProperties}
      className="print-tilt paper stitched group relative flex flex-col rounded-md p-3.5"
    >
      {/* The drawing on its backdrop */}
      <div className="relative aspect-square overflow-hidden rounded-[4px]" style={{ background: tint }}>
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/[.06] to-transparent" />
        <MerchArt
          kind={product.kind}
          colour={colour?.hex}
          stills={stills}
          title={`${product.name}${colour ? `, ${colour.name}` : ""}`}
          className="merch-float relative size-full p-6 transition-[fill] duration-500"
        />
        <button
          type="button"
          onClick={() => ui.quickView(product.slug)}
          className="absolute inset-x-0 bottom-3 z-[2] mx-auto flex w-max items-center gap-1.5 rounded-full bg-white/90 px-4 py-1.5 text-sm font-extrabold text-ink shadow-md transition hover:bg-white [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100 focus-visible:translate-y-0 focus-visible:opacity-100"
        >
          <svg viewBox="0 0 24 24" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          Quick view<span className="sr-only">: {product.name}</span>
        </button>
        {product.drop && (
          <span className="absolute left-3 top-3 rounded-full border-2 border-dashed border-ink/25 px-2.5 py-0.5 font-hand text-lg leading-tight text-ink/70">
            {product.drop}
          </span>
        )}
      </div>

      {/* Kraft hang tag on its string, swings on hover */}
      <div className="hang-swing pointer-events-none absolute -right-2 top-10 z-10 sm:-right-3">
        <svg aria-hidden viewBox="0 0 40 40" className="absolute -top-8 left-1/2 w-10 -translate-x-1/2 overflow-visible">
          <path d="M20 40 C 14 22, 30 14, 8 -6" fill="none" stroke="#8a6a44" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <div className="hang-tag flex w-[4.75rem] flex-col items-center px-2 pb-2.5 pt-6 text-center">
          {product.status === "available" && product.priceLKR ? (
            <>
              <span className="font-hand text-lg leading-none text-night/70">only</span>
              <span className="mt-0.5 whitespace-nowrap font-display text-[15px] font-extrabold leading-none text-night">{fmt(product.priceLKR)}</span>
            </>
          ) : product.status === "sold-out" ? (
            <span className="font-hand text-xl leading-none text-night">sold out</span>
          ) : (
            <>
              <span className="font-hand text-2xl leading-none text-night">soon</span>
              <span className="mt-0.5 text-[9px] font-extrabold tracking-[.18em] text-night/60">PRICE TBA</span>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1.5 pb-1 pt-4">
        <h3 className="font-display text-2xl font-extrabold tracking-tight">
          <Link href={`/store/${product.slug}`} className="transition after:absolute after:inset-0 after:z-[1] after:rounded-md hover:text-campfire-deep">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 text-[15px] leading-relaxed text-ink/75">{product.blurb}</p>

        <ul className="mt-3 flex flex-wrap gap-1.5">
          {product.details.map((d) => (
            <li key={d} className="rounded-full bg-sand/70 px-2.5 py-0.5 text-xs font-bold text-ink/70">
              {d}
            </li>
          ))}
        </ul>

        {product.colours.length > 0 && (
          <div className="mt-4 flex items-center gap-3">
            <div role="radiogroup" aria-label={`${product.name} colour`} className="relative z-[2] flex gap-2">
              {product.colours.map((c) => {
                const on = c.name === colour?.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={c.name}
                    title={c.name}
                    onClick={() => setColour(c)}
                    className={`size-7 rounded-full border-2 border-white shadow-[0_0_0_1.5px_rgba(23,48,47,.2)] transition ${
                      on ? "scale-110 !shadow-[0_0_0_2.5px_var(--color-campfire)]" : "hover:scale-105"
                    }`}
                    style={{ background: c.hex }}
                  />
                );
              })}
            </div>
            <span className="font-hand text-xl text-ink/70">{colour?.name}</span>
          </div>
        )}

        {product.sizes && (
          <p className="mt-3 flex flex-wrap gap-1.5" aria-label="Sizes">
            {product.sizes.map((s) => (
              <span key={s} className="min-w-9 rounded-md border-[1.5px] border-dashed border-ink/25 px-2 py-0.5 text-center text-xs font-extrabold text-ink/65">
                {s}
              </span>
            ))}
          </p>
        )}

        <div className="mt-auto pt-5">
          {canBuy ? (
            <button
              type="button"
              onClick={() =>
                product.sizes
                  ? ui.quickView(product.slug) // pick a size first
                  : bag.add({ slug: product.slug, name: product.name, kind: product.kind, colour, priceLKR: product.priceLKR! })
              }
              className="ticket relative z-[2] inline-flex items-center gap-2 bg-campfire px-6 py-2.5 font-display font-bold text-night transition hover:bg-[#ff9d3d]"
            >
              <BagIcon className="size-5" />
              {product.sizes ? "Choose size" : "Add to bag"}
            </button>
          ) : product.status === "sold-out" ? (
            <p className="font-hand text-xl text-muted">All gone for now</p>
          ) : (
            <a
              href={notify}
              className="group/n relative z-[2] inline-flex items-center gap-2 font-display font-bold text-campfire-deep transition hover:text-ink"
            >
              <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 6h16v12H4z" />
                <path d="m4 7 8 6 8-6" />
              </svg>
              Notify me
              <span aria-hidden className="transition group-hover/n:translate-x-1">→</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

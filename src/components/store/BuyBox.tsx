"use client";

/**
 * Price, colour, size, quantity and "Add to bag" for one product. Used by the
 * quick view and the product page; the parent owns the colour (its preview
 * recolours with it).
 */
import { useState } from "react";
import { bag, MAX_QTY, ui, useMoney } from "@/components/store/cartStore";
import { CloseButton, Modal } from "@/components/store/Modal";
import { site } from "@/config/site";
import { sizeGuide, store } from "@/data/products";
import type { Product, ProductColour } from "@/lib/types";

interface Props {
  product: Product;
  colour?: ProductColour;
  onColour: (c: ProductColour) => void;
  /** Close the quick view after adding. */
  onAdded?: () => void;
}

export function BuyBox({ product, colour, onColour, onAdded }: Props) {
  const [size, setSize] = useState<string>();
  const [qty, setQty] = useState(1);
  const [needSize, setNeedSize] = useState(0); // bumps to replay the shake
  const [guide, setGuide] = useState(false);
  const chart = product.kind === "tee" || product.kind === "hoodie" ? sizeGuide[product.kind] : null;
  const { fmt } = useMoney();
  const canBuy = product.status === "available" && product.priceLKR != null;

  const add = () => {
    if (product.sizes && !size) {
      setNeedSize((n) => n + 1);
      return;
    }
    bag.add({ slug: product.slug, name: product.name, kind: product.kind, colour, size, priceLKR: product.priceLKR! }, qty);
    onAdded?.();
  };

  return (
    <div>
      <p className="flex items-baseline gap-3">
        <span className="font-display text-3xl font-extrabold text-ink">{product.priceLKR != null ? fmt(product.priceLKR) : "Price soon"}</span>
      </p>

      {product.colours.length > 0 && (
        <fieldset className="mt-6">
          <legend className="mb-2.5 text-sm font-extrabold tracking-wide text-ink/70">
            Colour: <span className="font-hand text-xl font-normal text-ink">{colour?.name}</span>
          </legend>
          <div className="flex gap-2.5">
            {product.colours.map((c) => {
              const on = c.name === colour?.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  aria-pressed={on}
                  aria-label={c.name}
                  title={c.name}
                  onClick={() => onColour(c)}
                  className={`size-9 rounded-full border-[3px] border-white shadow-[0_0_0_1.5px_rgba(23,48,47,.2)] transition ${
                    on ? "scale-110 !shadow-[0_0_0_2.5px_var(--color-campfire)]" : "hover:scale-105"
                  }`}
                  style={{ background: c.hex }}
                />
              );
            })}
          </div>
        </fieldset>
      )}

      {product.sizes && (
        <fieldset className="mt-6">
          <legend className="mb-2.5 flex w-full items-baseline justify-between text-sm font-extrabold tracking-wide text-ink/70">
            <span>
              Size{size && <>: <span className="font-hand text-xl font-normal text-ink">{size}</span></>}
            </span>
          </legend>
          <div key={needSize} className={`flex flex-wrap gap-2 ${needSize ? "shake" : ""}`}>
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={s === size}
                onClick={() => setSize(s)}
                className={`min-w-12 rounded-md border-[1.5px] px-3 py-2 text-sm font-extrabold transition ${
                  s === size ? "border-ink bg-ink text-paper" : "border-dashed border-ink/30 bg-white/60 text-ink/75 hover:border-ink/60"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-between gap-3">
            <p role="alert" className="font-hand text-lg text-[#d13913]">
              {needSize > 0 && !size ? "Pick a size first" : ""}
            </p>
            {chart && (
              <button type="button" onClick={() => setGuide(true)} className="text-sm font-bold text-ocean-deep underline decoration-dotted underline-offset-4 hover:text-ink">
                Size guide
              </button>
            )}
          </div>
        </fieldset>
      )}

      {canBuy ? (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <div className="flex items-center rounded-full border-[1.5px] border-ink/20 bg-white/70" role="group" aria-label="Quantity">
            <button type="button" aria-label="One less" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)} className="grid size-10 place-items-center rounded-full text-xl font-bold transition hover:bg-sand disabled:opacity-30">
              −
            </button>
            <span className="w-7 text-center font-display text-lg font-extrabold" aria-live="polite">
              {qty}
            </span>
            <button type="button" aria-label="One more" disabled={qty >= MAX_QTY} onClick={() => setQty((q) => q + 1)} className="grid size-10 place-items-center rounded-full text-xl font-bold transition hover:bg-sand disabled:opacity-30">
              +
            </button>
          </div>
          <button type="button" onClick={add} className="ticket inline-flex flex-1 items-center justify-center gap-2 bg-campfire px-7 py-3 font-display text-lg font-bold text-night transition hover:bg-[#ff9d3d] sm:flex-none">
            <BagIcon className="size-5" />
            Add to bag
          </button>
        </div>
      ) : product.status === "sold-out" ? (
        <p className="mt-6 font-hand text-2xl text-muted">All gone for now, more soon.</p>
      ) : (
        <a
          href={`mailto:${site.email}?subject=${encodeURIComponent(`Notify me: ${product.name}`)}`}
          className="ticket mt-6 inline-flex bg-campfire px-7 py-3 font-display text-lg font-bold text-night transition hover:bg-[#ff9d3d]"
        >
          Notify me
        </a>
      )}

      <p className="mt-4 flex items-center gap-2 text-sm text-muted">
        <TruckIcon className="size-5 shrink-0 text-ink/50" />
        Delivery island-wide: {fmt(store.shipping.flatLKR)}, free over {fmt(store.shipping.freeOverLKR)}.
      </p>

      {chart && (
        <Modal open={guide} onClose={() => setGuide(false)} label="Size guide" className="w-[min(92vw,28rem)]">
          <div className="paper stitched rounded-md p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-hand text-2xl text-campfire-deep">Measured flat</p>
                <h2 className="font-display text-2xl font-extrabold">{product.name} sizes</h2>
              </div>
              <CloseButton onClick={() => setGuide(false)} />
            </div>
            <table className="lined mt-5 w-full text-left [--margin:0px] [--line:2.5rem]" style={{ "--line": "2.5rem" } as React.CSSProperties}>
              <thead>
                <tr className="h-10 text-sm text-ink/60">
                  <th className="font-extrabold">Size</th>
                  <th className="font-extrabold">Chest width</th>
                  <th className="font-extrabold">Length</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(chart).map(([s, [w, l]]) => (
                  <tr key={s} className={`h-10 ${s === size ? "bg-campfire/10" : ""}`}>
                    <td className="font-display font-extrabold">{s}</td>
                    <td>{w} cm</td>
                    <td>{l} cm</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="mt-4 font-hand text-lg text-muted">Between sizes? Go one up for a relaxed fit.</p>
          </div>
        </Modal>
      )}
    </div>
  );
}

export function BagIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 8h14l-1.2 12H6.2z" />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
    </svg>
  );
}

function TruckIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 6h11v10H3zM14 10h4l3 3v3h-7" />
      <circle cx="7" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </svg>
  );
}

/** Opens the bag from anywhere (used by the toast). */
export const openBag = () => ui.openBag();

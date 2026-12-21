"use client";

/** Quick look at a product (from a card's "Quick view"), with the buy box. */
import Link from "next/link";
import { useState } from "react";
import { BuyBox } from "@/components/store/BuyBox";
import { ui, useUi } from "@/components/store/cartStore";
import { CloseButton, Modal } from "@/components/store/Modal";
import { ProductViews } from "@/components/store/ProductViews";
import { getProduct } from "@/data/products";
import type { Product } from "@/lib/types";

export function QuickView({ stills, scene }: { stills: string[]; scene?: string }) {
  const { quick } = useUi();
  // Keep showing the last product while the window animates closed.
  const [last, setLast] = useState(quick);
  if (quick && quick !== last) setLast(quick);
  const product = getProduct(quick ?? last ?? "");
  return (
    <Modal open={!!quick && !!product} onClose={() => ui.quickView(null)} label={product ? `${product.name}, quick view` : "Quick view"} className="w-[min(94vw,58rem)]">
      {product && <Inner key={product.slug} product={product} stills={stills} scene={scene} />}
    </Modal>
  );
}

function Inner({ product, stills, scene }: { product: Product; stills: string[]; scene?: string }) {
  const [colour, setColour] = useState(product.colours[0]);
  return (
    <div className="relative">
      <div className="absolute right-4 top-4 z-20">
        <CloseButton onClick={() => ui.quickView(null)} />
      </div>
      <div className="paper stitched diary-scroll max-h-[90dvh] overflow-y-auto rounded-md p-5 sm:p-7">
      <div className="grid gap-7 md:grid-cols-[1.05fr_1fr] md:gap-9">
        <ProductViews product={product} colour={colour} stills={stills} tint="#eef3ee" scene={scene} />
        <div className="md:pt-2">
          {product.drop && <p className="font-hand text-2xl text-campfire-deep">{product.drop}</p>}
          <h2 className="pr-10 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{product.name}</h2>
          <p className="mt-3 leading-relaxed text-ink/75">{product.blurb}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {product.details.map((d) => (
              <li key={d} className="rounded-full bg-sand/70 px-2.5 py-0.5 text-xs font-bold text-ink/70">
                {d}
              </li>
            ))}
          </ul>
          <div className="mt-6 border-t-2 border-dashed border-ink/15 pt-6">
            <BuyBox product={product} colour={colour} onColour={setColour} onAdded={() => ui.quickView(null)} />
          </div>
          <Link href={`/store/${product.slug}`} onClick={() => ui.quickView(null)} className="mt-6 inline-flex font-display font-bold text-campfire-deep transition hover:text-ink">
            See full details →
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
}

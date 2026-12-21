"use client";

/** Product page body: the preview (with views and zoom) beside the buy box. They share the colour. */
import { useState } from "react";
import { BuyBox } from "@/components/store/BuyBox";
import { CurrencySwitch } from "@/components/store/CurrencySwitch";
import { ProductViews } from "@/components/store/ProductViews";
import type { Product } from "@/lib/types";

export function ProductDetail({ product, stills, scene }: { product: Product; stills: string[]; scene?: string }) {
  const [colour, setColour] = useState(product.colours[0]);
  return (
    <div className="grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-14">
      <div className="relative">
        <span aria-hidden className="tape tape-yellow -left-5 top-3 -rotate-[35deg]" />
        <div className="paper rounded-md p-3 sm:p-4">
          <ProductViews product={product} colour={colour} stills={stills} tint="#eef3ee" scene={scene} />
        </div>
      </div>
      <div className="calm md:pt-4">
        {product.drop && <p className="hero-write font-hand text-3xl text-campfire-deep">{product.drop}</p>}
        <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl">{product.name}</h1>
        <p className="mt-4 text-lg leading-relaxed text-ink/80">{product.blurb}</p>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {product.details.map((d) => (
            <li key={d} className="rounded-full bg-sand/80 px-3 py-1 text-sm font-bold text-ink/70">
              {d}
            </li>
          ))}
        </ul>
        <div className="mt-7 border-t-2 border-dashed border-ink/15 pt-7">
          <BuyBox product={product} colour={colour} onColour={setColour} />
        </div>
        <CurrencySwitch className="mt-6" />
      </div>
    </div>
  );
}

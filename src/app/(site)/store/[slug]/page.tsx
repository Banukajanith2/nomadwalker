/**
 * One product (/store/<slug>): breadcrumb, preview + buy box, the small print
 * (on lined paper) and other things from the shop. noindex until the shop is open (admin switch).
 */
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/store/ProductCard";
import { ProductDetail } from "@/components/store/ProductDetail";
import { getProduct, products, store } from "@/data/products";
import { getSettings } from "@/data/settings";
import { STORE_SCENE, storeStills } from "@/lib/store";

export function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProduct((await params).slug);
  if (!p) return {};
  return {
    title: `${p.name} · ${store.title}`,
    description: p.blurb,
    alternates: { canonical: `/store/${p.slug}` },
    robots: getSettings().shopOpen ? undefined : { index: false, follow: false },
  };
}

const TINTS = ["#e6f1f4", "#f5e8cc", "#e2eed6"];

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const product = getProduct((await params).slug);
  if (!product) notFound();
  const stills = storeStills();
  const others = products.filter((p) => p.slug !== product.slug).slice(0, 3);
  const notes = [
    ...product.details,
    `Delivered anywhere in Sri Lanka`,
    "Questions about sizing or an order? Just email me.",
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 lg:pt-14">
      <nav aria-label="Breadcrumb" className="calm mb-8 text-sm font-bold text-muted">
        <Link href="/store" className="transition hover:text-campfire-deep">
          {store.title}
        </Link>
        <span aria-hidden className="mx-2">/</span>
        <span className="text-ink">{product.name}</span>
      </nav>

      <ProductDetail product={product} stills={stills} scene={STORE_SCENE} />

      <section aria-labelledby="good-to-know" className="mx-auto mt-24 max-w-2xl">
        <div className="paper lined relative rounded-md px-6 pb-6 pt-4 sm:px-10" style={{ "--line": "2.5rem", "--margin": "2.2rem" } as React.CSSProperties}>
          <span aria-hidden className="tape tape-leaf -top-3 left-1/2 w-24 -translate-x-1/2 -rotate-3" />
          <h2 id="good-to-know" className="flex h-10 items-end pl-6 font-hand text-3xl text-campfire-deep">
            Good to know
          </h2>
          <ul className="pl-6">
            {notes.map((n) => (
              <li key={n} className="flex h-10 items-end pb-1.5 text-ink/80">
                {n}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="more" className="mt-24">
        <h2 id="more" className="calm text-center font-display text-4xl font-extrabold tracking-tight">
          Also on the line
        </h2>
        <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((p, i) => (
            <ProductCard key={p.slug} product={p} stills={stills} tint={TINTS[i % 3]} tilt={[-1, 0.8, -0.6][i]} delay={i * 120} />
          ))}
        </div>
      </section>
    </div>
  );
}

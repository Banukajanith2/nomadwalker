import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { products } from "@/data/products";
import { getSettings } from "@/data/settings";
import { getAllFilms } from "@/lib/films";

/** /sitemap.xml: every page plus one entry per film (with its thumbnail), and the store when it's open. */
export default function sitemap(): MetadataRoute.Sitemap {
  const films = getAllFilms();
  return [
    { url: site.url, lastModified: films[0]?.published, priority: 1 },
    { url: `${site.url}/films`, lastModified: films[0]?.published, priority: 0.9 },
    { url: `${site.url}/map`, lastModified: films[0]?.published, priority: 0.7 },
    { url: `${site.url}/about`, priority: 0.6 },
    { url: `${site.url}/contact`, priority: 0.4 },
    // the store, once it's open (admin: Site settings → Open the shop)
    ...(getSettings().shopOpen
      ? [{ url: `${site.url}/store`, priority: 0.6 }, ...products.map((p) => ({ url: `${site.url}/store/${p.slug}`, priority: 0.5 }))]
      : []),
    ...films.map((f) => ({
      url: `${site.url}/films/${f.slug}`,
      lastModified: f.published,
      priority: 0.8,
      images: [`https://i.ytimg.com/vi/${f.youtubeId}/maxresdefault.jpg`],
    })),
  ];
}

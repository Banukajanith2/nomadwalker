import type { MetadataRoute } from "next";
import { site } from "@/config/site";
import { getAllFilms } from "@/lib/films";

/** /sitemap.xml: every page plus one entry per film (with its thumbnail). */
export default function sitemap(): MetadataRoute.Sitemap {
  const films = getAllFilms();
  return [
    { url: site.url, lastModified: films[0]?.published, priority: 1 },
    { url: `${site.url}/films`, lastModified: films[0]?.published, priority: 0.9 },
    { url: `${site.url}/map`, lastModified: films[0]?.published, priority: 0.7 },
    { url: `${site.url}/about`, priority: 0.6 },
    { url: `${site.url}/contact`, priority: 0.4 },
    ...films.map((f) => ({
      url: `${site.url}/films/${f.slug}`,
      lastModified: f.published,
      priority: 0.8,
      images: [`https://i.ytimg.com/vi/${f.youtubeId}/maxresdefault.jpg`],
    })),
  ];
}

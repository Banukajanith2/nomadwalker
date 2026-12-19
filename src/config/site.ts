/**
 * Site-wide settings: names, links, navigation and feature flags.
 * Change things here rather than inside components.
 */

export const site = {
  name: "Nomad Walker",
  handle: "@nomadwalkersl",
  tagline: "Driven by Wanderlust",
  /** Sinhala tagline: "quiet journeys through the hill country". */
  taglineSi: "කඳුකරයේ නිහඬ ගමන්",
  description:
    "Cinematic camping, hiking and travel films from Sri Lanka's misty highlands, by one wanderer.",
  /**
   * Public URL of the site, used for SEO (sitemap, Open Graph, structured data).
   * Set NEXT_PUBLIC_SITE_URL on Vercel once the domain is known.
   */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://nomadwalker.vercel.app",
  email: "nomadwalkeryt@gmail.com",

  /** Single swappable logo files. Replace these when the redesign is ready. */
  logo: {
    /** Mark only (white outline + black walker). Needs a dark background. */
    mark: "/brand/logo-mark.png",
    /** The mark cropped tight and squared, for centring in round badges. Built by scripts/build-logo-tight.mjs. */
    markTight: "/brand/logo-mark-tight.png",
    /** Full logo with wordmark. */
    full: "/brand/logo-full.png",
    /** The full logo trimmed to the artwork, so it lines up with text. Built by scripts/build-logo-tight.mjs. */
    fullTight: "/brand/logo-full-tight.png",
  },

  social: {
    youtube: "https://www.youtube.com/@nomadwalkersl",
    youtubeSubscribe: "https://www.youtube.com/@nomadwalkersl?sub_confirmation=1",
    instagram: "https://www.instagram.com/nomadwalkersl",
    facebook: "https://www.facebook.com/NomadWalkerSL",
    tiktok: "https://www.tiktok.com/@nomadwalkersl",
  },
} as const;

/**
 * Feature flags. Flip `shop` to true once /shop exists to show it in the nav.
 */
export const features = {
  shop: false,
  about: false, // turned on when the About page is built
} as const;

export interface NavItem {
  label: string;
  href: string;
  /** Hidden from the nav unless this returns true. */
  enabled?: boolean;
}

export const nav: NavItem[] = [
  { label: "Films", href: "/films" },
  { label: "Map", href: "/#map" },
  { label: "About", href: "/about", enabled: features.about },
  { label: "Shop", href: "/shop", enabled: features.shop },
  { label: "Contact", href: "/contact" },
];

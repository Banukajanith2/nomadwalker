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
    "Cinematic camping, hiking and travel films from all over Sri Lanka, most often its misty hill country, by one wanderer.",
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
 * Feature flags. Opening the shop is NOT here: it's the "Open the shop" switch
 * in the Keystatic admin (Site settings → content/settings.json, src/data/settings.ts).
 */
export const features = {
  about: true,
} as const;

export interface NavItem {
  label: string;
  href: string;
  /** Hidden from the nav unless this returns true. */
  enabled?: boolean;
  /** Only shown when this admin switch is on (Site settings). */
  setting?: "shopOpen";
}

export const nav: NavItem[] = [
  // Store comes first when the shop is open (owner)
  { label: "Store", href: "/store", setting: "shopOpen" },
  { label: "Films", href: "/films" },
  { label: "Map", href: "/map" },
  { label: "About", href: "/about", enabled: features.about },
  { label: "Contact", href: "/contact" },
];

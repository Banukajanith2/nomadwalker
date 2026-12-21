import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Keystatic's GitHub mode moves the admin to 127.0.0.1 in dev (GitHub needs it
  // for sign-in), so let that address load dev scripts too.
  allowedDevOrigins: ["127.0.0.1"],
  // Trips are read from content/trips at runtime too (new slugs), so ship them.
  outputFileTracingIncludes: {
    "/films/**": ["./content/trips/**"],
    // admin "Site settings" (shop open etc.), read by every page's header
    "/**": ["./content/settings.json"],
    // place search for directions on /map
    "/api/places": ["./data/geo/gazetteer-lk.json", "./data/geo/major-towns.json"],
  },
  images: {
    // AVIF first (smallest), WebP fallback.
    formats: ["image/avif", "image/webp"],
    // YouTube thumbnails are optimised and served from our own domain (never hot-linked).
    remotePatterns: [new URL("https://i.ytimg.com/vi/**")],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

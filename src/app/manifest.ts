/**
 * Web app manifest: lets visitors "Add to Home screen" / install the site,
 * with the brand icon and colours. Icons come from scripts/build-icons.mjs.
 */
import type { MetadataRoute } from "next";
import { site } from "@/config/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${site.name}: Sri Lankan travel films`,
    short_name: site.name,
    description: "Cinematic Sri Lankan travel, camping and hiking films, with a map of every trip.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf6ea",
    theme_color: "#0c3646",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

/**
 * /background: nothing but the map-paper background (the trails and roads
 * texture), filling the screen above the header and footer. Handy for
 * screenshots, wallpapers or video overlays. Hidden from search engines and
 * not in the sitemap.
 */
import type { Metadata } from "next";
import { BackgroundOnly } from "./BackgroundOnly";

export const metadata: Metadata = {
  title: "Background",
  robots: { index: false, follow: false },
};

export default function BackgroundPage() {
  return <BackgroundOnly />;
}

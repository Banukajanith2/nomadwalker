/**
 * Everything around a public page: scroll effects, skip link, header, footer
 * and the back-to-top button. Used by the (site) layout and the 404 page, but
 * not by the Keystatic admin at /keystatic.
 */
import { MapPatches } from "@/components/layout/MapPatches";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { BackToTop } from "@/components/motion/BackToTop";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { MapOpening } from "@/components/opening/MapOpening";
import { getSettings } from "@/data/settings";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <ScrollReveal />
      <SmoothScroll />
      <MapPatches />
      <MapOpening />
      <a
        href="#main"
        className="sr-only z-60 rounded bg-campfire px-4 py-2 font-bold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <SiteHeader shopOpen={getSettings().shopOpen} />
      <main id="main" tabIndex={-1} className="flex-1 overflow-x-clip outline-none">
        {children}
      </main>
      <SiteFooter />
      <BackToTop />
    </>
  );
}

"use client";

/**
 * Smooth, weighted scrolling (Lenis) for the cinematic feel.
 *
 * Integration details that matter with Next.js:
 *  - There must be NO `scroll-behavior: smooth` in CSS (it fights Lenis).
 *  - On every route change, Lenis is re-synced to wherever Next.js put the page
 *    (top for a new page, the saved spot when going Back, or a #hash target),
 *    so Lenis never drags the page back to an old position.
 *  - Touch devices keep native scrolling (it already feels smooth there).
 *  - Off entirely when the visitor prefers reduced motion.
 *  - Same-page #anchor links scroll smoothly, offset below the header.
 *
 * Other components get the instance via getLenis() (e.g. the back-to-top button).
 */
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect } from "react";

let instance: Lenis | null = null;
export const getLenis = () => instance;

export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    instance = new Lenis({
      lerp: 0.1,
      autoRaf: true,
      anchors: { offset: -72 },
      stopInertiaOnNavigate: true,
    });
    return () => {
      instance?.destroy();
      instance = null;
    };
  }, []);

  // After navigation, let Next.js scroll first, then sync Lenis to that position.
  useEffect(() => {
    const lenis = instance;
    if (!lenis) return;
    lenis.stop();
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        lenis.resize();
        lenis.scrollTo(window.scrollY, { immediate: true, force: true });
        lenis.start();
      }),
    );
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return null;
}

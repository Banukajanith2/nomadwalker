"use client";

/**
 * One observer for the whole site: any element with a `data-reveal` attribute
 * gets data-shown="true" the first time it scrolls into view, and CSS in
 * globals.css animates it. Works with server components (no wrapper needed)
 * and picks up elements added later (route changes, film filters).
 */
import { usePathname } from "next/navigation";
import { useEffect } from "react";

export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-shown", "true");
            io.unobserve(e.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    const scan = () =>
      document.querySelectorAll("[data-reveal]:not([data-shown])").forEach((el) => io.observe(el));
    // Wait until the page has loaded and React is idle before marking anything:
    // parts of the page can hydrate after this component, and React reports any
    // data-shown it finds there as a hydration mismatch.
    const mo = new MutationObserver(scan);
    let idle = 0;
    const start = () => {
      idle = window.requestIdleCallback
        ? window.requestIdleCallback(() => (scan(), mo.observe(document.body, { childList: true, subtree: true })), { timeout: 600 })
        : window.setTimeout(() => (scan(), mo.observe(document.body, { childList: true, subtree: true })), 200);
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      window.clearTimeout(idle);
      io.disconnect();
      mo.disconnect();
    };
  }, [pathname]);

  return null;
}

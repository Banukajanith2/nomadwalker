"use client";

/**
 * One observer for the whole site, for every element with a `data-reveal` attribute.
 *
 * Content is visible by default (globals.css), so nothing is ever missing while a slow
 * connection is still loading. Once the page has loaded, blocks that are still below
 * the screen get data-shown="false" (hidden), then "true" when they scroll into view,
 * which plays their entrance. Works with server components (no wrapper needed).
 *
 * Elements added later (route changes, film filters) are hidden before they are first
 * painted, so they animate in even when they are already on screen.
 */
import { useEffect } from "react";

const PENDING = "[data-reveal]:not([data-shown])";

export function ScrollReveal() {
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
    const hide = (el: Element) => {
      el.setAttribute("data-shown", "false");
      io.observe(el);
    };

    // First load: leave alone whatever the visitor can already see (or has scrolled past).
    const firstPass = () => {
      const below = [...document.querySelectorAll(PENDING)].map((el) => [el, el.getBoundingClientRect().top >= innerHeight] as const);
      for (const [el, isBelow] of below) {
        if (isBelow) hide(el);
        else el.setAttribute("data-shown", "true");
      }
      mo.observe(document.body, { childList: true, subtree: true });
    };
    const mo = new MutationObserver(() => document.querySelectorAll(PENDING).forEach(hide));

    // Wait until the page has loaded and React is idle before marking anything: parts of
    // the page can hydrate after this component, and React reports any data-shown it
    // finds there as a hydration mismatch.
    // Each kind of wait is cancelled by its own function: idle jobs and timers are numbered
    // separately, so clearTimeout() with an idle id once cancelled the timer React uses to
    // show the page, and it stayed on the loading screen.
    let cancel = () => {};
    const start = () => {
      if (window.requestIdleCallback) {
        const id = window.requestIdleCallback(firstPass, { timeout: 600 });
        cancel = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(firstPass, 200);
        cancel = () => window.clearTimeout(id);
      }
    };
    // The home page's opening (components/opening) keeps the browser busy, so wait for that as well.
    const html = document.documentElement;
    const opening = new MutationObserver(() => {
      if (html.dataset.opening) return;
      opening.disconnect();
      start();
    });
    const loaded = () => {
      if (html.dataset.opening) opening.observe(html, { attributeFilter: ["data-opening"] });
      else start();
    };
    if (document.readyState === "complete") loaded();
    else window.addEventListener("load", loaded, { once: true });
    return () => {
      window.removeEventListener("load", loaded);
      opening.disconnect();
      cancel();
      io.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}

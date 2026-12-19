"use client";

/**
 * A round "back to top" button with a progress ring around it.
 * Appears after you scroll down a screen and a bit; glides up with Lenis when it is on.
 * The ring (.scroll-ring in globals.css) is scroll-driven CSS,
 * so this only toggles visibility.
 */
import { useEffect, useState } from "react";
import { getLenis } from "./SmoothScroll";

export function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > window.innerHeight * 1.2);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function toTop() {
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    // Move keyboard focus back to the start of the page too.
    document.getElementById("main")?.focus({ preventScroll: true });
  }

  return (
    <button
      type="button"
      onClick={toTop}
      aria-label="Back to top"
      tabIndex={show ? 0 : -1}
      className={`fixed bottom-5 right-5 z-40 grid size-12 place-items-center rounded-full bg-night text-white shadow-lg ring-1 ring-white/10 transition-[opacity,translate,background-color] duration-300 hover:bg-ocean-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-campfire ${
        show ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0"
      }`}
    >
      <svg aria-hidden viewBox="0 0 48 48" className="absolute inset-0 size-full -rotate-90">
        <circle cx="24" cy="24" r="21" fill="none" stroke="currentColor" strokeOpacity=".15" strokeWidth="3" />
        <circle className="scroll-ring" cx="24" cy="24" r="21" fill="none" stroke="var(--color-campfire)" strokeWidth="3" strokeLinecap="round" pathLength="100" />
      </svg>
      <svg aria-hidden viewBox="0 0 24 24" className="relative size-5" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}

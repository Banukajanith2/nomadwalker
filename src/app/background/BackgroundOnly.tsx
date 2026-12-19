"use client";

/**
 * Covers the whole screen with a tall, scrollable sheet of the map-paper background. It is portalled to
 * <body> because the page-enter animation (template.tsx) transforms the page,
 * which would trap a `fixed` element inside it instead of the viewport.
 */
import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const subscribe = () => () => {};

export function BackgroundOnly() {
  // True only in the browser, so the portal never renders on the server.
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  if (!mounted) return null;
  // The layer scrolls on its own (Lenis is told to leave it alone), and the
  // sheet inside is several screens tall so there's plenty of trail to scroll.
  return createPortal(
    <div data-lenis-prevent className="fixed inset-0 z-[1000] overflow-y-auto overscroll-contain">
      <div aria-hidden className="trails-bg min-h-[400svh]" />
    </div>,
    document.body,
  );
}

"use client";

/**
 * Runs a Three.js scene inside `hostRef` and says when it's `live`, so the still drawing
 * can step aside. The scene is fetched once the page has finished loading and the host is
 * near the screen. It stops off screen and in a hidden tab. With reduced motion, or no
 * usable WebGL, `live` stays false.
 *
 * `load` must be a fixed function (defined outside the component): a new one restarts the scene.
 */
import { useEffect, useRef, useState } from "react";
import type { CreateScene, SceneHandle } from "./stage";

export type LoadScene = () => Promise<{ createScene: CreateScene }>;

export function useScene(load: LoadScene) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let handle: SceneHandle | null = null;
    let visible = false;
    let gone = false;
    let asked = false;

    function sync() {
      if (visible && !document.hidden) handle?.play();
      else handle?.pause();
    }

    async function start() {
      if (asked || gone || !host) return;
      asked = true;
      try {
        const { createScene } = await load();
        if (gone) return;
        const made = await createScene(host, () => setLive(false));
        if (gone) return made.dispose();
        handle = made;
        setLive(true);
        sync();
      } catch {
        // No WebGL, or a file didn't arrive: keep the still drawing.
      }
    }

    const near = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) {
          if (document.readyState === "complete") start();
          else window.addEventListener("load", start, { once: true });
        }
        sync();
      },
      { rootMargin: "120px" },
    );
    near.observe(host);
    document.addEventListener("visibilitychange", sync);

    return () => {
      gone = true;
      near.disconnect();
      window.removeEventListener("load", start);
      document.removeEventListener("visibilitychange", sync);
      handle?.dispose();
      setLive(false);
    };
  }, [load]);

  return { hostRef, live };
}

"use client";

/**
 * A trip's painting that comes to life (Three.js).
 *
 * The still painting is always there first. The scene is fetched once the page has
 * finished loading and the painting is near the screen, then takes over from it. It
 * stops off screen, in a hidden tab, or with the pause button. With reduced motion, or
 * no usable WebGL, the still painting simply stays.
 */
import { useEffect, useRef, useState } from "react";
import type { SceneName } from "@/lib/scenes";
import type { CreateScene, SceneHandle } from "./stage";

/** The code that animates each painting, fetched only when it's needed. */
const SCENES: Record<SceneName, () => Promise<{ createScene: CreateScene }>> = {
  waterfall: () => import("./waterfallScene"),
  sripada: () => import("./sripadaScene"),
  lake: () => import("./lakeScene"),
  tent: () => import("./tentScene"),
  tea: () => import("./teaScene"),
};

export function LivingPainting({ scene, className = "", style }: { scene: SceneName; className?: string; style?: React.CSSProperties }) {
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<SceneHandle | null>(null);
  const visibleRef = useRef(false);
  const pausedRef = useRef(false);
  const [live, setLive] = useState(false);
  const [paused, setPaused] = useState(false);

  function sync() {
    if (visibleRef.current && !document.hidden && !pausedRef.current) handleRef.current?.play();
    else handleRef.current?.pause();
  }

  useEffect(() => {
    const host = hostRef.current;
    if (!host || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let gone = false;
    let asked = false;

    async function start() {
      if (asked || gone || !host) return;
      asked = true;
      try {
        const { createScene } = await SCENES[scene]();
        if (gone) return;
        const handle = await createScene(host, () => setLive(false));
        if (gone) return handle.dispose();
        handleRef.current = handle;
        setLive(true);
        sync();
      } catch {
        // No WebGL, or a file didn't arrive: keep the still painting.
      }
    }

    const near = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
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
      handleRef.current?.dispose();
      handleRef.current = null;
      setLive(false);
    };
  }, [scene]);

  return (
    <div className={`relative aspect-square ${className}`} style={style}>
      {/* eslint-disable-next-line @next/next/no-img-element -- also the scene's texture, so it must be the same file */}
      <img src={`/scenes/${scene}/painting.webp`} alt="" width={840} height={840} loading="lazy" className={`size-full transition-opacity duration-500 ${live ? "opacity-0 delay-300" : ""}`} />
      <div ref={hostRef} aria-hidden className={`absolute inset-0 transition-opacity duration-500 ${live ? "" : "pointer-events-none opacity-0"}`} />
      {live && (
        <button
          type="button"
          onClick={() => {
            pausedRef.current = !paused;
            setPaused(!paused);
            sync();
          }}
          aria-label={paused ? "Play the painting's animation" : "Pause the painting's animation"}
          className="group absolute bottom-0 right-0 grid lg:left-0 lg:right-auto size-11 place-items-center"
        >
          <span className="grid size-7 place-items-center rounded-full bg-paper/85 text-ink/70 shadow-sm ring-1 ring-ink/15 transition group-hover:bg-paper group-hover:text-ink">
            <svg aria-hidden viewBox="0 0 12 12" className="size-3" fill="currentColor">
              {paused ? <path d="M3 1.5v9l7.5-4.5z" /> : <path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z" />}
            </svg>
          </span>
        </button>
      )}
    </div>
  );
}

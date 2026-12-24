"use client";

/**
 * A painting that comes to life (Three.js): the trips' places, and the people.
 *
 * The still painting is always there first. The scene is fetched once the page has
 * finished loading and the painting is near the screen, then takes over from it. It
 * stops off screen and in a hidden tab (no pause button: the owner doesn't want one). With reduced motion, or
 * no usable WebGL, the still painting simply stays.
 */
import { useEffect, useRef, useState } from "react";
import { PEOPLE_SCENES, type PeopleScene, type SceneName } from "@/lib/scenes";
import type { CreateScene, SceneHandle } from "./stage";

/** The code that animates each painting, fetched only when it's needed. */
const SCENES: Record<SceneName | PeopleScene, () => Promise<{ createScene: CreateScene }>> = {
  waterfall: () => import("./waterfallScene"),
  sripada: () => import("./sripadaScene"),
  lake: () => import("./lakeScene"),
  tent: () => import("./tentScene"),
  tea: () => import("./teaScene"),
  ride: () => import("./rideScene"),
  camera: () => import("./cameraScene"),
  walk: () => import("./walkScene"),
  arms: () => import("./peopleScenes").then((m) => ({ createScene: m.arms })),
  shoulders: () => import("./peopleScenes").then((m) => ({ createScene: m.shoulders })),
  piggyback: () => import("./peopleScenes").then((m) => ({ createScene: m.piggyback })),
  hello: () => import("./peopleScenes").then((m) => ({ createScene: m.hello })),
  rock: () => import("./peopleScenes").then((m) => ({ createScene: m.rock })),
  cheer: () => import("./peopleScenes").then((m) => ({ createScene: m.cheer })),
  heart: () => import("./peopleScenes").then((m) => ({ createScene: m.heart })),
  confetti: () => import("./peopleScenes").then((m) => ({ createScene: m.confetti })),
};

interface Props {
  scene: SceneName | PeopleScene;
  /** Set a width here; the height follows the picture's shape. */
  className?: string;
  style?: React.CSSProperties;
  /** Anything that belongs behind the picture. */
  children?: React.ReactNode;
}

export function LivingPainting({ scene, className = "", style, children }: Props) {
  const picture = scene in PEOPLE_SCENES ? PEOPLE_SCENES[scene as PeopleScene] : { src: `/scenes/${scene}/painting.webp`, width: 840, height: 840 };
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<SceneHandle | null>(null);
  const visibleRef = useRef(false);
  const [live, setLive] = useState(false);

  function sync() {
    if (visibleRef.current && !document.hidden) handleRef.current?.play();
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
    <div className={`relative ${className}`} style={{ aspectRatio: `${picture.width} / ${picture.height}`, ...style }}>
      {children}
      {/* eslint-disable-next-line @next/next/no-img-element -- also the scene's texture, so it must be the same file */}
      <img src={picture.src} alt="" width={picture.width} height={picture.height} loading="lazy" className={`relative size-full transition-opacity duration-500 ${live ? "opacity-0 delay-300" : ""}`} />
      <div ref={hostRef} aria-hidden className={`absolute inset-0 transition-opacity duration-500 ${live ? "" : "pointer-events-none opacity-0"}`} />
    </div>
  );
}

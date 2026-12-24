"use client";

/**
 * A painting that comes to life (Three.js): the trips' places, and the people.
 *
 * The still painting is always there first. The scene is fetched once the page has
 * finished loading and the painting is near the screen, then takes over from it. It
 * stops off screen and in a hidden tab (no pause button: the owner doesn't want one). With reduced motion, or
 * no usable WebGL, the still painting simply stays.
 */
import { PEOPLE_SCENES, type PeopleScene, type SceneName } from "@/lib/scenes";
import { useScene, type LoadScene } from "./useScene";

/** The code that animates each painting, fetched only when it's needed. */
const SCENES: Record<SceneName | PeopleScene, LoadScene> = {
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
  const { hostRef, live } = useScene(SCENES[scene]);

  return (
    <div className={`relative ${className}`} style={{ aspectRatio: `${picture.width} / ${picture.height}`, ...style }}>
      {children}
      {/* eslint-disable-next-line @next/next/no-img-element -- also the scene's texture, so it must be the same file */}
      <img src={picture.src} alt="" width={picture.width} height={picture.height} loading="lazy" className={`relative size-full transition-opacity duration-500 ${live ? "opacity-0 delay-300" : ""}`} />
      <div ref={hostRef} aria-hidden className={`absolute inset-0 transition-opacity duration-500 ${live ? "" : "pointer-events-none opacity-0"}`} />
    </div>
  );
}

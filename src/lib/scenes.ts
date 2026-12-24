/**
 * Paintings that come to life at the top of a film page (see components/scenes).
 * A trip gets its scene from the map illustration chosen in the admin, so a new trip
 * using one of these paintings is animated without any code.
 */
export const SCENE_NAMES = ["waterfall", "sripada", "lake", "tent", "tea"] as const;
export type SceneName = (typeof SCENE_NAMES)[number];

/** Moving paintings of people: picture and its size in pixels. */
export const PEOPLE_SCENES = {
  ride: { src: "/people/couple1.webp", width: 720, height: 654 },
  camera: { src: "/people/hike4.webp", width: 458, height: 720 },
  walk: { src: "/people/hike3.webp", width: 510, height: 720 },
  arms: { src: "/people/couple2.webp", width: 514, height: 720 },
  shoulders: { src: "/people/couple5.webp", width: 512, height: 720 },
  piggyback: { src: "/people/couple4.webp", width: 565, height: 720 },
  hello: { src: "/people/bike1.webp", width: 720, height: 621 },
  rock: { src: "/people/hike1-sticker.webp", width: 561, height: 680 },
  cheer: { src: "/people/couple6.webp", width: 492, height: 720 },
  heart: { src: "/people/couple3-heart.webp", width: 576, height: 720 },
  confetti: { src: "/people/couple7.webp", width: 509, height: 720 },
} as const;
export type PeopleScene = keyof typeof PEOPLE_SCENES;

export function sceneFor(landmark: string): SceneName | undefined {
  return SCENE_NAMES.find((name) => name === landmark);
}

/**
 * Paintings that come to life at the top of a film page (see components/scenes).
 * A trip gets its scene from the map illustration chosen in the admin, so a new trip
 * using one of these paintings is animated without any code.
 */
export const SCENE_NAMES = ["waterfall", "sripada", "lake", "tent", "tea"] as const;
export type SceneName = (typeof SCENE_NAMES)[number];

export function sceneFor(landmark: string): SceneName | undefined {
  return SCENE_NAMES.find((name) => name === landmark);
}

import { getAllFilms } from "@/lib/films";
import { thumbnailUrl } from "@/lib/youtube";

/** Film stills for the store: the postcards drawing and the "on the trail" view. */
export function storeStills() {
  return getAllFilms().map((f) => f.mainPhotos[0]?.src ?? thumbnailUrl(f.youtubeId));
}

/** Photo behind the "on the trail" product view (the banner photo, no text on it). */
export const STORE_SCENE = "/photos/hero/highland-walker.png";

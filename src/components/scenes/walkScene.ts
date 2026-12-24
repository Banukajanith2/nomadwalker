/**
 * Me walking: only the loose straps and the grass move in the wind, and now and then a
 * leaf blows past. He himself stays still.
 */
import { openStage, type CreateScene } from "./stage";
import { leaves, makeRoom, windyPainting } from "./wind";

const ROOM = { left: 0.6, right: 0.6 }; // so leaves come and go well away from him

export const createScene: CreateScene = (host, onLost) => {
  const place = makeRoom(host, ROOM);
  return openStage(host, onLost, ["/people/hike3.webp", "walk/mask.png"], (stage, [uPaint, uMask]) => {
    const blown = leaves(stage, place, 510 / 720, { room: ROOM, size: 0.112, between: [0.3, 0.52], flights: ["blow", "loop", "fall", "hop"] });
    return { layers: [windyPainting(stage, place, uPaint, uMask), ...blown.layers], step: blown.step };
  });
};

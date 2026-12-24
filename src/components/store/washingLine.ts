/**
 * Where everything hangs on the store's washing line. Shared by the still drawings
 * (Clothesline.tsx) and the moving cloth (scenes/clothScene.ts), so they line up exactly.
 *
 * Units: the line is 1000 wide and LINE_H tall, y down. Drawings live in MerchArt's
 * 200×200 box, shown SIZE units wide.
 */
import type { ProductKind } from "@/lib/types";

export const LINE_W = 1000;
export const LINE_H = 272;
export const SIZE = 245;

/** The twine: "M0 8 Q500 92 1000 8" written as a height for each x. */
export const TWINE = "M0 8 Q500 92 1000 8";
const twineY = (x: number) => 8 + 168 * (x / LINE_W) * (1 - x / LINE_W);

export interface ClothPiece {
  kind: ProductKind;
  colour: string;
  /** Middle of the piece along the line. */
  x: number;
  /** Where the two pegs hold it, in the drawing's 200×200 box. Both at the same height. */
  pegs: { left: number; right: number; y: number };
}

export const CLOTHS: ClothPiece[] = [
  { kind: "tee", colour: "#f28c28", x: 130, pegs: { left: 54, right: 146, y: 39 } },
  { kind: "hoodie", colour: "#3f7f3a", x: 375, pegs: { left: 77, right: 123, y: 29 } },
  { kind: "tote", colour: "#efe4cc", x: 870, pegs: { left: 83, right: 117, y: 39 } },
];

/** Stiff, so it swings from one peg instead of rippling. */
export const CAP = { kind: "cap" as const, colour: "#0c3646", x: 625, y: twineY(625) };

/** The pegs are a touch closer together than the cloth is wide, so it can drape. */
const SLACK = 0.97;

export function hang(piece: ClothPiece) {
  const k = SIZE / 200;
  const { left, right, y } = piece.pegs;
  const half = ((right - left) / 2) * k * SLACK;
  const pegs = [piece.x - half, piece.x + half].map((x) => ({ x, y: twineY(x) }));
  const angle = Math.atan2(pegs[1].y - pegs[0].y, pegs[1].x - pegs[0].x);
  const middle = { x: (pegs[0].x + pegs[1].x) / 2, y: (pegs[0].y + pegs[1].y) / 2 };
  const pivot = { x: (left + right) / 2, y };
  return {
    pegs,
    angle,
    middle,
    pivot,
    /** A point of the 200×200 drawing, placed on the line. */
    place(ax: number, ay: number) {
      const dx = (ax - pivot.x) * k, dy = (ay - pivot.y) * k;
      const c = Math.cos(angle), s = Math.sin(angle);
      return { x: middle.x + dx * c - dy * s, y: middle.y + dx * s + dy * c };
    },
  };
}

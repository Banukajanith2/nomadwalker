/**
 * Measures where a page already has something, so painted grass and rocks only go on empty paper
 * (Scenery.tsx on the home page, layout/MapPatches.tsx on the others).
 * Mark areas that must stay empty with `data-no-scenery`.
 */
export interface Box { x: number; y: number; w: number; h: number }

const TEXT = "p, h1, h2, h3";
const CONTENT = `${TEXT}, a, button, img, canvas, li, figure, svg, [data-no-scenery]`;

/** Where an element sits inside `host`, ignoring entrance animations and tilts. */
export function layoutBox(el: HTMLElement, host: HTMLElement): Box {
  let x = 0;
  let y = 0;
  for (let e: HTMLElement | null = el; e && e !== host; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

/** The box of `inner` (a rectangle on screen) in the layout of `host`, measured from its element `el`. */
function innerBox(inner: DOMRect, el: HTMLElement, host: HTMLElement): Box {
  const outer = el.getBoundingClientRect();
  const p = layoutBox(el, host);
  return { x: p.x + inner.left - outer.left, y: p.y + inner.top - outer.top, w: inner.width, h: inner.height };
}

/** `also`: more elements to keep clear of. `tight`: measure the words of a text, not its whole column. */
export function takenBoxes(host: HTMLElement, { also = "", tight = false } = {}): Box[] {
  const boxes: Box[] = [];
  host.querySelectorAll(also ? `${CONTENT}, ${also}` : CONTENT).forEach((el) => {
    if (el.closest("[data-scenery]")) return;
    if (el instanceof HTMLElement) {
      if (tight && el.matches(TEXT)) {
        const words = document.createRange();
        words.selectNodeContents(el);
        boxes.push(innerBox(words.getBoundingClientRect(), el, host));
      } else {
        boxes.push(layoutBox(el, host));
      }
    } else if (el.parentElement instanceof HTMLElement && el.parentElement !== host) {
      // SVGs have no layout position of their own: measure them against their parent.
      boxes.push(innerBox(el.getBoundingClientRect(), el.parentElement, host));
    }
  });
  return boxes.filter((b) => b.w > 1 && b.h > 1);
}

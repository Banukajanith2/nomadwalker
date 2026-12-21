"use client";

/**
 * The bag, as a night-blue hang tag on twine (store pages only; night, not kraft,
 * so it never blends with the kraft price tags on the cards). It sways gently and
 * gives a little jump when something is added.
 *  - Placed by BagCornerTag (below), in the store layout.
 */
import { BagIcon } from "@/components/store/BuyBox";
import { ui, useBag } from "@/components/store/cartStore";

export function BagTag({ className = "", twine = 28, pinned = false }: { className?: string; twine?: number; pinned?: boolean }) {
  const items = useBag();
  const count = items.reduce((n, i) => n + i.qty, 0);
  return (
    <button
      type="button"
      onClick={ui.openBag}
      aria-label={`Open your bag, ${count} ${count === 1 ? "item" : "items"}`}
      className={`group flex flex-col items-center ${className}`}
    >
      <span className="bag-tag flex flex-col items-center">
        {/* drawn over the tag down to its punched hole (13px into the tag), so it looks threaded */}
        <svg aria-hidden viewBox={`0 0 20 ${twine + 13}`} className="relative z-10 w-5 overflow-visible" style={{ height: twine + 13, marginBottom: -13 }}>
          {pinned ? (
            <>
              {/* twine from both sides of the knob down to the tag's hole */}
              <path
                d={`M6 4 L10 ${twine + 13} M14 4 L10 ${twine + 13}`}
                fill="none"
                stroke="#7a5534"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
              {/* the round wooden knob in the wall it hangs from */}
              <circle cx="10" cy="3" r="7.5" fill="#c97f43" style={{ filter: "drop-shadow(1px 2px 1.5px rgba(0,0,0,.3))" }} />
              <circle cx="10" cy="3" r="6" fill="#dc9a5c" />
              <ellipse cx="8" cy="0.8" rx="2.6" ry="1.6" fill="#f1c08c" opacity=".8" />
            </>
          ) : (
            <path d={`M10 0 C 6 ${twine * 0.35}, 14 ${twine * 0.6}, 10 ${twine + 13}`} fill="none" stroke="#8a6a44" strokeWidth="1.6" strokeLinecap="round" />
          )}
        </svg>
        <span key={count} className={`${count ? "bag-bump" : ""} hang-tag-shadow block`}>
          <span className="hang-tag hang-tag-night flex w-[4.25rem] flex-col items-center px-1.5 pb-2 pt-6 text-[#fff4dc] transition group-hover:brightness-125">
            <BagIcon className="size-6" />
            <span className="mt-0.5 flex items-center gap-1 font-hand text-xl leading-none">
              bag
              <span className={`grid h-5 min-w-5 place-items-center rounded-full px-1 font-sans text-xs font-extrabold ${count ? "bg-campfire text-night" : "bg-white/15"}`}>
                {count}
              </span>
            </span>
          </span>
        </span>
      </span>
    </button>
  );
}

/**
 * Where the bag hangs (rendered once by the store layout, fixed, under the header's z-index):
 *  - 1360px+: from a knob on the wall, centred in the margin right of the header.
 *  - Narrower: on twine from the top edge of the screen, just inside the header
 *    strip's right end. The strip covers the top of the twine; when the header
 *    slides away on scroll, the tag rises with it (.bag-narrow) so a short bit of
 *    twine still shows and the tag stays on screen.
 */
export function BagCornerTag() {
  return (
    <>
      <div className="fixed top-[45px] z-40 hidden min-[1360px]:block" style={{ right: "calc((100% - 72rem) / 4 - 2.125rem)" }}>
        <BagTag pinned twine={42} />
      </div>
      <div className="bag-narrow fixed top-0 right-7 z-40 min-[1360px]:hidden sm:right-[calc(max(1.25rem,(100%_-_72rem)/2)_+_2.25rem)]">
        <BagTag twine={92} />
      </div>
    </>
  );
}

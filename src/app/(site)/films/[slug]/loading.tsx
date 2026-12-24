/**
 * Loading screen for a film page, shown while the page streams in (for example when a
 * film is opened before its page was prefetched). It sketches the real layout, so
 * nothing jumps when the page arrives: the title lines on the paper, the taped print
 * for the video with a film reel turning in it, and the lined chapters card.
 */
export default function FilmLoading() {
  return (
    <div role="status" aria-live="polite" aria-busy="true">
      <span className="sr-only">Loading the film…</span>

      {/* Header: breadcrumb, title, Sinhala title, details, share button */}
      <div aria-hidden className="mx-auto flex w-full max-w-6xl items-center gap-10 px-4 pb-[11px] pt-10 sm:px-6 sm:pb-[15px] lg:pt-14">
        <div className="min-w-0 flex-1">
          <div className="mb-5 flex items-center gap-4">
            <span className="skel h-9 w-24 rounded-full" />
            <span className="skel h-3.5 w-36" />
          </div>
          <span className="skel block h-10 w-[85%] max-w-3xl sm:h-14" />
          <span className="skel mt-3 block h-10 w-[55%] max-w-xl sm:hidden" />
          <span className="skel mt-4 block h-5 w-48" />
          <div className="mt-6 flex flex-wrap gap-5">
            <span className="skel h-4 w-44" />
            <span className="skel h-4 w-16" />
            <span className="skel h-4 w-24" />
          </div>
          <span className="skel mt-6 block h-10 w-28 rounded-full" />
        </div>
        {/* where the passport stamp goes (tablets), or the living painting (desktop) */}
        <span className="hidden size-40 shrink-0 rotate-12 rounded-full border-4 border-dashed border-campfire-deep/20 md:block lg:hidden" />
        <span className="skel hidden size-[400px] shrink-0 rounded-[3rem] lg:block" />
      </div>

      <div aria-hidden className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          {/* The video print */}
          <div className="relative self-start -rotate-[0.4deg] bg-white p-2 shadow-[0_18px_40px_-18px_rgba(12,54,70,.6),0_2px_6px_rgba(12,54,70,.12)] sm:p-3">
            <span className="tape tape-yellow -left-5 top-3 z-10 -rotate-[35deg] sm:-left-7" />
            <span className="tape tape-dots -right-5 -top-3 z-10 rotate-[45deg] sm:-right-7" />
            <div className="skel skel-dark relative grid aspect-video place-items-center overflow-hidden">
              <div className="relative grid place-items-center gap-3 text-center">
                <FilmReel className="reel-spin size-16 text-paper/80 sm:size-20" />
                <p className="font-hand text-2xl text-paper/85 sm:text-3xl">developing the film…</p>
              </div>
            </div>
          </div>

          {/* The chapters card */}
          <div className="paper stitched rotate-[0.6deg] rounded-xl px-5 pb-6 pt-5">
            <span className="skel ml-[2.6rem] block h-4 w-24" />
            <span className="skel ml-[2.6rem] mt-2 block h-7 w-36" />
            <ul className="mt-6 space-y-4">
              {[70, 85, 60, 78, 66].map((w) => (
                <li key={w} className="flex items-center gap-3">
                  <span className="skel h-6 w-8 shrink-0 rounded-md" />
                  <span className="skel h-4" style={{ width: `${w}%` }} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/** A little film reel: an outer ring with five holes around a hub. */
function FilmReel({ className = "" }: { className?: string }) {
  const holes = [0, 72, 144, 216, 288].map((deg) => {
    const r = (deg * Math.PI) / 180;
    return { cx: 32 + Math.sin(r) * 15, cy: 32 - Math.cos(r) * 15 };
  });
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <circle cx="32" cy="32" r="28" fill="none" stroke="currentColor" strokeWidth="4" />
      {holes.map((h) => (
        <circle key={`${h.cx}-${h.cy}`} cx={h.cx} cy={h.cy} r="6" fill="currentColor" />
      ))}
      <circle cx="32" cy="32" r="3.5" fill="currentColor" />
    </svg>
  );
}

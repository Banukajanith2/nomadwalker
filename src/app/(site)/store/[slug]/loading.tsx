/** Product page loading sketch: same layout as the page, so nothing jumps. */
export default function Loading() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 lg:pt-14" aria-busy="true" aria-label="Loading">
      <div className="skel mb-8 h-4 w-48 rounded" />
      <div className="grid gap-10 md:grid-cols-[1.1fr_1fr] md:gap-14">
        <div className="paper rounded-md p-3 sm:p-4">
          <div className="skel aspect-square rounded-md" />
        </div>
        <div className="md:pt-4">
          <div className="skel h-7 w-28 rounded" />
          <div className="skel mt-3 h-14 w-3/4 rounded" />
          <div className="skel mt-5 h-4 w-full rounded" />
          <div className="skel mt-2 h-4 w-5/6 rounded" />
          <div className="skel mt-10 h-9 w-40 rounded" />
          <div className="skel mt-8 h-10 w-64 rounded" />
          <div className="skel mt-6 h-12 w-56 rounded" />
        </div>
      </div>
    </div>
  );
}

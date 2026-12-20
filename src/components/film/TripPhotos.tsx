/**
 * Trip photos on the film page, as prints in the journal.
 *
 *  - <TripPrint>: one of the two main photos (16:9), big and taped,
 *    zig-zagging with the story text.
 *  - <PhotoDiary>: the diary photos, a scrapbook wall of prints (real shapes,
 *    gentle tilts, washi tape, handwritten captions). Photos only.
 *
 * Every print opens the full-screen viewer (PhotoLightbox). Until photos are
 * uploaded in the admin, empty "photo coming soon" frames hold their place.
 */
import Image from "next/image";
import { PhotoTrigger } from "@/components/film/PhotoLightbox";
import type { Film, TripPhoto } from "@/lib/types";

/** Everything the viewer flips through: the main photos first, then the diary. */
export function viewerPhotos(film: Film): TripPhoto[] {
  return [...film.mainPhotos.filter((p): p is TripPhoto => p !== null), ...film.photos];
}
const mainCount = (film: Film) => film.mainPhotos.filter(Boolean).length;

const DIARY_TILTS = [-1.6, 1.2, -0.7, 1.7, -1.2, 0.8, -0.4, 1.4];
// straight tapes only: the dotted ones are drawn tilted
const TAPES = ["tape-kraft", "tape-leaf", "tape-yellow"];
/** Shapes for the empty frames, so the placeholder wall still looks like a scrapbook. */
const PLACEHOLDER_SHAPES = ["aspect-[4/3]", "aspect-[3/4]", "aspect-square", "aspect-[3/2]", "aspect-[4/5]", "aspect-[16/10]"];

const printShadow = "shadow-[0_16px_32px_-14px_rgba(12,54,70,.5)]";

function altFor(photo: TripPhoto, i: number, film: Film) {
  return photo.caption ?? `Photo ${i + 1} from ${film.titleEn}`;
}

/* ------------------------------------------------------------------ */
/* One big taped print beside the story (photos 1 and 2)              */
/* ------------------------------------------------------------------ */

export function TripPrint({
  film,
  index,
  tilt,
  tapeSide,
  className = "",
}: {
  film: Film;
  /** 0 or 1: which of the two main photos. */
  index: number;
  /** e.g. "2.5deg" */
  tilt: string;
  tapeSide: "left" | "right";
  className?: string;
}) {
  const photo = film.mainPhotos[index];
  // Position in the viewer list (main photos that exist come first).
  const viewerIndex = index === 1 && film.mainPhotos[0] ? 1 : 0;
  return (
    <div data-reveal="pin" style={{ "--d": "120ms", "--tilt": tilt } as React.CSSProperties} className={className}>
      <figure className={`print-tilt relative bg-white p-2.5 sm:p-3 ${printShadow}`}>
        <span
          aria-hidden
          className={`tape z-10 ${tapeSide === "left" ? "-left-5 top-1 -rotate-[35deg]" : "tape-ocean -right-5 -top-2 rotate-[45deg]"}`}
        />
        {photo ? (
          <PhotoTrigger index={viewerIndex} label={altFor(photo, index, film)}>
            <div className="relative aspect-video overflow-hidden bg-sand">
              <Image
                src={photo.src}
                alt={altFor(photo, index, film)}
                fill
                sizes="(min-width: 1024px) 480px, (min-width: 640px) 80vw, 92vw"
                className="object-cover transition duration-700 hover:scale-[1.04]"
              />
            </div>
          </PhotoTrigger>
        ) : (
          <EmptyFrame className="aspect-video" />
        )}
        <figcaption className="min-h-8 px-1 pt-2 text-center font-hand text-xl leading-tight text-ink/75 sm:text-2xl">
          {photo ? photo.caption : "photo coming soon"}
        </figcaption>
      </figure>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* The photo diary wall after the field notes                          */
/* ------------------------------------------------------------------ */

export function PhotoDiary({ film }: { film: Film }) {
  const rest = film.photos;
  const empty = rest.length === 0;
  const offset = mainCount(film);
  const total = offset + rest.length;

  // Real prints (index into film.photos for the viewer), or placeholder frames.
  const items: ({ kind: "photo"; photo: TripPhoto; index: number } | { kind: "empty"; shape: string })[] = empty
    ? PLACEHOLDER_SHAPES.map((shape) => ({ kind: "empty" as const, shape }))
    : rest.map((photo, k) => ({ kind: "photo" as const, photo, index: k + offset }));

  return (
    <section aria-labelledby="diary-heading" className="relative mx-auto mt-[52px] max-w-6xl px-4 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div className="calm">
          <p className="font-hand text-2xl text-campfire-deep">From my camera roll</p>
          <h2 id="diary-heading" className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            Photo diary
          </h2>
        </div>
        <p className="calm font-hand text-2xl text-ink/60">
          {empty ? "developing…" : `${total} ${total === 1 ? "photo" : "photos"} from the trail`}
        </p>
      </div>

      {/* Each print is an inline-block with room above it for its tape: CSS columns
          would otherwise slice off the part of a tape that sticks out above a print. */}
      <ul className="mt-9 columns-2 gap-4 sm:columns-3 sm:gap-7 lg:columns-4">
        {items.map((item, k) => {
          const tilt = DIARY_TILTS[k % DIARY_TILTS.length];
          const style = { "--d": `${(k % 4) * 110}ms`, "--tilt": `${tilt}deg` } as React.CSSProperties;

          const tape = k % 3 === 0 ? TAPES[(k / 3) % TAPES.length] : null;
          return (
            <li key={item.kind === "photo" ? item.photo.src : `empty-${k}`} data-reveal="pin" style={style} className="mb-3 inline-block w-full break-inside-avoid pt-4 sm:mb-5">
              <figure className={`print-tilt relative bg-white p-1.5 pb-0 sm:p-2.5 sm:pb-0 ${printShadow}`}>
                {tape !== null && (
                  <span aria-hidden className={`tape ${tape} left-1/2 -top-3 w-24 -translate-x-1/2 ${k % 2 ? "rotate-3" : "-rotate-2"}`} />
                )}
                {item.kind === "photo" ? (
                  <PhotoTrigger index={item.index} label={altFor(item.photo, item.index, film)}>
                    <Image
                      src={item.photo.src}
                      alt={altFor(item.photo, item.index, film)}
                      width={item.photo.width}
                      height={item.photo.height}
                      sizes="(min-width: 1024px) 270px, (min-width: 640px) 32vw, 46vw"
                      className="h-auto w-full"
                    />
                  </PhotoTrigger>
                ) : (
                  <EmptyFrame className={item.shape} small />
                )}
                <figcaption className="min-h-7 px-1 py-1.5 text-center font-hand text-base leading-tight text-ink/70 sm:text-xl">
                  {item.kind === "photo" ? item.photo.caption : ""}
                </figcaption>
              </figure>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** A small paper card in the wall: where and when, and how many photos. */
/** Empty print: soft paper, a dashed inner edge and a little camera. */
function EmptyFrame({ className = "", small = false }: { className?: string; small?: boolean }) {
  return (
    <div
      className={`relative grid place-items-center overflow-hidden bg-[linear-gradient(135deg,#f3e7cf,#e9dcc0_55%,#e2d3b4)] ${className}`}
      aria-label="Photo coming soon"
      role="img"
    >
      <div aria-hidden className="absolute inset-2 rounded-sm border-2 border-dashed border-ink/15 sm:inset-3" />
      <svg aria-hidden viewBox="0 0 48 40" className={`text-ink/25 ${small ? "w-9 sm:w-11" : "w-12 sm:w-16"}`}>
        <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
          <path d="M6 12h8l4-6h12l4 6h8a2 2 0 0 1 2 2v20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V14a2 2 0 0 1 2-2Z" />
          <circle cx="24" cy="23" r="8" />
        </g>
      </svg>
    </div>
  );
}

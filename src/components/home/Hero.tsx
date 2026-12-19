/**
 * Home hero, laid out like an open travel journal:
 *  - Left page: the title written on paper, the tagline in handwriting and the two actions.
 *  - Right page: a pile of travel prints (PhotoPile): the hero photo with a
 *    passport stamp on top, then every film's still. Drag or use the arrows to
 *    flip; the caption and "Now showing" ticket follow the top print.
 *
 * Motion: the pile drops onto the page and tilts as you scroll (--hero-p); on
 * desktop it shifts slightly with the mouse (--mx / --my). Both set by PhotoPile.
 *
 * Photos: entries in /src/data/photos.json under /photos/hero/ with "featured": true
 * (the first one is the cover print).
 */
import Link from "next/link";
import { SubscribeButton } from "@/components/layout/SiteHeader";
import { PlayIcon } from "@/components/ui/icons";
import { site } from "@/config/site";
import photos from "@/data/photos.json";
import { getAllFilms } from "@/lib/films";
import type { Film, Photo } from "@/lib/types";
import { thumbnailUrl } from "@/lib/youtube";
import { PhotoPile, type PileItem } from "./PhotoPile";

const heroPhotos = (photos as Photo[]).filter((p) => p.featured && p.file.startsWith("/photos/hero/"));

/** Splits a word into letter spans for the staggered title animation. */
function Letters({ text, offset = 0 }: { text: string; offset?: number }) {
  return (
    <>
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden className="hero-letter" style={{ "--i": i + offset } as React.CSSProperties}>
          {ch}
        </span>
      ))}
    </>
  );
}

const style = (vars: Record<string, string>) => vars as React.CSSProperties;

export function Hero({ latest }: { latest: Film }) {
  const [first, ...rest] = site.name.split(" ");
  const second = rest.join(" ");

  const films = getAllFilms();
  const ticket = (f: Film) => ({ slug: f.slug, title: f.titleEn, place: f.location.name, duration: f.duration });
  const cover = heroPhotos[0];
  const pile: PileItem[] = [
    ...(cover
      ? [
          {
            id: cover.id,
            src: cover.file,
            alt: cover.alt,
            caption: "above the clouds…",
            objectPosition: `${cover.focalPoint.x}% ${cover.focalPoint.y}%`,
            preload: true,
            film: ticket(latest),
            overlay: (
              <div aria-hidden className="pointer-events-none absolute left-[7%] top-[10%] w-[22%]">
                <div className="stamp-thump" style={style({ "--d": "1.6s" })}>
                  <PassportStamp id="photo" entry={films.length} rough={0.6} className="w-full -rotate-12 text-[#fff4dc] drop-shadow-[0_1px_2px_rgba(12,54,70,.55)]" />
                </div>
              </div>
            ),
          },
        ]
      : []),
    ...films.map((f) => ({
      id: f.slug,
      src: thumbnailUrl(f.youtubeId),
      alt: `${f.titleEn}, ${f.location.name}`,
      caption: `${f.location.name.toLowerCase()}…`,
      film: ticket(f),
    })),
  ];

  return (
    <section className="relative isolate overflow-x-clip pb-16 pt-6 md:pb-20 md:pt-6">
      {/* Soft sunlight on the paper */}
      <div aria-hidden className="absolute -top-40 right-[-10%] -z-10 size-[42rem] rounded-full bg-[radial-gradient(circle,rgba(242,140,40,.16),transparent_65%)]" />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1fr] lg:gap-14">
        {/* ---------- Left page: words ---------- */}
        <div className="relative">
          <p className="hero-fade inline-flex -rotate-2 items-center gap-2 rounded-md border-2 border-dashed border-campfire-deep/50 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.2em] text-campfire-deep" style={style({ "--d": "0.1s" })}>
            Field journal · Sri Lanka
          </p>

          <h1 aria-label={site.name} className="mt-4 font-display text-[clamp(3.6rem,17vw,5.2rem)] font-extrabold leading-[0.85] tracking-[-0.03em] text-ink sm:text-8xl lg:text-[5.9rem]">
            <span className="block whitespace-nowrap"><Letters text={first} /></span>
            <span className="block whitespace-nowrap">
              <Letters text={second} offset={first.length + 1} />
            </span>
          </h1>

          <p className="hero-write mt-4 font-hand text-4xl leading-none text-campfire-deep sm:text-[2.75rem]" style={{ animationDelay: "1.2s" }}>
            {site.tagline}
          </p>
          <p className="hero-fade mt-3 max-w-md text-lg leading-relaxed text-ink/80" style={style({ "--d": "1.3s" })}>
            Misty highlands, tents in the fog and slow sunrises. Sri Lanka, filmed on foot by one wanderer.
          </p>
          <p lang="si" className="hero-fade mt-1 text-base text-muted" style={style({ "--d": "1.4s" })}>
            {site.taglineSi}
          </p>

          <div className="hero-fade mt-6 flex flex-wrap items-center gap-4" style={style({ "--d": "1.55s" })}>
            <Link
              href={`/films/${latest.slug}`}
              className="group inline-flex items-center gap-2.5 rounded-full bg-night py-3 pl-3 pr-6 font-bold text-white shadow-[0_10px_24px_-10px_rgba(12,54,70,.8)] transition duration-300 hover:-translate-y-0.5 hover:bg-ocean-deep"
            >
              <span className="grid size-8 place-items-center rounded-full bg-campfire text-night transition group-hover:scale-110">
                <PlayIcon className="size-4" />
              </span>
              Watch the latest film
            </Link>
            <SubscribeButton variant="ticket" className="py-0.5 text-base" />
          </div>

        </div>

        {/* ---------- Right page: a pile of prints to flip through ---------- */}
        <div className="relative order-first mx-auto mb-20 w-full max-w-xl px-2 lg:order-none lg:mb-14 lg:max-w-none lg:px-0">
          <div
            className="diary-drop"
            style={{
              ...style({ "--r": "0deg", "--d": "0.2s" }),
              transform:
                "translate3d(calc(var(--mx, 0) * 8px), calc(var(--my, 0) * 8px + var(--hero-p, 0) * 60px), 0) rotate(calc(var(--hero-p, 0) * -4deg))",
            }}
          >
            <PhotoPile items={pile} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** Round "Sri Lanka" passport stamp with a rough inked edge. `id` keeps SVG ids unique per copy. */
/** rough: 0 = clean ink, 1 = heavily worn. */
function PassportStamp({ id, entry, rough = 1, className = "" }: { id: string; entry: number; rough?: number; className?: string }) {
  return (
    <svg viewBox="0 0 160 160" className={className}>
      <defs>
        <path id={`stamp-ring-${id}`} d="M80 80m-58 0a58 58 0 1 1 116 0a58 58 0 1 1-116 0" />
        <filter id={`stamp-rough-${id}`}>
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
          <feColorMatrix values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 ${-2.2 * rough} ${1 + 0.6 * rough + (1 - rough) * 0.6}`} />
          <feComposite in="SourceGraphic" operator="in" />
        </filter>
      </defs>
      <g filter={`url(#stamp-rough-${id})`} fill="none" stroke="currentColor">
        <circle cx="80" cy="80" r="74" strokeWidth="4" />
        <circle cx="80" cy="80" r="44" strokeWidth="2" />
        <text fontSize="15" fontWeight="800" letterSpacing="3" fill="currentColor" stroke="none" style={{ fontFamily: "var(--font-display)" }}>
          <textPath href={`#stamp-ring-${id}`}>SRI LANKA · HILL COUNTRY · ON FOOT ·</textPath>
        </text>
        <path d="M56 92l16-26 9 13 6-8 17 21z" fill="currentColor" stroke="none" />
        <text x="80" y="108" textAnchor="middle" fontSize="11" fontWeight="800" letterSpacing="2" fill="currentColor" stroke="none" style={{ fontFamily: "var(--font-display)" }}>
          ENTRY {String(entry).padStart(2, "0")}
        </text>
      </g>
    </svg>
  );
}

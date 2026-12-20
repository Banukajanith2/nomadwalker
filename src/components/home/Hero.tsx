/**
 * Home hero, laid out like an open travel journal:
 *  - Left page: the title written on paper, the tagline in handwriting and the two actions.
 *  - Right page: a pile of travel prints (PhotoPile), one still per film, newest
 *    on top. Drag or use the arrows to flip; the caption and "Now showing" ticket
 *    follow the top print. (The banner photo was removed from the pile so the
 *    ticket always matches the photo.)
 *
 * Motion: the pile drops onto the page and tilts as you scroll (--hero-p, set by
 * PhotoPile). It does not follow the mouse.
 */
import Link from "next/link";
import { SubscribeButton } from "@/components/layout/SiteHeader";
import { PlayIcon } from "@/components/ui/icons";
import { site } from "@/config/site";
import { getAllFilms } from "@/lib/films";
import type { Film } from "@/lib/types";
import { thumbnailUrl } from "@/lib/youtube";
import { PhotoPile, type PileItem } from "./PhotoPile";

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
  // Film stills only, so the "Now showing" ticket always matches the photo on top.
  const pile: PileItem[] = films.map((f, i) => ({
    id: f.slug,
    src: thumbnailUrl(f.youtubeId),
    alt: `${f.titleEn}, ${f.location.name}`,
    caption: `${f.location.name.toLowerCase()}…`,
    preload: i === 0,
    film: ticket(f),
  }));

  return (
    <section className="relative isolate overflow-x-clip pb-16 pt-10 md:pb-20 md:pt-[50px]">
      {/* Soft sunlight on the paper */}
      <div aria-hidden className="absolute -top-40 right-[-10%] -z-10 size-[42rem] rounded-full bg-[radial-gradient(circle,rgba(242,140,40,.16),transparent_65%)]" />

      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-[1fr_1fr] lg:gap-14">
        {/* ---------- Left page: words ---------- */}
        <div className="calm">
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
            Misty hill country, tents in the fog, quiet coasts and slow sunrises. All over Sri Lanka, filmed by one wanderer.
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
        <div className="relative mx-auto mb-20 w-full max-w-xl px-2 lg:mb-14 lg:max-w-none lg:px-0">
          <div
            className="diary-drop"
            style={{
              ...style({ "--r": "0deg", "--d": "0.2s" }),
              transform:
                "translate3d(0, calc(var(--hero-p, 0) * 60px), 0) rotate(calc(var(--hero-p, 0) * -4deg))",
            }}
          >
            <PhotoPile items={pile} />
          </div>
        </div>
      </div>
    </section>
  );
}

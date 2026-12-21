/**
 * Site footer, styled as the back cover of the journal: the brand and the walker on
 * his motorbike, socials as dashed tags with the email, and a stitched line above
 * the credits. (Page links live in the header.)
 */
import Image from "next/image";
import { ShoreWaves } from "@/components/home/ShoreWaves";
import { site } from "@/config/site";

const socials = [
  { label: "YouTube", href: site.social.youtube },
  { label: "Instagram", href: site.social.instagram },
  { label: "Facebook", href: site.social.facebook },
  { label: "TikTok", href: site.social.tiktok },
];

export function SiteFooter() {
  return (
    <>
      {/* The night sea rolling in at the bottom of every page */}
      <ShoreWaves sand={false} className="h-16 sm:h-20" tones={{ back: "#5d9bb0", mid: "#24607a", front: "var(--color-night)" }} />
      <footer className="relative overflow-hidden bg-night text-white">
        <div className="mx-auto max-w-6xl px-4 pb-10 pt-12 sm:px-6">
          <div className="grid gap-12 md:grid-cols-2 md:gap-16">
            {/* Brand */}
            <div>
              <Image src={site.logo.fullTight} alt={`${site.name} logo`} width={120} height={116} className="h-16 w-auto" />
              <p className="mt-5 max-w-sm leading-relaxed text-white/75">{site.description}</p>
              <p lang="si" className="mt-2 text-white/60">{site.taglineSi}</p>
              <div data-reveal="ride" className="mt-6">
                {/* The span rides in; the image bobs (both use transform, so they need separate elements). */}
                <span className="inline-block">
                  {/* eslint-disable-next-line @next/next/no-img-element -- decorative SVG */}
                  <img src="/illustrations/motorbike.svg" alt="" className="h-12 w-auto animate-bob opacity-80 brightness-0 invert" />
                </span>
              </div>
            </div>

            {/* Socials + email */}
            <div className="md:justify-self-end">
              <p className="font-hand text-3xl text-campfire">Find me out here</p>
              <ul className="mt-4 flex flex-wrap gap-2.5">
                {socials.map((s, i) => (
                  <li key={s.label} style={{ rotate: `${[-2, 1.5, -1, 2][i]}deg` }}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block rounded-full border-2 border-dashed border-white/25 px-4 py-1.5 text-sm font-semibold transition duration-300 hover:-translate-y-0.5 hover:border-campfire hover:text-campfire"
                    >
                      {s.label}
                    </a>
                  </li>
                ))}
              </ul>
              <p className="mt-7 font-hand text-2xl text-white/70">Collabs &amp; enquiries</p>
              <a href={`mailto:${site.email}`} className="selectable mt-1 inline-block break-all font-semibold underline decoration-campfire decoration-2 underline-offset-4 transition hover:text-campfire">
                {site.email}
              </a>
            </div>
          </div>

          {/* Stitched line, then the credits */}
          <div className="mt-12 flex flex-col gap-2 border-t-2 border-dashed border-white/15 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
            <p>
              © {site.name} · {site.handle} · <span className="font-hand text-base text-white/60">{site.tagline}</span>
            </p>
            <p>
              Map data: <a href="https://www.naturalearthdata.com" className="underline hover:text-white/70">Natural Earth</a>
              {" · "}
              <a href="https://www.geonames.org" className="underline hover:text-white/70">GeoNames</a> (CC BY 4.0)
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}

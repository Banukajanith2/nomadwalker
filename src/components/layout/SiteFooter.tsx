/**
 * Site footer: the walker on his motorbike, boxed links and socials.
 * Shop / FAQ / Returns links can be added to `links` later.
 */
import Image from "next/image";
import Link from "next/link";
import { ShoreWaves } from "@/components/home/ShoreWaves";
import { features, site } from "@/config/site";

const links = [
  { label: "Films", href: "/films" },
  { label: "Journey map", href: "/#map" },
  ...(features.about ? [{ label: "About", href: "/about" }] : []),
  ...(features.shop ? [{ label: "Shop", href: "/shop" }] : []),
  { label: "Contact", href: "/contact" },
];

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

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 md:grid-cols-2 md:items-end">
        <div>
          <Image src={site.logo.full} alt={`${site.name} logo`} width={120} height={122} className="h-28 w-auto" />
          <p className="mt-5 max-w-sm text-white/75">
            {site.description}
          </p>
          <p lang="si" className="mt-2 text-white/60">{site.taglineSi}</p>
          <div data-reveal="ride" className="mt-8">
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative SVG */}
            <img src="/illustrations/motorbike.svg" alt="" className="h-14 w-auto animate-bob opacity-80 brightness-0 invert" />
          </div>
        </div>

        <div className="md:justify-self-end md:w-96">
          <nav aria-label="Footer">
            <ul className="divide-y divide-white/20 border border-white/20">
              {links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="block px-4 py-3 text-center font-display font-bold uppercase tracking-wide transition-[background-color,letter-spacing] duration-300 hover:bg-white/10 hover:tracking-[0.12em]">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {socials.map((s) => (
              <li key={s.label}>
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rounded-full border border-white/20 px-4 py-2 text-center text-sm font-semibold transition duration-300 hover:-translate-y-0.5 hover:border-campfire hover:text-campfire"
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-center text-sm text-white/60">
            Collabs &amp; enquiries:{" "}
            <a href={`mailto:${site.email}`} className="underline underline-offset-4 hover:text-campfire">
              {site.email}
            </a>
          </p>
          <p className="mt-2 text-center text-xs text-white/40">
            © {site.name} · {site.handle}
          </p>
          <p className="mt-1 text-center text-[11px] text-white/30">
            Map data: <a href="https://www.naturalearthdata.com" className="underline hover:text-white/60">Natural Earth</a>
            {" · "}
            <a href="https://www.geonames.org" className="underline hover:text-white/60">GeoNames</a> (CC BY 4.0)
          </p>
        </div>
      </div>
    </footer>
    </>
  );
}

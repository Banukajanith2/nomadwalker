"use client";

/**
 * Top navigation, styled as a strip of journal paper.
 *  - Logo on a round night-blue badge (the mark is white, so it needs a dark background) + the name.
 *  - Links get a hand-drawn squiggle underline (drawn on hover, kept on the current page).
 *  - Subscribe is a little orange ticket.
 *  - The bar floats; it slides away when scrolling down and comes back when scrolling up.
 *  - Phones: a full journal page drops down with numbered entries.
 * Nav items come from /src/config/site.ts. Items with `enabled: false` are hidden;
 * "Store" shows only when the shop is open (admin switch, passed in by SiteChrome).
 */
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { nav, site } from "@/config/site";
import { illustration } from "@/lib/illustrations";

export function SiteHeader({ shopOpen = false }: { shopOpen?: boolean }) {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const items = nav.filter((item) => item.enabled !== false && (item.setting !== "shopOpen" || shopOpen));

  // Close the phone menu whenever the page changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  // Slide away when scrolling down, come back when scrolling up.
  useEffect(() => {
    let last = window.scrollY;
    let raf = 0;
    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const y = window.scrollY;
        setScrolled(y > 24);
        if (Math.abs(y - last) > 6) {
          setHidden(y > last && y > 200);
          last = y;
        }
      });
    };
    onScroll();
    addEventListener("scroll", onScroll, { passive: true });
    return () => {
      removeEventListener("scroll", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Let other parts of the page follow the header (the store's bag tag rises when it hides).
  useEffect(() => {
    document.documentElement.dataset.header = hidden && !open ? "hidden" : "shown";
  }, [hidden, open]);

  // Lock page scroll and allow Escape while the phone menu is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.documentElement.style.overflow = "hidden";
    addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => !href.includes("#") && href !== "/" && pathname.startsWith(href);

  return (
    <header
      className={`sticky top-0 z-50 overflow-x-clip px-3 pt-3 transition-transform duration-500 ease-[cubic-bezier(.16,1,.3,1)] sm:px-5 ${
        hidden && !open ? "-translate-y-[130%]" : ""
      }`}
    >
      <div
        className={`paper stitched relative mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl px-4 transition-[height,box-shadow] duration-500 sm:px-5 ${
          scrolled ? "h-16" : "h-[4.5rem]"
        }`}
      >
        <Link href="/" className="group relative z-10 flex items-center gap-3" aria-label={`${site.name}, home`}>
          <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-full bg-night shadow-[0_4px_10px_-4px_rgba(12,54,70,.6)] ring-2 ring-white transition-transform duration-500 group-hover:-rotate-12">
            <Image src={site.logo.markTight} alt="" width={32} height={32} className="size-[56%]" />
          </span>
          <span className="font-display text-xl font-extrabold leading-none tracking-tight text-ink">{site.name}</span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Main" className="relative z-10 hidden items-center gap-1 md:flex">
          {items.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative px-2.5 py-2 font-display text-[15px] font-bold transition-colors lg:px-3.5 ${
                  active ? "text-campfire-deep" : "text-ink/80 hover:text-ink"
                }`}
              >
                {item.label}
                <Squiggle active={active} />
              </Link>
            );
          })}
          <SubscribeButton className="ml-1.5 lg:ml-3" variant="ticket" />
        </nav>

        {/* Phone menu button */}
        <button
          type="button"
          className="relative z-10 grid size-11 place-items-center rounded-full bg-night text-white md:hidden"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h11M4 17h14" />}
          </svg>
        </button>
      </div>

      {/* Phone menu: a journal page that drops down */}
      {open && (
        <nav
          id="mobile-nav"
          aria-label="Main"
          className="paper stitched diary-drop relative mx-auto mt-3 max-w-6xl overflow-hidden rounded-2xl px-6 pb-6 pt-4 md:hidden"
          style={{ "--d": "0s", "--r": "0deg" } as React.CSSProperties}
        >
          <span aria-hidden className="tape tape-leaf left-1/2 -top-2 -translate-x-1/2 rotate-2" />
          <p className="font-hand text-xl text-muted">Where to next?</p>
          <ol className="mt-1 divide-y divide-dashed divide-ink/15">
            {items.map((item, i) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="flex items-baseline gap-4 py-3.5 font-display text-3xl font-extrabold tracking-tight text-ink"
                >
                  <span className="font-hand text-xl font-normal text-campfire-deep">{String(i + 1).padStart(2, "0")}</span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ol>
          <SubscribeButton className="mt-4 w-full justify-center py-3 text-base" variant="ticket" />
          {/* eslint-disable-next-line @next/next/no-img-element -- decorative doodle */}
          <img src={illustration("tent")} alt="" className="pointer-events-none absolute -bottom-2 right-3 w-20 opacity-90" />
        </nav>
      )}
    </header>
  );
}

/** Hand-drawn underline. Drawn on hover; stays drawn when `active`. */
function Squiggle({ active }: { active: boolean }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 60 8"
      preserveAspectRatio="none"
      data-active={active}
      className="squiggle pointer-events-none absolute inset-x-2 -bottom-0.5 h-2 w-[calc(100%-1rem)] text-campfire"
    >
      <path d="M1 5c6-4 10 2 16-1s10-3 15 0 10 2 15-1 8-2 12 0" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" pathLength="1" />
    </svg>
  );
}

export function SubscribeButton({ className = "", variant = "pill" }: { className?: string; variant?: "pill" | "ticket" }) {
  if (variant === "ticket") {
    return (
      <a
        href={site.social.youtubeSubscribe}
        target="_blank"
        rel="noopener noreferrer"
        className={`ticket group inline-flex items-center gap-0 bg-campfire text-sm font-extrabold text-night transition-[rotate,translate,background-color] duration-300 hover:-translate-y-0.5 hover:-rotate-2 hover:bg-[#ff9d3d] ${className}`}
      >
        <span className="flex items-center gap-2 py-2.5 pl-5 pr-3">
          <YouTubeIcon className="size-5" />
          Subscribe
        </span>
        <span aria-hidden className="flex items-center self-stretch border-l-2 border-dashed border-night/30 pl-2.5 pr-4 font-hand text-lg font-normal leading-none">
          free
        </span>
      </a>
    );
  }
  return (
    <a
      href={site.social.youtubeSubscribe}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 rounded-full bg-campfire px-5 py-2.5 text-sm font-bold text-night shadow-sm transition hover:bg-[#ff9d3d] ${className}`}
    >
      <YouTubeIcon className="size-5" />
      Subscribe
    </a>
  );
}

export function YouTubeIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <rect x="1.5" y="5" width="21" height="14" rx="4" fill="currentColor" />
      <path d="M10 9v6l5.2-3Z" fill="var(--color-campfire, #f28c28)" className="mix-blend-normal" />
    </svg>
  );
}

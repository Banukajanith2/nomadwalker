/**
 * Contact page, styled as a postcard: a handwritten note on the left, and on the
 * right a perforated postage stamp, a postmark and the "address" (the email link).
 */
import type { Metadata } from "next";
import { PassportStamp } from "@/components/ui/PassportStamp";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact & Collabs",
  description: "Brand partnerships, collaborations and enquiries for Nomad Walker.",
  alternates: { canonical: "/contact" },
};

const mailto = `mailto:${site.email}?subject=${encodeURIComponent("Hello from the Nomad Walker website")}`;

const socials = [
  { label: "YouTube", href: site.social.youtube },
  { label: "Instagram", href: site.social.instagram },
  { label: "Facebook", href: site.social.facebook },
  { label: "TikTok", href: site.social.tiktok },
];

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:py-20">
      <header className="calm text-center">
        <p className="hero-write font-hand text-2xl text-campfire-deep">Say hello</p>
        <h1 className="hero-fade font-display text-5xl font-extrabold tracking-tight sm:text-6xl">Contact &amp; collabs</h1>
      </header>

      {/* The postcard */}
      <div className="diary-drop relative mx-auto mt-12 max-w-4xl [--r:-1deg]">
        <span aria-hidden className="tape tape-kraft -top-3 left-10 z-10 -rotate-6" />
        <span aria-hidden className="tape tape-ocean -top-3 right-10 z-10 rotate-6" />
        <div className="paper grid rounded-md p-6 sm:p-10 md:grid-cols-2 md:gap-0">
          {/* Left: the message */}
          <div className="flex flex-col md:pr-10">
            <p className="font-hand text-3xl text-campfire-deep">Hi there,</p>
            <p className="mt-3 text-lg leading-relaxed text-ink/85">
              For brand partnerships, gear collaborations, location features or just to say hi, drop me an email.
              I read every message.
            </p>
            <a href={mailto} className="ticket mt-7 inline-flex items-center gap-2 self-start bg-campfire px-7 py-3 font-display font-bold text-night transition hover:bg-[#ff9d3d]">
              Write to me
              <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </a>
            <div className="mt-10 flex items-end justify-between gap-4 md:mt-auto md:pt-10">
              <p className="font-hand text-2xl leading-snug text-ink/80">
                See you on the trail,
                <br />
                <span className="text-3xl text-ink">{site.name}</span>
              </p>
              {/* eslint-disable-next-line @next/next/no-img-element -- decorative painting */}
              <img src="/people/couple6.webp" alt="" className="-mb-2 h-48 w-auto max-w-none shrink-0 sm:h-60" />
            </div>
          </div>

          {/* Right: stamp, postmark and address */}
          <div className="relative mt-10 border-t-2 border-dashed border-ink/15 pt-8 md:mt-0 md:border-l-2 md:border-t-0 md:pl-10 md:pt-0">
            <div className="flex justify-end">
              <div className="relative">
                {/* Perforated postage stamp. The shadow is a drop-shadow on a wrapper
                    so it follows the perforations (a box-shadow would be masked away). */}
                <div className="rotate-3 drop-shadow-[0_3px_5px_rgba(12,54,70,.35)]">
                <div className="postage w-30 bg-white sm:w-34">
                  <div className="p-1.5">
                  <div className="relative flex aspect-[4/5] flex-col items-center justify-end overflow-hidden bg-linear-to-b from-[#8fd0ea] to-ocean pb-2">
                    {/* eslint-disable-next-line @next/next/no-img-element -- decorative */}
                    <img src="/illustrations/icons/tent.svg" alt="" className="w-[70%]" />
                    <span className="mt-1 font-display text-[10px] font-extrabold tracking-[0.2em] text-white">SRI LANKA</span>
                  </div>
                  </div>
                </div>
                </div>
                {/* Postmark inked over the stamp's corner */}
                <PassportStamp
                  id="postmark"
                  ring="NOMAD WALKER · POST · SRI LANKA ·"
                  label="HELLO!"
                  rough={0.7}
                  className="absolute -bottom-10 -left-24 w-28 -rotate-12 text-night/60"
                />
              </div>
            </div>

            {/* Address lines */}
            <dl className="mt-10 space-y-1">
              <div className="flex items-baseline gap-3 border-b-2 border-dotted border-ink/20 pb-2">
                <dt className="font-hand text-2xl text-campfire-deep">To:</dt>
                <dd className="min-w-0">
                  <a href={mailto} className="selectable break-all font-display text-lg font-bold underline decoration-campfire decoration-2 underline-offset-4 transition hover:text-campfire-deep sm:text-xl">
                    {site.email}
                  </a>
                </dd>
              </div>
              <div className="border-b-2 border-dotted border-ink/20 py-2 font-hand text-2xl text-ink/70">
                partnerships · gear · locations
              </div>
              <div className="border-b-2 border-dotted border-ink/20 py-2 font-hand text-2xl text-ink/70">
                Sri Lanka
              </div>
            </dl>

          </div>
        </div>
      </div>

      {/* Socials as little luggage tags */}
      <div className="mt-16 text-center">
        <p className="font-hand text-2xl text-campfire-deep">or find me out here</p>
        <ul className="mt-4 flex flex-wrap justify-center gap-3">
          {socials.map((s, i) => (
            <li key={s.label} style={{ rotate: `${[-2, 1.5, -1, 2][i]}deg` }}>
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="paper block rounded-full border-2 border-dashed border-ink/15 px-5 py-2 font-semibold transition hover:-translate-y-0.5 hover:border-campfire hover:text-campfire-deep"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

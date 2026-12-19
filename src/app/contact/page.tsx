import type { Metadata } from "next";
import { site } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact & Collabs",
  description: "Brand partnerships, collaborations and enquiries for Nomad Walker.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative */}
      <img src="/illustrations/tent.svg" alt="" className="mx-auto h-24 w-auto" />
      <p className="mt-6 font-hand text-2xl text-campfire-deep">Say hello</p>
      <h1 className="font-display text-5xl font-extrabold tracking-tight">Contact &amp; collabs</h1>
      <p className="mx-auto mt-5 max-w-xl text-lg leading-relaxed text-muted">
        For brand partnerships, gear collaborations, location features or just to say hi, drop me an email.
        I read every message.
      </p>
      <a
        href={`mailto:${site.email}?subject=${encodeURIComponent("Hello from the Nomad Walker website")}`}
        className="mt-8 inline-block rounded-full bg-campfire px-8 py-4 text-lg font-bold text-night shadow-md transition hover:bg-[#ff9d3d]"
      >
        {site.email}
      </a>
      <ul className="mt-12 flex flex-wrap justify-center gap-3">
        {Object.entries({
          YouTube: site.social.youtube,
          Instagram: site.social.instagram,
          Facebook: site.social.facebook,
          TikTok: site.social.tiktok,
        }).map(([label, href]) => (
          <li key={label}>
            <a href={href} target="_blank" rel="noopener noreferrer" className="block rounded-full border-2 border-night/15 px-5 py-2 font-semibold hover:border-night">
              {label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

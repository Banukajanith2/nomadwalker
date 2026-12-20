import Link from "next/link";
import { SiteChrome } from "@/components/layout/SiteChrome";

/** Sits above the (site) layout, so it brings its own header and footer. */
export default function NotFound() {
  return (
    <SiteChrome>
    <div className="calm mx-auto max-w-xl px-4 py-24 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element -- decorative */}
      <img src="/illustrations/compass.svg" alt="" className="mx-auto h-24 w-auto" />
      <p className="mt-6 font-hand text-2xl text-campfire-deep">Lost in the mist?</p>
      <h1 className="font-display text-5xl font-extrabold tracking-tight">Trail not found</h1>
      <p className="mt-4 text-lg text-muted">This page wandered off the map. Let&apos;s get you back on the route.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="rounded-full bg-night px-6 py-3 font-bold text-white">Home</Link>
        <Link href="/films" className="rounded-full border-2 border-night px-6 py-3 font-bold">All films</Link>
      </div>
    </div>
    </SiteChrome>
  );
}

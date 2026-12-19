"use client";

/**
 * "Back" tag for detail pages.
 * If the visitor came from another page of this site, it goes back in history,
 * so they land exactly where they were (same scroll spot, same filters).
 * If they arrived directly (shared link, Google), it goes to `fallbackHref`.
 */
import Link from "next/link";
import { useRouter } from "next/navigation";

export function BackLink({ fallbackHref, label, className = "" }: { fallbackHref: string; label: string; className?: string }) {
  const router = useRouter();

  function onClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; // let "open in new tab" work
    let sameSite = false;
    try {
      sameSite = !!document.referrer && new URL(document.referrer).origin === location.origin;
    } catch {}
    // Next keeps its own history state; window.history.length > 1 + same-site referrer means Back is safe.
    if (sameSite && window.history.length > 1) {
      e.preventDefault();
      router.back();
    }
  }

  return (
    <Link
      href={fallbackHref}
      onClick={onClick}
      className={`group inline-flex -rotate-2 items-center gap-2 rounded-md bg-paper py-1.5 pl-2.5 pr-4 font-display text-sm font-extrabold text-ink shadow-[0_6px_16px_-8px_rgba(0,0,0,.6)] transition hover:rotate-0 hover:bg-white ${className}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-4 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M19 12H5M11 6l-6 6 6 6" />
      </svg>
      {label}
    </Link>
  );
}

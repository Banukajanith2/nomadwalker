"use client";

/**
 * Share a page. Phones (and some desktops) open the native share sheet
 * (WhatsApp, Instagram, etc.); everywhere else the link is copied to the clipboard.
 */
import { useState } from "react";

export function ShareButton({ title, text, className = "" }: { title: string; text?: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // the visitor closed the sheet
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  return (
    <button
      type="button"
      onClick={share}
      className={`inline-flex items-center gap-2 rounded-full border-2 border-white/40 px-4 py-2 text-sm font-bold text-white backdrop-blur-sm transition hover:border-white hover:bg-white/10 ${className}`}
    >
      <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
      </svg>
      <span aria-live="polite">{copied ? "Link copied!" : "Share"}</span>
    </button>
  );
}

"use client";

/**
 * A native <dialog> shown as a modal: the browser traps focus, Escape closes it
 * and focus goes back where it was. Clicking the dark backdrop closes it too.
 * Opening and closing both animate (closing adds .closing, then closes).
 * Page scrolling (Lenis) pauses while it's open. Use `className` to position it
 * (centred card by default; the bag uses it as a side drawer).
 */
import { useEffect, useRef } from "react";
import { getLenis } from "@/components/motion/SmoothScroll";

interface Props {
  open: boolean;
  onClose: () => void;
  label: string;
  className?: string;
  children: React.ReactNode;
}

export function Modal({ open, onClose, label, className = "", children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open) {
      d.classList.remove("closing");
      if (!d.open) d.showModal();
      getLenis()?.stop();
      document.documentElement.style.overflow = "hidden";
      return;
    }
    getLenis()?.start();
    document.documentElement.style.overflow = "";
    if (!d.open) return;
    // Play the closing animation, then really close (a fallback timer covers reduced motion).
    d.classList.add("closing");
    const finish = () => {
      d.classList.remove("closing");
      if (d.open) d.close();
    };
    const timer = setTimeout(finish, 420);
    const onEnd = (e: AnimationEvent) => {
      if (e.target === d) {
        clearTimeout(timer);
        finish();
      }
    };
    d.addEventListener("animationend", onEnd);
    return () => {
      clearTimeout(timer);
      d.removeEventListener("animationend", onEnd);
    };
  }, [open]);

  useEffect(
    () => () => {
      getLenis()?.start();
      document.documentElement.style.overflow = "";
    },
    [],
  );

  return (
    <dialog
      ref={ref}
      aria-label={label}
      data-lenis-prevent
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={`store-dialog ${className}`}
    >
      {children}
    </dialog>
  );
}

export function CloseButton({ onClick, label = "Close" }: { onClick: () => void; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="grid size-[34px] shrink-0 place-items-center rounded-full bg-[#d13913] text-white shadow-sm transition hover:scale-105 hover:bg-[#b02f0e]"
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round">
        <path d="M6 6l12 12M18 6 6 18" />
      </svg>
    </button>
  );
}

"use client";

/** "Added to your bag" note at the bottom of the screen, with a View bag button. */
import { ui, useUi } from "@/components/store/cartStore";

export function BagToast() {
  const { toast } = useUi();
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
      {toast && (
        <div key={toast.id} className="toast-in pointer-events-auto flex items-center gap-4 rounded-xl bg-night py-2.5 pl-5 pr-2.5 text-white shadow-[0_16px_30px_-12px_rgba(12,54,70,.8)]">
          <span className="font-hand text-xl">✓ {toast.text}</span>
          <button type="button" onClick={ui.openBag} className="rounded-full bg-campfire px-4 py-1.5 font-display text-sm font-bold text-night transition hover:bg-[#ff9d3d]">
            View bag
          </button>
        </div>
      )}
    </div>
  );
}

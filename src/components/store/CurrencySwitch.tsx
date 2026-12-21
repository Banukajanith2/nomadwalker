"use client";

/** LKR | USD toggle. USD uses today's rate from /api/rate; prices are set in rupees. */
import { setCurrency, useMoney } from "@/components/store/cartStore";

export function CurrencySwitch({ className = "", note = true }: { className?: string; note?: boolean }) {
  const { currency, rate } = useMoney();
  return (
    <div className={className}>
      <div role="radiogroup" aria-label="Currency" className="inline-flex rounded-full border-[1.5px] border-ink/20 bg-white/70 p-0.5 text-sm font-extrabold">
        {(["LKR", "USD"] as const).map((c) => (
          <button
            key={c}
            type="button"
            role="radio"
            aria-checked={currency === c}
            onClick={() => setCurrency(c)}
            className={`rounded-full px-3.5 py-1 transition ${currency === c ? "bg-ink text-paper" : "text-ink/60 hover:text-ink"}`}
          >
            {c === "LKR" ? "Rs. LKR" : "$ USD"}
          </button>
        ))}
      </div>
      {note && currency === "USD" && (
        <p className="mt-1.5 text-xs text-muted">
          {rate ? (
            <>
              $1 ≈ Rs. {rate.toFixed(2)} today ·{" "}
              <a href="https://www.exchangerate-api.com" target="_blank" rel="noopener noreferrer" className="underline decoration-dotted hover:text-ink">
                Rates by Exchange Rate API
              </a>
              . You pay in rupees.
            </>
          ) : (
            "Getting today's rate…"
          )}
        </p>
      )}
    </div>
  );
}

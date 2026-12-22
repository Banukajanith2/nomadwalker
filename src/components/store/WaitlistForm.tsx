"use client";

/**
 * The Trail Shop waitlist: an email box that signs people up to the Kit form
 * (store.kitFormId) directly from the browser (Kit's form endpoint allows it,
 * no API key). Kit then emails them a confirm link. If Kit can't be reached,
 * an "email me instead" link is offered.
 */
import { useState } from "react";
import { site } from "@/config/site";
import { store } from "@/data/products";

type State = { kind: "idle" } | { kind: "sending" } | { kind: "done" } | { kind: "error"; message: string; offline?: boolean };

export function WaitlistForm() {
  const [state, setState] = useState<State>({ kind: "idle" });
  const mailto = `mailto:${site.email}?subject=${encodeURIComponent(store.waitlistSubject)}&body=${encodeURIComponent("Hi! Please add me to the Trail Shop waitlist.")}`;

  const submit = async (form: HTMLFormElement) => {
    const data = new FormData(form);
    setState({ kind: "sending" });
    try {
      const res = await fetch(`https://app.kit.com/forms/${store.kitFormId}/subscriptions`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: data,
      });
      const json = (await res.json()) as { status?: string; errors?: { messages?: string[] } };
      if (json.status === "success") {
        setState({ kind: "done" });
        form.reset();
      } else {
        setState({ kind: "error", message: json.errors?.messages?.[0] ?? "That didn't go through. Please try again." });
      }
    } catch {
      setState({ kind: "error", message: "Couldn't reach the list just now.", offline: true });
    }
  };

  if (state.kind === "done") {
    return (
      <div role="status" className="paper stitched relative mx-auto mt-7 max-w-md rounded-md px-6 py-6 text-center">
        <span aria-hidden className="tape tape-dots -top-3 left-1/2 w-20 -translate-x-1/2 rotate-[8deg]" />
        {/* eslint-disable-next-line @next/next/no-img-element -- decorative painting */}
        <img src="/people/couple7.webp" alt="" className="mx-auto mb-2 h-40 w-auto" />
        <p className="font-hand text-3xl text-campfire-deep">You&apos;re on the list!</p>
        <p className="mt-1.5 leading-relaxed text-ink/80">Check your inbox and tap the confirm link, so I can tell you when the shop opens.</p>
      </div>
    );
  }

  return (
    <form
      className="mx-auto mt-7 max-w-xl"
      onSubmit={(e) => {
        e.preventDefault();
        submit(e.currentTarget);
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
        <label className="sr-only" htmlFor="waitlist-email">
          Your email
        </label>
        <input
          id="waitlist-email"
          name="email_address"
          type="email"
          required
          autoComplete="email"
          placeholder="you@example.com"
          aria-invalid={state.kind === "error" && !state.offline ? true : undefined}
          aria-describedby="waitlist-note"
          className="min-w-0 flex-1 rounded-md border-[1.5px] border-dashed border-ink/30 bg-white/80 px-4 py-3 text-base outline-none autofill:shadow-[inset_0_0_0_100px_#fff] sm:text-[17px] transition placeholder:text-ink/40 focus:border-campfire focus:bg-white"
        />
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="ticket shrink-0 bg-campfire px-7 py-3 font-display text-lg font-bold text-night transition hover:bg-[#ff9d3d] disabled:opacity-70"
        >
          {state.kind === "sending" ? "Joining…" : "Join the waitlist"}
        </button>
      </div>
      <p id="waitlist-note" aria-live="polite" className="mt-3 font-hand text-xl text-muted">
        {state.kind === "error" ? (
          <span className="text-[#d13913]">
            {state.message}{" "}
            {state.offline && (
              <a href={mailto} className="underline decoration-dotted underline-offset-4">
                Email me instead
              </a>
            )}
          </span>
        ) : (
          "one email when the shop opens, that's all"
        )}
      </p>
    </form>
  );
}

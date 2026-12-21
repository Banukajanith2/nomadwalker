"use client";

/**
 * The bag: a side drawer with the items (quantity, remove), the delivery trail
 * (how far to free delivery), totals, and checkout.
 *
 * Checkout, for now, collects delivery details and opens an email with the whole
 * order (there is no payment provider yet). To switch to a real checkout later,
 * replace `sendOrder` with a call to the provider (e.g. a Shopify or Stripe
 * checkout built from the bag lines).
 */
import { useState } from "react";
import { bag, lkr, MAX_QTY, ui, useBag, useMoney, useUi } from "@/components/store/cartStore";
import { CurrencySwitch } from "@/components/store/CurrencySwitch";
import { MerchArt } from "@/components/store/MerchArt";
import { CloseButton, Modal } from "@/components/store/Modal";
import { site } from "@/config/site";
import { store } from "@/data/products";

type Step = "bag" | "details" | "sent";

export function BagDrawer({ stills }: { stills: string[] }) {
  const { open } = useUi();
  const items = useBag();
  const { fmt, showingUsd, rate } = useMoney();
  const [step, setStep] = useState<Step>("bag");

  const count = items.reduce((n, i) => n + i.qty, 0);
  const subtotal = items.reduce((n, i) => n + i.qty * i.priceLKR, 0);
  const { flatLKR, freeOverLKR } = store.shipping;
  const delivery = subtotal === 0 || subtotal >= freeOverLKR ? 0 : flatLKR;
  const total = subtotal + delivery;
  const toFree = Math.max(0, freeOverLKR - subtotal);
  const progress = Math.min(1, subtotal / freeOverLKR);

  const close = () => {
    ui.closeBag();
    if (step === "sent") setStep("bag");
  };

  const sendOrder = (form: FormData) => {
    const f = (k: string) => String(form.get(k) ?? "").trim();
    const lines = items.map(
      (i) =>
        `• ${i.qty} × ${i.name}${[i.colour?.name, i.size, ...(i.options ?? [])].filter(Boolean).length ? ` (${[i.colour?.name, i.size, ...(i.options ?? [])].filter(Boolean).join(", ")})` : ""}: ${lkr(i.qty * i.priceLKR)}`,
    );
    const body = [
      "Hi! I'd like to order from the Trail Shop:",
      "",
      ...lines,
      "",
      `Subtotal: ${lkr(subtotal)}`,
      `Delivery: ${delivery ? lkr(delivery) : "free"}`,
      `Total: ${lkr(total)}${rate ? ` (about $${(total / rate).toFixed(2)})` : ""}`,
      "",
      "Deliver to:",
      f("name"),
      f("phone"),
      f("address"),
      f("city"),
      ...(f("note") ? ["", `Note: ${f("note")}`] : []),
    ].join("\n");
    window.location.assign(`mailto:${site.email}?subject=${encodeURIComponent(`Trail Shop order from ${f("name")}`)}&body=${encodeURIComponent(body)}`);
    setStep("sent");
  };

  return (
    <Modal open={open} onClose={close} label="Your bag" className="store-drawer">
      <div className="paper flex h-full flex-col">
        <header className="flex items-center gap-3 border-b-2 border-dashed border-ink/15 px-5 py-4">
          {step === "details" && (
            <button type="button" onClick={() => setStep("bag")} aria-label="Back to the bag" className="grid size-9 place-items-center rounded-full text-xl transition hover:bg-sand">
              ←
            </button>
          )}
          <div className="flex-1">
            <p className="font-hand text-xl leading-none text-campfire-deep">{step === "details" ? "Almost there" : "Packed so far"}</p>
            <h2 className="font-display text-2xl font-extrabold">
              {step === "details" ? "Delivery details" : "Your bag"}
              {step === "bag" && count > 0 && <span className="ml-2 text-base font-bold text-muted">({count})</span>}
            </h2>
          </div>
          <CloseButton onClick={close} />
        </header>

        {step === "sent" ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <p className="font-hand text-4xl text-campfire-deep">Thank you!</p>
            <p className="mt-3 leading-relaxed text-ink/80">
              Your email app should have opened with the order. Once you send it, I&apos;ll reply to confirm the total and how to pay.
            </p>
            <div className="mt-7 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  bag.clear();
                  close();
                }}
                className="ticket bg-campfire px-7 py-3 font-display font-bold text-night transition hover:bg-[#ff9d3d]"
              >
                Sent it, empty my bag
              </button>
              <button type="button" onClick={() => setStep("details")} className="font-bold text-ocean-deep underline decoration-dotted underline-offset-4">
                The email didn&apos;t open
              </button>
            </div>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- decorative */}
            <img src="/items/tent.webp" alt="" className="w-36 opacity-80" />
            <p className="mt-5 font-hand text-3xl text-ink/80">Nothing packed yet</p>
            <p className="mt-1 text-muted">Pick something from the line and it&apos;ll wait here.</p>
            <button type="button" onClick={close} className="ticket mt-6 bg-campfire px-7 py-3 font-display font-bold text-night transition hover:bg-[#ff9d3d]">
              Keep browsing
            </button>
          </div>
        ) : step === "bag" ? (
          <>
            <ul className="diary-scroll flex-1 divide-y-2 divide-dashed divide-ink/10 overflow-y-auto px-5">
              {items.map((i) => (
                <li key={i.key} className="flex gap-4 py-4">
                  <div className="size-20 shrink-0 rounded-md bg-[#eef3ee]">
                    <MerchArt kind={i.kind} colour={i.colour?.hex} stills={stills} className="size-full p-1.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-display font-extrabold leading-tight">{i.name}</p>
                      <p className="shrink-0 font-display font-bold">{fmt(i.qty * i.priceLKR)}</p>
                    </div>
                    <p className="mt-0.5 text-sm text-muted">{[i.colour?.name, i.size && `Size ${i.size}`, ...(i.options ?? [])].filter(Boolean).join(" · ")}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-center rounded-full border-[1.5px] border-ink/15" role="group" aria-label={`Quantity of ${i.name}`}>
                        <button type="button" aria-label="One less" onClick={() => bag.setQty(i.key, i.qty - 1)} className="grid size-8 place-items-center rounded-full font-bold hover:bg-sand">
                          −
                        </button>
                        <span className="w-6 text-center text-sm font-extrabold">{i.qty}</span>
                        <button type="button" aria-label="One more" disabled={i.qty >= MAX_QTY} onClick={() => bag.setQty(i.key, i.qty + 1)} className="grid size-8 place-items-center rounded-full font-bold hover:bg-sand disabled:opacity-30">
                          +
                        </button>
                      </div>
                      <button type="button" onClick={() => bag.remove(i.key)} className="text-sm font-bold text-ink/50 underline decoration-dotted underline-offset-4 hover:text-[#d13913]">
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <footer className="border-t-2 border-dashed border-ink/15 px-5 pb-5 pt-4">
              {/* the trail to free delivery */}
              <div className="mb-4">
                <p className="font-hand text-xl text-ink/80">{toFree > 0 ? `${fmt(toFree)} more for free delivery` : "Free delivery, nice!"}</p>
                <div className="relative mt-2 h-5">
                  <div className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-ink/20" />
                  <div className="absolute left-0 top-1/2 border-t-[3px] border-campfire transition-[width] duration-500" style={{ width: `${progress * 100}%` }} />
                  <span className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-campfire shadow transition-[left] duration-500" style={{ left: `${progress * 100}%` }} />
                  {/* eslint-disable-next-line @next/next/no-img-element -- decorative */}
                  <img src="/items/tent.webp" alt="" className="absolute -right-2 top-1/2 w-14 -translate-y-[62%]" />
                </div>
              </div>
              <dl className="space-y-1 text-[15px]">
                <div className="flex justify-between">
                  <dt className="text-muted">Subtotal</dt>
                  <dd className="font-bold">{fmt(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-muted">Delivery in Sri Lanka</dt>
                  <dd className="font-bold">{delivery ? fmt(delivery) : "Free"}</dd>
                </div>
                <div className="flex justify-between border-t border-ink/10 pt-2 font-display text-xl font-extrabold">
                  <dt>Total</dt>
                  <dd>{fmt(total)}</dd>
                </div>
              </dl>
              {showingUsd && <p className="mt-1 text-right text-xs text-muted">≈ at today&apos;s rate · charged as {lkr(total)}</p>}
              <div className="mt-4 flex items-center justify-between gap-3">
                <CurrencySwitch note={false} />
                <button type="button" onClick={() => setStep("details")} className="ticket bg-campfire px-7 py-3 font-display font-bold text-night transition hover:bg-[#ff9d3d]">
                  Checkout
                </button>
              </div>
            </footer>
          </>
        ) : (
          <form
            className="diary-scroll flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-5"
            onSubmit={(e) => {
              e.preventDefault();
              sendOrder(new FormData(e.currentTarget));
            }}
          >
            <Field name="name" label="Your name" autoComplete="name" required />
            <Field name="phone" label="Phone" type="tel" autoComplete="tel" required />
            <Field name="address" label="Address" autoComplete="street-address" textarea required />
            <Field name="city" label="Town / city" autoComplete="address-level2" required />
            <Field name="note" label="Anything else? (optional)" textarea />
            <div className="mt-auto rounded-md bg-sand/60 p-4 text-sm leading-relaxed text-ink/80">
              <p className="flex justify-between font-display text-lg font-extrabold text-ink">
                <span>Total</span>
                <span>{lkr(total)}</span>
              </p>
              This opens an email with your order. I&apos;ll reply to confirm everything and how to pay. Nothing is charged here.
            </div>
            <button type="submit" className="ticket bg-campfire px-7 py-3.5 font-display text-lg font-bold text-night transition hover:bg-[#ff9d3d]">
              Send my order
            </button>
          </form>
        )}
      </div>
    </Modal>
  );
}

function Field({ name, label, textarea, ...rest }: { name: string; label: string; textarea?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  const cls =
    "mt-1 w-full rounded-md border-[1.5px] border-dashed border-ink/25 bg-white/70 px-3.5 py-2.5 outline-none transition focus:border-campfire focus:bg-white";
  return (
    <label className="block text-sm font-extrabold text-ink/75">
      {label}
      {textarea ? (
        <textarea name={name} rows={2} required={rest.required} autoComplete={rest.autoComplete} className={`${cls} resize-none font-normal`} />
      ) : (
        <input name={name} {...rest} className={`${cls} font-normal`} />
      )}
    </label>
  );
}

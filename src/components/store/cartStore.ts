"use client";

/**
 * The shopping bag, kept in the visitor's browser (localStorage), plus the
 * store's little bits of UI state (bag drawer open, "added" toast, quick view).
 *
 * Plain modules with useSyncExternalStore: no provider needed, every component
 * on the page sees the same bag, and other tabs stay in step (storage event).
 * The server always renders an empty bag, so there is no hydration mismatch.
 */
import { useSyncExternalStore } from "react";
import type { CartItem } from "@/lib/types";

const KEY = "nw-bag-v1";
const EMPTY: CartItem[] = [];

let items: CartItem[] | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());

function read(): CartItem[] {
  if (items) return items;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    items = Array.isArray(parsed) ? parsed : [];
  } catch {
    items = [];
  }
  return items!;
}

function write(next: CartItem[]) {
  items = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode or full: the bag still works for this visit */
  }
  emit();
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      items = null;
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export const MAX_QTY = 10;

export function lineKey(slug: string, colour?: string, size?: string, options?: string[]) {
  return [slug, colour ?? "", size ?? "", ...(options ?? [])].join("|");
}

export const bag = {
  add(item: Omit<CartItem, "key" | "qty">, qty = 1) {
    const key = lineKey(item.slug, item.colour?.name, item.size, item.options);
    const cur = read();
    const found = cur.find((i) => i.key === key);
    write(
      found
        ? cur.map((i) => (i.key === key ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
        : [...cur, { ...item, key, qty: Math.min(MAX_QTY, qty) }],
    );
    ui.toast(`${item.name} added to your bag`);
  },
  setQty(key: string, qty: number) {
    if (qty < 1) return bag.remove(key);
    write(read().map((i) => (i.key === key ? { ...i, qty: Math.min(MAX_QTY, qty) } : i)));
  },
  remove(key: string) {
    write(read().filter((i) => i.key !== key));
  },
  clear() {
    write([]);
  },
};

export function useBag() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/* ---------------- UI state ---------------- */

interface UiState {
  open: boolean;
  toast: { id: number; text: string } | null;
  /** Slug of the product shown in the quick view, or null. */
  quick: string | null;
}

let ui_: UiState = { open: false, toast: null, quick: null };
const uiListeners = new Set<() => void>();
const setUi = (patch: Partial<UiState>) => {
  ui_ = { ...ui_, ...patch };
  uiListeners.forEach((l) => l());
};
const SERVER_UI: UiState = { open: false, toast: null, quick: null };
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export const ui = {
  openBag: () => setUi({ open: true, quick: null }),
  closeBag: () => setUi({ open: false }),
  quickView: (slug: string | null) => setUi({ quick: slug }),
  toast(text: string) {
    clearTimeout(toastTimer);
    setUi({ toast: { id: Date.now(), text } });
    toastTimer = setTimeout(() => setUi({ toast: null }), 3200);
  },
};

export function useUi() {
  return useSyncExternalStore(
    (l) => {
      uiListeners.add(l);
      return () => uiListeners.delete(l);
    },
    () => ui_,
    () => SERVER_UI,
  );
}

/** Sri Lankan rupees, written the way local shops do: "Rs. 3,900". */
export const lkr = (n: number) => `Rs. ${new Intl.NumberFormat("en-LK").format(n)}`;

/* ---------------- Currency (LKR or USD) ----------------
   Prices are set in rupees. USD is shown converted with today's rate from
   /api/rate (one fetch per visit); orders are still totalled in rupees. */

export type Currency = "LKR" | "USD";
interface MoneyState {
  currency: Currency;
  rate: number | null; // rupees per US dollar
  updated: string;
}
const CUR_KEY = "nw-currency";
const SERVER_MONEY: MoneyState = { currency: "LKR", rate: null, updated: "" };
let money_: MoneyState | null = null;
const moneyListeners = new Set<() => void>();
let rateAsked = false;

function readMoney(): MoneyState {
  if (money_) return money_;
  let currency: Currency = "LKR";
  try {
    if (localStorage.getItem(CUR_KEY) === "USD") currency = "USD";
  } catch {}
  money_ = { currency, rate: null, updated: "" };
  return money_;
}
function setMoney(patch: Partial<MoneyState>) {
  money_ = { ...readMoney(), ...patch };
  moneyListeners.forEach((l) => l());
}
function askRate() {
  if (rateAsked) return;
  rateAsked = true;
  fetch("/api/rate")
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then((d: { lkrPerUsd: number; updated: string }) => setMoney({ rate: d.lkrPerUsd, updated: d.updated }))
    .catch(() => setMoney({ currency: "LKR" }));
}

export function setCurrency(c: Currency) {
  try {
    localStorage.setItem(CUR_KEY, c);
  } catch {}
  setMoney({ currency: c });
  if (c === "USD") askRate();
}

const usdFmt = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** The chosen currency, today's rate, and a price formatter for rupee amounts. */
export function useMoney() {
  const m = useSyncExternalStore(
    (l) => {
      moneyListeners.add(l);
      if (readMoney().currency === "USD") askRate();
      return () => moneyListeners.delete(l);
    },
    readMoney,
    () => SERVER_MONEY,
  );
  const usd = m.currency === "USD" && m.rate != null;
  return {
    ...m,
    /** Formats a rupee amount in the chosen currency (rupees until the rate arrives). */
    fmt: (rupees: number) => (usd ? usdFmt.format(rupees / m.rate!) : lkr(rupees)),
    showingUsd: usd,
  };
}

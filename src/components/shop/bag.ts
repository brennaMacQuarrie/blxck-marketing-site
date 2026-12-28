"use client";

import { useSyncExternalStore } from "react";

/** The shopper's bag, kept in their browser: Printful variant id → quantity. */
export type Bag = Record<number, number>;

export const MAX_QTY = 10;
const KEY = "blxck-bag";
const empty: Bag = {};
const listeners = new Set<() => void>();
let current: Bag | null = null;

function load(): Bag {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    if (!saved || typeof saved !== "object") return empty;
    return Object.fromEntries(
      Object.entries(saved).filter(([id, q]) => Number(id) > 0 && Number.isInteger(q) && q > 0 && q <= MAX_QTY),
    );
  } catch {
    return empty;
  }
}

const read = () => (current ??= load());

function subscribe(fn: () => void) {
  // Keep other open tabs in step.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    current = null;
    fn();
  };
  listeners.add(fn);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(fn);
    window.removeEventListener("storage", onStorage);
  };
}

export const useBag = () => useSyncExternalStore(subscribe, read, () => empty);

function save(next: Bag) {
  current = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Private browsing: the bag still works until the page closes.
  }
  listeners.forEach((fn) => fn());
}

export function setQty(id: number, qty: number) {
  const next = { ...read() };
  if (qty <= 0) delete next[id];
  else next[id] = Math.min(qty, MAX_QTY);
  save(next);
}

export const clearBag = () => save({});

export const addOne = (id: number) => setQty(id, (read()[id] ?? 0) + 1);

export const money = (cents: number) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency: "CAD" }).format(cents / 100);

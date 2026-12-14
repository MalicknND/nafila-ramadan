"use client";

import { useSyncExternalStore } from "react";

export interface Bookmark {
  /** Page du mushaf (1–604) */
  p: number;
  sura: string;
  juz: number;
  at: number;
}

const KEY = "nafila-bookmarks";
const EMPTY: Bookmark[] = [];
const listeners = new Set<() => void>();

let cachedRaw: string | null = null;
let cachedValue: Bookmark[] = EMPTY;

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function getSnapshot(): Bookmark[] {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return EMPTY;
  }
  if (raw === cachedRaw) return cachedValue;
  cachedRaw = raw;
  try {
    const parsed = raw ? (JSON.parse(raw) as Bookmark[]) : EMPTY;
    cachedValue = Array.isArray(parsed)
      ? parsed.filter((b) => Number.isInteger(b?.p) && b.p >= 1 && b.p <= 604)
      : EMPTY;
  } catch {
    cachedValue = EMPTY;
  }
  return cachedValue;
}

function write(list: Bookmark[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
  listeners.forEach((cb) => cb());
}

/** Marque-pages du Coran (stockés localement, triés du plus récent au plus ancien). */
export function useBookmarks() {
  const list = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY);
  return {
    list,
    has: (p: number) => list.some((b) => b.p === p),
    toggle: (b: Omit<Bookmark, "at">) => {
      if (list.some((x) => x.p === b.p)) write(list.filter((x) => x.p !== b.p));
      else write([{ ...b, at: Date.now() }, ...list]);
    },
    remove: (p: number) => write(list.filter((x) => x.p !== p)),
  };
}

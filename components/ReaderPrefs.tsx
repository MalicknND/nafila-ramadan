"use client";

import { useSyncExternalStore } from "react";

/** Tailles de lecture du texte arabe (rem) */
export const READER_SIZES = [0.95, 1.1, 1.3, 1.55, 1.9, 2.3, 2.8, 3.4] as const;
const KEY = "nafila-reader-size";
const DEFAULT_LEVEL = 1;

const listeners = new Set<() => void>();

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

function getSnapshot(): number {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return DEFAULT_LEVEL;
    const s = Number(raw);
    return Number.isInteger(s) && s >= 0 && s < READER_SIZES.length ? s : DEFAULT_LEVEL;
  } catch {
    return DEFAULT_LEVEL;
  }
}

function setLevel(l: number) {
  try {
    localStorage.setItem(KEY, String(l));
  } catch {}
  listeners.forEach((cb) => cb());
}

/** Taille du texte arabe, persistée et partagée entre tous les composants. */
export function useReaderPrefs() {
  const level = useSyncExternalStore(subscribe, getSnapshot, () => DEFAULT_LEVEL);
  return {
    level,
    rem: READER_SIZES[level],
    inc: () => setLevel(Math.min(READER_SIZES.length - 1, level + 1)),
    dec: () => setLevel(Math.max(0, level - 1)),
    canInc: level < READER_SIZES.length - 1,
    canDec: level > 0,
  };
}

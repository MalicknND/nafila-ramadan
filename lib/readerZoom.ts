"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "nafila-reader-zoom";
export const ZOOM_FACTORS = [1, 1.3, 1.65, 2.05];
export const MAX_ZOOM = ZOOM_FACTORS.length - 1;

const listeners = new Set<() => void>();

function read(): number {
  try {
    const v = Number(localStorage.getItem(KEY));
    return Number.isInteger(v) && v >= 0 && v <= MAX_ZOOM ? v : 0;
  } catch {
    return 0;
  }
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

/** Niveau de zoom du lecteur (0 = page entière), mémorisé dans le navigateur. */
export function useReaderZoom() {
  const zoom = useSyncExternalStore(subscribe, read, () => 0);
  const setZoom = useCallback((z: number) => {
    const v = Math.max(0, Math.min(MAX_ZOOM, z));
    try {
      localStorage.setItem(KEY, String(v));
    } catch {}
    listeners.forEach((l) => l());
  }, []);
  return { zoom, setZoom };
}

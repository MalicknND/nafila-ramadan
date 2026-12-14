"use client";

import { useEffect, useState } from "react";

export interface Ayah {
  n: number;
  /** Texte en riwayat Warsh (le glyphe de fin de verset est inclus) */
  t: string;
  /** Page du mushaf */
  p: string;
}

export interface SuraData {
  n: number;
  ar: string;
  en: string;
  ayahs: Ayah[];
}

const cache = new Map<number, Promise<SuraData>>();

/** Charge une sourate (fichier statique /quran/<n>.json) avec cache mémoire. */
export function loadSura(n: number): Promise<SuraData> {
  let p = cache.get(n);
  if (!p) {
    p = fetch(`/quran/${n}.json`).then((r) => {
      if (!r.ok) throw new Error(`Sourate ${n}: HTTP ${r.status}`);
      return r.json() as Promise<SuraData>;
    });
    p.catch(() => cache.delete(n));
    cache.set(n, p);
  }
  return p;
}

export function useSura(n: number | null) {
  const [state, setState] = useState<{
    n: number | null;
    data: SuraData | null;
    error: boolean;
  }>({ n: null, data: null, error: false });

  useEffect(() => {
    if (n == null) return;
    let alive = true;
    loadSura(n)
      .then((data) => alive && setState({ n, data, error: false }))
      .catch(() => alive && setState({ n, data: null, error: true }));
    return () => {
      alive = false;
    };
  }, [n]);

  const ready = state.n === n;
  return {
    data: ready ? state.data : null,
    error: ready && state.error,
    loading: n != null && !ready,
  };
}

"use client";

import { cn } from "@/lib/utils";
import { useReaderPrefs } from "@/components/ReaderPrefs";
import type { Ayah } from "@/lib/quran";

export const BASMALA = "بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ";

interface WarshTextProps {
  ayahs: Ayah[];
  basmala?: boolean;
  className?: string;
  lineHeight?: number | string;
  /** Taille du texte (par défaut : réglage du lecteur). « 1em » hérite du parent. */
  fontSize?: string;
}

/** Texte coranique en riwayat Warsh (police KFGQPC Uthmanic Warsh). */
export default function WarshText({ ayahs, basmala = false, className, lineHeight = 2.2, fontSize }: WarshTextProps) {
  const { rem } = useReaderPrefs();
  return (
    <div
      dir="rtl"
      lang="ar"
      className={cn("font-warsh text-center text-foreground", className)}
      style={{ fontSize: fontSize ?? `${rem}rem`, lineHeight }}
    >
      {basmala && <p className="mb-1 text-primary">{BASMALA}</p>}
      <p>
        {ayahs.map((a) => (
          <span key={a.n}>{a.t} </span>
        ))}
      </p>
    </div>
  );
}

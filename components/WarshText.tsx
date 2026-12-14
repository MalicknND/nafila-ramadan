"use client";

import { cn } from "@/lib/utils";
import { useReaderPrefs } from "@/components/ReaderPrefs";
import type { Ayah } from "@/lib/quran";

export const BASMALA = "بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ";

interface WarshTextProps {
  ayahs: Ayah[];
  basmala?: boolean;
  className?: string;
}

/** Texte coranique en riwayat Warsh (police KFGQPC Uthmanic Warsh). */
export default function WarshText({ ayahs, basmala = false, className }: WarshTextProps) {
  const { rem } = useReaderPrefs();
  return (
    <div
      dir="rtl"
      lang="ar"
      className={cn("font-warsh text-center text-foreground", className)}
      style={{ fontSize: `${rem}rem`, lineHeight: 2.2 }}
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

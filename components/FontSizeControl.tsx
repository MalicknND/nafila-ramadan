"use client";

import { Minus, Plus } from "lucide-react";
import { useReaderPrefs } from "@/components/ReaderPrefs";

export default function FontSizeControl() {
  const { dec, inc, canDec, canInc } = useReaderPrefs();
  const btn =
    "flex h-8 w-8 items-center justify-center rounded-full text-foreground transition-colors hover:bg-primary/10 disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div
      className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-1 py-0.5"
      role="group"
      aria-label="Taille du texte arabe"
    >
      <button type="button" onClick={dec} disabled={!canDec} className={btn} aria-label="Réduire le texte">
        <Minus className="h-4 w-4" />
      </button>
      <span className="font-warsh select-none px-1 text-lg leading-none text-primary" aria-hidden>
        ع
      </span>
      <button type="button" onClick={inc} disabled={!canInc} className={btn} aria-label="Agrandir le texte">
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

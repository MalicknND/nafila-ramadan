"use client";

import { useState } from "react";
import Link from "next/link";
import { BookOpen, ChevronDown, ExternalLink } from "lucide-react";
import WarshText from "@/components/WarshText";
import FontSizeControl from "@/components/FontSizeControl";
import { useSura } from "@/lib/quran";
import type { Language, Surah } from "@/types";

function SurahText({ surah }: { surah: Surah }) {
  const { data, error, loading } = useSura(surah.sura);

  if (loading) {
    return <div className="h-24 animate-pulse rounded-lg bg-secondary/60" aria-busy="true" />;
  }
  if (error || !data) {
    return (
      <p className="py-4 text-center text-sm text-muted-foreground">
        Impossible de charger le texte. Vérifiez votre connexion.
      </p>
    );
  }
  const ayahs = surah.ayah ? data.ayahs.filter((a) => a.n >= surah.ayah! && a.n <= (surah.ayahEnd ?? surah.ayah!)) : data.ayahs;
  const pageOfText = parseInt((surah.ayah ? ayahs[0] : data.ayahs[0])?.p ?? "1", 10) || 1;

  return (
    <div>
      <WarshText ayahs={ayahs} basmala={!surah.ayah} className="py-2" />
      <div className="mt-2 flex justify-center">
        <Link
          href={`/coran/page/${pageOfText}`}
          className="inline-flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-primary"
        >
          <ExternalLink className="h-3 w-3" />
          {surah.ayah ? "Ouvrir la page dans le Coran" : "Lire la sourate dans le Coran"}
        </Link>
      </div>
    </div>
  );
}

interface SurahListProps {
  surahs: Surah[];
  lang: Language;
}

export default function SurahList({ surahs, lang }: SurahListProps) {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const allOpen = open.size === surahs.length;

  const toggle = (i: number) =>
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen(allOpen ? new Set() : new Set(surahs.map((_, i) => i)))}
          className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
        >
          <BookOpen className="h-3.5 w-3.5" />
          {allOpen ? "Tout replier" : "Lire le texte (Warsh)"}
        </button>
        {open.size > 0 && <FontSizeControl />}
      </div>

      <ul className="space-y-2">
        {surahs.map((surah, i) => {
          const isOpen = open.has(i);
          return (
            <li key={i} className="overflow-hidden rounded-xl border border-border bg-secondary/40">
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-expanded={isOpen}
                className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-secondary/70"
              >
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                />
                <span className="min-w-0 flex-1 font-medium text-foreground">
                  {lang === "wo" ? surah.nameWolof : surah.name}
                </span>
                <span className="flex h-8 min-w-[50px] items-center justify-center rounded-md bg-primary/10 px-3 text-sm font-semibold text-primary">
                  ×{surah.count}
                </span>
              </button>
              {isOpen && (
                <div className="border-t border-border bg-card px-3 pb-3 pt-2">
                  <SurahText surah={surah} />
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

"use client";

import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import type { NafilaNight } from "@/types";

interface TodayNafilaProps {
  night: NafilaNight;
  completed: boolean;
}

export default function TodayNafila({ night, completed }: TodayNafilaProps) {
  const names = Array.from(
    new Set(night.surahs.map((s) => s.name.replace(/\s*\(.*\)/, "")))
  );

  return (
    <Link
      href={`/nuit/${night.night}`}
      className="group relative block overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-xl transition-transform hover:-translate-y-0.5 sm:p-8"
    >
      <div className="bg-star-pattern pointer-events-none absolute inset-0 opacity-20" aria-hidden />
      <div className="relative flex items-center justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] opacity-80">Nafila de ce soir</p>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="font-amiri text-6xl font-bold leading-none">{night.night}</span>
            <span className="text-lg opacity-80">e nuit</span>
          </div>
          <p className="mt-3 text-sm opacity-90">
            {night.rakaat} Rakaat · {names.join(", ")}
          </p>
        </div>
        <div className="flex shrink-0 flex-col items-end gap-3">
          {completed && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary-foreground/20 px-3 py-1 text-xs font-semibold">
              <Check className="h-3.5 w-3.5" /> Terminée
            </span>
          )}
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary-foreground text-primary transition-transform group-hover:translate-x-1">
            <ArrowRight className="h-5 w-5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

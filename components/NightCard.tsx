"use client";

import Link from "next/link";
import { Check, Sparkles } from "lucide-react";
import type { NafilaNight } from "@/types";

interface NightCardProps {
  night: NafilaNight;
  isCompleted: boolean;
  isLaylatulQadr?: boolean;
  isTonight?: boolean;
  onToggle: (night: number) => void;
}

export default function NightCard({
  night,
  isCompleted,
  isLaylatulQadr,
  isTonight,
  onToggle,
}: NightCardProps) {
  const names = night.surahs
    .filter((s) => s.name !== "Al-Fatiha")
    .map((s) => s.name.replace(/\s*\(.*\)/, ""));
  const preview = Array.from(new Set(names)).slice(0, 3);

  return (
    <div
      className={`animate-fade-up group relative overflow-hidden rounded-2xl border bg-card p-4 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md ${
        isTonight
          ? "border-primary ring-2 ring-primary/30"
          : isLaylatulQadr
            ? "border-accent/70 ring-1 ring-accent/30"
            : "border-border hover:border-primary/40"
      } ${isCompleted ? "opacity-80" : ""}`}
      style={{ animationDelay: `${Math.min(night.night, 12) * 25}ms` }}
    >
      {/* Lien étendu à toute la carte */}
      <Link
        href={`/nuit/${night.night}`}
        prefetch={false}
        className="absolute inset-0 z-0 rounded-2xl focus-visible:outline-2 focus-visible:outline-ring"
        aria-label={`Nuit ${night.night} : ${night.titleFrench}`}
      />

      <div className="pointer-events-none relative z-10 flex items-start justify-between gap-2">
        <div className="flex items-baseline gap-1.5">
          <span className="font-amiri text-4xl font-bold leading-none text-primary">{night.night}</span>
          <span className="text-xs uppercase tracking-wide text-muted-foreground">Nuit</span>
        </div>
        <button
          type="button"
          onClick={() => onToggle(night.night)}
          aria-pressed={isCompleted}
          aria-label={isCompleted ? `Nuit ${night.night} terminée, annuler` : `Marquer la nuit ${night.night} comme terminée`}
          className={`pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border-2 transition-all ${
            isCompleted
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border text-transparent hover:border-primary hover:text-primary/50"
          }`}
        >
          <Check className="h-4 w-4" />
        </button>
      </div>

      <div className="pointer-events-none relative z-10 mt-3 flex flex-wrap items-center gap-1.5">
        <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
          {night.rakaat} Rakaat
        </span>
        {isTonight && (
          <span className="rounded-md bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">
            Ce soir
          </span>
        )}
        {isLaylatulQadr && (
          <span className="inline-flex items-center gap-1 rounded-md bg-accent/25 px-2 py-0.5 text-xs font-medium text-accent-foreground">
            <Sparkles className="h-3 w-3" />
            Laylatul Qadr
          </span>
        )}
      </div>

      <p className="pointer-events-none relative z-10 mt-3 line-clamp-1 text-sm text-muted-foreground">
        {preview.join(" · ")}
        {names.length > preview.length ? " …" : ""}
      </p>
    </div>
  );
}

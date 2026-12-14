"use client";

interface ProgressBarProps {
  completed: number;
  total: number;
}

/** Anneau de progression (nuits terminées / total) */
export default function ProgressBar({ completed, total }: ProgressBarProps) {
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;
  const r = 34;
  const c = 2 * Math.PI * r;

  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
      <div
        className="relative h-20 w-20 shrink-0"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={completed}
        aria-label="Progression des nuits"
      >
        <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
          <circle cx="40" cy="40" r={r} fill="none" strokeWidth="7" className="stroke-secondary" />
          <circle
            cx="40"
            cy="40"
            r={r}
            fill="none"
            strokeWidth="7"
            strokeLinecap="round"
            className="stroke-primary transition-all duration-700 ease-out"
            strokeDasharray={c}
            strokeDashoffset={c * (1 - pct / 100)}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-sm font-bold text-foreground">
          {pct}%
        </span>
      </div>
      <div className="min-w-0">
        <p className="text-sm font-medium text-muted-foreground">Ma progression</p>
        <p className="font-amiri text-2xl font-bold text-foreground">
          {completed} <span className="text-base font-normal text-muted-foreground">/ {total} nuits</span>
        </p>
        <p className="text-xs text-muted-foreground">
          {completed === total
            ? "Machallah, toutes les nuits sont accomplies !"
            : "Cochez une nuit directement depuis la liste."}
        </p>
      </div>
    </div>
  );
}

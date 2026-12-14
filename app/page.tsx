"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen, CalendarPlus, Sparkles } from "lucide-react";
import { useCompletedNights, useRamadanStart } from "@/components/Providers";
import { nafilaData } from "@/data/ramadan";
import Header from "@/components/Header";
import ProgressBar from "@/components/ProgressBar";
import NightCard from "@/components/NightCard";
import TodayNafila from "@/components/TodayNafila";
import RamadanDateDialog from "@/components/RamadanDateDialog";

type Filter = "all" | "todo" | "done";

export default function HomePage() {
  const { isCompleted, toggle, count } = useCompletedNights();
  const { ready, isSet, currentNight, hasStarted, daysUntilFirstNight, laylatulQadrNight } =
    useRamadanStart();
  const [filter, setFilter] = useState<Filter>("all");
  const [showDate, setShowDate] = useState(false);

  const todayNight = isSet && hasStarted ? nafilaData.find((n) => n.night === currentNight) : null;
  const tonight = todayNight?.night ?? null;
  const nextTodo = nafilaData.find((n) => !isCompleted(n.night));

  const visible = useMemo(
    () =>
      nafilaData.filter((n) =>
        filter === "all" ? true : filter === "done" ? isCompleted(n.night) : !isCompleted(n.night)
      ),
    [filter, isCompleted]
  );

  const filters: { id: Filter; label: string; n: number }[] = [
    { id: "all", label: "Toutes", n: 30 },
    { id: "todo", label: "À faire", n: 30 - count },
    { id: "done", label: "Terminées", n: count },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-border/60">
        <Image
          src="/hero.jpeg"
          alt=""
          fill
          sizes="100vw"
          priority
          className="object-cover opacity-15 dark:opacity-10"
        />
        <div className="bg-star-pattern pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" aria-hidden />
        <div className="container relative mx-auto max-w-[1400px] px-4 pb-14 pt-10 text-center sm:pt-14">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-primary">Khuratul Ayni</p>
          <h1 className="font-amiri text-5xl font-bold text-foreground md:text-6xl">Nafila du Ramadan</h1>
          <p className="mx-auto mt-4 max-w-lg text-balance text-muted-foreground">
            Les 30 Nafila extraits du livre de Serigne Souhaibou Mbacké, compilés par Serigne Ibra Ndoye.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {nextTodo && (
              <Link
                href={`/nuit/${todayNight ? todayNight.night : nextTodo.night}`}
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-md transition-transform hover:-translate-y-0.5"
              >
                {todayNight ? "Commencer la Nafila de ce soir" : `Commencer la nuit ${nextTodo.night}`}
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
            <Link
              href="/coran"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-card/80 px-5 py-2.5 text-sm font-semibold text-foreground backdrop-blur transition-colors hover:bg-card"
            >
              <BookOpen className="h-4 w-4" />
              Lire le Coran (Warsh)
            </Link>
          </div>
        </div>
      </section>

      <main className="container relative z-10 mx-auto -mt-6 max-w-[1400px] px-4 pb-16">
        {/* Bandeau principal : ce soir / compte à rebours / définir la date */}
        {ready && (
          <section className="mx-auto mb-6 max-w-3xl">
            {todayNight ? (
              <TodayNafila night={todayNight} completed={isCompleted(todayNight.night)} />
            ) : isSet && !hasStarted && daysUntilFirstNight > 0 ? (
              <div className="rounded-3xl border border-primary/30 bg-card p-6 text-center shadow-sm">
                <p className="font-amiri text-3xl font-bold text-primary">
                  {daysUntilFirstNight} {daysUntilFirstNight === 1 ? "jour" : "jours"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">avant la première nuit de Nafila</p>
              </div>
            ) : !isSet ? (
              <button
                type="button"
                onClick={() => setShowDate(true)}
                className="flex w-full items-center gap-4 rounded-3xl border border-dashed border-primary/40 bg-card/80 p-5 text-left shadow-sm transition-colors hover:bg-card"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <CalendarPlus className="h-6 w-6" />
                </span>
                <span className="min-w-0">
                  <span className="block font-semibold text-foreground">Définir le début du Ramadan</span>
                  <span className="block text-sm text-muted-foreground">
                    Pour afficher automatiquement la Nafila de ce soir et la nuit du Destin.
                  </span>
                </span>
              </button>
            ) : null}
          </section>
        )}

        {/* Progression + Laylatul Qadr */}
        <section className="mx-auto mb-10 grid max-w-3xl gap-4 sm:grid-cols-2">
          <ProgressBar completed={count} total={30} />
          <div className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-accent/20 text-accent-foreground">
              <Sparkles className="h-6 w-6" />
            </span>
            <div className="min-w-0 text-sm">
              <p className="font-medium text-muted-foreground">Nuit du Destin</p>
              {laylatulQadrNight ? (
                <>
                  <p className="font-amiri text-2xl font-bold text-foreground">Nuit {laylatulQadrNight}</p>
                  <p className="text-xs text-muted-foreground">Calendrier de Khadim Rassoul (Cheikh Ahmadou Bamba)</p>
                </>
              ) : (
                <p className="text-muted-foreground">Définissez la date du Ramadan pour la connaître.</p>
              )}
            </div>
          </div>
        </section>

        {/* Toutes les nuits */}
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-amiri text-2xl font-bold text-foreground">Les 30 nuits</h2>
            <div className="inline-flex rounded-full bg-secondary/70 p-1" role="tablist" aria-label="Filtrer les nuits">
              {filters.map((f) => (
                <button
                  key={f.id}
                  role="tab"
                  aria-selected={filter === f.id}
                  onClick={() => setFilter(f.id)}
                  className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    filter === f.id
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-secondary-foreground hover:bg-background/60"
                  }`}
                >
                  {f.label} <span className="opacity-70">{f.n}</span>
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="rounded-2xl border border-dashed border-border py-12 text-center text-muted-foreground">
              {filter === "done" ? "Aucune nuit terminée pour le moment." : "Machallah, tout est terminé !"}
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
              {visible.map((night) => (
                <NightCard
                  key={night.night}
                  night={night}
                  isCompleted={isCompleted(night.night)}
                  isLaylatulQadr={laylatulQadrNight === night.night}
                  isTonight={tonight === night.night}
                  onToggle={toggle}
                />
              ))}
            </div>
          )}
        </section>

        <footer className="mt-16 border-t border-border pt-6 text-center text-sm text-muted-foreground">
          <p className="font-amiri text-lg">
            Qu&apos;Allah dans sa générosité infinie accepte notre jeûne et nos nafilas
          </p>
        </footer>
      </main>

      <RamadanDateDialog open={showDate} onClose={() => setShowDate(false)} />
    </div>
  );
}

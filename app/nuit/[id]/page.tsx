"use client";

import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, Sparkles } from "lucide-react";
import { useLanguage, useCompletedNights, useRamadanStart } from "@/components/Providers";
import { nafilaData } from "@/data/ramadan";
import Header from "@/components/Header";
import SurahList from "@/components/SurahList";
import ExportImageButton from "@/components/ExportImageButton";

export default function NightDetailPage() {
  const params = useParams();
  const { lang, setLang } = useLanguage();
  const { isCompleted, toggle } = useCompletedNights();
  const { laylatulQadrNight, ready, isSet, hasStarted, currentNight } = useRamadanStart();

  const nightNum = Number(params.id);
  const night = nafilaData.find((n) => n.night === nightNum);

  if (!night) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="mx-auto max-w-md px-4 py-24 text-center">
          <p className="mb-4 text-muted-foreground">Cette nuit n&apos;existe pas.</p>
          <Link href="/" className="text-primary underline underline-offset-4">
            Retour à l&apos;accueil
          </Link>
        </main>
      </div>
    );
  }

  const completed = isCompleted(night.night);
  const isLaylatulQadr = laylatulQadrNight === night.night;
  const isTonight = ready && isSet && hasStarted && currentNight === night.night;

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container mx-auto max-w-2xl px-4 pb-8 pt-5">
        <Link
          href="/"
          className="mb-5 inline-flex items-center gap-1.5 rounded-full py-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          Toutes les nuits
        </Link>

        {/* Titre */}
        <div className="relative mb-5 overflow-hidden rounded-3xl border border-border bg-card p-6">
          <div className="bg-star-pattern pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />
          <div className="relative">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              {isTonight && (
                <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                  Ce soir
                </span>
              )}
              {isLaylatulQadr && (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent/25 px-3 py-1 text-xs font-semibold text-accent-foreground">
                  <Sparkles className="h-3.5 w-3.5" />
                  Nuit du Destin (Laylatul Qadr)
                </span>
              )}
              {completed && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
                  <Check className="h-3.5 w-3.5" /> Terminée
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-3">
              <span className="font-amiri text-6xl font-bold leading-none text-primary">{night.night}</span>
              <span className="text-lg text-muted-foreground">e nuit</span>
              <span className="ml-auto rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">
                {night.rakaat} Rakaat
              </span>
            </div>
            <h1 className="mt-3 font-amiri text-xl text-foreground">{night.titleFrench}</h1>
            {isLaylatulQadr && (
              <p className="mt-2 text-xs text-muted-foreground">
                Selon le calendrier de Khadim Rassoul (Cheikh Ahmadou Bamba)
              </p>
            )}
          </div>
        </div>

        {/* Instructions */}
        <section className="mb-5 rounded-3xl border border-border bg-card p-5">
          <h2 className="mb-3 font-amiri text-lg font-bold text-foreground">Instructions</h2>
          <SurahList surahs={night.surahs} lang="fr" />
          {night.extraInstructions && (
            <div className="mt-4 rounded-xl border border-accent/30 bg-accent/10 p-3">
              <p className="text-sm leading-relaxed text-foreground">{night.extraInstructions.fr}</p>
            </div>
          )}
        </section>

        {/* Bienfaits */}
        <section className="mb-5 rounded-3xl border border-border bg-card p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-amiri text-lg font-bold text-foreground">Njariñ / Bienfaits</h2>
            <div className="inline-flex rounded-full bg-secondary/70 p-0.5 text-xs font-semibold" role="group" aria-label="Langue">
              {(["fr", "wo"] as const).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={`rounded-full px-3 py-1 transition-colors ${
                    lang === l ? "bg-primary text-primary-foreground" : "text-secondary-foreground"
                  }`}
                >
                  {l === "fr" ? "FR" : "WO"}
                </button>
              ))}
            </div>
          </div>
          <p className="whitespace-pre-line leading-relaxed text-foreground">
            {lang === "wo" ? night.benefitsWolof : night.benefitsFrench}
          </p>
        </section>

        {/* Partage */}
        <div className="mb-6 flex">
          <div className="flex min-w-0 flex-1">
            <ExportImageButton night={night} lang={lang} />
          </div>
        </div>

        {/* Navigation entre nuits */}
        <nav className="grid grid-cols-2 gap-3" aria-label="Nuits voisines">
          {night.night > 1 ? (
            <Link
              href={`/nuit/${night.night - 1}`}
              className="flex items-center gap-2 rounded-2xl border border-border bg-card p-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" />
              Nuit {night.night - 1}
            </Link>
          ) : (
            <span />
          )}
          {night.night < 30 && (
            <Link
              href={`/nuit/${night.night + 1}`}
              className="flex items-center justify-end gap-2 rounded-2xl border border-border bg-card p-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              Nuit {night.night + 1}
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          )}
        </nav>
      </main>

      {/* Barre d'action collante : toujours accessible au pouce */}
      <div className="sticky bottom-0 z-40 border-t border-border/60 bg-background/90 px-4 py-3 backdrop-blur-lg">
        <div className="mx-auto max-w-2xl">
          <button
            type="button"
            onClick={() => toggle(night.night)}
            aria-pressed={completed}
            className={`flex w-full items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-base font-semibold transition-all duration-300 ${
              completed
                ? "bg-primary text-primary-foreground"
                : "border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
            }`}
          >
            <Check className="h-5 w-5 shrink-0" />
            {completed ? "Nuit terminée" : "Marquer comme terminée"}
          </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bookmark, BookmarkCheck, ChevronLeft, ChevronRight } from "lucide-react";
import WarshText, { BASMALA } from "@/components/WarshText";
import { useBookmarks } from "@/lib/bookmarks";
import { TOTAL_PAGES, toArabicDigits, type MushafPage } from "@/lib/mushaf";

const MIN_FONT = 9; // px
const MAX_FONT = 38; // px
const BASE_LINE = 1.95;
const MAX_LINE = 3.1;

/**
 * Lecture d'une page du mushaf Warsh : pas de défilement ni de zoom.
 * La taille du texte est calculée pour que la page remplisse exactement l'espace
 * entre l'en-tête et le bas, et se termine toujours par la marque de fin de verset.
 * Sens de lecture de droite à gauche : flèche gauche / glisser vers la droite = page suivante.
 */
export default function MushafReader({ page }: { page: MushafPage }) {
  const router = useRouter();
  const { has, toggle } = useBookmarks();
  const boxRef = useRef<HTMLDivElement>(null);
  const flowRef = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const nextPage = page.p < TOTAL_PAGES ? page.p + 1 : null;
  const prevPage = page.p > 1 ? page.p - 1 : null;
  const bookmarked = has(page.p);
  const suraNames = page.segs.map((s) => s.en).filter((n, i, a) => a.indexOf(n) === i);

  // Ajuste la taille du texte (puis l'interligne) pour remplir toute la hauteur disponible
  const fit = useCallback(() => {
    const box = boxRef.current;
    const el = flowRef.current;
    if (!box || !el || box.clientHeight === 0) return;
    const H = box.clientHeight;

    el.style.lineHeight = String(BASE_LINE);
    let lo = MIN_FONT;
    let hi = MAX_FONT;
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      el.style.fontSize = `${mid}px`;
      if (el.offsetHeight <= H) lo = mid;
      else hi = mid;
    }
    el.style.fontSize = `${lo}px`;

    // Répartit l'espace restant dans l'interligne pour atteindre le bas de l'écran
    let a = BASE_LINE;
    let b = MAX_LINE;
    for (let i = 0; i < 12; i++) {
      const mid = (a + b) / 2;
      el.style.lineHeight = String(mid);
      if (el.offsetHeight <= H) a = mid;
      else b = mid;
    }
    el.style.lineHeight = String(a);

    // Dernière ligne : on l'étire sur toute la largeur si elle est déjà bien remplie
    el.style.textAlignLast = "right";
    const spans = el.querySelectorAll("p > span");
    const lastSpan = spans[spans.length - 1];
    const rects = lastSpan?.getClientRects();
    if (rects && rects.length > 0) {
      const r = rects[rects.length - 1];
      const box = el.getBoundingClientRect();
      const fill = (box.right - r.left) / box.width;
      if (fill > 0.6) el.style.textAlignLast = "justify";
    }
  }, []);

  useLayoutEffect(() => {
    fit();
  }, [fit, page.p]);

  useEffect(() => {
    const box = boxRef.current;
    const ro = box ? new ResizeObserver(() => fit()) : null;
    if (box && ro) ro.observe(box);
    const fonts = document.fonts;
    fonts?.ready.then(fit);
    fonts?.addEventListener?.("loadingdone", fit);
    return () => {
      ro?.disconnect();
      fonts?.removeEventListener?.("loadingdone", fit);
    };
  }, [fit]);

  const goNext = useCallback(() => {
    if (nextPage) router.push(`/coran/page/${nextPage}`);
  }, [nextPage, router]);
  const goPrev = useCallback(() => {
    if (prevPage) router.push(`/coran/page/${prevPage}`);
  }, [prevPage, router]);

  // Clavier : ← suivant, → précédent (sens de lecture arabe)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") goNext();
      if (e.key === "ArrowRight") goPrev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev]);

  const onTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
    // Balayer vers la droite = page suivante (on tourne la page comme dans un livre arabe)
    if (dx > 0) goNext();
    else goPrev();
  };

  const navBtn =
    "flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/50 hover:text-primary disabled:pointer-events-none disabled:opacity-30";

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col overscroll-none bg-background"
      style={{ touchAction: "none" }}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* En-tête */}
      <div className="shrink-0 border-b border-border/60 bg-background pt-[env(safe-area-inset-top)]">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-2">
          <Link
            href="/coran"
            aria-label="Retour à la liste du Coran"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:border-primary/50"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Juz {page.juz} · page {page.p}
            </p>
            <p className="truncate font-amiri text-lg font-bold leading-tight text-foreground">{suraNames.join(" · ")}</p>
          </div>
        </div>
      </div>

      {/* Page : occupe tout l'espace entre l'en-tête et la barre du bas */}
      <main className="mx-auto flex min-h-0 w-full max-w-2xl flex-1 px-4 py-3">
        <div ref={boxRef} className="flex h-full w-full items-center overflow-hidden">
          <div ref={flowRef} className="w-full" style={{ fontSize: "20px", lineHeight: BASE_LINE }}>
            {page.segs.map((seg) => (
              <section key={`${seg.s}-${seg.ayahs[0].n}`}>
                {seg.start && (
                  <header className="relative my-[0.3em] overflow-hidden rounded-2xl border border-primary/30 bg-primary/5 py-[0.25em] text-center [text-align-last:center]">
                    <div className="bg-star-pattern pointer-events-none absolute inset-0 opacity-[0.07]" aria-hidden />
                    <p className="font-warsh relative text-[1.25em] leading-[1.5] text-foreground" dir="rtl" lang="ar">
                      {seg.ar}
                    </p>
                    {seg.s !== 9 && (
                      <p className="font-warsh relative text-[0.9em] leading-[1.6] text-primary" dir="rtl" lang="ar">
                        {BASMALA}
                      </p>
                    )}
                  </header>
                )}
                <WarshText
                  ayahs={seg.ayahs.map((a) => ({ ...a, p: String(page.p) }))}
                  className="text-justify"
                  lineHeight="inherit"
                  fontSize="1em"
                />
              </section>
            ))}
          </div>
        </div>
      </main>

      {/* Barre du bas */}
      <nav
        className="shrink-0 border-t border-border bg-background pb-[env(safe-area-inset-bottom)]"
        aria-label="Navigation dans la page"
      >
        <div className="mx-auto max-w-2xl px-4 pb-2 pt-2">
          <div className="mb-2 flex items-center justify-between">
            {/* Gauche = suivant (lecture de droite à gauche) */}
            <button type="button" onClick={goNext} disabled={!nextPage} aria-label="Page suivante" className={navBtn}>
              <ChevronLeft className="h-6 w-6" />
            </button>

            <div className="rounded-full border border-border bg-card px-5 py-1" aria-label={`Page ${page.p} sur ${TOTAL_PAGES}`}>
              <span className="font-amiri text-xl font-bold leading-none text-foreground">{toArabicDigits(page.p)}</span>
            </div>

            <button type="button" onClick={goPrev} disabled={!prevPage} aria-label="Page précédente" className={navBtn}>
              <ChevronRight className="h-6 w-6" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => toggle({ p: page.p, sura: suraNames[0], juz: page.juz })}
            aria-pressed={bookmarked}
            className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
              bookmarked
                ? "border-primary bg-primary text-primary-foreground"
                : "border-primary/50 text-primary hover:bg-primary/10"
            }`}
          >
            {bookmarked ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
            {bookmarked ? "Page marquée" : "Marquer cette page"}
          </button>
        </div>
      </nav>
    </div>
  );
}

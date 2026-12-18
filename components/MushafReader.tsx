"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bookmark, BookmarkCheck, ChevronLeft, ChevronRight, ZoomIn, ZoomOut } from "lucide-react";
import WarshText, { BASMALA } from "@/components/WarshText";
import { useBookmarks } from "@/lib/bookmarks";
import { TOTAL_PAGES, toArabicDigits, type MushafAyah, type MushafPage, type MushafSegment } from "@/lib/mushaf";
import { MAX_ZOOM, ZOOM_FACTORS, useReaderZoom } from "@/lib/readerZoom";

const MIN_FONT = 9; // px
const MAX_FONT = 38; // px
const BASE_LINE = 1.95;
const MAX_LINE = 3.3;

const ENTER_KEY = "nafila-reader-enter";
const DIR_KEY = "nafila-reader-dir";
type Dir = "next" | "prev";

interface SegView {
  seg: MushafSegment;
  ayahs: MushafAyah[];
  showHeader: boolean;
}

function Segs({ views, p }: { views: SegView[]; p: number }) {
  return (
    <>
      {views.map(({ seg, ayahs, showHeader }) => (
        <section key={`${seg.s}-${ayahs[0].n}`}>
          {showHeader && (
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
            ayahs={ayahs.map((a) => ({ ...a, p: String(p) }))}
            className="text-justify"
            lineHeight="inherit"
            fontSize="1em"
          />
        </section>
      ))}
    </>
  );
}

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
  const slideRef = useRef<HTMLDivElement>(null);
  const dragX = useRef(0);
  const dragging = useRef(false);
  const busy = useRef(false);
  const enterDir = useRef<Dir | null>(null);

  const nextPage = page.p < TOTAL_PAGES ? page.p + 1 : null;
  const prevPage = page.p > 1 ? page.p - 1 : null;
  const bookmarked = has(page.p);
  const suraNames = page.segs.map((s) => s.en).filter((n, i, a) => a.indexOf(n) === i);
  const { zoom, setZoom } = useReaderZoom();

  const measRef = useRef<HTMLDivElement>(null);
  const measFlowRef = useRef<HTMLDivElement>(null);
  const targetRef = useRef(0); // 0 = zoom 0 (page entière), sinon taille cible en px
  const [entry] = useState(() => {
    if (typeof window === "undefined") return "first";
    try {
      const v = sessionStorage.getItem(ENTER_KEY);
      sessionStorage.removeItem(ENTER_KEY);
      return v === "last" ? "last" : "first";
    } catch {
      return "first";
    }
  });
  const anchorRef = useRef(entry === "last" ? Number.MAX_SAFE_INTEGER : 0);
  // ends[i] = indice (exclu) du dernier verset du morceau i ; chaque morceau se termine par une fin de verset
  const [ends, setEnds] = useState<number[] | null>(null);
  const [sub, setSub] = useState(0);

  const flat = useMemo(() => page.segs.flatMap((seg, si) => seg.ayahs.map((_, ai) => ({ si, ai }))), [page.segs]);
  const total = flat.length;

  const rangeStart = (i: number) => (i === 0 || !ends ? 0 : ends[i - 1]);
  const views = useMemo<SegView[]>(() => {
    const from = ends ? (sub === 0 ? 0 : ends[sub - 1]) : 0;
    const to = ends ? ends[Math.min(sub, ends.length - 1)] : total;
    const out: SegView[] = [];
    page.segs.forEach((seg, si) => {
      const ayahs: MushafAyah[] = [];
      let first = false;
      flat.forEach((f, k) => {
        if (f.si === si && k >= from && k < to) {
          if (f.ai === 0) first = true;
          ayahs.push(seg.ayahs[f.ai]);
        }
      });
      if (ayahs.length) out.push({ seg, ayahs, showHeader: seg.start && first });
    });
    return out;
  }, [page.segs, flat, ends, sub, total]);
  const allViews = useMemo<SegView[]>(
    () => page.segs.map((seg) => ({ seg, ayahs: seg.ayahs, showHeader: seg.start })),
    [page.segs],
  );

  const fitFont = (el: HTMLElement, H: number, lo: number, hi: number) => {
    el.style.lineHeight = String(BASE_LINE);
    for (let i = 0; i < 14; i++) {
      const mid = (lo + hi) / 2;
      el.style.fontSize = `${mid}px`;
      if (el.offsetHeight <= H) lo = mid;
      else hi = mid;
    }
    el.style.fontSize = `${lo}px`;
    return lo;
  };

  // Découpe la page en morceaux qui remplissent l'écran à la taille de zoom choisie, chacun terminé par une fin de verset
  const compute = useCallback(() => {
    const box = boxRef.current;
    const meas = measRef.current;
    const mf = measFlowRef.current;
    if (!box || !meas || !mf || box.clientHeight === 0) return;
    const H = box.clientHeight;
    meas.style.width = `${box.clientWidth}px`;
    const base = fitFont(mf, H, MIN_FONT, MAX_FONT);
    let next: number[];
    if (zoom === 0 || total <= 1) {
      targetRef.current = 0;
      next = [total];
    } else {
      const F = Math.min(44, base * ZOOM_FACTORS[zoom]);
      targetRef.current = F;
      mf.style.fontSize = `${F}px`;
      mf.style.lineHeight = String(BASE_LINE);
      const spans = Array.from(mf.querySelectorAll("p > span"));
      const sections = Array.from(mf.querySelectorAll("section"));
      const lineH = F * BASE_LINE;
      const topOf = (k: number) => {
        const { si, ai } = flat[k];
        const r = spans[k].getClientRects()[0];
        if (ai === 0 && page.segs[si].start) {
          const h = sections[si].querySelector("header");
          if (h) return h.getBoundingClientRect().top;
        }
        return r.top - Math.max(0, (lineH - r.height) / 2);
      };
      const bottomOf = (k: number) => {
        const rs = spans[k].getClientRects();
        const r = rs[rs.length - 1];
        return r.bottom + Math.max(0, (lineH - r.height) / 2);
      };
      // Plus petit nombre de morceaux possible, puis répartition la plus équilibrée (moins de vide en bas de page)
      const tops = flat.map((_, k) => topOf(k));
      const bottoms = flat.map((_, k) => bottomOf(k));
      const best: { n: number; cost: number; from: number }[] = [{ n: 0, cost: 0, from: -1 }];
      for (let j = 1; j <= total; j++) {
        let b: { n: number; cost: number; from: number } | null = null;
        for (let i = j - 1; i >= 0; i--) {
          const h = bottoms[j - 1] - tops[i];
          if (h > H * 0.97 && j - i > 1) break;
          const gap = Math.max(0, H - h);
          const cand = { n: best[i].n + 1, cost: best[i].cost + gap * gap, from: i };
          if (!b || cand.n < b.n || (cand.n === b.n && cand.cost < b.cost)) b = cand;
        }
        best[j] = b!;
      }
      next = [];
      for (let j = total; j > 0; j = best[j].from) next.unshift(j);
    }
    setEnds((prev) => (prev && prev.length === next.length && prev.every((v, i) => v === next[i]) ? prev : next));
    const idx = next.findIndex((e) => e > anchorRef.current);
    setSub(idx === -1 ? next.length - 1 : idx);
  }, [zoom, total, flat, page.segs]);

  // Ajuste la taille du texte (puis l'interligne) du morceau affiché pour remplir toute la hauteur disponible
  const fit = useCallback(() => {
    const box = boxRef.current;
    const el = flowRef.current;
    if (!box || !el || box.clientHeight === 0) return;
    const H = box.clientHeight;
    const hi = targetRef.current === 0 ? MAX_FONT : targetRef.current * 1.4;
    fitFont(el, H, MIN_FONT, hi);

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
      const b2 = el.getBoundingClientRect();
      const fill = (b2.right - r.left) / b2.width;
      if (fill > 0.6) el.style.textAlignLast = "justify";
    }
  }, []);

  useLayoutEffect(() => {
    compute();
  }, [compute, page.p]);

  useLayoutEffect(() => {
    fit();
    if (ends) anchorRef.current = rangeStart(sub);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fit, ends, sub, page.p]);

  useEffect(() => {
    const box = boxRef.current;
    const ro = box ? new ResizeObserver(() => compute()) : null;
    if (box && ro) ro.observe(box);
    const fonts = document.fonts;
    fonts?.ready.then(compute);
    fonts?.addEventListener?.("loadingdone", compute);
    return () => {
      ro?.disconnect();
      fonts?.removeEventListener?.("loadingdone", compute);
    };
  }, [compute]);

  const count = ends ? ends.length : 1;
  const hasNext = sub < count - 1 || !!nextPage;
  const hasPrev = sub > 0 || !!prevPage;

  // Précharge les pages voisines pour que le balayage soit instantané
  useEffect(() => {
    if (nextPage) router.prefetch(`/coran/page/${nextPage}`);
    if (prevPage) router.prefetch(`/coran/page/${prevPage}`);
  }, [nextPage, prevPage, router]);

  const reduceMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  // Entrée du nouveau contenu : glisse depuis le côté d'où on tourne la page
  const slideIn = useCallback((dir: Dir) => {
    const el = slideRef.current;
    if (!el || reduceMotion()) return;
    el.getAnimations().forEach((a) => a.cancel());
    const from = (dir === "next" ? -1 : 1) * el.offsetWidth * 0.6;
    el.animate(
      [
        { transform: `translateX(${from}px)`, opacity: 0.2 },
        { transform: "translateX(0)", opacity: 1 },
      ],
      { duration: 240, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
    );
  }, []);

  // Nouvelle page : animation d'entrée selon le sens mémorisé avant la navigation
  useLayoutEffect(() => {
    let d: string | null = null;
    try {
      d = sessionStorage.getItem(DIR_KEY);
      sessionStorage.removeItem(DIR_KEY);
    } catch {}
    if (d === "next" || d === "prev") slideIn(d);
  }, [slideIn]);

  // Nouveau morceau dans la même page
  useLayoutEffect(() => {
    if (enterDir.current) {
      slideIn(enterDir.current);
      enterDir.current = null;
      busy.current = false;
    }
  }, [sub, slideIn]);

  // Tourne la page : le contenu sort en glissant, puis on affiche la suite
  const turn = useCallback(
    async (dir: Dir) => {
      if (busy.current) return;
      const can = dir === "next" ? hasNext : hasPrev;
      const el = slideRef.current;
      if (!can || !el) {
        dragging.current = false;
        if (el) el.style.transform = "";
        return;
      }
      busy.current = true;
      const sign = dir === "next" ? 1 : -1;
      if (!reduceMotion()) {
        const anim = el.animate(
          [
            { transform: `translateX(${dragX.current}px)`, opacity: 1 },
            { transform: `translateX(${sign * el.offsetWidth * 0.6}px)`, opacity: 0 },
          ],
          { duration: 150, easing: "ease-in", fill: "forwards" },
        );
        el.style.transform = "";
        await anim.finished.catch(() => {});
      }
      dragX.current = 0;
      dragging.current = false;
      const inPage = dir === "next" ? sub < count - 1 : sub > 0;
      if (inPage) {
        enterDir.current = dir;
        setSub(dir === "next" ? sub + 1 : sub - 1);
        return;
      }
      try {
        sessionStorage.setItem(DIR_KEY, dir);
        if (dir === "prev") sessionStorage.setItem(ENTER_KEY, "last");
      } catch {}
      router.push(`/coran/page/${dir === "next" ? nextPage : prevPage}`);
      window.setTimeout(() => (busy.current = false), 1500);
    },
    [hasNext, hasPrev, sub, count, nextPage, prevPage, router],
  );

  // Clavier : ← suivant, → précédent (sens de lecture arabe)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") turn("next");
      if (e.key === "ArrowRight") turn("prev");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [turn]);

  const onTouchStart = (e: React.TouchEvent) => {
    if (busy.current) return;
    const t = e.touches[0];
    touch.current = { x: t.clientX, y: t.clientY };
    dragX.current = 0;
    dragging.current = false;
  };
  // La page suit le doigt pendant le balayage
  const onTouchMove = (e: React.TouchEvent) => {
    const start = touch.current;
    const el = slideRef.current;
    if (!start || !el) return;
    const t = e.touches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (!dragging.current) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.3) return;
      dragging.current = true;
    }
    const allowed = dx > 0 ? hasNext : hasPrev;
    dragX.current = allowed ? dx : dx * 0.2;
    el.style.transform = `translateX(${dragX.current}px)`;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touch.current;
    touch.current = null;
    const el = slideRef.current;
    if (!start) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) >= 50 && Math.abs(dx) >= Math.abs(dy) * 1.3) {
      // Balayer vers la droite = page suivante (on tourne la page comme dans un livre arabe)
      turn(dx > 0 ? "next" : "prev");
      return;
    }
    // Pas assez loin : la page revient en place
    if (el && dragging.current) {
      const from = dragX.current;
      el.style.transform = "";
      if (!reduceMotion()) el.animate([{ transform: `translateX(${from}px)` }, { transform: "translateX(0)" }], { duration: 160, easing: "ease-out" });
    }
    dragging.current = false;
    dragX.current = 0;
  };

  const navBtn =
    "flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:border-primary/50 hover:text-primary disabled:pointer-events-none disabled:opacity-30";

  return (
    <div
      className="fixed inset-0 z-30 flex flex-col overscroll-none bg-background"
      style={{ touchAction: "none" }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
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
          <button
            type="button"
            onClick={() => setZoom(zoom - 1)}
            disabled={zoom === 0}
            aria-label="Réduire le texte"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:border-primary/50 disabled:pointer-events-none disabled:opacity-30"
          >
            <ZoomOut className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(zoom + 1)}
            disabled={zoom === MAX_ZOOM}
            aria-label="Agrandir le texte"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground transition-colors hover:border-primary/50 disabled:pointer-events-none disabled:opacity-30"
          >
            <ZoomIn className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Page : occupe tout l'espace entre l'en-tête et la barre du bas */}
      <main className="relative mx-auto flex min-h-0 w-full max-w-2xl flex-1 px-4 py-3">
        <div ref={boxRef} className="flex h-full w-full items-center overflow-hidden">
          <div ref={slideRef} className="w-full will-change-transform">
            <div ref={flowRef} className="w-full" style={{ fontSize: "20px", lineHeight: BASE_LINE }}>
              <Segs views={views} p={page.p} />
            </div>
          </div>
        </div>
        {/* Copie invisible de la page entière, servant uniquement à mesurer le découpage */}
        <div
          ref={measRef}
          aria-hidden
          className="pointer-events-none invisible absolute left-4 top-3 -z-10"
          style={{ width: 0 }}
        >
          <div ref={measFlowRef} className="w-full" style={{ fontSize: "20px", lineHeight: BASE_LINE }}>
            <Segs views={allViews} p={page.p} />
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
            <button type="button" onClick={() => turn("next")} disabled={!hasNext} aria-label="Page suivante" className={navBtn}>
              <ChevronLeft className="h-6 w-6" />
            </button>

            <div className="rounded-full border border-border bg-card px-5 py-1" aria-label={`Page ${page.p} sur ${TOTAL_PAGES}`}>
              <span className="font-amiri text-xl font-bold leading-none text-foreground">{toArabicDigits(page.p)}</span>
              {count > 1 && (
                <span className="ml-2 text-xs font-semibold text-muted-foreground">
                  {sub + 1}/{count}
                </span>
              )}
            </div>

            <button type="button" onClick={() => turn("prev")} disabled={!hasPrev} aria-label="Page précédente" className={navBtn}>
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

"use client";

import { useRef, useState, useCallback } from "react";
import { Download, Share2, Copy } from "lucide-react";
import { toCanvas } from "html-to-image";
import { cn } from "@/lib/utils";
import type { NafilaNight, Language } from "@/types";
import quranIndex from "@/public/quran/index.json";

// Palette sombre (alignée sur le thème du site)
const COLORS = {
  background: "hsl(150, 30%, 8%)",
  card: "hsl(150, 25%, 12%)",
  foreground: "hsl(40, 25%, 90%)",
  primary: "hsl(38, 60%, 55%)",
  muted: "hsl(40, 15%, 60%)",
  border: "hsl(150, 15%, 22%)",
};

const STAR_PATTERN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='48' height='48' viewBox='0 0 48 48'%3E%3Cpath d='M24 4l4.6 9.4L38 9l-4.4 9.4L43 24l-9.4 5.6L38 39l-9.4-4.4L24 44l-4.6-9.4L10 39l4.4-9.4L5 24l9.4-5.6L10 9l9.4 4.4z' fill='none' stroke='%23c9a24b' stroke-width='1.2'/%3E%3C/svg%3E\")";

const AMIRI = "var(--font-amiri-src), 'Amiri', serif";
const ACTION_CLASS =
  "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm text-foreground hover:bg-secondary/50 disabled:opacity-50";
const EXPORT_WIDTH = 1080;
const SCALE = 2;

type ExportFormat = "post" | "story" | "whatsapp";

const FORMATS: { key: ExportFormat; label: string; hint: string; height: number | null }[] = [
  { key: "post", label: "Post", hint: "1080×1440 (3:4) · Instagram, Facebook", height: 1440 },
  { key: "story", label: "Story", hint: "1080×1920 (9:16) · Story, Statut, TikTok", height: 1920 },
  { key: "whatsapp", label: "Chat", hint: "Hauteur libre · discussions (pas pour publier)", height: null },
];

const arabicByNumber = new Map<number, string>(
  (quranIndex as { n: number; ar: string }[]).map((s) => [s.n, s.ar])
);

interface ExportImageButtonProps {
  night: NafilaNight;
  lang: Language; // langue des bienfaits
}

export default function ExportImageButton({ night, lang: benefitsLang }: ExportImageButtonProps) {
  const exportRef = useRef<HTMLDivElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [format, setFormat] = useState<ExportFormat>("post");
  const [error, setError] = useState<string | null>(null);

  const benefits = (benefitsLang === "wo" ? night.benefitsWolof : night.benefitsFrench).trim();

  const getExportText = () => {
    const surahsText = night.surahs.map((s) => `${s.name} ×${s.count}`).join("\n");
    let text = `Nafila Ramadan · Nuit ${night.night}\n${night.titleFrench}\n${night.rakaat} Rakaat\n\n${surahsText}`;
    if (night.extraInstructions) text += `\n\n${night.extraInstructions.fr}`;
    text += `\n\nNjariñ / Bienfaits\n${benefits}`;
    return text;
  };

  const generateImage = useCallback(async (): Promise<Blob | null> => {
    const el = exportRef.current;
    if (!el) return null;
    const target = FORMATS.find((f) => f.key === format)!;

    try {
      // Polices : attendre qu'elles soient prêtes pour que le rendu soit identique à l'écran
      if (document.fonts) {
        await Promise.all([
          document.fonts.load("40px UthmanicWarsh"),
          document.fonts.load("700 40px " + AMIRI),
          document.fonts.load("500 28px Inter"),
        ]).catch(() => undefined);
        await document.fonts.ready;
      }
      await new Promise((r) => setTimeout(r, 100));

      // Mise en page : pour un cadre fixe (3:4 ou 9:16), on élargit la mise en page jusqu'à ce que tout
      // tienne dans le ratio exact, puis on réduit à 1080 px de large : rien n'est rogné, pas de bandes.
      const prevWidth = el.style.width;
      const prevMinHeight = el.style.minHeight;
      const measure = (w: number) => {
        el.style.width = `${w}px`;
        el.style.minHeight = "0px";
        return el.offsetHeight;
      };
      let layoutWidth = EXPORT_WIDTH;
      let layoutHeight: number | undefined;
      if (target.height) {
        const ratio = target.height / EXPORT_WIDTH;
        if (measure(EXPORT_WIDTH) > ratio * EXPORT_WIDTH) {
          let lo = EXPORT_WIDTH;
          let hi = EXPORT_WIDTH * 2.5;
          for (let i = 0; i < 12; i++) {
            const mid = (lo + hi) / 2;
            if (measure(mid) <= ratio * mid) hi = mid;
            else lo = mid;
          }
          layoutWidth = hi;
        }
        layoutHeight = Math.round(layoutWidth * ratio);
        el.style.width = `${layoutWidth}px`;
        el.style.minHeight = `${layoutHeight}px`;
      } else {
        measure(EXPORT_WIDTH);
        el.style.minHeight = prevMinHeight;
      }

      // Safari (iOS) charge les polices/images au 1er passage : un premier rendu « à blanc » stabilise le second
      const options = {
        pixelRatio: (EXPORT_WIDTH * SCALE) / layoutWidth,
        backgroundColor: COLORS.background,
        cacheBust: true,
        width: layoutWidth,
        ...(layoutHeight ? { height: layoutHeight } : {}),
        style: { opacity: "1" },
      };
      let natural: HTMLCanvasElement;
      try {
        await toCanvas(el, options).catch(() => undefined);
        natural = await toCanvas(el, options);
      } finally {
        el.style.width = prevWidth;
        el.style.minHeight = prevMinHeight;
      }

      let canvas = natural;
      if (target.height) {
        // Garde-fou : dimensions exactes du format
        const W = EXPORT_WIDTH * SCALE;
        const H = target.height * SCALE;
        if (natural.width !== W || natural.height !== H) {
          const s = Math.min(W / natural.width, H / natural.height);
          const w = natural.width * s;
          const h = natural.height * s;
          canvas = document.createElement("canvas");
          canvas.width = W;
          canvas.height = H;
          const ctx = canvas.getContext("2d")!;
          ctx.fillStyle = COLORS.background;
          ctx.fillRect(0, 0, W, H);
          ctx.drawImage(natural, (W - w) / 2, (H - h) / 2, w, h);
        }
      }

      return await new Promise((resolve, reject) => {
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Export failed"))), "image/png", 1.0);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur d'export");
      return null;
    }
  }, [format]);

  const fileName = `nafila-nuit-${night.night}-${format}.png`;

  const handleDownload = async () => {
    setIsLoading(true);
    setError(null);
    const blob = await generateImage();
    if (blob) {
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      URL.revokeObjectURL(url);
    }
    setIsLoading(false);
    setShowMenu(false);
  };

  const handleShare = async () => {
    setIsLoading(true);
    setError(null);
    const blob = await generateImage();
    if (blob && navigator.share) {
      try {
        const file = new File([blob], fileName, { type: "image/png" });
        const canShareFiles = !navigator.canShare || navigator.canShare({ files: [file] });
        if (canShareFiles) {
          await navigator.share({ files: [file], title: `Nafila Nuit ${night.night}`, text: getExportText() });
        } else {
          await navigator.share({
            title: `Nafila Nuit ${night.night}`,
            text: `${getExportText()}\n\nnafila-ramadan.com`,
          });
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError") setError("Le partage n'est pas disponible");
      }
    } else {
      setError("Le partage n'est pas disponible");
    }
    setIsLoading(false);
    setShowMenu(false);
  };

  const handleCopy = async () => {
    setIsLoading(true);
    setError(null);
    const blob = await generateImage();
    if (blob && navigator.clipboard?.write) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      } catch {
        setError("Copie non supportée");
      }
    } else {
      setError("Copie non supportée");
    }
    setIsLoading(false);
    setShowMenu(false);
  };

  const canShare = typeof navigator !== "undefined" && !!navigator.share;
  const canCopy = typeof navigator !== "undefined" && !!navigator.clipboard?.write;

  return (
    <div className="relative w-full">
      <button
        type="button"
        onClick={() => setShowMenu(!showMenu)}
        disabled={isLoading}
        className="flex w-full min-w-0 items-center justify-center gap-2 rounded-xl border-2 border-primary px-4 py-3 text-sm font-semibold text-primary transition-all hover:bg-primary hover:text-primary-foreground disabled:opacity-60 sm:px-6"
      >
        <Download className="h-4 w-4 shrink-0" />
        <span className="truncate">{isLoading ? "Création de l'image…" : "Exporter en image"}</span>
      </button>

      {showMenu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setShowMenu(false)} aria-hidden />
          <div className="absolute left-0 right-0 top-full z-50 mt-2 min-w-[240px] rounded-2xl border border-border bg-card p-3 shadow-lg sm:left-auto sm:right-0">
            <p className="mb-2 px-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Format</p>
            <div className="mb-3 grid grid-cols-3 gap-1 rounded-full bg-secondary/70 p-0.5" role="group" aria-label="Format de l'image">
              {FORMATS.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFormat(f.key)}
                  aria-pressed={format === f.key}
                  className={cn(
                    "rounded-full px-2 py-1.5 text-xs font-semibold transition-colors",
                    format === f.key ? "bg-primary text-primary-foreground" : "text-secondary-foreground"
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <p className="mb-2 px-1 text-xs text-muted-foreground">{FORMATS.find((f) => f.key === format)!.hint}</p>
            {canShare && (
              <button type="button" onClick={handleShare} disabled={isLoading} className={ACTION_CLASS}>
                <Share2 className="h-4 w-4" />
                Partager
              </button>
            )}
            <button type="button" onClick={handleDownload} disabled={isLoading} className={ACTION_CLASS}>
              <Download className="h-4 w-4" />
              Télécharger
            </button>
            {canCopy && (
              <button type="button" onClick={handleCopy} disabled={isLoading} className={ACTION_CLASS}>
                <Copy className="h-4 w-4" />
                Copier
              </button>
            )}
          </div>
        </>
      )}

      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}

      {/* Modèle invisible, rendu par html2canvas à sa hauteur naturelle puis cadré selon le format */}
      <div
        ref={exportRef}
        style={{
          position: "fixed",
          left: 0,
          top: 0,
          zIndex: -9999,
          opacity: 0,
          pointerEvents: "none",
          width: EXPORT_WIDTH,
          padding: "56px 64px 48px",
          backgroundColor: COLORS.background,
          backgroundImage: "radial-gradient(ellipse 90% 40% at 50% 0%, rgba(201,162,75,0.10), transparent)",
          color: COLORS.foreground,
          overflow: "hidden",
          minHeight: FORMATS.find((f) => f.key === format)!.height ?? undefined,
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
        aria-hidden
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: STAR_PATTERN,
            backgroundSize: "48px 48px",
            opacity: 0.07,
          }}
        />
        <div style={{ position: "relative", width: "100%" }}>
        {/* Marque */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 18, marginBottom: 28 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" style={{ height: 76, width: "auto", objectFit: "contain" }} />
          <span style={{ fontFamily: AMIRI, fontSize: 40, fontWeight: 700, color: COLORS.primary }}>Nafila Ramadan</span>
        </div>

        {/* Titre */}
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div style={{ fontSize: 26, letterSpacing: 8, textTransform: "uppercase", color: COLORS.muted, marginBottom: 6 }}>
            Nuit
          </div>
          <div style={{ fontFamily: AMIRI, fontSize: 150, lineHeight: 1, fontWeight: 700, color: COLORS.primary }}>
            {night.night}
          </div>
          <h2 style={{ fontFamily: AMIRI, fontSize: 50, marginTop: 18, color: COLORS.foreground, fontWeight: 400 }}>
            du mois de Ramadan
          </h2>
        </div>

        {/* Instructions */}
        <div
          style={{
            marginBottom: 28,
            padding: 36,
            borderRadius: 28,
            border: `1px solid ${COLORS.border}`,
            backgroundColor: COLORS.card,
          }}
        >
          <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", marginBottom: 28 }}>
            <span style={{ fontFamily: AMIRI, fontSize: 34, fontWeight: 700 }}>Instructions</span>
            <span style={{ fontSize: 40, fontWeight: 700, color: COLORS.primary }}>{night.rakaat} Rakaat</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {night.surahs.map((surah, i) => {
              const ar = surah.ayah ? null : arabicByNumber.get(surah.sura);
              return (
                <div
                  key={i}
                  style={{
                    position: "relative",
                    height: 80,
                    borderRadius: 16,
                    backgroundColor: "rgba(255,255,255,0.04)",
                  }}
                >
                  <span style={{ position: "absolute", left: 24, top: 22, fontSize: 28, fontWeight: 600, lineHeight: "36px" }}>
                    {surah.name}
                  </span>
                  {ar && (
                    <span
                      dir="rtl"
                      lang="ar"
                      style={{
                        position: "absolute",
                        right: 130,
                        top: 18,
                        fontFamily: "'UthmanicWarsh', serif",
                        fontSize: 34,
                        lineHeight: "44px",
                        color: COLORS.muted,
                      }}
                    >
                      {ar}
                    </span>
                  )}
                  <span
                    style={{
                      position: "absolute",
                      right: 22,
                      top: 17,
                      display: "block",
                      width: 84,
                      height: 46,
                      lineHeight: "46px",
                      textAlign: "center",
                      borderRadius: 12,
                      backgroundColor: "rgba(201,162,75,0.14)",
                      fontSize: 24,
                      fontWeight: 700,
                      color: COLORS.primary,
                    }}
                  >
                    ×{surah.count}
                  </span>
                </div>
              );
            })}
          </div>

          {night.extraInstructions && (
            <div
              style={{
                marginTop: 24,
                padding: 24,
                borderRadius: 16,
                border: "1px solid rgba(201,162,75,0.3)",
                backgroundColor: "rgba(201,162,75,0.08)",
              }}
            >
              <p style={{ fontSize: 22, lineHeight: 1.7 }}>{night.extraInstructions.fr}</p>
            </div>
          )}
        </div>

        {/* Bienfaits */}
        <div
          style={{
            marginBottom: 28,
            padding: 36,
            borderRadius: 28,
            border: `1px solid ${COLORS.border}`,
            backgroundColor: COLORS.card,
          }}
        >
          <div style={{ fontFamily: AMIRI, fontSize: 34, fontWeight: 700, marginBottom: 22 }}>Njariñ / Bienfaits</div>
          <p style={{ fontSize: 25, lineHeight: 1.85, whiteSpace: "pre-line" }}>{benefits}</p>
        </div>

        {/* Pied */}
        <p style={{ textAlign: "center", fontSize: 24, letterSpacing: 2, color: COLORS.muted }}>nafila-ramadan.com</p>
        </div>
      </div>
    </div>
  );
}

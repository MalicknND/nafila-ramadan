import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readFile } from "node:fs/promises";
import path from "node:path";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import FontSizeControl from "@/components/FontSizeControl";
import WarshText from "@/components/WarshText";
import type { SuraData } from "@/lib/quran";
import type { JuzMeta } from "@/lib/juz";
import juzIndex from "@/public/quran/juz.json";

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: 30 }, (_, i) => ({ n: String(i + 1) }));
}

async function getSura(n: number): Promise<SuraData> {
  const raw = await readFile(path.join(process.cwd(), "public", "quran", `${n}.json`), "utf8");
  return JSON.parse(raw) as SuraData;
}

type Props = { params: Promise<{ n: string }> };

function getJuz(n: number): JuzMeta | null {
  return (juzIndex as JuzMeta[]).find((j) => j.n === n) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const n = Number((await params).n);
  if (!getJuz(n)) return { title: "Juz introuvable" };
  return {
    title: `Juz ${n} du Coran`,
    description: `Juz ${n} du Coran en riwayat Warsh.`,
  };
}

export default async function JuzPage({ params }: Props) {
  const n = Number((await params).n);
  const juz = getJuz(n);
  if (!juz) notFound();

  const parts = await Promise.all(
    juz.segments.map(async (seg) => {
      const sura = await getSura(seg.s);
      return {
        sura,
        seg,
        ayahs: sura.ayahs.filter((a) => a.n >= seg.from && a.n <= seg.to),
      };
    })
  );
  const first = juz.segments[0];
  const last = juz.segments[juz.segments.length - 1];

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-2xl px-4 pb-16 pt-5">
        <div className="mb-5 flex items-center justify-between gap-3">
          <Link href="/coran/juz" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Juz
          </Link>
          <FontSizeControl />
        </div>

        <header className="relative mb-6 overflow-hidden rounded-3xl border border-border bg-card p-6 text-center">
          <div className="bg-star-pattern pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />
          <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-primary">Juz {juz.n} / 30</p>
          <h1 className="font-warsh relative mt-2 text-4xl text-foreground" dir="rtl" lang="ar">
            {juz.startAr}
          </h1>
          <p className="relative mt-1 text-sm text-muted-foreground">
            De {first.s}:{first.from} à {last.s}:{last.to}
          </p>
        </header>

        <div className="space-y-4">
          {parts.map(({ sura, seg, ayahs }) => (
            <article key={seg.s + "-" + seg.from} className="rounded-3xl border border-border bg-card px-4 py-6 sm:px-8">
              <div className="mb-3 flex items-center justify-between gap-3 text-xs text-muted-foreground">
                <Link href={`/coran/${sura.n}`} className="font-medium text-primary hover:underline">
                  Sourate {sura.n} · {sura.en}
                </Link>
                <span>
                  versets {seg.from}–{seg.to}
                </span>
              </div>
              <WarshText ayahs={ayahs} basmala={seg.from === 1 && sura.n !== 9} />
            </article>
          ))}
        </div>

        <nav className="mt-6 grid grid-cols-2 gap-3" aria-label="Juz voisins">
          {juz.n > 1 ? (
            <Link href={`/coran/juz/${juz.n - 1}`} className="flex items-center gap-2 rounded-2xl border border-border bg-card p-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
              <ArrowLeft className="h-4 w-4 shrink-0" />
              Juz {juz.n - 1}
            </Link>
          ) : (
            <span />
          )}
          {juz.n < 30 && (
            <Link href={`/coran/juz/${juz.n + 1}`} className="flex items-center justify-end gap-2 rounded-2xl border border-border bg-card p-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
              Juz {juz.n + 1}
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          )}
        </nav>
      </main>
    </div>
  );
}

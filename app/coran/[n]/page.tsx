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

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: 114 }, (_, i) => ({ n: String(i + 1) }));
}

async function getSura(n: number): Promise<SuraData | null> {
  if (!Number.isInteger(n) || n < 1 || n > 114) return null;
  const raw = await readFile(path.join(process.cwd(), "public", "quran", `${n}.json`), "utf8");
  return JSON.parse(raw) as SuraData;
}

type Props = { params: Promise<{ n: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const sura = await getSura(Number((await params).n));
  if (!sura) return { title: "Sourate introuvable" };
  return {
    title: `Sourate ${sura.en} (${sura.n})`,
    description: `Sourate ${sura.en} en riwayat Warsh — ${sura.ayahs.length} versets.`,
  };
}

export default async function SuraPage({ params }: Props) {
  const sura = await getSura(Number((await params).n));
  if (!sura) notFound();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-2xl px-4 pb-16 pt-5">
        <div className="mb-5 flex items-center justify-between gap-3">
          <Link href="/coran" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Sourates
          </Link>
          <FontSizeControl />
        </div>

        <header className="relative mb-6 overflow-hidden rounded-3xl border border-border bg-card p-6 text-center">
          <div className="bg-star-pattern pointer-events-none absolute inset-0 opacity-[0.06]" aria-hidden />
          <p className="relative text-xs font-semibold uppercase tracking-[0.2em] text-primary">Sourate {sura.n}</p>
          <h1 className="font-warsh relative mt-2 text-4xl text-foreground" dir="rtl" lang="ar">
            {sura.ar}
          </h1>
          <p className="relative mt-1 text-sm text-muted-foreground">
            {sura.en} · {sura.ayahs.length} versets
          </p>
        </header>

        <article className="rounded-3xl border border-border bg-card px-4 py-6 sm:px-8">
          <WarshText ayahs={sura.ayahs} basmala={sura.n !== 9} />
        </article>

        <nav className="mt-6 grid grid-cols-2 gap-3" aria-label="Sourates voisines">
          {sura.n > 1 ? (
            <Link href={`/coran/${sura.n - 1}`} className="flex items-center gap-2 rounded-2xl border border-border bg-card p-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
              <ArrowLeft className="h-4 w-4 shrink-0" />
              Sourate {sura.n - 1}
            </Link>
          ) : (
            <span />
          )}
          {sura.n < 114 && (
            <Link href={`/coran/${sura.n + 1}`} className="flex items-center justify-end gap-2 rounded-2xl border border-border bg-card p-3 text-sm text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
              Sourate {sura.n + 1}
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          )}
        </nav>
      </main>
    </div>
  );
}

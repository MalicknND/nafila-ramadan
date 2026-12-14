import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readFile } from "node:fs/promises";
import path from "node:path";
import MushafReader from "@/components/MushafReader";
import { TOTAL_PAGES, type MushafPage } from "@/lib/mushaf";

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: TOTAL_PAGES }, (_, i) => ({ p: String(i + 1) }));
}

async function getPage(p: number): Promise<MushafPage | null> {
  if (!Number.isInteger(p) || p < 1 || p > TOTAL_PAGES) return null;
  const raw = await readFile(path.join(process.cwd(), "public", "quran", "page", `${p}.json`), "utf8");
  return JSON.parse(raw) as MushafPage;
}

type Props = { params: Promise<{ p: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getPage(Number((await params).p));
  if (!page) return { title: "Page introuvable" };
  const names = page.segs.map((s) => s.en).join(", ");
  return {
    title: `Coran, page ${page.p} (Juz ${page.juz}) · ${names}`,
    description: `Page ${page.p} du Coran en riwayat Warsh, juz ${page.juz} : ${names}.`,
  };
}

export default async function CoranPage({ params }: Props) {
  const page = await getPage(Number((await params).p));
  if (!page) notFound();
  return (
    <MushafReader key={page.p} page={page} />
  );
}

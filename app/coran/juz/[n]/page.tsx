import { notFound, redirect } from "next/navigation";
import juzIndex from "@/public/quran/juz.json";

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: 30 }, (_, i) => ({ n: String(i + 1) }));
}

/** Ancien lien /coran/juz/<n> : on ouvre la première page du juz dans le lecteur. */
export default async function JuzRedirect({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  const juz = juzIndex.find((j) => j.n === n);
  if (!juz) notFound();
  redirect(`/coran/page/${juz.page}`);
}

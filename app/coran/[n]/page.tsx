import { notFound, redirect } from "next/navigation";
import quranIndex from "@/public/quran/index.json";

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from({ length: 114 }, (_, i) => ({ n: String(i + 1) }));
}

/** Ancien lien /coran/<sourate> : on ouvre la première page de la sourate dans le lecteur. */
export default async function SuraRedirect({ params }: { params: Promise<{ n: string }> }) {
  const n = Number((await params).n);
  const sura = quranIndex.find((s) => s.n === n);
  if (!sura) notFound();
  redirect(`/coran/page/${sura.page}`);
}

import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import CoranTabs from "@/components/CoranTabs";
import BookmarkList from "@/components/BookmarkList";
import juzIndex from "@/public/quran/juz.json";
import type { JuzMeta } from "@/lib/juz";

export const metadata: Metadata = {
  title: "Les 30 juz du Coran en riwayat Warsh",
  description: "Lisez le Coran juz par juz (les 30 parties) en riwayat Warsh 'an Nafi'.",
};

export default function JuzIndexPage() {
  const list = juzIndex as JuzMeta[];
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-3xl px-4 pb-16 pt-8">
        <div className="mb-6 text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-primary">Riwayat Warsh</p>
          <h1 className="font-amiri text-4xl font-bold text-foreground">Le Saint Coran</h1>
          <p className="mt-2 text-sm text-muted-foreground">30 juz · lecture page par page</p>
        </div>
        <BookmarkList />
        <CoranTabs active="juz" />
        <ul className="grid gap-2 sm:grid-cols-2">
          {list.map((j) => {
            const first = j.segments[0];
            return (
              <li key={j.n}>
                <Link
                  href={`/coran/page/${j.page}`}
                  className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                    {j.n}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-foreground">Juz {j.n}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      Dès {j.startEn} {first.s}:{first.from}
                    </span>
                  </span>
                  <span className="font-amiri text-xl text-foreground" dir="rtl" lang="ar">
                    {j.startAr}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </main>
    </div>
  );
}

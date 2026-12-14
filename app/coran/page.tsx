import type { Metadata } from "next";
import Header from "@/components/Header";
import CoranTabs from "@/components/CoranTabs";
import BookmarkList from "@/components/BookmarkList";
import SuraIndex from "@/components/SuraIndex";
import quranIndex from "@/public/quran/index.json";

export const metadata: Metadata = {
  title: "Le Coran en riwayat Warsh",
  description: "Lisez les 114 sourates du Coran en riwayat Warsh 'an Nafi', avec la police Uthmanic Warsh.",
};

export default function CoranPage() {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-3xl px-4 pb-16 pt-8">
        <div className="mb-6 text-center">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.25em] text-primary">Riwayat Warsh</p>
          <h1 className="font-amiri text-4xl font-bold text-foreground">Le Saint Coran</h1>
          <p className="mt-2 text-sm text-muted-foreground">114 sourates · 30 juz · texte complet en riwayat Warsh</p>
        </div>
        <BookmarkList />
        <CoranTabs active="sourates" />
        <SuraIndex suras={quranIndex} />
      </main>
    </div>
  );
}

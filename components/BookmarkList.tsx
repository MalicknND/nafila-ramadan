"use client";

import Link from "next/link";
import { Bookmark as BookmarkIcon, X } from "lucide-react";
import { useBookmarks } from "@/lib/bookmarks";

/** Liste des pages marquées (affichée seulement s'il y en a). */
export default function BookmarkList() {
  const { list, remove } = useBookmarks();
  if (list.length === 0) return null;
  return (
    <section className="mb-5" aria-label="Marque-pages">
      <h2 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <BookmarkIcon className="h-3.5 w-3.5 text-primary" />
        Mes marque-pages
      </h2>
      <ul className="flex flex-wrap gap-2">
        {list.map((b) => (
          <li key={b.p} className="inline-flex items-center rounded-full border border-primary/40 bg-primary/5 text-sm">
            <Link href={`/coran/page/${b.p}`} className="py-1.5 pl-3.5 pr-2 text-foreground hover:text-primary">
              Page {b.p} · {b.sura}
            </Link>
            <button
              type="button"
              onClick={() => remove(b.p)}
              aria-label={`Retirer le marque-page de la page ${b.p}`}
              className="mr-1 flex h-6 w-6 items-center justify-center rounded-full text-muted-foreground hover:bg-primary/10 hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

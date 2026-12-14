"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

interface SuraMeta {
  n: number;
  ar: string;
  en: string;
  count: number;
  /** Première page du mushaf de la sourate */
  page: number;
}

const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ‘’'’‘ʿʾ-]/g, "").toLowerCase();

export default function SuraIndex({ suras }: { suras: SuraMeta[] }) {
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const t = norm(q.trim());
    if (!t) return suras;
    return suras.filter((s) => String(s.n) === t || norm(s.en).includes(t) || s.ar.includes(q.trim()));
  }, [q, suras]);

  return (
    <div>
      <label className="relative mb-4 block">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Rechercher une sourate (nom ou numéro)"
          className="w-full rounded-full border border-border bg-card py-3 pl-11 pr-4 text-sm text-foreground outline-none transition-shadow placeholder:text-muted-foreground focus:ring-2 focus:ring-ring/40"
        />
      </label>

      {list.length === 0 ? (
        <p className="py-12 text-center text-muted-foreground">Aucune sourate trouvée.</p>
      ) : (
        <ul className="grid gap-2 sm:grid-cols-2">
          {list.map((s) => (
            <li key={s.n}>
              <Link
                href={`/coran/page/${s.page}`}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                  {s.n}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-foreground">{s.en}</span>
                  <span className="block text-xs text-muted-foreground">{s.count} versets</span>
                </span>
                <span className="font-amiri text-xl text-foreground" dir="rtl" lang="ar">
                  {s.ar}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

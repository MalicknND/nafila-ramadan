import Link from "next/link";
import { cn } from "@/lib/utils";

/** Onglets Sourates / Juz de la section Coran. */
export default function CoranTabs({ active }: { active: "sourates" | "juz" }) {
  const tabs = [
    { key: "sourates", href: "/coran", label: "114 sourates" },
    { key: "juz", href: "/coran/juz", label: "30 juz" },
  ] as const;
  return (
    <div className="mb-5 grid grid-cols-2 gap-1 rounded-full border border-border bg-card p-1" role="tablist">
      {tabs.map((t) => (
        <Link
          key={t.key}
          href={t.href}
          role="tab"
          aria-selected={active === t.key}
          className={cn(
            "rounded-full py-2 text-center text-sm font-medium transition-colors",
            active === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
          )}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );
}

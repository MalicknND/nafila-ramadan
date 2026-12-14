"use client";

import { useState } from "react";
import { BookOpen, Calendar, Moon, MoonStar, Sun } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useDarkMode, useRamadanStart } from "@/components/Providers";
import RamadanDateDialog from "@/components/RamadanDateDialog";

const NAV = [
  { href: "/", label: "Nuits", icon: MoonStar, match: (p: string) => p === "/" || p.startsWith("/nuit") },
  { href: "/coran", label: "Coran", icon: BookOpen, match: (p: string) => p.startsWith("/coran") },
];

export default function Header() {
  const { isDark, toggle: toggleDark } = useDarkMode();
  const { isSet } = useRamadanStart();
  const pathname = usePathname();
  const [showDateDialog, setShowDateDialog] = useState(false);

  const handleLogoClick = (e: React.MouseEvent) => {
    if (pathname === "/") {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const iconBtn =
    "flex h-9 w-9 items-center justify-center rounded-full text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground";

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-lg">
        <div className="container mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-2">
          <Link href="/" onClick={handleLogoClick} className="flex shrink-0 items-center gap-2" aria-label="Nafila Ramadan, accueil">
            <Image src="/logo.png" alt="" width={44} height={44} priority />
            <span className="hidden font-amiri text-xl font-bold text-foreground sm:inline">Nafila</span>
          </Link>

          <nav className="flex items-center gap-1 rounded-full bg-secondary/70 p-1" aria-label="Navigation principale">
            {NAV.map(({ href, label, icon: Icon, match }) => {
              const active = match(pathname);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-secondary-foreground hover:bg-background/60"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-0.5">
            <button
              onClick={() => setShowDateDialog(true)}
              className={`${iconBtn} relative`}
              aria-label={isSet ? "Changer la date de début du Ramadan" : "Définir la date de début du Ramadan"}
              title={isSet ? "Changer la date de début du Ramadan" : "Définir la date de début du Ramadan"}
            >
              <Calendar className="h-[18px] w-[18px]" />
              {!isSet && <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />}
            </button>
            <button onClick={toggleDark} className={iconBtn} aria-label={isDark ? "Passer en mode clair" : "Passer en mode sombre"}>
              {isDark ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </div>
      </header>

      <RamadanDateDialog open={showDateDialog} onClose={() => setShowDateDialog(false)} />
    </>
  );
}

"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import RamadanSetup from "@/components/RamadanSetup";
import { useRamadanStart } from "@/components/Providers";

interface RamadanDateDialogProps {
  open: boolean;
  onClose: () => void;
}

export default function RamadanDateDialog({ open, onClose }: RamadanDateDialogProps) {
  const { startDate } = useRamadanStart();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Date de début du Ramadan"
    >
      <div className="relative w-full max-w-md" onClick={(e) => e.stopPropagation()}>
        <button
          onClick={onClose}
          className="absolute -right-2 -top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-muted text-muted-foreground hover:bg-muted/80"
          aria-label="Fermer"
        >
          <X className="h-4 w-4" />
        </button>
        <RamadanSetup initialDate={startDate} compact onSuccess={onClose} />
      </div>
    </div>
  );
}

export interface MushafAyah {
  n: number;
  t: string;
}

export interface MushafSegment {
  s: number;
  en: string;
  ar: string;
  /** true si le segment commence au verset 1 (début de sourate) */
  start: boolean;
  ayahs: MushafAyah[];
}

export interface MushafPage {
  p: number;
  juz: number;
  segs: MushafSegment[];
}

export const TOTAL_PAGES = 604;

const ARABIC_DIGITS = ["٠", "١", "٢", "٣", "٤", "٥", "٦", "٧", "٨", "٩"];

/** 12 → « ١٢ » */
export const toArabicDigits = (n: number) =>
  String(n)
    .split("")
    .map((d) => ARABIC_DIGITS[Number(d)])
    .join("");

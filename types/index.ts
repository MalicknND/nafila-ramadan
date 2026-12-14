export interface Surah {
  name: string;
  nameWolof: string;
  count: number;
  /** Numéro de la sourate dans le Coran (1–114) */
  sura: number;
  /** Si renseigné, seul ce verset est affiché (ex. Ayatul Kursi = 2:255) */
  ayah?: number;
}

export interface NafilaNight {
  night: number;
  rakaat: number;
  surahs: Surah[];
  extraInstructions?: { wo: string; fr: string };
  benefitsWolof: string;
  benefitsFrench: string;
  titleWolof: string;
  titleFrench: string;
}

export type Language = "wo" | "fr";

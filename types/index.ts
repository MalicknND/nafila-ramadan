export interface Surah {
  name: string;
  nameWolof: string;
  count: number;
  /** Numéro de la sourate dans le Coran (1–114) */
  sura: number;
  /** Si renseigné, seul ce verset est affiché (numérotation Warsh : Ayatul Kursi = 2:253-254) */
  ayah?: number;
  /** Dernier verset de la plage commençant à `ayah` (par défaut, `ayah` seul) */
  ayahEnd?: number;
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

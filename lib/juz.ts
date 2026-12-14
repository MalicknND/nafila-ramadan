export interface JuzSegment {
  s: number;
  from: number;
  to: number;
}

export interface JuzMeta {
  n: number;
  segments: JuzSegment[];
  startAr: string;
  startEn: string;
  /** Première page du mushaf du juz */
  page: number;
}

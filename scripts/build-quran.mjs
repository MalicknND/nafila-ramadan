// Génère public/quran/index.json et public/quran/<n>.json depuis scripts/source/warsh-data.json
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const src = JSON.parse(readFileSync(new URL("./source/warsh-data.json", import.meta.url), "utf8"));
const out = new URL("../public/quran/", import.meta.url);
mkdirSync(out, { recursive: true });

const bySura = new Map();
for (const a of src) {
  if (!bySura.has(a.sura_no)) {
    bySura.set(a.sura_no, { n: a.sura_no, ar: a.sura_name_ar.trim(), en: a.sura_name_en.trim(), ayahs: [] });
  }
  bySura.get(a.sura_no).ayahs.push({ n: a.aya_no, t: a.aya_text.replace(/ /g, " ").trim(), p: a.page });
}

const index = [];
for (const s of [...bySura.values()].sort((a, b) => a.n - b.n)) {
  writeFileSync(new URL(`${s.n}.json`, out), JSON.stringify(s));
  index.push({ n: s.n, ar: s.ar, en: s.en, count: s.ayahs.length });
}

// Pages du mushaf (1..604) : un verset appartient à la page où il commence
const clean = (t) => t.replace(/ /g, " ").trim();
const pages = new Map();
for (const a of src) {
  const p = parseInt(String(a.page), 10);
  if (!pages.has(p)) pages.set(p, { p, juz: a.jozz, segs: [] });
  const pg = pages.get(p);
  let seg = pg.segs[pg.segs.length - 1];
  if (!seg || seg.s !== a.sura_no) {
    seg = { s: a.sura_no, en: a.sura_name_en.trim(), ar: a.sura_name_ar.trim(), start: a.aya_no === 1, ayahs: [] };
    pg.segs.push(seg);
  }
  seg.ayahs.push({ n: a.aya_no, t: clean(a.aya_text) });
}
const pageDir = new URL("page/", out);
mkdirSync(pageDir, { recursive: true });
for (const pg of pages.values()) writeFileSync(new URL(`${pg.p}.json`, pageDir), JSON.stringify(pg));
const firstPageOfSura = new Map();
const firstPageOfJuz = new Map();
for (const pg of [...pages.values()].sort((a, b) => a.p - b.p)) {
  for (const seg of pg.segs) if (seg.start && !firstPageOfSura.has(seg.s)) firstPageOfSura.set(seg.s, pg.p);
  if (!firstPageOfJuz.has(pg.juz)) firstPageOfJuz.set(pg.juz, pg.p);
}
for (const s of index) s.page = firstPageOfSura.get(s.n);
console.log(`${pages.size} pages générées`);
writeFileSync(new URL("index.json", out), JSON.stringify(index));

// Juz (1..30) : segments { s: sourate, from, to } dans l'ordre de lecture
const nameOf = new Map(index.map((s) => [s.n, s]));
const juz = new Map();
for (const a of src) {
  if (!juz.has(a.jozz)) juz.set(a.jozz, { n: a.jozz, segments: [] });
  const j = juz.get(a.jozz);
  const last = j.segments[j.segments.length - 1];
  if (last && last.s === a.sura_no) last.to = a.aya_no;
  else j.segments.push({ s: a.sura_no, from: a.aya_no, to: a.aya_no });
}
const juzIndex = [...juz.values()]
  .sort((a, b) => a.n - b.n)
  .map((j) => ({ ...j, page: firstPageOfJuz.get(j.n), startAr: nameOf.get(j.segments[0].s).ar, startEn: nameOf.get(j.segments[0].s).en }));
writeFileSync(new URL("juz.json", out), JSON.stringify(juzIndex));
console.log(`${juzIndex.length} juz générés`);
console.log(`${index.length} sourates générées`);

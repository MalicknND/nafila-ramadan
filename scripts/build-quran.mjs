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
writeFileSync(new URL("index.json", out), JSON.stringify(index));
console.log(`${index.length} sourates générées`);

# Nafila Ramadan

Les 30 Nafila du Ramadan (Khuratul Ayni — Serigne Souhaibou Mbacké, compilés par Serigne Ibra Ndoye), avec le texte du Coran en **riwayat Warsh**.

Next.js 16 (App Router) · React 19 · Tailwind CSS 4 · TypeScript.

## Démarrer

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Le Coran en Warsh

- Police : `public/fonts/uthmanic_warsh.woff2` (KFGQPC Uthmanic Warsh).
- Source des versets : `scripts/source/warsh-data.json`.
- Les fichiers par sourate (`public/quran/<n>.json` + `index.json`) sont **générés** :

```bash
node scripts/build-quran.mjs
```

- Chaque sourate d'une nuit (`data/ramadan.ts`) porte son numéro `sura` (et `ayah` pour un verset seul, ex. Ayatul Kursi = 2:255) afin d'afficher le texte directement dans la page de la nuit.

## Branches

- `main` : production
- `develop` : développement courant

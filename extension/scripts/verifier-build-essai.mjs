#!/usr/bin/env node
// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// 14.15 point 1 : garde-fou sur le seul build jamais remis à un testeur.
// Lit ce qui a été COMPILÉ dans dist/chrome-essai et refuse s'il porte N3 actif.
// Lancé automatiquement après `npm run build:chrome` (postbuild:chrome) : la
// sûreté ne repose pas sur une étape qu'on se rappelle.
// Audit du 27/11/2026 (L4), spec 14.96 : le dossier est un paramètre (chrome-essai par défaut, firefox-essai,
// firefox-amo-liste) ; le build Firefox est contrôlé après sa construction et juste avant sa signature Mozilla.
//   node scripts/verifier-build-essai.mjs [dossier de dist]
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DOSSIERS_REMIS = ['chrome-essai', 'firefox-essai', 'firefox-amo-liste'];
const NOM = process.argv[2] ?? 'chrome-essai';
if (!DOSSIERS_REMIS.includes(NOM)) {
  console.error(`REFUS : « ${NOM} » n'est pas un build remis (attendu : ${DOSSIERS_REMIS.join(', ')}).`);
  process.exit(1);
}
const DOSSIER = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist', NOM);
if (!existsSync(join(DOSSIER, 'manifest.json'))) {
  console.error(`REFUS : ${DOSSIER} absent ou incomplet — aucun build d'essai à valider.`);
  process.exit(1);
}
const assets = join(DOSSIER, 'assets');
const compiles = readdirSync(assets).filter((f) => f.endsWith('.js')).map((f) => readFileSync(join(assets, f), 'utf8'));
const avecDrapeau = compiles.filter((t) => /n3ParScoreActif:/.test(t));
const actif = avecDrapeau.some((t) => /n3ParScoreActif:(!0|true)/.test(t));
const eteint = avecDrapeau.some((t) => /n3ParScoreActif:(!1|false)/.test(t));
if (actif || !eteint) {
  console.error(`REFUS : dist/${NOM} ne porte pas le plafond N2 (14.5) — NE PAS DISTRIBUER. (drapeau éteint trouvé : ${eteint}, allumé : ${actif})`);
  process.exit(1);
}
// 14.33 B et C : le build remis ne porte jamais le serveur local ni la clé jetable du build d'essai des listes.
if (compiles.some((t) => /127\.0\.0\.1:\d{2,5}\//.test(t))) {
  console.error(`REFUS : dist/${NOM} porte une adresse de publication locale (build d'essai de bout en bout) — NE PAS DISTRIBUER.`);
  process.exit(1);
}
// 14.98 H (lot V2) : les quatre images du bouclier « officiel » sont dans le build, et aucune n'est exposée aux pages
// web (une ressource accessible permettrait à un site de détecter l'extension).
const manquantes = [16, 32, 48, 128].map((t) => `src/icones/icone-officiel-${t}.png`).filter((f) => !existsSync(join(DOSSIER, f)));
if (manquantes.length) {
  console.error(`REFUS : dist/${NOM} n'a pas les icônes du bouclier officiel : ${manquantes.join(', ')}.`);
  process.exit(1);
}
const war = JSON.stringify(JSON.parse(readFileSync(join(DOSSIER, 'manifest.json'), 'utf8')).web_accessible_resources ?? []);
if (/icone-officiel/.test(war)) {
  console.error(`REFUS : dist/${NOM} expose les icônes du bouclier aux pages web (web_accessible_resources).`);
  process.exit(1);
}
console.log(`OK : dist/${NOM} porte le plafond N2 (N3 par score éteint) et les icônes du bouclier officiel, prêt pour la remise.`);

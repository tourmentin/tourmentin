// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// 14.98 H (lot V2) : vérification en navigateur réel du bouclier vert sur la voile du logo. Vrai build
// (dist/chrome-essai). chrome.action n'a pas de getIcon : on enveloppe chrome.action.setIcon dans le service worker
// pour noter chaque appel (jeu d'images, onglet) et surtout s'il a RÉUSSI (un chemin faux rejette la promesse, ce que
// le service worker avale). Aucune saisie ; les adresses visitées sont servies localement sous leurs vrais noms
// d'hôte : rien ne sort.
//
// À exécuter depuis extension/, après `npm run build:chrome` :
//   node tests/e2e/verifier-bouclier.mjs
import { chromium } from 'playwright';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICI = dirname(fileURLToPath(import.meta.url));
const DIST = join(ICI, '..', '..', 'dist', 'chrome-essai');
const PAGES = join(ICI, '..', 'pages');

let echecs = 0;
function verifier(libelle, condition, detail = '') {
  console.log(`${condition ? 'OK    ' : 'ÉCHEC '} ${libelle}${detail ? ' — ' + detail : ''}`);
  if (!condition) echecs++;
}

const PAGE_N2 = `<!doctype html><html><head><title>Espace Particulier</title></head>
<body><p>Espace Particulier — DGFiP, avis d'imposition, taxe d'habitation</p>
<form><input type="password" name="mdp"></form></body></html>`;
const SITES = {
  'impots.gouv.fr': '<!doctype html><title>Impôts</title><p>site officiel factice</p><form><input type="password" name="mdp"></form>',
  'forum-exemple.fr': readFileSync(join(PAGES, 'legitimes', '05-forum.html'), 'utf8'),
  'impots-gouv.fr': PAGE_N2,
};

const context = await chromium.launchPersistentContext(mkdtempSync(join(tmpdir(), 'tourmentin-bouclier-')), {
  channel: 'chromium',
  headless: false,
  args: [`--disable-extensions-except=${DIST}`, `--load-extension=${DIST}`],
});
for (const [hote, corps] of Object.entries(SITES)) {
  await context.route(`https://${hote}/**`, (route) => route.fulfill({ status: 200, contentType: 'text/html', body: corps }));
}
await new Promise((r) => setTimeout(r, 2500));
for (const p of context.pages()) if (p.url().includes('premier-lancement')) await p.close();
const sw = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));

// Espion : garde l'appel d'origine, note le résultat. Réinstallé avant chaque visite (le SW peut redémarrer).
const installerEspion = () => sw.evaluate(() => {
  const g = globalThis;
  g.__appelsIcone = [];
  if (!g.__setIconOrigine) g.__setIconOrigine = chrome.action.setIcon.bind(chrome.action);
  chrome.action.setIcon = (details) => {
    const chemin = String(Object.values(details.path ?? {})[0] ?? '');
    const entree = { tabId: details.tabId, officiel: chemin.includes('icone-officiel'), chemin, ok: null, erreur: '' };
    g.__appelsIcone.push(entree);
    return g.__setIconOrigine(details).then(
      (r) => { entree.ok = true; return r; },
      (e) => { entree.ok = false; entree.erreur = String(e?.message ?? e); throw e; },
    );
  };
});
const lireAppels = () => sw.evaluate(() => globalThis.__appelsIcone ?? []);

async function visiter(hote) {
  await installerEspion();
  const page = await context.newPage();
  await page.goto(`https://${hote}/`);
  await page.waitForTimeout(2500);
  const tabId = await sw.evaluate(async (h) => (await chrome.tabs.query({ url: `https://${h}/*` }))[0]?.id, hote);
  const appels = (await lireAppels()).filter((a) => a.tabId === tabId);
  const badge = await sw.evaluate((t) => chrome.action.getBadgeText({ tabId: t }), tabId);
  await page.close();
  return { appels, dernier: appels.at(-1), badge };
}

// 1. Site du socle (impots.gouv.fr), N0 : bouclier, et l'appel réussit (chemins valides dans Chrome).
const officiel = await visiter('impots.gouv.fr');
verifier('impots.gouv.fr : le dernier appel pose le bouclier', officiel.dernier?.officiel === true, JSON.stringify(officiel.dernier));
verifier('impots.gouv.fr : Chrome accepte les images du bouclier (promesse résolue)', officiel.dernier?.ok === true, officiel.dernier?.erreur);
verifier('impots.gouv.fr : tous les appels setIcon ont réussi', officiel.appels.every((a) => a.ok === true), JSON.stringify(officiel.appels));
verifier('impots.gouv.fr : aucun badge « ! »', officiel.badge === '', `badge « ${officiel.badge} »`);

// 2. Site inconnu, N0 : icône normale.
const inconnu = await visiter('forum-exemple.fr');
verifier('forum-exemple.fr : icône normale', inconnu.dernier?.officiel === false, JSON.stringify(inconnu.dernier));
verifier('forum-exemple.fr : appel réussi', inconnu.dernier?.ok === true, inconnu.dernier?.erreur);

// 3. Imitation N2 : jamais de bouclier, badge d'alerte.
const imitation = await visiter('impots-gouv.fr');
verifier('impots-gouv.fr (imitation) : aucun bouclier', imitation.appels.every((a) => !a.officiel), JSON.stringify(imitation.appels));
verifier('impots-gouv.fr (imitation) : badge d\'alerte', /^!+$/.test(imitation.badge), `badge « ${imitation.badge} »`);

// 4. Même onglet, navigation officiel → inconnu : le bouclier s'en va.
await installerEspion();
const page = await context.newPage();
await page.goto('https://impots.gouv.fr/');
await page.waitForTimeout(2500);
await page.goto('https://forum-exemple.fr/');
await page.waitForTimeout(2500);
const tabId = await sw.evaluate(async () => (await chrome.tabs.query({ url: 'https://forum-exemple.fr/*' }))[0]?.id);
const suite = (await lireAppels()).filter((a) => a.tabId === tabId);
verifier('même onglet : bouclier posé sur impots.gouv.fr', suite.some((a) => a.officiel), JSON.stringify(suite));
verifier('même onglet : icône normale après navigation vers un site inconnu', suite.at(-1)?.officiel === false, JSON.stringify(suite.at(-1)));

await context.close();
console.log(echecs === 0 ? '\nTout est conforme.' : `\n${echecs} échec(s).`);
process.exit(echecs === 0 ? 0 : 1);

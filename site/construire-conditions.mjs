// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// 14.98 H (20/12/2026, demande de Ph) : /conditions, conditions d'utilisation de l'extension et des comptes de tourmentin.fr.
// Produit site/publie/conditions/index.html. Les faits repris ici viennent de la spec (14.83 non-responsabilité, 14.19 rôles,
// confidentialité) ; relecture juridique conseillée, non faite.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CSS_COMMUN, FAVICON, COURRIEL, entete, pied } from './identite.mjs';

const ICI = dirname(fileURLToPath(import.meta.url));
const DATE = '20 décembre 2026';
const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Conditions d'utilisation — Tourmentin</title>${FAVICON}
<meta name="description" content="Conditions d'utilisation de l'extension Tourmentin et des comptes de tourmentin.fr : un outil d'aide gratuit, sans garantie, et des déclarations faites de bonne foi.">
<meta name="robots" content="index, follow">
<link rel="canonical" href="https://tourmentin.fr/conditions/">
<style>${CSS_COMMUN}
main{max-width:44rem;margin:0 auto;padding:2rem 1.25rem}
h1{font-size:clamp(1.6rem,3vw,2.2rem);line-height:1.15;margin:0 0 1rem}h2{font-size:1.25rem;margin:2rem 0 .5rem}
.date{color:#5E6F7B}
</style></head><body>
${entete()}
<main>
<h1>Conditions d'utilisation</h1>
<p class="date">Version du ${DATE}.</p>
<p>Ces conditions s'appliquent à l'extension de navigateur Tourmentin et au site tourmentin.fr, y compris aux comptes que l'on peut y créer. Utiliser l'extension ou créer un compte vaut acceptation de ces conditions.</p>

<h2>Qui propose Tourmentin</h2>
<p>Tourmentin est édité par la société DE-TENTES ET CLAPOTIS, dont les coordonnées figurent dans les <a href="/mentions-legales/">mentions légales</a>. Contact : ${COURRIEL}.</p>

<h2>Un service gratuit et libre</h2>
<p>L'extension et le site sont gratuits, sans publicité. Le code de l'extension est publié sous la licence libre AGPL-3.0 : chacun peut le lire, le vérifier et le réutiliser dans les conditions de cette licence.</p>

<h2>Un outil d'aide, pas une garantie</h2>
<p>Tourmentin vous aide à repérer les pages qui imitent un service connu au moment où vous allez saisir un identifiant ou un numéro de carte. Il ne garantit pas que vous ne serez jamais trompé :</p>
<ul>
<li>un faux site peut lui échapper (site très récent, imitation lointaine, service qu'il ne connaît pas, page conçue pour le déjouer) ;</li>
<li>une page légitime peut, à l'inverse, être signalée à tort ;</li>
<li>l'absence d'alerte ne prouve pas qu'une page est sûre.</li>
</ul>
<p>Restez prudent : tapez vous-même l'adresse d'un site sensible ou passez par vos favoris plutôt que par le lien d'un message. Tourmentin est fourni tel quel ; dans les limites permises par la loi, son éditeur ne peut être tenu responsable d'une fraude qu'il n'aurait pas détectée ni d'une alerte donnée à tort.</p>

<h2>Les listes de sites</h2>
<p>Un site n'est présenté comme « officiel vérifié » qu'après le contrôle d'une personne de confiance, et un site n'est inscrit comme frauduleux qu'après examen. Ces listes peuvent contenir des erreurs : si vous en voyez une, signalez-la depuis l'icône de l'extension ou par courriel. Les noms et marques des services cités appartiennent à leurs titulaires ; Tourmentin n'a aucun lien avec eux.</p>

<h2>Votre compte</h2>
<p>Le compte est facultatif : l'extension fonctionne sans. Si vous en créez un, vous vous engagez à :</p>
<ul>
<li>donner une adresse e-mail qui est la vôtre, et la confirmer ;</li>
<li>garder votre mot de passe pour vous ; vous êtes responsable de ce qui est fait avec votre compte ;</li>
<li>ne créer qu'un compte, et ne pas choisir un identifiant qui imite une autre personne, une marque ou un service public.</li>
</ul>
<p>Vous pouvez demander la suppression de votre compte et de votre adresse e-mail à tout moment, en écrivant à ${COURRIEL}.</p>

<h2>Vos déclarations</h2>
<p>Tourmentin fonctionne à plusieurs : vos déclarations (« Signaler comme site officiel », « Cette page est frauduleuse ») aident les autres utilisateurs. Elles doivent être faites de bonne foi. Il est interdit :</p>
<ul>
<li>de déclarer sciemment un site légitime comme frauduleux, ou un faux site comme officiel, par exemple pour nuire à un concurrent ;</li>
<li>d'envoyer des déclarations en masse ou de façon automatisée, ou de contourner les limites du service ;</li>
<li>d'utiliser le site pour une activité illicite ou pour perturber son fonctionnement.</li>
</ul>
<p>Les administrateurs examinent les déclarations et peuvent les rejeter sans avoir à s'en justifier. En cas d'abus, ils peuvent suspendre ou supprimer un compte. Le statut d'utilisateur de confiance est proposé par les administrateurs ; il peut être retiré à tout moment.</p>

<h2>Vos données</h2>
<p>Ce que l'extension lit, ce qu'elle envoie et ce qu'elle n'envoie jamais est décrit dans la <a href="/confidentialite/">politique de confidentialité</a>.</p>

<h2>Disponibilité et évolution</h2>
<p>Le site et les listes de sites sont fournis sans engagement de disponibilité : ils peuvent être interrompus, notamment pour maintenance. L'extension continue alors de fonctionner avec les dernières listes reçues. Ces conditions peuvent évoluer ; la date de la version en vigueur figure en haut de cette page.</p>

<h2>Droit applicable</h2>
<p>Ces conditions sont soumises au droit français.</p>
</main>
${pied()}
</body></html>
`;
mkdirSync(join(ICI, 'publie', 'conditions'), { recursive: true });
writeFileSync(join(ICI, 'publie', 'conditions', 'index.html'), html);
console.log('site/publie/conditions/index.html écrit');

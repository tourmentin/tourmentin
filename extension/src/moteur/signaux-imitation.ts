// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Axe I — Imitation, chapitre 5.3. Chaque signal est évalué pour une empreinte
// de marque donnée (I1-I6), ou indépendamment de toute marque (I7, I8, qui ne
// jugent que la forme du domaine).
import { POIDS_IMITATION, NB_TERMES_FAIBLES_MIN_I2, NB_COULEURS_MIN_I6, LONGUEUR_NOM_LONG_I4, LONGUEUR_NOM_MOYEN_I4, LONGUEUR_RACINE_LONGUE_I3 } from './constantes.js';
import { distanceDamerauLevenshtein, sansDernierLabel } from './distance.js';
import { analyserHote, appartientAuxDomaines, contientTokenHorsSuffixe, possedeLabelPunycodeMeleALatin } from './domaine.js';
import { contientMotsEntiers, contientTerme, compterTermesPresents, jetons, normaliser } from './texte.js';
import type { Config, EmpreinteMarque, EntreeAnalyse, SignalDeclenche } from './types.js';

function texteComplet(entree: EntreeAnalyse): string {
  return normaliser(`${entree.titre} ${entree.texteVisible}`);
}

export function evaluerI1(entree: EntreeAnalyse, empreinte: EmpreinteMarque, config?: Config): SignalDeclenche | null {
  const texte = texteComplet(entree);
  const termeFortTrouve = empreinte.termesForts.find((t) => contientTerme(texte, t));
  if (termeFortTrouve) {
    return { code: 'I1', poids: POIDS_IMITATION.I1, famille: 'textuelle', detail: `terme fort "${termeFortTrouve}"` };
  }
  const motCleTrouve = config?.motsClesPersonnels.find((t) => contientTerme(texte, t));
  if (motCleTrouve) {
    return { code: 'I1', poids: POIDS_IMITATION.I1, famille: 'textuelle', detail: `mot-clé personnel "${motCleTrouve}"` };
  }
  return null;
}

export function evaluerI2(entree: EntreeAnalyse, empreinte: EmpreinteMarque): SignalDeclenche | null {
  const texte = texteComplet(entree);
  const nb = compterTermesPresents(texte, empreinte.termesFaibles);
  if (nb >= NB_TERMES_FAIBLES_MIN_I2) {
    return { code: 'I2', poids: POIDS_IMITATION.I2, famille: 'textuelle', detail: `${nb} termes faibles` };
  }
  return null;
}

/** Nom choisi par le titulaire du domaine : domaine enregistrable sans son suffixe public (`caf-allocations`). */
function nomEnregistre(domaineEnregistrable: string, suffixePublic: string): string {
  const fin = `.${suffixePublic}`;
  return suffixePublic && domaineEnregistrable.endsWith(fin) ? domaineEnregistrable.slice(0, -fin.length) : domaineEnregistrable;
}

/**
 * I3 — racine de la marque dans l'adresse, hors des domaines de la marque (ceux-ci sont écartés en amont, C1).
 * v1.175 (audit, R2 et R4) :
 * - sous-domaines et chemin : en mot entier, la racine compte seule ; en morceau de mot (`/carte-cafe`), une
 *   racine courte ne compte que si le texte confirme la marque ;
 * - domaine enregistrable (`caf-allocations.fr`, `lcl-connexion.fr`) : en mot entier, une racine longue compte
 *   seule et une courte seulement confirmée ; en morceau de mot, seulement une racine longue confirmée.
 */
export function evaluerI3(entree: EntreeAnalyse, empreinte: EmpreinteMarque, texteConfirme = false): SignalDeclenche | null {
  if (!entree.url) return null;
  // Garde propre au signal (C1 l'applique déjà en amont) : la marque n'imite pas ses propres domaines.
  if (appartientAuxDomaines(entree.url.domaineEnregistrable, empreinte.domaines)) return null;
  const zoneSuspecte = `${entree.url.sousDomaines.join('.')} ${entree.url.chemin}`;
  const domaineEnregistrableNormalise = normaliser(entree.url.domaineEnregistrable);
  const nom = nomEnregistre(entree.url.domaineEnregistrable, entree.url.suffixePublic);
  const confirmee = texteConfirme ? ', confirmée par le texte' : '';
  for (const racine of empreinte.racinesTypo) {
    const longue = jetons(racine).join('').length >= LONGUEUR_RACINE_LONGUE_I3;
    if (!contientTerme(domaineEnregistrableNormalise, racine)) {
      const entiere = contientMotsEntiers(zoneSuspecte, racine);
      if (entiere || (contientTerme(normaliser(zoneSuspecte), racine) && (longue || texteConfirme))) {
        const precision = entiere || longue ? '' : confirmee;
        return { code: 'I3', poids: POIDS_IMITATION.I3, famille: 'lexicale-url', detail: `racine "${racine}" hors domaine enregistrable${precision}` };
      }
      continue;
    }
    const entiere = contientMotsEntiers(nom, racine);
    const morceau = !entiere && contientTerme(normaliser(nom), racine);
    if ((entiere && (longue || texteConfirme)) || (morceau && longue && texteConfirme)) {
      const precision = entiere && longue ? '' : confirmee;
      return { code: 'I3', poids: POIDS_IMITATION.I3, famille: 'lexicale-url', detail: `racine "${racine}" dans le domaine enregistrable${precision}` };
    }
  }
  return null;
}

/**
 * La proximité de nom retient-elle I4 ? Gradué par la longueur du nom de la marque (v1.174, R1) :
 * voir LONGUEUR_NOM_LONG_I4 / LONGUEUR_NOM_MOYEN_I4. `texteConfirme` : I1 ou I2 déclenché pour la même marque.
 */
export function i4Retenu(longueurNom: number, distance: number, texteConfirme: boolean): boolean {
  if (longueurNom >= LONGUEUR_NOM_LONG_I4) return distance <= 2;
  if (longueurNom >= LONGUEUR_NOM_MOYEN_I4) return distance <= 1 || (distance === 2 && texteConfirme);
  return distance <= 1 && texteConfirme;
}

export function evaluerI4(entree: EntreeAnalyse, empreinte: EmpreinteMarque, texteConfirme = false): SignalDeclenche | null {
  if (!entree.url) return null;
  const cible = sansDernierLabel(entree.url.domaineEnregistrable);
  for (const domaineMarque of empreinte.domaines) {
    if (entree.url.domaineEnregistrable === analyserHote(domaineMarque).domaineEnregistrable) continue;
    const reference = sansDernierLabel(analyserHote(domaineMarque).domaineEnregistrable);
    const distance = distanceDamerauLevenshtein(cible, reference);
    if (i4Retenu(reference.length, distance, texteConfirme)) {
      const confirmation = texteConfirme && reference.length < LONGUEUR_NOM_LONG_I4 ? ', confirmée par le texte' : '';
      return { code: 'I4', poids: POIDS_IMITATION.I4, famille: 'lexicale-url', detail: `distance ${distance} de "${domaineMarque}"${confirmation}` };
    }
  }
  return null;
}

export function evaluerI5(entree: EntreeAnalyse, empreinte: EmpreinteMarque): SignalDeclenche | null {
  if (!entree.url) return null;
  const hash = entree.ressources.faviconHash;
  if (!hash || !empreinte.faviconHash.includes(hash)) return null;
  if (appartientAuxDomaines(entree.url.domaineEnregistrable, empreinte.domaines)) return null;
  return { code: 'I5', poids: POIDS_IMITATION.I5, famille: 'visuelle', detail: 'empreinte de favicon identique, domaine différent' };
}

export function evaluerI6(entree: EntreeAnalyse, empreinte: EmpreinteMarque): SignalDeclenche | null {
  const couleursMarque = new Set(empreinte.couleurs.map((c) => c.toLowerCase()));
  const nb = entree.ressources.couleursDominantes.filter((c) => couleursMarque.has(c.toLowerCase())).length;
  if (nb >= NB_COULEURS_MIN_I6) {
    return { code: 'I6', poids: POIDS_IMITATION.I6, famille: 'visuelle', detail: `${nb} couleurs dominantes communes` };
  }
  return null;
}

export function evaluerI7(entree: EntreeAnalyse): SignalDeclenche | null {
  if (!entree.url) return null;
  if (possedeLabelPunycodeMeleALatin(entree.url.hote)) {
    return { code: 'I7', poids: POIDS_IMITATION.I7, famille: 'lexicale-url', detail: 'label punycode mêlé à un label latin' };
  }
  return null;
}

export function evaluerI8(entree: EntreeAnalyse): SignalDeclenche | null {
  if (!entree.url) return null;
  if (contientTokenHorsSuffixe(entree.url.hote, entree.url.suffixePublic, 'gouv')) {
    return { code: 'I8', poids: POIDS_IMITATION.I8, famille: 'lexicale-url', detail: '"gouv" hors du suffixe public réel' };
  }
  return null;
}

export interface ResultatAxeImitation {
  score: number;
  marqueDetectee?: string;
  signaux: SignalDeclenche[];
  famillesIndependantes: number;
}

function evaluerSignauxPourMarque(entree: EntreeAnalyse, empreinte: EmpreinteMarque, config?: Config): SignalDeclenche[] {
  const i1 = evaluerI1(entree, empreinte, config);
  const i2 = evaluerI2(entree, empreinte);
  const texteConfirme = i1 !== null || i2 !== null;
  const signaux = [
    i1,
    i2,
    evaluerI3(entree, empreinte, texteConfirme),
    evaluerI4(entree, empreinte, texteConfirme),
    evaluerI5(entree, empreinte),
    evaluerI6(entree, empreinte),
    evaluerI7(entree),
    evaluerI8(entree),
  ];
  return signaux.filter((s): s is SignalDeclenche => s !== null);
}

export function compterFamillesIndependantes(signaux: SignalDeclenche[]): number {
  return new Set(signaux.map((s) => s.famille)).size;
}

/**
 * Évalue l'axe I pour chaque marque du socle et retient la marque dont les
 * signaux totalisent le score le plus élevé (« la marque détectée »). En cas
 * d'égalité de score, le niveau d'alerte est inchangé (il ne dépend que du
 * score), mais N3 nomme la marque à l'usager -- 12.3.3.12 : le départage ne
 * doit donc pas dépendre de l'ordre d'appel. Trié sur l'identifiant de marque
 * (ordre alphabétique) avant le parcours, indépendamment de l'ordre reçu en
 * paramètre : chargerSocle() livre déjà ses entrées triées ainsi (5.3,
 * generer.ts), ce tri est une garantie de l'axe lui-même, pas une confiance
 * faite à l'appelant.
 */
export function evaluerAxeImitation(entree: EntreeAnalyse, socle: EmpreinteMarque[], config?: Config): ResultatAxeImitation {
  let meilleur: { empreinte: EmpreinteMarque; signaux: SignalDeclenche[]; score: number } | undefined;

  const socleTrie = [...socle].sort((a, b) => a.id.localeCompare(b.id));
  for (const empreinte of socleTrie) {
    // Audit du 27/11/2026 (C1) : une marque n'imite pas ses propres domaines. Sans ce filtre, francetravail.fr
    // était comparé à francetravail.io (I4, distance 0) et une racine dans le chemin (I3) menait à N1 sur le
    // site officiel. Z2 ne court-circuite que si I1/I2 sont présents ; le filtre vaut pour tous les cas.
    if (entree.url && appartientAuxDomaines(entree.url.domaineEnregistrable, empreinte.domaines)) continue;
    const signaux = evaluerSignauxPourMarque(entree, empreinte, config);
    const score = Math.min(100, signaux.reduce((total, s) => total + s.poids, 0));
    if (!meilleur || score > meilleur.score) {
      meilleur = { empreinte, signaux, score };
    }
  }

  if (!meilleur || meilleur.score === 0) {
    return { score: 0, signaux: [], famillesIndependantes: 0 };
  }

  return {
    score: meilleur.score,
    marqueDetectee: meilleur.empreinte.id,
    signaux: meilleur.signaux,
    famillesIndependantes: compterFamillesIndependantes(meilleur.signaux),
  };
}

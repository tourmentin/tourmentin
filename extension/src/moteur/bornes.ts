// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Audit du 27/11/2026 (E3, E5), spec 14.95 : forme et taille d'une EntreeAnalyse.
// Une page hostile peut gonfler ce que l'adaptateur relève (des dizaines de milliers de liens ou de champs) :
// le rapport, gardé par frame dans le stockage de session du navigateur, saturait le quota et plus aucun verdict n'était
// rendu, en silence. Le script de contenu borne ce qu'il envoie ; le service worker revérifie la forme et
// borne à nouveau ce qu'il reçoit (il ne fait pas confiance à l'expéditeur). Fonctions pures.
import type { EntreeAnalyse } from './types.js';

export const PLAFONDS_ENTREE = {
  liens: 500,
  formulaires: 50,
  champsParFormulaire: 100,
  comportements: 50,
  logos: 20,
  couleurs: 20,
  /** Même valeur que LONGUEUR_MAX_TEXTE_VISIBLE (adaptateurs/texte-visible.ts). */
  texteVisible: 20_000,
  titre: 1_000,
  /** Toute autre chaîne : adresse, libellé, nom de champ... */
  chaine: 2_048,
} as const;

const chaine = (s: string, max: number = PLAFONDS_ENTREE.chaine): string => (s.length > max ? s.slice(0, max) : s);
const chaineOpt = (s: string | undefined): string | undefined => (s === undefined ? undefined : chaine(s));

/** Copie bornée : tableaux tronqués, chaînes coupées. Ne change rien à une entrée déjà dans les plafonds. */
export function bornerEntree(e: EntreeAnalyse): EntreeAnalyse {
  return {
    ...e,
    ...(e.url ? { url: { ...e.url, href: chaine(e.url.href), chemin: chaine(e.url.chemin), hote: chaine(e.url.hote), sousDomaines: e.url.sousDomaines.slice(0, 20).map((l) => chaine(l, 253)) } } : {}),
    titre: chaine(e.titre, PLAFONDS_ENTREE.titre),
    texteVisible: chaine(e.texteVisible, PLAFONDS_ENTREE.texteVisible),
    liens: e.liens.slice(0, PLAFONDS_ENTREE.liens).map((l) => ({ ...l, href: chaine(l.href), texteAffiche: chaine(l.texteAffiche, 300) })),
    formulaires: e.formulaires.slice(0, PLAFONDS_ENTREE.formulaires).map((f) => ({
      ...f,
      champs: f.champs.slice(0, PLAFONDS_ENTREE.champsParFormulaire).map((c) => ({
        ...c,
        type: chaine(c.type, 40),
        nom: chaineOpt(c.nom),
        libelle: chaineOpt(c.libelle),
        placeholder: chaineOpt(c.placeholder),
        autocomplete: chaineOpt(c.autocomplete),
      })),
    })),
    ressources: {
      ...e.ressources,
      logosHash: e.ressources.logosHash.slice(0, PLAFONDS_ENTREE.logos),
      couleursDominantes: e.ressources.couleursDominantes.slice(0, PLAFONDS_ENTREE.couleurs),
    },
    comportements: e.comportements.slice(0, PLAFONDS_ENTREE.comportements),
  };
}

const estObjet = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const estChaine = (x: unknown): x is string => typeof x === 'string';
const chaineOuAbsente = (x: unknown): boolean => x === undefined || typeof x === 'string';
const tableauDe = (x: unknown, test: (v: unknown) => boolean): boolean => Array.isArray(x) && x.every(test);

function urlValide(u: unknown): boolean {
  return (
    estObjet(u) &&
    estChaine(u.href) && estChaine(u.hote) && estChaine(u.schema) && estChaine(u.domaineEnregistrable) &&
    estChaine(u.suffixePublic) && tableauDe(u.sousDomaines, estChaine) && estChaine(u.chemin) &&
    typeof u.punycode === 'boolean' && typeof u.estAdresseIp === 'boolean' &&
    (u.dateCreationDomaine === undefined || typeof u.dateCreationDomaine === 'number')
  );
}

function champValide(c: unknown): boolean {
  return (
    estObjet(c) && estChaine(c.type) && typeof c.visible === 'boolean' &&
    chaineOuAbsente(c.nom) && chaineOuAbsente(c.libelle) && chaineOuAbsente(c.placeholder) && chaineOuAbsente(c.autocomplete) &&
    (c.longueurSaisie === undefined || typeof c.longueurSaisie === 'number')
  );
}

function formulaireValide(f: unknown): boolean {
  return estObjet(f) && tableauDe(f.champs, champValide) && typeof f.dansIframeCrossOrigin === 'boolean' &&
    chaineOuAbsente(f.actionDomaineEnregistrable) && chaineOuAbsente(f.domaineFrame);
}

function lienValide(l: unknown): boolean {
  return estObjet(l) && estChaine(l.href) && estChaine(l.texteAffiche) && estChaine(l.domaineEnregistrable);
}

/**
 * La valeur a-t-elle la forme d'une EntreeAnalyse de page ? Garde du service worker sur ANALYSE_FRAME : un message
 * mal formé (script de contenu altéré, version incompatible) est ignoré au lieu de faire échouer l'analyse plus loin.
 * Une entrée de page ne porte jamais `secretReconnu` : ce champ vient du module secrets, pas d'une page.
 */
export function entreeAnalyseValide(x: unknown): x is EntreeAnalyse {
  return (
    estObjet(x) &&
    x.source === 'page' &&
    (x.url === undefined || urlValide(x.url)) &&
    estChaine(x.titre) && estChaine(x.texteVisible) &&
    tableauDe(x.liens, lienValide) &&
    tableauDe(x.formulaires, formulaireValide) &&
    estObjet(x.ressources) && tableauDe(x.ressources.logosHash, estChaine) && tableauDe(x.ressources.couleursDominantes, estChaine) &&
    chaineOuAbsente(x.ressources.faviconHash) &&
    tableauDe(x.comportements, (c) => estObjet(c) && estChaine(c.code)) &&
    x.secretReconnu === undefined &&
    typeof x.horodatage === 'number'
  );
}

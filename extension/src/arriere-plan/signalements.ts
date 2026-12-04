// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// 14.7, 14.4 point 3 : la déclaration « Cette page est frauduleuse » (ex-
// « signaler un manque »). Liste distincte du journal, indépendante de son
// interrupteur. Rétention de 12 mois depuis la v1.176 (purgerSignalements ;
// 14.4 point 3 révisé, 14.95). Mêmes garanties de forme d'URL que le journal (14.3 point 2) :
// on réutilise urlPourJournal, pas une seconde fonction qui pourrait diverger.
import type { NiveauAlerte, Verdict } from '../moteur/types.js';
import { urlPourJournal } from './journal.js';

/**
 * 14.20 G : deux sortes de déclaration dans la même file locale. Absent = « frauduleuse » : les entrées écrites avant 14.20 n'ont pas le champ.
 */
export type TypeDeclaration = 'frauduleuse' | 'officiel';

export interface EntreeSignalement {
  horodatage: string;
  type?: TypeDeclaration;
  /** 14.26 étape 3 : résultat de l'envoi à tourmentin.fr. Absent = jamais envoyé (réglage, ou choix « enregistrer seulement »). */
  envoi?: 'ok' | 'echec';
  schema: string;
  hote: string;
  chemin: string;
  requetePresente: boolean;
  niveau: NiveauAlerte;
  motif: string;
  marqueDetectee?: string;
  scoreImitation?: number;
  scoreExposition?: number;
}

/**
 * Audit du 27/11/2026 (E9), spec 14.95 : la liste n'était jamais purgée ni effaçable depuis l'interface, alors qu'elle
 * garde des adresses de sites visités. Rétention : 12 mois, et au plus 1 000 entrées (les plus récentes). Révise
 * 14.4 point 3 (« sans expiration automatique »).
 */
export const RETENTION_SIGNALEMENTS_MS = 365 * 24 * 60 * 60 * 1000;
export const MAX_SIGNALEMENTS = 1000;

export function purgerSignalements(entrees: EntreeSignalement[], maintenant: number = Date.now()): EntreeSignalement[] {
  const recentes = entrees.filter((e) => {
    const t = new Date(e.horodatage).getTime();
    return Number.isFinite(t) && maintenant - t < RETENTION_SIGNALEMENTS_MS;
  });
  return recentes.length > MAX_SIGNALEMENTS ? recentes.slice(recentes.length - MAX_SIGNALEMENTS) : recentes;
}

export function typeDeclaration(entree: EntreeSignalement): TypeDeclaration {
  return entree.type ?? 'frauduleuse';
}

export function construireEntreeSignalement(
  href: string,
  verdict: Verdict,
  horodatage: string = new Date().toISOString(),
  type: TypeDeclaration = 'frauduleuse',
): EntreeSignalement {
  return {
    horodatage,
    type,
    ...urlPourJournal(href),
    niveau: verdict.niveau,
    motif: verdict.motif,
    marqueDetectee: verdict.marqueDetectee,
    scoreImitation: verdict.scoreImitation,
    scoreExposition: verdict.scoreExposition,
  };
}

/**
 * 14.7, point 3 : ce que la confirmation montre à l'usager avant qu'il
 * n'accepte d'écrire l'entrée — exactement les champs qui seront écrits,
 * rien de plus, pour que l'accord porte sur le contenu réel.
 */
export function apercuSignalement(entree: EntreeSignalement, envoi?: string): string {
  const lieu = `${entree.schema}://${entree.hote}${entree.chemin}${entree.requetePresente ? ' (adresse plus longue, non conservée)' : ''}`;
  return [
    typeDeclaration(entree) === 'officiel' ? 'Vous déclarez : ce site est un site officiel.' : 'Vous déclarez : cette page est frauduleuse.',
    `Adresse : ${lieu}`,
    `Verdict de Tourmentin : ${entree.niveau} — ${entree.motif}`,
    entree.marqueDetectee ? `Marque évoquée : ${entree.marqueDetectee}` : 'Aucune marque détectée',
    ...(envoi ? ['', envoi] : []),
  ].join('\n');
}

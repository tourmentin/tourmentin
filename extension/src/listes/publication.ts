// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// 14.33 F : ce que les listes publiées et vérifiées changent dans les listes du moteur. Pur : aucun chrome.*.
import type { Listes } from '../moteur/types.js';
import type { CodeRejet, ListeVerifiee, NomListe } from './verification.js';

/** État conservé dans chrome.storage.local : des données publiques et vérifiées, aucun secret. */
export interface EtatPublication {
  officiels?: ListeVerifiee;
  frauduleux?: ListeVerifiee;
  /** Dernière vérification réussie ou « identique », par liste (date ISO). */
  verifieLe?: Partial<Record<NomListe, string>>;
  /**
   * Dernier problème par liste (code seulement, jamais le contenu) ; effacé à la prochaine vérification réussie.
   * « perimee » (v1.176, E10) est un avertissement : la liste est appliquée, mais elle a été générée il y a plus de 6 mois.
   */
  rejets?: Partial<Record<NomListe, CodeRejet | 'reseau' | 'perimee'>>;
}

/**
 * Audit du 27/11/2026 (E10), spec 14.95 : âge au-delà duquel une liste signée est signalée comme ancienne. Une liste
 * ancienne n'est pas refusée : la refuser retirerait les hôtes officiels validés (M6) et ferait remonter de fausses
 * alertes, ce que la règle 1 interdit. L'avertissement rend visible une publication arrêtée ou bloquée.
 */
/** Taille maximale d'une liste signée téléchargée (octets). */
export const TAILLE_MAX_LISTE = 2_000_000;

export const AGE_MAX_LISTE_MS = 183 * 24 * 60 * 60 * 1000;

export function listePerimee(genereLe: string, maintenant: number): boolean {
  const t = Date.parse(genereLe);
  return !Number.isFinite(t) || maintenant - t > AGE_MAX_LISTE_MS;
}

/** Lit au plus `max` octets du corps ; au-delà, abandonne (null). Ne fait pas confiance à content-length, souvent absent. */
export async function lireCorpsBorne(corps: ReadableStream<Uint8Array> | null, max: number): Promise<string | null> {
  if (!corps) return null;
  const lecteur = corps.getReader();
  const morceaux: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await lecteur.read();
    if (done) break;
    total += value.byteLength;
    if (total > max) {
      await lecteur.cancel().catch(() => {});
      return null;
    }
    morceaux.push(value);
  }
  const tout = new Uint8Array(total);
  let pos = 0;
  for (const m of morceaux) {
    tout.set(m, pos);
    pos += m.byteLength;
  }
  return new TextDecoder().decode(tout);
}

/**
 * Les hôtes VALIDÉS deviennent `communautaireValidee` (hôte exact, donc M6) et leur marque `communautaireMarques` ; les répertoriés
 * deviennent `hotesRepertories` (affichage seulement, aucun effet sur la détection).
 * 14.37 point 4 : les hôtes de `frauduleux` deviennent `hotesFrauduleux` (même rang que la révocation, Z1).
 */
export function listesAvecPublication(base: Listes, etat: EtatPublication): Listes {
  const officiels = etat.officiels?.entrees ?? [];
  const marques: Record<string, string> = {};
  for (const e of officiels) if (e.marque) marques[e.hote] = e.marque;
  return {
    ...base,
    // 14.47 (décision de Ph, 09/10/2026) : un répertorié ne donne PAS M6 ; seuls les validés y entrent. La détection d'un répertorié est
    // celle d'un site inconnu (le phishing est souvent hébergé sur des sites légitimes piratés : la population même de l'import).
    communautaireValidee: [...new Set([...base.communautaireValidee, ...officiels.filter((e) => e.statut !== 'repertorie').map((e) => e.hote)])],
    communautaireMarques: { ...base.communautaireMarques, ...marques },
    hotesRepertories: [...new Set([...(base.hotesRepertories ?? []), ...officiels.filter((e) => e.statut === 'repertorie').map((e) => e.hote)])],
    hotesFrauduleux: [...new Set([...(base.hotesFrauduleux ?? []), ...(etat.frauduleux?.entrees ?? []).map((e) => e.hote)])],
  };
}

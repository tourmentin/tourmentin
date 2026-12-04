// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Audit du 27/11/2026 (E5), spec 14.95 : qui a le droit d'envoyer quoi au service worker.
// Une page web ne peut pas écrire directement au service worker (pas d'externally_connectable). Le script de contenu,
// lui, vit dans la page : s'il était détourné, il ne doit pouvoir demander que ce que ses bandeaux demandent déjà.
// Les pages de l'extension (popup, options) ont tous les droits. Fonction pure : l'identifiant et l'adresse de
// l'extension sont passés en paramètres.
import { entreeAnalyseValide } from '../moteur/bornes.js';

/** Les seuls messages qu'un script de contenu envoie (contenu/index.ts) : analyse, aide, déclaration « officiel » du bandeau de connexion. */
export const TYPES_DEPUIS_CONTENU: ReadonlySet<string> = new Set([
  'ANALYSE_FRAME',
  'OUVRIR_VERIFIER',
  'DEMANDER_APERCU_DECLARATION',
  'CONFIRMER_DECLARATION',
  'LIRE_VERSION',
]);

export interface Expediteur {
  id?: string;
  url?: string;
  tab?: { id?: number };
  frameId?: number;
}

export function messageAutorise(message: unknown, expediteur: Expediteur, idExtension: string, urlExtension: string): boolean {
  if (typeof message !== 'object' || message === null) return false;
  const m = message as Record<string, unknown>;
  if (typeof m.type !== 'string') return false;
  if (expediteur.id !== idExtension) return false;
  const depuisPageExtension = typeof expediteur.url === 'string' && expediteur.url.startsWith(urlExtension);
  if (depuisPageExtension) return m.type !== 'ANALYSE_FRAME' || entreeAnalyseValide(m.entree);
  if (!TYPES_DEPUIS_CONTENU.has(m.type)) return false;
  if (m.type === 'ANALYSE_FRAME') return expediteur.tab?.id !== undefined && expediteur.frameId !== undefined && entreeAnalyseValide(m.entree);
  // Le bandeau de connexion ne déclare que « c'est le bon site » ; il ne désigne jamais un autre onglet par son adresse.
  if (m.type === 'DEMANDER_APERCU_DECLARATION') return m.declaration === 'officiel' && m.ongletUrl === undefined;
  if (m.type === 'CONFIRMER_DECLARATION') return m.ongletUrl === undefined;
  return true;
}

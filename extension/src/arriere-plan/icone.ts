// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Lot V2 (spec 14.98 H, décision de Ph du 19/12/2026) : sur un site officiel, l'icône de Tourmentin porte un
// bouclier vert sur la voile du logo. Fonction pure : le service worker applique le résultat (chrome.action.setIcon).
// Aucune donnée nouvelle, aucune requête : le choix vient du verdict et du statut déjà calculés (règles 2 et 7).
import type { Verdict } from '../moteur/types.js';
import type { CodeStatut } from './statut.js';

export type JeuIcone = 'normale' | 'officiel';

/** Chemins relatifs à la racine de l'extension. Les images « officiel » sont copiées au build (vite.config.ts). */
export const CHEMINS_ICONE: Record<JeuIcone, Record<16 | 32 | 48 | 128, string>> = {
  normale: { 16: 'src/icones/icone-16.png', 32: 'src/icones/icone-32.png', 48: 'src/icones/icone-48.png', 128: 'src/icones/icone-128.png' },
  officiel: {
    16: 'src/icones/icone-officiel-16.png',
    32: 'src/icones/icone-officiel-32.png',
    48: 'src/icones/icone-officiel-48.png',
    128: 'src/icones/icone-officiel-128.png',
  },
};

/**
 * Bouclier seulement si le moteur ne voit rien (N0) ET si le statut affiché est « Site officiel vérifié »
 * (socle, ou hôte validé de la liste verte). Une alerte N1 à N3 l'emporte toujours ; un répertorié garde
 * son vert pâle sans bouclier (décision 2 de 14.98 H).
 */
export function iconeOnglet(niveau: Verdict['niveau'], codeStatut: CodeStatut | null): JeuIcone {
  return niveau === 'N0' && codeStatut === 'officiel-verifie' ? 'officiel' : 'normale';
}

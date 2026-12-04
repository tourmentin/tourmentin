// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Forme du socle publié (listes/publie/socle.json), produite par generer.ts.
// La sérialisation canonique servait à l'ancien signer.ts, retiré par l'audit L6 (spec 14.96).
export interface ListeSocle {
  version: string;
  genere_le: string;
  entrees: unknown[];
}


// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Audit du 27/11/2026 (L2, L3), spec 14.96 : gardes de l'outil de publication des listes.
import { existsSync, realpathSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';

/** Chemin réel (liens et casse résolus par le système) ; pour un fichier qui n'existe pas encore, celui de son dossier. */
export function cheminReel(chemin: string): string {
  const absolu = resolve(chemin);
  if (existsSync(absolu)) return realpathSync.native(absolu);
  const parent = dirname(absolu);
  if (parent === absolu) return absolu;
  return join(cheminReel(parent), basename(absolu));
}

/**
 * L2 : le chemin est-il dans le dossier ? Sous Windows, `C:\Projets\Tourmentin` et `c:\projets\tourmentin`
 * désignent le même dossier : l'ancienne garde (`startsWith`, sensible à la casse) laissait passer une clé écrite
 * dans le dépôt sous une autre graphie.
 */
export function estDansDossier(chemin: string, dossier: string, insensibleALaCasse = process.platform === 'win32'): boolean {
  const norme = (p: string): string => (insensibleALaCasse ? cheminReel(p).toLowerCase() : cheminReel(p));
  const rel = relative(norme(dossier), norme(chemin));
  return rel === '' || (!rel.startsWith('..') && !isAbsolute(rel));
}

/**
 * L3 : sans publication précédente dans le dossier de sortie, la version repartirait de `.001`, plus ancienne que celle
 * que les extensions ont déjà appliquée : toutes refuseraient la liste (retour arrière). Refusé, sauf première
 * publication déclarée (`--premiere`). Renvoie le motif du refus, ou null.
 */
export function motifRefusSortie(avant: { officiels: unknown; frauduleux: unknown }, premiere: boolean): string | null {
  const aucune = avant.officiels === null && avant.frauduleux === null;
  if (aucune && !premiere) {
    return 'aucune publication précédente dans le dossier de sortie : la version repartirait de zéro et les extensions la refuseraient. '
      + 'Vérifiez le dossier ; s\'il s\'agit vraiment de la première publication, ajoutez --premiere.';
  }
  if (!aucune && premiere) return '--premiere demandé alors qu\'une publication existe déjà dans ce dossier.';
  return null;
}

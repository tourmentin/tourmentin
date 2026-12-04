// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Audit du 27/11/2026 (L2, L3), spec 14.96.
import { existsSync, mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { cheminReel, estDansDossier, motifRefusSortie } from '../outils/gardes.ts';

describe('estDansDossier (L2)', () => {
  const racine = mkdtempSync(join(tmpdir(), 'tmt-gardes-'));
  mkdirSync(join(racine, 'depot', 'listes'), { recursive: true });
  writeFileSync(join(racine, 'depot', 'listes', 'a.txt'), 'x');
  const depot = join(racine, 'depot');

  it('fichier existant ou à créer dans le dépôt : dedans', () => {
    expect(estDansDossier(join(depot, 'listes', 'a.txt'), depot)).toBe(true);
    expect(estDansDossier(join(depot, 'cle-listes.json'), depot)).toBe(true);
    expect(estDansDossier(join(depot, 'nouveau', 'sous', 'cle.json'), depot)).toBe(true);
    expect(estDansDossier(depot, depot)).toBe(true);
  });
  it('hors du dépôt, y compris un dossier voisin au nom qui commence pareil', () => {
    expect(estDansDossier(join(racine, 'cle.json'), depot)).toBe(false);
    expect(estDansDossier(join(racine, 'depot-cle', 'cle.json'), depot)).toBe(false);
  });
  it('autre casse : dedans quand le système ignore la casse (Windows), dehors sinon', () => {
    const autreCasse = join(racine, 'DEPOT', 'cle.json');
    expect(estDansDossier(autreCasse, depot, true)).toBe(true);
    expect(estDansDossier(autreCasse, depot, false)).toBe(process.platform === 'win32');
  });
  it('cheminReel : un chemin sous un dossier absent se résout par son plus proche parent existant', () => {
    expect(cheminReel(join(racine, 'inexistant', 'x'))).toContain('inexistant');
  });
  it("cheminReel : racine d'un disque absent, sans boucle", () => {
    const lecteur = ['Q', 'W', 'X', 'Y'].find((l) => !existsSync(`${l}:/`));
    const chemin = process.platform === 'win32' && lecteur ? `${lecteur}:/a/b` : '/';
    expect(cheminReel(chemin).length).toBeGreaterThan(0);
  });
});

describe('motifRefusSortie (L3)', () => {
  it('dossier sans publication précédente : refusé sauf --premiere', () => {
    expect(motifRefusSortie({ officiels: null, frauduleux: null }, false)).toMatch(/repartirait de zéro/);
    expect(motifRefusSortie({ officiels: null, frauduleux: null }, true)).toBeNull();
  });
  it('publication précédente présente : accepté ; --premiere alors refusé', () => {
    expect(motifRefusSortie({ officiels: {}, frauduleux: null }, false)).toBeNull();
    expect(motifRefusSortie({ officiels: {}, frauduleux: {} }, true)).toMatch(/existe déjà/);
  });
});

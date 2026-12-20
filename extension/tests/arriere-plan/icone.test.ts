// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Lot V2 (spec 14.98 H) : bouclier vert sur la voile du logo, sur un site officiel seulement.
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { CHEMINS_ICONE, iconeOnglet } from '../../src/arriere-plan/icone.js';
import type { CodeStatut } from '../../src/arriere-plan/statut.js';
import type { Verdict } from '../../src/moteur/types.js';

const NIVEAUX: Verdict['niveau'][] = ['N0', 'N1', 'N2', 'N3'];

describe('icône de l\'onglet (14.98 H)', () => {
  it('N0 sur un site officiel vérifié (socle ou hôte validé) : bouclier vert', () => {
    expect(iconeOnglet('N0', 'officiel-verifie')).toBe('officiel');
  });

  it('une alerte l\'emporte toujours : N1 à N3 gardent l\'icône normale, même si le statut dit officiel', () => {
    for (const n of ['N1', 'N2', 'N3'] as const) expect(iconeOnglet(n, 'officiel-verifie')).toBe('normale');
  });

  it('répertorié (vert pâle), inconnu, frauduleux, hors périmètre ou sans statut : icône normale', () => {
    const codes: (CodeStatut | null)[] = ['repertorie', 'non-repertorie', 'frauduleux-liste', 'hors-perimetre', 'reseau-local', 'exclusion-personnelle', null];
    for (const n of NIVEAUX) for (const c of codes) expect(iconeOnglet(n, c)).toBe('normale');
  });

  it('les deux jeux d\'icônes couvrent 16, 32, 48 et 128 px et chaque fichier existe dans src/', () => {
    for (const jeu of ['normale', 'officiel'] as const) {
      expect(Object.keys(CHEMINS_ICONE[jeu]).sort()).toEqual(['128', '16', '32', '48']);
      for (const chemin of Object.values(CHEMINS_ICONE[jeu])) {
        const fichier = fileURLToPath(new URL(`../../${chemin}`, import.meta.url));
        expect(existsSync(fichier), chemin).toBe(true);
        // en-tête PNG
        expect(readFileSync(fichier).subarray(1, 4).toString('latin1'), chemin).toBe('PNG');
      }
    }
  });

  it('l\'icône normale est celle du manifeste (aucune image en double)', () => {
    expect(CHEMINS_ICONE.normale).toEqual({ 16: 'src/icones/icone-16.png', 32: 'src/icones/icone-32.png', 48: 'src/icones/icone-48.png', 128: 'src/icones/icone-128.png' });
  });
});

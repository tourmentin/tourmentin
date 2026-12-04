// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Audit du 27/11/2026 (E6), spec 14.95 : lectures-modifications-écritures sérialisées par clé.
import { describe, expect, it } from 'vitest';
import { enFile, nombreDeFilesActives } from '../../src/arriere-plan/file-attente.js';

const attendre = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

describe('enFile', () => {
  it('sans file, deux lectures-écritures simultanées perdent une mise à jour ; avec la file, aucune', async () => {
    let stockage = 0;
    const incrementer = async (): Promise<void> => {
      const lu = stockage;
      await attendre(5);
      stockage = lu + 1;
    };
    await Promise.all([incrementer(), incrementer(), incrementer()]);
    expect(stockage).toBe(1); // le défaut corrigé
    stockage = 0;
    await Promise.all([enFile('cle', incrementer), enFile('cle', incrementer), enFile('cle', incrementer)]);
    expect(stockage).toBe(3);
  });

  it('une tâche qui échoue rejette sa propre promesse mais ne bloque pas les suivantes', async () => {
    const ordre: string[] = [];
    const echec = enFile('k', async () => { ordre.push('1'); throw new Error('x'); });
    const suite = enFile('k', async () => { ordre.push('2'); return 'ok'; });
    await expect(echec).rejects.toThrow('x');
    await expect(suite).resolves.toBe('ok');
    expect(ordre).toEqual(['1', '2']);
  });

  it('clés différentes : indépendantes ; la table se vide quand tout est fini', async () => {
    const ordre: string[] = [];
    await Promise.all([
      enFile('a', async () => { await attendre(10); ordre.push('a'); }),
      enFile('b', async () => { ordre.push('b'); }),
    ]);
    expect(ordre).toEqual(['b', 'a']);
    await attendre(0);
    expect(nombreDeFilesActives()).toBe(0);
  });
});

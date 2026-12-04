// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Exécute réellement les scripts (node outils/xxx.ts <args>) plutôt que
// d'appeler leurs fonctions exportées : c'est le seul moyen de couvrir les
// blocs `if (estAppeleDirectement(...))`, et ça teste ce que Pierre-Hervé
// tapera vraiment (npm run generer). Les anciens signer.ts et verifier.ts (clé privée hexadécimale en variable
// d'environnement) ont été retirés par l'audit L6 (spec 14.96) : publier.ts et sa clé chiffrée les remplacent.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const ICI = dirname(fileURLToPath(import.meta.url));
const RACINE = join(ICI, '..');
const FICHIER_PUBLIE = join(RACINE, 'publie', 'socle.json');

function executer(script: string, args: string[] = [], env: NodeJS.ProcessEnv = process.env) {
  try {
    const sortie = execFileSync('node', [join(RACINE, 'outils', script), ...args], {
      cwd: RACINE,
      env,
      encoding: 'utf8',
    });
    return { code: 0, sortie };
  } catch (erreur) {
    const e = erreur as { status: number | null; stdout: string; stderr: string };
    return { code: e.status ?? 1, sortie: e.stdout + e.stderr };
  }
}

describe('node outils/generer.ts', () => {
  it('écrit listes/publie/socle.json avec les 13 marques actives', () => {
    const { code } = executer('generer.ts');
    expect(code).toBe(0);
    expect(existsSync(FICHIER_PUBLIE)).toBe(true);
    const socle = JSON.parse(readFileSync(FICHIER_PUBLIE, 'utf8'));
    expect(socle.entrees.length).toBe(13);
    expect(socle.version).toMatch(/^\d{4}\.\d{2}\.\d{3}$/);

    const idsPublies = socle.entrees.map((e: { id: string }) => e.id);
    for (const idInactif of ['chorus-pro', 'msa', 'timbres-fiscaux']) {
      expect(idsPublies).not.toContain(idInactif);
    }
  });
});

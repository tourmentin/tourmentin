// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { describe, expect, it } from 'vitest';
import { contientMotsEntiers, contientTerme, jetons, normaliser } from '../../src/moteur/texte.js';

describe('normaliser — audit R5 : contournements par caractères invisibles et lettres sosies (v1.174)', () => {
  it('positif : accents, casse et espaces (comportement antérieur conservé)', () => {
    expect(normaliser('  Mon   Compte\tALLOCATAIRE ')).toBe('mon compte allocataire');
    expect(normaliser('Déclarer mes ressources')).toBe('declarer mes ressources');
  });

  it('positif : un terme coupé par un caractère de largeur nulle est reconnu', () => {
    for (const c of ['​', '‌', '‍', '­', '⁠', '﻿']) {
      expect(contientTerme(normaliser(`Bienvenue mon co${c}mpte allocataire`), 'mon compte allocataire'), `U+${c.charCodeAt(0).toString(16)}`).toBe(true);
    }
  });

  it('positif : lettres cyrilliques et grecques sosies repliées vers le latin', () => {
    // « mon compte allocataire » avec о, с, а, р cyrilliques
    expect(contientTerme(normaliser('mоn сompte аllocatаire'), 'mon compte allocataire')).toBe(true);
    // ο grec et ı sans point
    expect(contientTerme(normaliser('mon cοmpte allocatαıre'), 'mon compte allocataire')).toBe(true);
    // majuscules cyrilliques : abaissées avant le repli
    expect(normaliser('СAF')).toBe('caf');
  });

  it('positif : pleine chasse et ligatures repliées (NFKD)', () => {
    expect(normaliser('ｃａｆ')).toBe('caf');
    expect(normaliser('ﬁscal')).toBe('fiscal');
  });

  it('négatif : un texte russe ordinaire ne devient pas un terme français', () => {
    expect(contientTerme(normaliser('Добро пожаловать в личный кабинет'), 'mon compte allocataire')).toBe(false);
  });
});

describe('mots entiers (v1.175, R2) — délimiteurs . - / _ et tout caractère non alphanumérique', () => {
  it('jetons : minuscules, accents retirés, séparateurs écartés', () => {
    expect(jetons('Caf-Allocations.fr/Pôle_Emploi?x=1')).toEqual(['caf', 'allocations', 'fr', 'pole', 'emploi', 'x', '1']);
  });
  it('« caf » est un mot de caf-allocations, pas de /carte-cafe', () => {
    expect(contientMotsEntiers('caf-allocations', 'caf')).toBe(true);
    expect(contientMotsEntiers('/carte-cafe', 'caf')).toBe(false);
  });
  it('racine à plusieurs mots : suite de mots consécutifs, quel que soit le séparateur', () => {
    expect(contientMotsEntiers('candidat.pole.emploi.exemple', 'pole-emploi')).toBe(true);
    expect(contientMotsEntiers('/pole/x/emploi', 'pole-emploi')).toBe(false);
  });
  it('terme vide ou sans lettre → jamais trouvé', () => {
    expect(contientMotsEntiers('abc', '--')).toBe(false);
  });
});

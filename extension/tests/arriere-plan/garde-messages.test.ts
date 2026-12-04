// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Audit du 27/11/2026 (E5), spec 14.95 : qui a le droit d'envoyer quoi au service worker.
import { describe, expect, it } from 'vitest';
import { TYPES_DEPUIS_CONTENU, messageAutorise } from '../../src/arriere-plan/garde-messages.js';

const ID = 'abcdef';
const BASE = 'chrome-extension://abcdef/';
const page = { id: ID, url: `${BASE}src/popup/popup.html` };
const contenu = { id: ID, url: 'https://faux.exemple/connexion', tab: { id: 4 }, frameId: 0 };
const entree = {
  source: 'page', titre: 't', texteVisible: 'v', liens: [], formulaires: [],
  ressources: { logosHash: [], couleursDominantes: [] }, comportements: [], horodatage: 1,
};

describe('messageAutorise', () => {
  it('refuse un message nul, non objet, sans type, ou venu d\'une autre extension', () => {
    expect(messageAutorise(null, page, ID, BASE)).toBe(false);
    expect(messageAutorise('LIRE_JOURNAL', page, ID, BASE)).toBe(false);
    expect(messageAutorise({}, page, ID, BASE)).toBe(false);
    expect(messageAutorise({ type: 'LIRE_JOURNAL' }, { ...page, id: 'autre' }, ID, BASE)).toBe(false);
  });

  it('une page de l\'extension a tous les droits (types inconnus compris : le service worker répond INCONNU)', () => {
    for (const type of ['LIRE_JOURNAL', 'EFFACER_JOURNAL', 'ECRIRE_REGLAGES', 'LIER_COMPTE', 'ACTION_ROLE', 'TYPE_FUTUR']) {
      expect(messageAutorise({ type }, page, ID, BASE)).toBe(true);
    }
  });

  it('un script de contenu ne peut envoyer que ce que ses bandeaux envoient', () => {
    for (const type of ['LIRE_JOURNAL', 'EFFACER_JOURNAL', 'ECRIRE_REGLAGES', 'LIER_COMPTE', 'DELIER_COMPTE', 'ACTION_ROLE', 'LIRE_SIGNALEMENTS', 'EFFACER_SIGNALEMENT', 'OUVRIR_GESTION', 'DEMANDER_STATUT_ONGLET']) {
      expect(messageAutorise({ type }, contenu, ID, BASE), type).toBe(false);
    }
    expect(messageAutorise({ type: 'OUVRIR_VERIFIER' }, contenu, ID, BASE)).toBe(true);
    expect(messageAutorise({ type: 'LIRE_VERSION' }, contenu, ID, BASE)).toBe(true);
    expect(TYPES_DEPUIS_CONTENU.size).toBe(5);
  });

  it('déclaration depuis un bandeau : « officiel » seulement, jamais un autre onglet désigné par adresse', () => {
    expect(messageAutorise({ type: 'DEMANDER_APERCU_DECLARATION', declaration: 'officiel' }, contenu, ID, BASE)).toBe(true);
    expect(messageAutorise({ type: 'DEMANDER_APERCU_DECLARATION', declaration: 'frauduleuse' }, contenu, ID, BASE)).toBe(false);
    expect(messageAutorise({ type: 'DEMANDER_APERCU_DECLARATION' }, contenu, ID, BASE)).toBe(false);
    expect(messageAutorise({ type: 'DEMANDER_APERCU_DECLARATION', declaration: 'officiel', ongletUrl: 'https://x/*' }, contenu, ID, BASE)).toBe(false);
    expect(messageAutorise({ type: 'CONFIRMER_DECLARATION', envoyer: true }, contenu, ID, BASE)).toBe(true);
    expect(messageAutorise({ type: 'CONFIRMER_DECLARATION', ongletUrl: 'https://x/*' }, contenu, ID, BASE)).toBe(false);
  });

  it('ANALYSE_FRAME : onglet et frame connus, entrée bien formée', () => {
    expect(messageAutorise({ type: 'ANALYSE_FRAME', entree }, contenu, ID, BASE)).toBe(true);
    expect(messageAutorise({ type: 'ANALYSE_FRAME', entree: { ...entree, liens: 'x' } }, contenu, ID, BASE)).toBe(false);
    expect(messageAutorise({ type: 'ANALYSE_FRAME', entree }, { ...contenu, tab: undefined }, ID, BASE)).toBe(false);
    expect(messageAutorise({ type: 'ANALYSE_FRAME', entree }, { ...contenu, frameId: undefined }, ID, BASE)).toBe(false);
    expect(messageAutorise({ type: 'ANALYSE_FRAME', entree: null }, page, ID, BASE)).toBe(false);
  });
});

// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { JSDOM } from 'jsdom';
import { describe, expect, it, vi } from 'vitest';
import { mutationsInternes } from '../../src/contenu/bandeau.js';
import { TEXTE_FRAUDULEUX, afficherBandeauFrauduleux, construireContenuBandeauFrauduleux, retirerBandeauFrauduleux } from '../../src/contenu/bandeau-frauduleux.js';
import { hotesTourmentin, type SorteHote } from '../../src/contenu/bandeau.js';

const hoteDe = (sorte: SorteHote): Element | null => hotesTourmentin(sorte)[0] ?? null;

function installerDocumentGlobal(): Document {
  const dom = new JSDOM('<!doctype html><html><body></body></html>');
  Object.defineProperty(globalThis, 'document', { value: dom.window.document, configurable: true });
  Object.defineProperty(globalThis, 'window', { value: dom.window, configurable: true });
  return dom.window.document;
}
const clic = (document: Document, el: Element) => el.dispatchEvent(new document.defaultView!.MouseEvent('click', { bubbles: true }));

describe("bandeau rouge d'un site frauduleux signalé (14.37 point 4)", () => {
  it("le texte de Ph, l'hôte réel, une alerte, deux contrôles", () => {
    const document = installerDocumentGlobal();
    const racine = document.createElement('div').attachShadow({ mode: 'open' });
    construireContenuBandeauFrauduleux(racine, 'faux.exemple.fr', vi.fn());
    expect(TEXTE_FRAUDULEUX).toBe('Site frauduleux signalé : quittez cette page');
    expect(racine.querySelector('strong')!.textContent).toBe(TEXTE_FRAUDULEUX);
    expect(racine.textContent).toContain('faux.exemple.fr');
    expect(racine.querySelector('.bandeau')!.getAttribute('role')).toBe('alert');
    expect([...racine.querySelectorAll('button')].map((b) => b.textContent)).toEqual(['Comment vérifier une adresse', 'Fermer']);
  });

  it("« Fermer » appelle la fermeture, « Comment vérifier » ouvre l'aide ; aucun bouton ne déclare ni n'atténue", () => {
    const document = installerDocumentGlobal();
    const racine = document.createElement('div').attachShadow({ mode: 'open' });
    const fermer = vi.fn();
    const aide = vi.fn();
    construireContenuBandeauFrauduleux(racine, 'x.fr', fermer, aide);
    const [b1, b2] = [...racine.querySelectorAll('button')];
    clic(document, b2!);
    clic(document, b1!);
    expect(fermer).toHaveBeenCalledTimes(1);
    expect(aide).toHaveBeenCalledTimes(1);
    expect([...racine.querySelectorAll('button')].some((b) => /officiel|légitime|ignorer/i.test(b.textContent ?? ''))).toBe(false);
  });

  it('afficher : un seul hôte dans la page, idempotent pour un même hôte, remplacé pour un autre, retiré à la fermeture', () => {
    const document = installerDocumentGlobal();
    afficherBandeauFrauduleux('faux.exemple.fr', undefined, vi.fn());
    const premier = hoteDe('frauduleux');
    expect(premier).not.toBeNull();
    afficherBandeauFrauduleux('faux.exemple.fr');
    expect(hoteDe('frauduleux')).toBe(premier);
    afficherBandeauFrauduleux('autre.exemple.fr');
    expect(hotesTourmentin('frauduleux')).toHaveLength(1);
    expect(hoteDe('frauduleux')).not.toBe(premier);
    retirerBandeauFrauduleux();
    expect(hoteDe('frauduleux')).toBeNull();
    retirerBandeauFrauduleux();
  });

  it("ses propres insertions ne relancent pas d'analyse (hôte interne)", () => {
    installerDocumentGlobal();
    afficherBandeauFrauduleux('faux.exemple');
    const hote = hoteDe('frauduleux');
    const m = { addedNodes: [hote], removedNodes: [] } as unknown as MutationRecord;
    expect(mutationsInternes([m])).toBe(true);
  });

  it("audit E1 : un élément de la PAGE qui porte notre id n'est pas interne (il est réanalysé)", () => {
    const document = installerDocumentGlobal();
    for (const id of ['tourmentin-bandeau-frauduleux', 'tourmentin-bandeau-connexion', 'tourmentin-bandeau-n2']) {
      const faux = document.createElement('div');
      faux.id = id;
      faux.innerHTML = '<form><input type="password"></form>';
      const m = { addedNodes: [faux], removedNodes: [] } as unknown as MutationRecord;
      expect(mutationsInternes([m])).toBe(false);
    }
  });

  it("audit E1 : un faux hôte de la page portant notre id n'empêche pas l'affichage du vrai bandeau", () => {
    const document = installerDocumentGlobal();
    afficherBandeauFrauduleux('faux.exemple');
    const vrai = hoteDe('frauduleux')!;
    vrai.remove(); // la page retire notre bandeau...
    const faux = document.createElement('div');
    faux.id = 'tourmentin-bandeau-frauduleux'; // ...et en pose un faux, vide
    document.documentElement.append(faux);
    afficherBandeauFrauduleux('faux.exemple');
    expect(hotesTourmentin('frauduleux')).toHaveLength(1); // le vrai est revenu
    expect(faux.isConnected).toBe(true); // le faux n'a pas été pris pour le nôtre
  });

  it("audit E4 : styles en ligne importants sur l'hôte (une règle CSS de la page ne le masque plus)", () => {
    installerDocumentGlobal();
    afficherBandeauFrauduleux('a.exemple');
    const hote = hoteDe('frauduleux') as HTMLElement;
    expect(hote.id).toBe('tourmentin-bandeau-frauduleux');
    for (const d of ['display: block !important', 'visibility: visible !important', 'opacity: 1 !important', 'transform: none !important']) {
      expect(hote.getAttribute('style')).toContain(d);
    }
  });
});

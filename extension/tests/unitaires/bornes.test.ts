// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Audit du 27/11/2026 (E3, E5), spec 14.95 : bornes et forme d'une EntreeAnalyse.
import { describe, expect, it } from 'vitest';
import { PLAFONDS_ENTREE, bornerEntree, entreeAnalyseValide } from '../../src/moteur/bornes.js';
import type { EntreeAnalyse } from '../../src/moteur/types.js';

function entree(partiel: Partial<EntreeAnalyse> = {}): EntreeAnalyse {
  return {
    source: 'page',
    url: { href: 'https://faux.exemple/connexion', hote: 'faux.exemple', schema: 'https', domaineEnregistrable: 'faux.exemple', suffixePublic: 'exemple', sousDomaines: [], chemin: '/connexion', punycode: false, estAdresseIp: false },
    titre: 'Connexion',
    texteVisible: 'Bienvenue',
    liens: [{ href: 'https://a.exemple/', texteAffiche: 'a', domaineEnregistrable: 'a.exemple' }],
    formulaires: [{ champs: [{ type: 'password', visible: true, nom: 'pwd' }], dansIframeCrossOrigin: false }],
    ressources: { logosHash: [], couleursDominantes: [] },
    comportements: [],
    horodatage: 1,
    ...partiel,
  };
}

describe('bornerEntree — une page hostile ne gonfle plus le rapport (E3)', () => {
  it('tableaux tronqués et chaînes coupées aux plafonds', () => {
    const lien = { href: 'h'.repeat(5000), texteAffiche: 't'.repeat(1000), domaineEnregistrable: 'a.exemple' };
    const champ = { type: 'x'.repeat(100), visible: true, nom: 'n'.repeat(5000), libelle: undefined, placeholder: 'p', autocomplete: 'a'.repeat(3000) };
    const b = bornerEntree(entree({
      titre: 'T'.repeat(5000),
      texteVisible: 'v'.repeat(30_000),
      liens: Array.from({ length: 600 }, () => lien),
      formulaires: Array.from({ length: 60 }, () => ({ champs: Array.from({ length: 150 }, () => champ), dansIframeCrossOrigin: false })),
      ressources: { logosHash: Array(30).fill('h'), couleursDominantes: Array(30).fill('#000') },
      comportements: Array.from({ length: 80 }, () => ({ code: 'B1' as const })),
      url: { href: 'https://x/' + 'c'.repeat(5000), hote: 'x', schema: 'https', domaineEnregistrable: 'x', suffixePublic: '', sousDomaines: Array(40).fill('s'.repeat(300)), chemin: '/' + 'c'.repeat(5000), punycode: false, estAdresseIp: false },
    }));
    expect(b.liens).toHaveLength(PLAFONDS_ENTREE.liens);
    expect(b.liens[0]!.href).toHaveLength(PLAFONDS_ENTREE.chaine);
    expect(b.liens[0]!.texteAffiche).toHaveLength(300);
    expect(b.formulaires).toHaveLength(PLAFONDS_ENTREE.formulaires);
    expect(b.formulaires[0]!.champs).toHaveLength(PLAFONDS_ENTREE.champsParFormulaire);
    expect(b.formulaires[0]!.champs[0]!.type).toHaveLength(40);
    expect(b.formulaires[0]!.champs[0]!.nom).toHaveLength(PLAFONDS_ENTREE.chaine);
    expect(b.formulaires[0]!.champs[0]!.libelle).toBeUndefined();
    expect(b.texteVisible).toHaveLength(PLAFONDS_ENTREE.texteVisible);
    expect(b.titre).toHaveLength(PLAFONDS_ENTREE.titre);
    expect(b.ressources.logosHash).toHaveLength(PLAFONDS_ENTREE.logos);
    expect(b.ressources.couleursDominantes).toHaveLength(PLAFONDS_ENTREE.couleurs);
    expect(b.comportements).toHaveLength(PLAFONDS_ENTREE.comportements);
    expect(b.url!.sousDomaines).toHaveLength(20);
    expect(b.url!.sousDomaines[0]).toHaveLength(253);
    expect(b.url!.chemin).toHaveLength(PLAFONDS_ENTREE.chaine);
  });

  it('une entrée dans les plafonds ressort identique ; une entrée sans adresse (mail) aussi', () => {
    expect(bornerEntree(entree())).toEqual(entree());
    const sansUrl = entree({ url: undefined });
    expect(bornerEntree(sansUrl).url).toBeUndefined();
  });
});

describe('entreeAnalyseValide — forme vérifiée par le service worker (E5)', () => {
  it('une entrée de page bien formée est acceptée, avec ou sans adresse et avec les champs facultatifs', () => {
    expect(entreeAnalyseValide(entree())).toBe(true);
    expect(entreeAnalyseValide(entree({ url: undefined }))).toBe(true);
    const complete = entree({
      formulaires: [{ champs: [{ type: 'text', visible: true, nom: 'a', libelle: 'b', placeholder: 'c', autocomplete: 'd', longueurSaisie: 3 }], dansIframeCrossOrigin: true, actionDomaineEnregistrable: 'x.fr', domaineFrame: 'y.fr' }],
      ressources: { faviconHash: 'h', logosHash: ['l'], couleursDominantes: ['#fff'] },
      comportements: [{ code: 'B2', detail: 'd' }],
    });
    complete.url!.dateCreationDomaine = 5;
    expect(entreeAnalyseValide(complete)).toBe(true);
  });

  const casInvalides: [string, unknown][] = [
    ['null', null],
    ['tableau', []],
    ['source mail', { ...entree(), source: 'mail' }],
    ['adresse sans hôte', { ...entree(), url: { ...entree().url, hote: 3 } }],
    ['date de création non numérique', { ...entree(), url: { ...entree().url, dateCreationDomaine: 'hier' } }],
    ['titre absent', { ...entree(), titre: undefined }],
    ['texte non chaîne', { ...entree(), texteVisible: 5 }],
    ['lien mal formé', { ...entree(), liens: [{ href: 'x' }] }],
    ['liens non tableau', { ...entree(), liens: 'x' }],
    ['champ sans visibilité', { ...entree(), formulaires: [{ champs: [{ type: 'text' }], dansIframeCrossOrigin: false }] }],
    ['longueur de saisie non numérique', { ...entree(), formulaires: [{ champs: [{ type: 'text', visible: true, longueurSaisie: 'trois' }], dansIframeCrossOrigin: false }] }],
    ['nom de champ non chaîne', { ...entree(), formulaires: [{ champs: [{ type: 'text', visible: true, nom: 1 }], dansIframeCrossOrigin: false }] }],
    ['action non chaîne', { ...entree(), formulaires: [{ champs: [], dansIframeCrossOrigin: false, actionDomaineEnregistrable: 1 }] }],
    ['ressources absentes', { ...entree(), ressources: undefined }],
    ['favicon non chaîne', { ...entree(), ressources: { faviconHash: 1, logosHash: [], couleursDominantes: [] } }],
    ['comportement sans code', { ...entree(), comportements: [{}] }],
    ['secret reconnu venu d\'une page', { ...entree(), secretReconnu: { idSecret: 'x' } }],
    ['horodatage non numérique', { ...entree(), horodatage: 'maintenant' }],
  ];
  for (const [nom, valeur] of casInvalides) {
    it(`refusée : ${nom}`, () => {
      expect(entreeAnalyseValide(valeur)).toBe(false);
    });
  }
});

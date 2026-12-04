// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Audit du 27/11/2026 et révision du 04/12 : contrôles sur le SOCLE RÉEL (fichier généré par listes/outils/generer.ts),
// pas sur une empreinte fictive. Ce sont les cas mesurés sur le moteur réel pendant l'audit.
import { describe, expect, it } from 'vitest';
import { analyser } from '../../src/moteur/analyser.js';
import { analyserHote } from '../../src/moteur/domaine.js';
import { configParDefaut, construireListes } from '../../src/listes/chargement.js';
import type { EntreeAnalyse } from '../../src/moteur/types.js';

function pageDeConnexion(hote: string, chemin = '/connexion', texte = 'Bienvenue'): EntreeAnalyse {
  const h = analyserHote(hote);
  return {
    source: 'page',
    url: { href: `https://${hote}${chemin}`, hote, schema: 'https', domaineEnregistrable: h.domaineEnregistrable, suffixePublic: h.suffixePublic, sousDomaines: h.sousDomaines, chemin, punycode: h.punycode, estAdresseIp: h.estAdresseIp },
    titre: 'Connexion',
    texteVisible: texte,
    liens: [],
    formulaires: [{ champs: [{ type: 'text', visible: true, nom: 'login' }, { type: 'password', visible: true, nom: 'pwd' }], dansIframeCrossOrigin: false }],
    ressources: { logosHash: [], couleursDominantes: [] },
    comportements: [],
    horodatage: Date.parse('2026-12-04T09:00:00Z'),
  };
}

const listes = construireListes();
const config = configParDefaut();

describe('C1 — aucun site officiel ne déclenche d\'alerte ni de rattachement à sa propre marque', () => {
  it('chaque domaine officiel × chaque racine dans le chemin, avec mot de passe, en sensibilité équilibrée et prudente → N0', () => {
    const fautes: string[] = [];
    for (const sensibilite of ['equilibre', 'prudent'] as const) {
      for (const marque of listes.socle) {
        for (const domaine of marque.domaines) {
          for (const racine of ['', ...marque.racinesTypo]) {
            const v = analyser(pageDeConnexion(domaine, `/${racine}/connexion`), listes, { ...config, sensibilite });
            const signauxPropres = v.marqueDetectee === marque.id && v.motif !== 'domaine authentique de la marque détectée';
            if (v.niveau !== 'N0' || signauxPropres) fautes.push(`${sensibilite} ${domaine}/${racine} ${v.niveau} ${v.marqueDetectee ?? ''}`);
          }
        }
      }
    }
    expect(fautes).toEqual([]);
  }, 30_000); // 13 marques × domaines × racines × 2 sensibilités : plus de 5 s quand toute la suite tourne en parallèle
});

describe('R1 / R7 — noms courts : la proximité ne compte que confirmée par le texte, et la marque n\'est nommée qu\'au-delà du plancher', () => {
  it('lci.fr, edf.fr, gmf.fr, maif.fr, caff.fr (sans texte de marque) : aucune marque nommée', () => {
    for (const hote of ['www.lci.fr', 'www.edf.fr', 'www.gmf.fr', 'www.maif.fr', 'www.caff.fr']) {
      const v = analyser(pageDeConnexion(hote), listes, config);
      expect(v.niveau, hote).toBe('N0');
      expect(v.marqueDetectee, hote).toBeUndefined();
    }
  });

  it('caff.fr qui affiche un terme fort de la CAF : I1 + I4 → N1, marque caf', () => {
    const caf = listes.socle.find((m) => m.id === 'caf')!;
    const v = analyser(pageDeConnexion('www.caff.fr', '/connexion', `Bienvenue sur ${caf.termesForts[0]}`), listes, config);
    expect(v.niveau).toBe('N1');
    expect(v.marqueDetectee).toBe('caf');
    expect(v.signauxImitation?.map((s) => s.code).sort()).toEqual(['I1', 'I4']);
  });

  it('un terme fort seul (30 points, une famille) : N0, marque non nommée (R7)', () => {
    const caf = listes.socle.find((m) => m.id === 'caf')!;
    const v = analyser(pageDeConnexion('www.exemple-sans-rapport.fr', '/connexion', `Bienvenue sur ${caf.termesForts[0]}`), listes, config);
    expect(v.niveau).toBe('N0');
    expect(v.scoreImitation).toBe(30);
    expect(v.marqueDetectee).toBeUndefined();
  });
});

describe('R5 — un terme fort maquillé (caractère invisible, lettre cyrillique) reste reconnu', () => {
  it('« mon compte allocataire » coupé par U+200B ou écrit avec un « о » cyrillique', () => {
    const caf = listes.socle.find((m) => m.id === 'caf')!;
    const terme = caf.termesForts[0]!;
    const maquilles = [`${terme.slice(0, 4)}​${terme.slice(4)}`, terme.replace('o', 'о')];
    for (const texte of maquilles) {
      const v = analyser(pageDeConnexion('www.caff.fr', '/connexion', texte), listes, config);
      expect(v.signauxImitation?.some((s) => s.code === 'I1'), JSON.stringify(texte)).toBe(true);
    }
  });
});

describe('R2 / R4 (v1.175) — nom de marque dans l\'adresse, sur le socle réel', () => {
  const termeFort = (id: string) => listes.socle.find((m) => m.id === id)!.termesForts[0];

  it('caf-allocations.fr qui affiche un terme fort de la CAF : I1 + I3 → N1, marque caf', () => {
    const v = analyser(pageDeConnexion('www.caf-allocations.fr', '/connexion', `Bienvenue sur ${termeFort('caf')}`), listes, config);
    expect(v.niveau).toBe('N1');
    expect(v.marqueDetectee).toBe('caf');
    expect((v.signauxImitation ?? []).map((s) => s.code).sort()).toEqual(['I1', 'I3']);
  });
  it('lcl-connexion.fr qui affiche un terme fort de LCL → N1, marque lcl', () => {
    const v = analyser(pageDeConnexion('lcl-connexion.fr', '/connexion', `Bienvenue sur ${termeFort('lcl')}`), listes, config);
    expect(v.niveau).toBe('N1');
    expect(v.marqueDetectee).toBe('lcl');
  });
  it('caf-allocations.fr sans texte de la CAF : racine courte non confirmée → N0, aucune marque', () => {
    const v = analyser(pageDeConnexion('www.caf-allocations.fr'), listes, config);
    expect(v.niveau).toBe('N0');
    expect(v.marqueDetectee).toBeUndefined();
  });
  it('impots-remboursement.fr sans texte : I3 seul (25) → N0, marque non nommée (sous le plancher R7)', () => {
    const v = analyser(pageDeConnexion('impots-remboursement.fr'), listes, config);
    expect(v.niveau).toBe('N0');
    expect(v.scoreImitation).toBe(25);
    expect(v.marqueDetectee).toBeUndefined();
  });
  it('/carte-cafe sur un site quelconque, sans texte de la CAF → aucun signal', () => {
    const v = analyser(pageDeConnexion('www.exemple.fr', '/carte-cafe'), listes, config);
    expect(v.scoreImitation).toBe(0);
  });
});

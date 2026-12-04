// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Audit du 27/11/2026 (E6), spec 14.95 : lectures-modifications-écritures sérialisées par clé.
// chrome.storage n'a pas de transaction : deux analyses de frames du même onglet, ou deux ajouts au journal,
// lisaient la même valeur et la dernière écriture effaçait l'autre. Les tâches d'une même clé passent une à une.
//
// Règle 7 du projet (aucun état dans une variable de module du service worker) : cette table ne garde aucun état
// métier, seulement les tâches en cours. Si le service worker s'arrête, aucune tâche n'est en cours et la table
// vide est la bonne valeur. Une clé est retirée dès que sa dernière tâche se termine.
const enCours = new Map<string, Promise<unknown>>();

export function enFile<T>(cle: string, tache: () => Promise<T>): Promise<T> {
  const precedente = enCours.get(cle) ?? Promise.resolve();
  const resultat = precedente.then(tache, tache);
  const fin: Promise<unknown> = resultat.then(() => undefined, () => undefined);
  enCours.set(cle, fin);
  void fin.then(() => {
    if (enCours.get(cle) === fin) enCours.delete(cle);
  });
  return resultat;
}

/** Pour les tests : nombre de clés ayant encore une tâche en cours. */
export function nombreDeFilesActives(): number {
  return enCours.size;
}

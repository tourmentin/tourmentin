// SPDX-FileCopyrightText: 2026 DE-TENTES ET CLAPOTIS LA VERONNIERE <contact@tourmentin.fr>
// SPDX-License-Identifier: AGPL-3.0-or-later
// Normalisation de texte pour les comparaisons insensibles a la casse et aux
// accents (I1, I2, I3, E2, E3). Fonctions pures, aucune dependance.

// Plage Unicode des diacritiques combinants (0x0300-0x036F) apres decomposition
// NFD, construite par code point pour eviter tout caractere combinant litteral
// dans le fichier source.
const DEBUT_DIACRITIQUES = 0x0300;
const FIN_DIACRITIQUES = 0x036f;
const PLAGE_DIACRITIQUES = new RegExp(
  '[' + String.fromCodePoint(DEBUT_DIACRITIQUES) + '-' + String.fromCodePoint(FIN_DIACRITIQUES) + ']',
  'g',
);

// Audit du 27/11/2026 (R5) : caracteres invisibles de formatage (categorie Unicode Cf : espace de largeur
// nulle U+200B, liants U+200C/U+200D, trait d'union conditionnel U+00AD, U+2060, U+FEFF...). Une page qui
// coupe un terme fort avec l'un d'eux le rendait invisible a I1/I2 ; ils sont retires avant comparaison.
const CARACTERES_DE_FORMAT = /\p{Cf}/gu;

// Lettres cyrilliques et grecques qui, en minuscule, se confondent a l'oeil avec une lettre latine.
// Repliees vers la lettre latine avant comparaison (une page qui ecrit un terme fort avec un « о »
// cyrillique n'echappe plus a I1). Table volontairement restreinte aux sosies quasi parfaits.
const SOSIES: Record<string, string> = {
  '\u0430': 'a', '\u0441': 'c', '\u0501': 'd', '\u0435': 'e', '\u04bb': 'h', '\u0456': 'i', '\u0458': 'j',
  '\u043a': 'k', '\u04cf': 'l', '\u043e': 'o', '\u0440': 'p', '\u051b': 'q', '\u0455': 's', '\u0443': 'y',
  '\u04af': 'y', '\u051d': 'w', '\u0445': 'x',
  '\u03b1': 'a', '\u03b9': 'i', '\u03ba': 'k', '\u03bd': 'v', '\u03bf': 'o', '\u03c1': 'p', '\u03c5': 'u',
  '\u03c7': 'x', '\u0131': 'i',
};
const PLAGE_SOSIES = new RegExp('[' + Object.keys(SOSIES).join('') + ']', 'g');

/**
 * Minuscules, accents supprimes, espaces multiples reduits. Depuis la v1.174 : formes de compatibilite
 * repliees (NFKD : pleine chasse, ligatures), caracteres de format retires, sosies cyrilliques et grecs
 * replies vers le latin.
 */
export function normaliser(texte: string): string {
  return texte
    .normalize('NFKD')
    .replace(PLAGE_DIACRITIQUES, '')
    .replace(CARACTERES_DE_FORMAT, '')
    .toLowerCase()
    // PLAGE_SOSIES ne capture que des clés de SOSIES : la recherche aboutit toujours.
    .replace(PLAGE_SOSIES, (c) => SOSIES[c] as string)
    .replace(/\s+/g, ' ')
    .trim();
}

export function contientTerme(texteNormalise: string, terme: string): boolean {
  return texteNormalise.includes(normaliser(terme));
}

/** Mots d'un texte normalisé : suites de lettres et de chiffres, tout autre caractère sépare (`. - / _ ?`...). */
export function jetons(texte: string): string[] {
  return normaliser(texte).split(/[^a-z0-9]+/).filter((j) => j !== '');
}

/**
 * Le terme apparaît-il en mots entiers ? « caf » est trouvé dans `caf-allocations` et `/caf/`, pas dans
 * `/carte-cafe` ; « pole-emploi » est trouvé dans `pole.emploi` ou `/pole_emploi/` (suite de mots consécutifs).
 */
export function contientMotsEntiers(texte: string, terme: string): boolean {
  const mots = jetons(texte);
  const cherches = jetons(terme);
  if (cherches.length === 0) return false;
  for (let i = 0; i + cherches.length <= mots.length; i++) {
    if (cherches.every((c, k) => mots[i + k] === c)) return true;
  }
  return false;
}

export function compterTermesPresents(texteNormalise: string, termes: string[]): number {
  return termes.reduce((total, terme) => total + (contientTerme(texteNormalise, terme) ? 1 : 0), 0);
}

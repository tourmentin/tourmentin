# Compte rendu : soumission listée AMO (21/11/2026)

## Soumis (vérifié par les réponses de l'API v5)

| Élément | Valeur |
|---|---|
| Fiche | Tourmentin, id AMO 3093181, `tourmentin@tourmentin.fr` (la fiche existait déjà, avec 10 versions non listées) |
| Version listée | **0.1.84**, id de version 6743327 (téléversement `badf5e05d05c4f55becfd93f35a0f376`, validation Mozilla : 0 erreur, 0 avertissement) |
| État renvoyé | add-on `nominated`, fichier `unreviewed` : **en attente d'examen par Mozilla** |
| Métadonnées | nom, résumé, description (fr), catégorie Vie privée et sécurité (Firefox et Android), site, courriel d'assistance, licence personnalisée AGPL-3.0-or-later, notes pour l'examinateur, notes de version |
| Sources | `tourmentin-sources-0.1.84.zip` (sha256 commençant par D00B62E8…) joint à la version |
| Politique de confidentialité | texte envoyé, avec l'adresse https://tourmentin.fr/confidentialite/ |
| Captures | **2 sur 3** envoyées (site officiel, alerte N2) |
| Versions non listées | **intouchées** (0.1.63 à 0.1.80) ; `updates.json` non touché ; rien déployé |

## Reste à faire par Ph

1. **Capture 3** (`publication/chrome-web-store/visuels/capture-3-bandeau-connexion-1280x800.png`) : l'API a bloqué l'envoi d'images pendant environ 23 h (« throttled »). Soit relancer demain `$env:SEULEMENT_CAPTURES='1'; node publication/firefox-amo/soumettre-amo.mjs complement` (les clés sont dans l'environnement), soit l'ajouter dans la console : https://addons.mozilla.org/fr/developers/addon/3666fabf2dcc44e1a6da/edit (section Images).
2. Vérifier dans la console que la fiche est complète : l'API ne dit pas si Mozilla exige d'autres champs (adresse d'assistance, déclaration de l'éditeur). Traduction anglaise de la fiche : facultative (la fiche est en français).
3. Attendre l'examen ; Mozilla peut poser des questions ou demander les sources reconstruites (voir `LISEZ-MOI-CONSTRUCTION.md`).

## Risques

| Risque | Détail |
|---|---|
| Délai d'examen | Variable (jours à semaines) ; une extension avec `<all_urls>` est examinée à la main. Rien n'est public tant que Mozilla n'a pas approuvé. |
| Deux canaux, un identifiant | Les installations existantes restent sur `update_url` (tourmentin.fr). Une fois la version listée publique, Firefox installé depuis AMO se met à jour par AMO ; ne pas retirer `update_url` du build non listé. |
| Numéros de version | Les deux canaux partagent la même suite de numéros : une version déjà signée (listée ou non) ne peut plus être réutilisée. Le numéro vient du nombre de commits sur `extension/` ; le prochain build non listé sera donc ≥ 0.1.85. |
| `version_name` | Le paquet porte « · modifié » : un fichier non suivi d'une autre tâche (`extension/tests/corpus/collisions-termes-forts-banques.jsonl`) rendait l'arbre « modifié » au moment de la construction. Sans conséquence fonctionnelle. |
| Reconstruction | La reconstruction par l'examinateur donne `version` 0.1.0 et « sans-git » (pas d'historique Git dans l'archive) ; vérifié : seule la chaîne d'identification diffère, mais je n'ai pas comparé octet à octet (les noms de fichiers sont hachés). Noté dans les notes pour l'examinateur. |
| Politique de confidentialité | AMO exige du texte, pas une adresse : une copie courte est stockée chez Mozilla ; à tenir alignée avec la page du site. |

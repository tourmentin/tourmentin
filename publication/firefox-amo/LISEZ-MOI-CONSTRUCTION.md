# Construire Tourmentin pour AMO (canal listé)

Prérequis : Node 24, npm. Aucun secret n'est nécessaire ni présent dans cette archive.

```
cd listes && npm ci && cd ..
cd extension && npm ci
npm run preparer-socle
TOURMENTIN_FIREFOX_LISTE=1 npx vite build --mode firefox      # sortie : extension/dist/firefox-amo-liste
node scripts/ajouter-licence.mjs firefox-amo-liste             # copie LICENSE et NOTICE dans le dossier
```

PowerShell : `$env:TOURMENTIN_FIREFOX_LISTE='1'; npx vite build --mode firefox`.
Ne pas utiliser `npm run build:firefox` pour la variante listée : son étape finale vise l'ancien dossier `firefox-essai`.

`TOURMENTIN_FIREFOX_LISTE=1` retire `browser_specific_settings.gecko.update_url` du manifeste (AMO le refuse pour une version listée) et ajoute un quatrième chiffre au numéro (0.P.N.1), un numéro signé en non listé ne pouvant pas resservir. Sans la variable, on obtient le build du canal non listé.

Différence attendue avec le paquet soumis : `version` et `version_name` sont calculés à partir de l'historique Git (nombre de commits touchant `extension/`, hash court), absent de cette archive ; on y obtient 0.1.0 et « sans-git ». Depuis la 0.1.93, la spécification interne n'est plus jointe : `version_name` porte alors « spec ? » au lieu du numéro de la spécification. Le code est le même, minifié par Vite, non obscurci.

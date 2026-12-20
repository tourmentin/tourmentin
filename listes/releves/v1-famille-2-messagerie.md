# Lot V1 — relevé famille 2 : messagerie et bureautique

Relevé du 18/12/2026 (spec 14.98 D, méthode du relevé). Même méthode que la famille 1 : départ du site connu de la marque, lecture
des pages et de leurs redirections (curl), navigateur réel en lecture seule pour les pages en JavaScript (aucune saisie, aucune
connexion ; sur les sites où une session de Ph était déjà ouverte, seul l'hôte a été noté, aucun contenu lu).

## Hôtes proposés pour la liste verte

| Service | Hôte | Rôle | Constat | Statut |
|---|---|---|---|---|
| Microsoft | `www.microsoft.com` | site | page Microsoft 365, 200 | vérifié |
| Microsoft | `login.microsoftonline.com` | connexion des comptes professionnels (Microsoft 365) | atteint depuis `outlook.office.com`, `www.office.com`, `login.microsoft.com` ; champ e-mail | vérifié |
| Microsoft | `login.live.com` | connexion des comptes personnels (Outlook.com, Hotmail) | 200, « Sign in to your Microsoft account » | vérifié |
| Microsoft | `account.microsoft.com` | compte Microsoft | lien de microsoft.com ; 200 | vérifié |
| Microsoft | `outlook.live.com` | messagerie Outlook.com / Hotmail | lien de microsoft.com ; boîte affichée (session de Ph ouverte) | vérifié |
| Microsoft | `outlook.office.com` | messagerie Microsoft 365 | redirige vers `outlook.cloud.microsoft` puis connexion | vérifié |
| Microsoft | `outlook.office365.com` | messagerie Microsoft 365 (ancienne adresse) | répond (`/mail/`) | vérifié |
| Microsoft | `outlook.cloud.microsoft` | messagerie Microsoft 365 (nouvelle adresse) | atteint depuis `outlook.office.com` | vérifié |
| Microsoft | `m365.cloud.microsoft` | accueil Microsoft 365 | `www.office.com` et `www.microsoft365.com` y redirigent ; 200 | vérifié |
| Microsoft | `copilot.cloud.microsoft` | accueil Microsoft 365 (Copilot) | atteint depuis `m365.cloud.microsoft` ; 200 | vérifié |
| Microsoft | `www.office.com` | ancienne adresse d'Office | redirige vers `m365.cloud.microsoft` | vérifié |
| Google | `accounts.google.com` | connexion Google | lien de la page Gmail ; « Sign in - Google Accounts » | vérifié |
| Google | `mail.google.com` | Gmail | 200 (renvoi vers la connexion hors session) | vérifié |
| Google | `myaccount.google.com` | compte Google | répond (renvoi vers la présentation hors session) | vérifié |
| Google | `workspace.google.com` | site Google Workspace | 200 | vérifié |
| OVHcloud | `www.ovhcloud.com` | site **et webmail** (formulaire e-mail et mot de passe sur `/fr/mail/`) | 200 ; formulaire constaté | vérifié |
| OVHcloud | `www.ovh.com` | ancienne adresse de l'espace client | `/auth/` redirige vers `auth.eu.ovhcloud.com` | vérifié |
| OVHcloud | `auth.eu.ovhcloud.com` | connexion de l'espace client | « Control panel - OVHcloud » | vérifié |
| OVHcloud | `manager.eu.ovhcloud.com` | espace client | `www.ovh.com/manager/` y redirige ; 200 | vérifié |
| Orange | `www.orange.fr` | portail | 200 | vérifié |
| Orange | `login.orange.fr` | connexion | lien « S'identifier » ; « Identification Orange », champ identifiant | vérifié |
| Free | `www.free.fr` | site | 200 | vérifié |
| Free | `subscribe.free.fr` | espace abonné Freebox | lien du site ; `/login/` 200, « Espace abonné Freebox » | vérifié |
| Free | `webmail.free.fr` | webmail | lien « Webmail Free » ; identifiant et mot de passe | vérifié |
| Free | `mobile.free.fr` | espace abonné Free Mobile | lien du site ; `/account/v2/login`, « Espace Abonné Free Mobile » | vérifié |
| SFR | `www.sfr.fr` | site **et connexion** (CAS et espace client) | `espace-client.sfr.fr`, `webmail.sfr.fr` et RED y mènent pour la connexion | vérifié |
| SFR | `espace-client.sfr.fr` | espace client | liens du site ; renvoi vers la connexion sur `www.sfr.fr` | vérifié |
| SFR | `webmail.sfr.fr` | webmail | lien « Webmail » ; renvoi vers la connexion sur `www.sfr.fr` | vérifié |
| SFR | `home.sfr.fr` | SFR Home | lien du site ; `/login` 200, « SFR Home : Authentification » | vérifié |
| SFR | `www.red-by-sfr.fr` | RED by SFR | lien du site sfr.fr ; « Espace Client RED by SFR » | vérifié |
| Bouygues Telecom | `www.bouyguestelecom.fr` | site et espace client | `/mon-compte` 200, « Bouygues Telecom - Espace client » | vérifié |
| Yahoo | `fr.yahoo.com` | portail | 200 | vérifié |
| Yahoo | `login.yahoo.com` | connexion | 200, « Sign in \| Yahoo » | vérifié |
| Yahoo | `mail.yahoo.com` | messagerie | lien de fr.yahoo.com | vérifié |
| Yahoo | `fr.mail.yahoo.com` | messagerie | lien de fr.yahoo.com ; 200 | vérifié |
| Apple | `www.icloud.com` | iCloud | 200, « iCloud » | vérifié |
| Apple | `account.apple.com` | compte Apple | `/sign-in`, « Compte Apple : connexion et gestion » | vérifié |
| Apple | `appleid.apple.com` | compte Apple (ancienne adresse) | 200, « Manage your Apple Account » | vérifié |
| Apple | `idmsa.apple.com` | service de connexion Apple | 200, « My AppleID » ; sert le formulaire de connexion en cadre (supposé) | vérifié (200) |
| LinkedIn | `www.linkedin.com` | site et connexion | `/login` 200, « Connexion LinkedIn » | vérifié |

## Écartés ou à relever

| Service | Hôte | Raison | Suite |
|---|---|---|---|
| Dropbox | `www.dropbox.com`, `dropbox.com` | la connexion est sur le même hôte que les **liens de partage** de fichiers (contenus de tiers) | écarté (décision 4) ; le back-office le refuse |
| Google | `docs.google.com`, `drive.google.com`, `sites.google.com`, `forms.gle` | contenus de tiers | écarté (décision 4) |
| Microsoft | `forms.office.com`, `*.sharepoint.com`, `onedrive.live.com` | contenus de tiers | écarté (décision 4) |
| OVHcloud | `mail.ovh.net` | redirige vers `www.ovhcloud.com`, n'affiche rien | inutile |
| Orange | messagerie Orange | lien « Mail » non suivi | à relever |
| Bouygues Telecom | hôte de connexion | la session de Ph était ouverte : page de connexion non vue | à relever |
| LinkedIn | — | les publications sont écrites par des tiers, mais LinkedIn n'héberge ni formulaire ni page libre : gardé | à confirmer par Ph |

## À coller dans « Importer des sites officiels » (après validation de Ph)

```
www.microsoft.com
login.microsoftonline.com
login.live.com
account.microsoft.com
outlook.live.com
outlook.office.com
outlook.office365.com
outlook.cloud.microsoft
m365.cloud.microsoft
copilot.cloud.microsoft
www.office.com
accounts.google.com
mail.google.com
myaccount.google.com
workspace.google.com
www.ovhcloud.com
www.ovh.com
auth.eu.ovhcloud.com
manager.eu.ovhcloud.com
www.orange.fr
login.orange.fr
www.free.fr
subscribe.free.fr
webmail.free.fr
mobile.free.fr
www.sfr.fr
espace-client.sfr.fr
webmail.sfr.fr
home.sfr.fr
www.red-by-sfr.fr
www.bouyguestelecom.fr
fr.yahoo.com
login.yahoo.com
mail.yahoo.com
fr.mail.yahoo.com
www.icloud.com
account.apple.com
appleid.apple.com
idmsa.apple.com
www.linkedin.com
```

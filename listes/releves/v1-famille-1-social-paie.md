# Lot V1 — relevé famille 1 : social et paie des entreprises

Relevé du 18/12/2026 (spec 14.98 D, méthode du relevé). Point de départ : le site connu de chaque marque, jamais un moteur de
recherche. Deux moyens : lecture des pages et de leurs redirections (curl), et navigateur réel en lecture seule (aucune saisie,
aucune connexion, bandeaux de cookies refusés) pour les pages qui changent d'adresse en JavaScript.

« Vérifié » : l'hôte a été ouvert et la page constatée (barre d'adresse ou réponse HTTP 200), et le lien qui y mène vient du site
officiel de la marque. « Supposé » : non constaté, à confirmer.

URSSAF, MSA et Chorus Pro sont déjà dans le socle : tous leurs sous-domaines sont couverts, rien à ajouter. La DSN se dépose sur
net-entreprises.

## Hôtes proposés pour la liste verte

| Service | Hôte | Rôle | Constat | Statut |
|---|---|---|---|---|
| net-entreprises | `www.net-entreprises.fr` | site et accueil | 200, titre « Le portail officiel des déclarations sociales » ; `net-entreprises.fr` y redirige (301) | vérifié |
| net-entreprises | `portail.net-entreprises.fr` | connexion | lien « Vous connecter » de l'accueil ; `/auth/start` 200, titre « net-entreprises.fr, le site officiel des déclarations sociales » | vérifié |
| Sage | `www.sage.com` | site, page « Connexion à votre logiciel Sage » | 200 (`/fr-fr/produits/connexion/`) | vérifié |
| Sage | `my.sage.fr` | espace client My Sage | lien de la page de connexion Sage ; 200, « Accès au portail My Sage France » | vérifié |
| Sage | `id.sage.com` | connexion commune (Sage ID) | atteint depuis My Sage et Sage Business Cloud Comptabilité ; formulaire e-mail | vérifié |
| Sage | `paie.sage.fr` | connexion Sage Business Cloud Paie | lien de la page de connexion Sage ; formulaire e-mail | vérifié |
| Sage | `bureau.sage.fr` | Sage Business Cloud Comptabilité | lien de la page de connexion Sage ; 200, « Bureau » | vérifié |
| Sage | `www.sageonline.fr` | Sage 100 hébergé | lien de la page de connexion Sage ; `/Account/Login` 200, « Connexion - Sage 100 » | vérifié |
| Sage | `app.sbc.sage.com` | Sage Business Cloud (gestion des clients) | lien de la page de connexion Sage ; 200, « Sage Business Cloud » | vérifié |
| Sage | `www.fr.active.sage.com` | Sage Active | lien de la page de connexion Sage ; 200, « Sage Active » | vérifié |
| Sage | `www.intacct.com` | Sage Intacct | lien de la page de connexion Sage ; `/ia/acct/login.phtml` 200, « Log in to Sage Intacct » | vérifié |
| PayFit | `payfit.com` | site | 200 ; `www.payfit.com` y redirige | vérifié |
| PayFit | `app.payfit.com` | application | lien « Connexion » du site ; redirige vers `login.payfit.com` | vérifié |
| PayFit | `login.payfit.com` | connexion | formulaire e-mail, « Payfit - Log in » | vérifié |
| Pennylane | `www.pennylane.com` | site | 200 ; `pennylane.com` y redirige | vérifié |
| Pennylane | `app.pennylane.com` | connexion et application | lien du site ; `/auth/login` 200, « Pennylane » | vérifié |
| Qonto | `qonto.com` | site | 200 ; `www.qonto.com` y redirige | vérifié |
| Qonto | `app.qonto.com` | connexion | `/signin`, « Connexion - Qonto », e-mail et mot de passe | vérifié |
| Indy | `www.indy.fr` | site | 200 | vérifié |
| Indy | `app.indy.fr` | connexion | `/connexion/`, e-mail et mot de passe | vérifié |
| Tiime | `www.tiime.fr` | site | 200 | vérifié |
| Tiime | `apps.tiime.fr` | connexion | `/signin`, « Connexion sur Tiime » | vérifié |
| Tiime | `go.tiime.fr` | création de compte | lien du site ; 200, « Tiime » | vérifié |
| EBP | `www.ebp.com` | site | 200 | vérifié |
| EBP | `mon-espace.ebp.com` | espace client | lien du site ; redirige vers `loginapps.ebp.com` | vérifié |
| EBP | `loginapps.ebp.com` | connexion | 200, « Bienvenue ! » | vérifié |
| Silae | `www.silae.fr` | site | 200 | vérifié |
| Cegid | `www.cegid.com` | site | 200 | vérifié |
| Cegid | `www.cegidlife.com` | espace client (assistance) | lien « Accéder à mon Espace Client » de cegid.com ; 200 | vérifié |

## Écartés ou à relever

| Service | Hôte | Raison | Suite |
|---|---|---|---|
| net-entreprises | `net-entreprises.fr` | redirige vers `www`, n'affiche aucune page | inutile |
| Sage | `www.sageonlineaccess.com` | redirige vers `www.sage.com` | inutile |
| Sage | `www.ciel.com`, `store.sage.fr`, `sageu.com` | boutique et formations, pas de connexion | hors V1 |
| Silae | connexion des clients | aucun lien de connexion sur le site ; l'accès passe par l'expert-comptable ou l'employeur | à relever : adresse donnée par un utilisateur de Silae |
| Silae | `edocperso.fr` | coffre-fort des bulletins, lié depuis silae.fr ; service d'un autre éditeur (supposé) | à confirmer |
| Cegid | connexions des logiciels (paie, comptabilité, Loop…) | aucune page de connexion trouvée depuis cegid.com | à relever : adresses des logiciels Cegid utilisés |

## À coller dans « Importer des sites officiels » (après validation de Ph)

```
www.net-entreprises.fr
portail.net-entreprises.fr
www.sage.com
my.sage.fr
id.sage.com
paie.sage.fr
bureau.sage.fr
www.sageonline.fr
app.sbc.sage.com
www.fr.active.sage.com
www.intacct.com
payfit.com
app.payfit.com
login.payfit.com
www.pennylane.com
app.pennylane.com
qonto.com
app.qonto.com
www.indy.fr
app.indy.fr
www.tiime.fr
apps.tiime.fr
go.tiime.fr
www.ebp.com
mon-espace.ebp.com
loginapps.ebp.com
www.silae.fr
www.cegid.com
www.cegidlife.com
```

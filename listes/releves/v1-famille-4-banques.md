# Lot V1 — relevé famille 4 : banques professionnelles et grand public

Relevé du 18/12/2026 (spec 14.98 D, méthode du relevé). Même méthode que les familles précédentes. La Banque Postale, LCL, Crédit
Mutuel et BoursoBank sont déjà dans le socle : tous leurs sous-domaines sont couverts. Sur la page de Caisse d'Épargne, un identifiant
mémorisé dans le navigateur de Ph est apparu : il n'a pas été lu ni noté.

## Hôtes proposés pour la liste verte

| Banque | Hôte | Rôle | Constat | Statut |
|---|---|---|---|---|
| BNP Paribas | `mabanque.bnpparibas` | site | 200 | vérifié |
| BNP Paribas | `connexion.mabanque.bnpparibas` | connexion | `mabanque.bnpparibas/fr/connexion` y redirige ; « Accéder à mes comptes en ligne \| BNP Paribas », champ numéro client | vérifié |
| Société Générale | `particuliers.sg.fr` | site **et connexion** | `/icd/cbo/index-react-authsec.html`, « Connexion \| SG », identifiant client | vérifié |
| Société Générale | `professionnels.sg.fr` | site et espace client des professionnels | 200 ; lien « Espace client » sur le même hôte (page de connexion non ouverte) | vérifié (hôte) |
| Société Générale | `entreprises.sg.fr` | site **et connexion** des entreprises | 200 ; « Espace client » `/icd-web/syd-front/index-comptes.html`, « Connexion \| SG » | vérifié |
| BNP Paribas | `group.bnpparibas` | site du groupe | `www.bnpparibas.fr` y redirige ; « Banque BNP Paribas » | vérifié |
| Crédit Agricole | `www.credit-agricole.fr` | site (pages des caisses régionales) | 200 | vérifié |
| Crédit Agricole | `client.ca-connect.credit-agricole.fr` | connexion commune | atteint depuis « Accéder à mes comptes » ; « Connexion à mon espace - Crédit Agricole » | vérifié |
| Crédit Agricole | `espace-client.credit-agricole.fr` | espace client | vu en transit vers la connexion | vérifié (transit) |
| CIC | `www.cic.fr` | site **et connexion** | `/fr/authentification.html`, identifiant et mot de passe | vérifié |
| Caisse d'Épargne | `www.caisse-epargne.fr` | site | 200 | vérifié |
| Caisse d'Épargne | `icgauth.caisse-epargne.fr` | connexion | clic « Espace personnel » ; « Connexion à votre espace - Caisse d'Epargne » | vérifié |
| Banque Populaire | `www.banquepopulaire.fr` | site | 200 | vérifié |
| Banque Populaire | `icgauth.banquepopulaire.fr` | connexion | clic « Espace personnel » ; « Connexion à votre espace - Banque Populaire » | vérifié |
| HSBC | `www.hsbc.fr` | site | 200 | vérifié |
| HSBC | `www1.secure.hsbcnet.com` | connexion HSBCnet (entreprises) | lien du site ; « Connexion \| HSBCnet », nom d'utilisateur | vérifié |
| HSBC | `www.secure.hsbcnet.com` | adresse du lien HSBCnet | href lu sur hsbc.fr, redirige vers `www1` | vérifié (href) |
| Hello bank! | `www.hellobank.fr` | site | 200 | vérifié |
| Hello bank! | `connexion.hellobank.fr` | connexion | lien « Se connecter » ; champ numéro client | vérifié |
| Fortuneo | `www.fortuneo.fr` | site | 200 | vérifié |
| Fortuneo | `mabanque.fortuneo.fr` | connexion | `/mon-espace`, identifiant et mot de passe | vérifié |
| Shine | `www.shine.fr` | site | 200 | vérifié |
| Shine | `app.shine.fr` | application | liens du site ; renvoie vers `auth.shine.co` | vérifié |
| Shine | `auth.shine.co` | connexion | « Se connecter \| Shine » | vérifié |

## Écartés ou à relever

| Banque | Hôte | Raison | Suite |
|---|---|---|---|
| HSBC | connexion des particuliers | seul le lien HSBCnet (entreprises) a été trouvé | à relever |
| HSBC | `www.smartserve.hsbc` | lien du site, non ouvert | à relever |
| Crédit Agricole | pages de connexion par caisse régionale | dépendent de la caisse choisie | à relever pour la caisse de Ph si besoin |
| BNP Paribas | espaces des professionnels et des entreprises | liens vers un autre hôte BNP, adresse non lisible en entier | à relever |

## À coller dans « Importer des sites officiels » (après validation de Ph)

```
mabanque.bnpparibas
connexion.mabanque.bnpparibas
particuliers.sg.fr
professionnels.sg.fr
entreprises.sg.fr
group.bnpparibas
www.credit-agricole.fr
client.ca-connect.credit-agricole.fr
espace-client.credit-agricole.fr
www.cic.fr
www.caisse-epargne.fr
icgauth.caisse-epargne.fr
www.banquepopulaire.fr
icgauth.banquepopulaire.fr
www.hsbc.fr
www1.secure.hsbcnet.com
www.secure.hsbcnet.com
www.hellobank.fr
connexion.hellobank.fr
www.fortuneo.fr
mabanque.fortuneo.fr
www.shine.fr
app.shine.fr
auth.shine.co
```

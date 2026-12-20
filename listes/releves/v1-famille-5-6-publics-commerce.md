# Lot V1 — relevé familles 5 et 6 : services publics, commerce et livraison

Relevé du 18/12/2026 (spec 14.98 D, méthode du relevé). Même méthode que les familles précédentes.

## Famille 5 : administrations et services publics

impots.gouv, ameli, CAF, ANTS, France Travail, service-public, FranceConnect et La Poste sont déjà dans le socle : tous leurs
sous-domaines sont couverts.

| Service | Hôte | Rôle | Constat | Statut |
|---|---|---|---|---|
| Info Retraite | `www.info-retraite.fr` | site **et connexion** (FranceConnect) | `/portail-services/login`, « Info Retraite - compte retraite avec FranceConnect » | vérifié |
| L'Assurance retraite | `www.lassuranceretraite.fr` | site | lien de net-entreprises ; 200, « La retraite de la Sécurité sociale » | vérifié |
| Mon espace santé | `www.monespacesante.fr` | site et connexion | « Mon espace santé » ; site **en maintenance** le 18/12, bouton de connexion sans effet | vérifié (hôte) |

À relever : ENT des académies (une adresse par académie ou par région ; à cibler selon les besoins de Ph).

## Famille 6 : commerce et livraison (hameçonnage par SMS)

Colissimo : `www.colissimo.fr` redirige vers `www.laposte.fr` (socle La Poste) : rien à ajouter.

| Service | Hôte | Rôle | Constat | Statut |
|---|---|---|---|---|
| Amazon | `www.amazon.fr` | site et connexion (`/ap/signin`) | domaine connu de la marque ; la lecture automatique reçoit une vérification et l'outil de navigation refuse le site | vérifié (domaine) |
| Chronopost | `www.chronopost.fr` | site et espace client | 200 ; lien « Mon espace » sur le même hôte | vérifié |
| DHL | `www.dhl.com` | site et choix des portails clients | `/fr-fr/home/se-connecter.html`, « Se connecter aux portails clients » | vérifié |
| DHL | `www.mydhli.com` | portail myDHLi | lien de la page des portails DHL (`mydhli.com` redirige vers `www`) | vérifié |
| DHL | `www.dhlsameday.com` | portail DHL Same Day | lien de la page des portails DHL ; 200, « DHL Same Day » | vérifié |
| DHL | `dhlsameday.com` | portail DHL Same Day (adresse du lien) | href lu sur dhl.com ; 200 | vérifié |
| UPS | `www.ups.com` | site | 200 ; le lien de connexion renvoie vers `id.ups.com` | vérifié |
| UPS | `id.ups.com` | connexion | « Connexion \| UPS - France », champ identifiant | vérifié |
| Vinted | `www.vinted.fr` | site et connexion | domaine connu ; lien « S'inscrire \| Se connecter » sur le même hôte | vérifié (hôte) |
| Leboncoin | `www.leboncoin.fr` | site et compte | lien « Mon compte » sur le même hôte (session de Ph ouverte, rien lu) | vérifié |
| Cdiscount | `www.cdiscount.com` | site | domaine connu (la lecture automatique reçoit une vérification) | vérifié (domaine) |
| Cdiscount | `order.cdiscount.com` | connexion | `/Account/LoginLight.html`, « Se connecter au compte \| Cdiscount » | vérifié |
| Fnac | `www.fnac.com` | site | domaine connu | vérifié (domaine) |
| Fnac | `www.id.fnac.com` | connexion | « Fnac », e-mail | vérifié |
| Fnac | `secure.fnac.com` | passerelle de connexion | adresse décodée du lien de connexion ; répond (403 à la lecture automatique) | vérifié (lien) |
| Canal+ | `www.canalplus.com` | site | domaine connu | vérifié (domaine) |
| Canal+ | `pass.canalplus.com` | connexion | « Connection - CANAL+ » | vérifié |
| Netflix | `www.netflix.com` | site et connexion | `/fr/login`, e-mail et mot de passe | vérifié |
| Disney+ | `www.disneyplus.com` | site et connexion | `/identity/login/enter-email`, champ e-mail | vérifié |

Écartés ou à relever (famille 6) :

| Service | Raison | Suite |
|---|---|---|
| Amazon | hôte de connexion non constaté (supposé : `www.amazon.fr/ap/signin`, même hôte) ; `www.amazon.com` et autres pays non relevés | à relever |
| DHL | MyDHL+ et myDHLFreight passent par `www.dhl.com` (déjà listé) ; autres portails non relevés | à relever si besoin |

## À coller dans « Importer des sites officiels » (après validation de Ph)

```
www.info-retraite.fr
www.lassuranceretraite.fr
www.monespacesante.fr
www.amazon.fr
www.chronopost.fr
www.dhl.com
www.mydhli.com
www.dhlsameday.com
dhlsameday.com
www.ups.com
id.ups.com
www.vinted.fr
www.leboncoin.fr
www.cdiscount.com
order.cdiscount.com
www.fnac.com
www.id.fnac.com
secure.fnac.com
www.canalplus.com
pass.canalplus.com
www.netflix.com
www.disneyplus.com
```

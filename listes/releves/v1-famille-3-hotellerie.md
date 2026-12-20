# Lot V1 — relevé famille 3 : hôtellerie, camping et paiement

Relevé du 18/12/2026 (spec 14.98 D, méthode du relevé). Même méthode que les familles 1 et 2.

## Hôtes proposés pour la liste verte

| Service | Hôte | Rôle | Constat | Statut |
|---|---|---|---|---|
| Booking.com | `www.booking.com` | site | domaine connu de la marque ; la lecture automatique reçoit une page de vérification | vérifié (domaine) |
| Booking.com | `admin.booking.com` | **extranet hôtelier** | lien de join.booking.com ; renvoie vers `account.booking.com` hors session | vérifié |
| Booking.com | `account.booking.com` | connexion (voyageurs et extranet) | « Sign in to manage your property \| Booking.com », champ « Login name » | vérifié |
| Booking.com | `join.booking.com` | inscription des établissements | 200 | vérifié |
| Airbnb | `www.airbnb.fr` | site et connexion | `/login`, « Connexion/Inscription – Airbnb » | vérifié |
| Airbnb | `www.airbnb.com` | site et connexion | `/login`, « Log In / Sign Up - Airbnb » | vérifié |
| Expedia | `www.expediapartnercentral.com` | **Partner Central** (connexion des hébergeurs) | `/Account/Logon`, « Partner Central - Login » | vérifié |
| Expedia | `apps.expediapartnercentral.com` | Partner Central (application) | renvoie vers la connexion hors session | vérifié |
| Expedia | `partner.expediagroup.com` | site des partenaires et connexion | `/fr-fr/log-in` 200 ; lien « Se connecter » sur le même hôte | vérifié |
| Abritel | `www.abritel.fr` | site, connexion et espace propriétaire | `/login`, « Connexion au compte Abritel », champ e-mail | vérifié |
| Stripe | `stripe.com` | site | 200 | vérifié |
| Stripe | `dashboard.stripe.com` | tableau de bord | `/login`, « Stripe Login \| Sign in to the Stripe Dashboard » | vérifié |
| PayPal | `www.paypal.com` | site et connexion | `/signin`, « Connectez-vous à votre compte PayPal » ; `paypal.com` y redirige | vérifié |
| SumUp | `www.sumup.com` | site | 200 | vérifié |
| SumUp | `me.sumup.com` | espace client | lien du site ; renvoie vers `auth.sumup.com` | vérifié |
| SumUp | `auth.sumup.com` | connexion | « Connexion - SumUp », e-mail et mot de passe | vérifié |
| Lydia (devenu Sumeria) | `sumeria.eu` | site | `lydia-app.com` y redirige ; 200 | vérifié |
| Lydia (devenu Sumeria) | `app.sumeria.eu` | espace client | `/login`, « Espace client Sumeria » | vérifié |
| Ctoutvert | `www.ctoutvert.com` | site de l'éditeur | 200 | vérifié |

## Écartés ou à relever

| Service | Hôte | Raison | Suite |
|---|---|---|---|
| Booking.com | `partner.booking.com` | lien de join.booking.com, refuse la lecture automatique | à relever |
| Ctoutvert | espace client des campings | aucun lien de connexion trouvé sur ctoutvert.com | **à donner par Ph** (adresse où il se connecte) |
| Secure Holiday | — | `secureholiday.net` est un domaine **à vendre** (page GoDaddy) ; « Secureholiday Platform » apparaît dans le menu de ctoutvert.com sans adresse | **à donner par Ph** |
| Thelis | — | `thelis.com` est un domaine **à vendre** ; `thelis.fr` ne répond pas | **à confirmer par Ph** : nom exact et adresse du logiciel |

## À coller dans « Importer des sites officiels » (après validation de Ph)

```
www.booking.com
admin.booking.com
account.booking.com
join.booking.com
www.airbnb.fr
www.airbnb.com
www.expediapartnercentral.com
apps.expediapartnercentral.com
partner.expediagroup.com
www.abritel.fr
stripe.com
dashboard.stripe.com
www.paypal.com
www.sumup.com
me.sumup.com
auth.sumup.com
sumeria.eu
app.sumeria.eu
www.ctoutvert.com
```

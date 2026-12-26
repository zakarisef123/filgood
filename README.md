# Fil Good, boutique en ligne

Site de https://fil-good.store : pages statiques générées par un script, paiement par Mollie, hébergement Netlify.

## Ajouter ou modifier un produit

1. Déposez les photos dans `photos/`.
2. Ouvrez `data/catalogue.mjs`, copiez une ligne de coloris et adaptez-la. Le mode d'emploi est en haut du fichier.
3. Envoyez sur `main` : Netlify reconstruit le site. Une photo absente ou un prix mal écrit arrête la mise en ligne et l'erreur est expliquée.

Prix de livraison, seuil gratuit, coordonnées et mentions légales : `data/boutique.mjs`.

## Avant d'encaisser

| À faire | Où |
| --- | --- |
| `MOLLIE_API_KEY` (clé `live_…`, ou `test_…` pour essayer) | Netlify, Project configuration, Environment variables |
| `RESEND_API_KEY` et `MAIL_EXPEDITEUR` (facultatif : e-mails de commande) | au même endroit |
| Activer les formulaires (contact et lettre d'information) | Netlify, Forms |
| Raison sociale, adresse, SIRET, TVA, médiateur | `data/boutique.mjs` |

Sans clé Mollie, le site n'encaisse rien : il propose d'envoyer la commande par e-mail.
Sans Resend, les commandes payées se consultent dans le tableau de bord Mollie.

## Travailler en local

```bash
npm install
```

```bash
npm run build && npm run serve
```

```bash
npm test
```

## Organisation

- `data/` : catalogue et réglages
- `photos/` : originaux ; les versions web sont fabriquées à la construction
- `photos/detoures/` : sacs banane sur fond transparent, pour la première page (`vitrine` dans `data/catalogue.mjs`)
- `data/villes.json` : villes par code postal (source geo.api.gouv.fr), pour remplir la ville à la commande
- `src/` : pages, styles, script
- `netlify/` : création du paiement, suivi, e-mails. Les prix sont toujours recalculés côté serveur
- `archives/` : ancien site et captures, non publiés

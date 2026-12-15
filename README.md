# Yayou Kids

Boutique en ligne de vêtements pour enfants et de parfums.
Prix en dinars (DA), paiement à la livraison, livraison à domicile ou au bureau dans les 69 wilayas.

Fait avec React 19, Vite et React Router. Déploiement automatique sur GitHub Pages à chaque push sur `main`.

## Pages

| Adresse | Contenu |
|---|---|
| `#/` | Accueil : hero « Un conte d’hiver », catégories, sélections, parfums |
| `#/boutique/<catégorie>` | Catalogue filtrable : `hiver`, `fille`, `garcon`, `bebe`, `chaussures`, `accessoires`, `parfums`, `promos`, `tout` |
| `#/produit/<id>` | Fiche produit : galerie, tailles ou contenances, quantité, favoris |
| `#/commande` | Checkout : coordonnées, wilaya, domicile ou bureau, paiement à la livraison |
| `#/commande/confirmee/<n°>` | Confirmation de commande |
| `#/compte`, `#/favoris`, `#/livraison`, `#/recherche?q=` | Commandes, favoris, tarifs de livraison et guide des tailles, recherche |

Le panier, les favoris et l’historique des commandes sont gardés dans le navigateur du client (localStorage).

## Personnaliser

- **Réglages de la boutique** : `src/config.js` (numéro WhatsApp, téléphone, réseaux sociaux, tarifs de livraison par zone, livraison offerte).
- **Zone de livraison de chaque wilaya** : `src/data/wilayas.js`.
- **Produits** : `src/data/products.js`. Les photos actuelles viennent d’Unsplash et servent de démonstration. Pour mettre vos photos, déposez-les dans `public/produits/` et écrivez `photo: 'produits/robe-rouge.jpg'`.
- **Logo** : `public/brand/` (version blanche pour le header sur le hero, version couleur pour le header blanc, version ronde pour le pied de page).
- **Hero** : `public/hero/` (version ordinateur et recadrage mobile).

## Recevoir les commandes

Le site est statique : sans réglage, une commande est seulement enregistrée sur le téléphone du client. Deux façons de la recevoir :

1. **WhatsApp** : renseignez `whatsapp` dans `src/config.js` (ex. `213550123456`). La page de confirmation propose alors au client d’envoyer le récapitulatif complet sur votre WhatsApp.
2. **Google Sheets** : créez une feuille, puis *Extensions → Apps Script*, collez le script ci-dessous, déployez-le en *Application Web* (accès : tout le monde) et copiez l’URL dans `orderWebhook`.

```js
function doPost(e) {
  const o = JSON.parse(e.postData.contents);
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  sheet.appendRow([
    o.id, o.date, o.customer.name, o.customer.phone, o.customer.wilaya, o.customer.commune,
    o.customer.address, o.delivery,
    o.items.map((i) => `${i.qty} x ${i.name} ${i.option}`).join(' | '),
    o.subtotal, o.shipping, o.total, o.customer.note,
  ]);
  return ContentService.createTextOutput('ok');
}
```

## Développer

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # génère dist/
```

## Panel admin

Adresse : `https://renolix.github.io/yayou.github.io/admin/`

- Projet Firebase : `yayyo-b441f` (Authentication par e-mail, sans confirmation ; base Firestore en Europe).
- Premier lancement : la page propose de **créer le compte administrateur**. Ensuite, la page Équipe ajoute les employés.
- Tableau de bord → **Importer le catalogue actuel** : copie les produits de `src/data/products.js` dans Firebase. Après ça, tout se gère dans le panel : produits, photos, tailles et stock, catégories, tarifs de livraison par wilaya, commandes et export Yalidine.
- Les commandes passées sur le site arrivent dans le panel (page Commandes).
- Règles de sécurité : `firestore.rules` (à recoller dans Firestore → Règles si elles changent).

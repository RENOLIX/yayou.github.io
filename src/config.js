// ─────────────────────────────────────────────────────────────
//  Réglages de la boutique — modifiez ici sans toucher au reste
// ─────────────────────────────────────────────────────────────
export const SHOP = {
  name: 'Yayou Kids',
  tagline: 'Vêtements enfant & parfums',
  currency: 'DA',

  // Numéro WhatsApp au format international SANS le "+" (ex : 213550123456).
  // Laissez vide pour masquer le bouton « Envoyer sur WhatsApp ».
  whatsapp: '',

  // Téléphone affiché dans le pied de page (laisser vide pour masquer)
  phone: '',
  email: '',
  instagram: '',
  facebook: '',

  // URL d'un Google Apps Script (ou autre webhook) qui reçoit chaque
  // commande en JSON. Voir README.md. Laissez vide pour désactiver.
  orderWebhook: '',

  // Livraison offerte à partir de ce montant (0 = jamais offerte)
  freeShippingFrom: 0,
};

// Tarifs de livraison par zone (DA). À ajuster selon votre transporteur.
export const SHIPPING_ZONES = {
  A: { home: 400, desk: 250, delay: '24 – 48 h' },
  B: { home: 600, desk: 400, delay: '2 – 3 jours' },
  C: { home: 800, desk: 550, delay: '3 – 5 jours' },
  D: { home: 1200, desk: 900, delay: '5 – 7 jours' },
};

export const ANNOUNCEMENTS = [
  { icon: 'snow', text: 'Un conte d’hiver', to: '/boutique/hiver' },
  { icon: 'truck', text: 'Livraison partout en Algérie', to: '/livraison' },
  { icon: 'cash', text: 'Paiement à la livraison', to: '/livraison' },
];

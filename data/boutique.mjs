/* ================================================================
   RÉGLAGES DE LA BOUTIQUE
   ================================================================ */
export const boutique = {
  nom: 'Fil Good',
  url: 'https://fil-good.store',
  email: 'filgood.charlotte@gmail.com',
  telephone: '+33 7 68 94 66 36',
  instagram: 'https://instagram.com/filgood.charlotte',
  ville: 'Saint-Jean-de-Monts',
  codePostal: '85160',

  livraison: {
    tarif: 4.90,          // À VÉRIFIER : prix de la livraison sous le seuil gratuit
    offerteDes: 49,
    heureLimite: '17 h',
    zone: 'France métropolitaine',
  },

  /* Mentions obligatoires pour vendre en ligne. Tant qu'une ligne est vide,
     elle n'apparaît pas sur le site et la construction affiche un rappel. */
  legal: {
    raisonSociale: '',    // ex. « Charlotte Dupont, entrepreneur individuel »
    adresse: '',          // adresse postale complète
    siret: '',
    tva: '',              // ex. « TVA non applicable, art. 293 B du CGI »
    mediateur: '',        // nom, adresse et site du médiateur de la consommation
    majLe: '26 décembre 2026',
  },
};

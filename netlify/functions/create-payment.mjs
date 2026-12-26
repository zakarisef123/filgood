import { preparerCommande, reference, telephoneInternational, enEuros, mollie, json } from '../lib/commande.mjs';
import { boutique } from '../../data/boutique.mjs';

const eur = (c) => ({ currency: 'EUR', value: enEuros(c) });

export default async (req) => {
  if (req.method !== 'POST') return json(405, { code: 'methode', message: 'Méthode non autorisée.' });

  const { erreur, lignes, client, totaux } = preparerCommande(await req.json().catch(() => null));
  if (erreur) return json(422, erreur);
  if (!process.env.MOLLIE_API_KEY) {
    return json(503, { code: 'inactif', message: 'Le paiement en ligne n’est pas encore ouvert.' });
  }

  const origine = new URL(req.url).origin;
  const ref = reference();
  const adresse = {
    givenName: client.prenom, familyName: client.nom, email: client.email,
    streetAndNumber: client.adresse, streetAdditional: client.complement || undefined,
    postalCode: client.cp, city: client.ville, country: 'FR',
    phone: telephoneInternational(client.telephone),
  };
  const lignesMollie = lignes.map((l) => ({
    type: 'physical', description: l.nom, quantity: l.q, unitPrice: eur(l.prix), totalAmount: eur(l.prix * l.q),
    productUrl: `${boutique.url}/produit/${l.page}/`,
  }));
  if (totaux.livraison) {
    lignesMollie.push({ type: 'shipping_fee', description: 'Livraison', quantity: 1, unitPrice: eur(totaux.livraison), totalAmount: eur(totaux.livraison) });
  }

  try {
    const paiement = await mollie('/payments', {
      method: 'POST',
      body: JSON.stringify({
        amount: eur(totaux.total),
        description: `Commande ${ref}`,
        locale: 'fr_FR',
        lines: lignesMollie,
        billingAddress: adresse,
        shippingAddress: adresse,
        redirectUrl: `${origine}/merci/?commande=${ref}`,
        cancelUrl: `${origine}/commande/?annule=1`,
        webhookUrl: /^https:/.test(origine) ? `${origine}/.netlify/functions/mollie-webhook` : undefined,
        metadata: { reference: ref, telephone: client.telephone, message: client.message },
      }),
    });
    return json(200, { id: paiement.id, reference: ref, url: paiement._links.checkout.href });
  } catch (e) {
    console.error('Création du paiement refusée', ref, e.message);
    return json(502, { code: 'mollie', message: 'Le service de paiement ne répond pas. Rien n’a été débité : réessayez dans un instant.' });
  }
};

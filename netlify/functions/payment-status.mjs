import { mollie, json } from '../lib/commande.mjs';

/* Ne renvoie que l'état et le montant : aucune donnée personnelle. */
export default async (req) => {
  const id = new URL(req.url).searchParams.get('id') ?? '';
  if (!/^tr_[A-Za-z0-9]{6,40}$/.test(id)) return json(400, { code: 'id', message: 'Paiement introuvable.' });
  if (!process.env.MOLLIE_API_KEY) return json(503, { code: 'inactif' });
  try {
    const p = await mollie(`/payments/${id}`);
    return json(200, { etat: p.status, montant: p.amount.value, reference: p.metadata?.reference });
  } catch (e) {
    console.error('Lecture du paiement impossible', id, e.message);
    return json(e.statut === 404 ? 404 : 502, { code: 'mollie' });
  }
};

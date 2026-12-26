import { mollie } from '../lib/commande.mjs';
import { envoyerMails } from '../lib/mails.mjs';

/* Mollie envoie seulement l'identifiant du paiement (formulaire « id=tr_… »).
   On relit toujours l'état réel chez Mollie. Une réponse 5xx fait réessayer Mollie. */
export default async (req) => {
  if (req.method !== 'POST') return new Response('Méthode non autorisée', { status: 405 });
  const id = new URLSearchParams(await req.text()).get('id') ?? '';
  if (!/^tr_[A-Za-z0-9]{6,40}$/.test(id)) return new Response('Identifiant manquant', { status: 400 });

  try {
    const p = await mollie(`/payments/${id}`);
    const rembourse = Number(p.amountRefunded?.value ?? 0) > 0 || Number(p.amountChargedBack?.value ?? 0) > 0;
    if (p.status !== 'paid' || rembourse || p.metadata?.mails) return new Response('OK');

    if (await envoyerMails(p)) {
      await mollie(`/payments/${id}`, { method: 'PATCH', body: JSON.stringify({ metadata: { ...p.metadata, mails: true } }) });
    }
    return new Response('OK');
  } catch (e) {
    if (e.statut === 404) return new Response('OK'); // identifiant inconnu : inutile de réessayer
    console.error('Webhook Mollie', id, e.message);
    return new Response('Erreur', { status: 500 });
  }
};

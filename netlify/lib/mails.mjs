/* Confirmation au client + avis de commande à la boutique, via Resend (resend.com).
   Variables Netlify : RESEND_API_KEY et MAIL_EXPEDITEUR (« Fil Good <commande@fil-good.store> »). */
import { boutique } from '../../data/boutique.mjs';

const e = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const prix = (v) => `${Number(v).toFixed(2).replace('.', ',')} €`;

function recapitulatif(p) {
  const lignes = (p.lines ?? []).map((l) => `<tr><td style="padding:6px 12px 6px 0">${e(l.quantity)} × ${e(l.description)}</td><td style="padding:6px 0;text-align:right;white-space:nowrap">${prix(l.totalAmount.value)}</td></tr>`).join('');
  return `<table style="width:100%;border-collapse:collapse">${lignes}<tr><td style="padding:10px 0;border-top:1px solid #ddd"><strong>Total</strong></td><td style="padding:10px 0;border-top:1px solid #ddd;text-align:right"><strong>${prix(p.amount.value)}</strong></td></tr></table>`;
}
function adresse(a = {}) {
  return [`${a.givenName ?? ''} ${a.familyName ?? ''}`, a.streetAndNumber, a.streetAdditional, `${a.postalCode ?? ''} ${a.city ?? ''}`].filter((x) => x?.trim()).map(e).join('<br>');
}
const gabarit = (contenu) => `<div style="font:16px/1.6 Helvetica,Arial,sans-serif;color:#23264D;max-width:560px">${contenu}</div>`;

async function envoyer(cle, message) {
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json', 'Idempotency-Key': cle },
    body: JSON.stringify({ from: process.env.MAIL_EXPEDITEUR, ...message }),
    signal: AbortSignal.timeout(8000),
  });
  if (!r.ok) throw new Error(`Resend ${r.status} : ${(await r.text()).slice(0, 200)}`);
}

export async function envoyerMails(p) {
  const ref = p.metadata?.reference ?? p.id;
  if (!process.env.RESEND_API_KEY || !process.env.MAIL_EXPEDITEUR) {
    console.log(`Commande ${ref} payée (${p.id}). Mails non configurés : détail dans le tableau de bord Mollie.`);
    return false;
  }
  const client = p.shippingAddress ?? p.billingAddress ?? {};
  await envoyer(`${p.id}-boutique`, {
    to: [boutique.email], reply_to: client.email, subject: `Nouvelle commande ${ref} : ${prix(p.amount.value)}`,
    html: gabarit(`<h1 style="font-size:22px">Commande ${e(ref)}</h1>${recapitulatif(p)}<p><strong>À envoyer à</strong><br>${adresse(client)}</p><p>${e(client.email)}<br>${e(p.metadata?.telephone)}</p>${p.metadata?.message ? `<p><strong>Message :</strong> ${e(p.metadata.message)}</p>` : ''}`),
  });
  if (client.email) {
    await envoyer(`${p.id}-client`, {
      to: [client.email], reply_to: boutique.email, subject: `Votre commande Fil Good ${ref}`,
      html: gabarit(`<h1 style="font-size:22px">Merci ${e(client.givenName)} !</h1><p>Votre commande <strong>${e(ref)}</strong> est payée. Je la prépare à l’atelier.</p>${recapitulatif(p)}<p><strong>Livraison</strong><br>${adresse(client)}</p><p>Vous avez 14 jours après réception pour changer d’avis. Conditions de vente : <a href="${boutique.url}/cgv/">${boutique.url}/cgv/</a></p><p>Une question ? Répondez simplement à ce message.</p><p>Charlotte</p>`),
    });
  }
  return true;
}

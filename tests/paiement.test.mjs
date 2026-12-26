import { test, beforeEach, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { articles, calculer, preparerCommande, telephoneInternational } from '../netlify/lib/commande.mjs';
import creer from '../netlify/functions/create-payment.mjs';
import statut from '../netlify/functions/payment-status.mjs';
import webhook from '../netlify/functions/mollie-webhook.mjs';

const client = { email: 'lea@exemple.fr', prenom: 'Léa', nom: 'Martin', adresse: '3 rue des Pins', complement: '', cp: '44000', ville: 'Nantes', telephone: '06 12 34 56 78', message: '' };
const commande = (lignes, plus = {}) => ({ lignes, client, cgv: true, total: calculer(lignes.map((l) => ({ ...articles.get(l.cle), q: l.q }))).total, ...plus });
const poster = (corps) => creer(new Request('https://fil-good.store/.netlify/functions/create-payment', { method: 'POST', body: JSON.stringify(corps) }));

let appels; let reponses; const vraiFetch = globalThis.fetch;
beforeEach(() => {
  appels = []; reponses = {};
  process.env.MOLLIE_API_KEY = 'test_x'; delete process.env.RESEND_API_KEY; delete process.env.MAIL_EXPEDITEUR;
  globalThis.fetch = async (url, o = {}) => {
    appels.push({ url, methode: o.method ?? 'GET', entetes: o.headers, corps: o.body && JSON.parse(o.body) });
    const [s, c] = reponses[`${o.method ?? 'GET'} ${new URL(url).pathname}`] ?? [200, {}];
    return Response.json(c, { status: s });
  };
});
afterEach(() => { globalThis.fetch = vraiFetch; });

test('prix annoncés par Charlotte', () => {
  assert.equal(articles.get('sac-banane/leopard').prix, 3500);
  assert.equal(articles.get('housse-livre/fleuri/poche').prix, 1300);
  assert.equal(articles.get('housse-livre/fleuri/broche').prix, 1600);
  assert.equal(articles.get('housse-livre/fleuri'), undefined, 'le format est obligatoire');
});

test('livraison : payante sous 49 €, offerte à partir de 49 €', () => {
  assert.deepEqual(calculer([{ prix: 4899, q: 1 }]), { sousTotal: 4899, livraison: 490, total: 5389 });
  assert.deepEqual(calculer([{ prix: 4900, q: 1 }]), { sousTotal: 4900, livraison: 0, total: 4900 });
});

test('les commandes falsifiées ou incomplètes sont refusées', () => {
  const ok = [{ cle: 'chouchou/rose', q: 1 }];
  assert.ok(!preparerCommande(commande(ok)).erreur);
  assert.equal(preparerCommande(commande(ok, { total: 1 })).erreur.code, 'prix');
  for (const q of [0, -1, 1.5, 21, '1']) assert.equal(preparerCommande({ ...commande(ok), lignes: [{ cle: 'chouchou/rose', q }] }).erreur.code, 'panier');
  assert.equal(preparerCommande({ ...commande(ok), lignes: [{ cle: 'inconnu/x', q: 1 }] }).erreur.code, 'panier');
  assert.equal(preparerCommande({ ...commande(ok), lignes: [] }).erreur.code, 'panier');
  assert.equal(preparerCommande({ ...commande(ok), lignes: [...ok, ...ok] }).erreur.code, 'panier');
  assert.equal(preparerCommande(commande(ok, { cgv: false })).erreur.champ, 'cgv');
  assert.equal(preparerCommande(commande(ok, { client: { ...client, cp: '97400' } })).erreur.champ, 'cp');
  assert.equal(preparerCommande(commande(ok, { client: { ...client, email: 'lea@' } })).erreur.champ, 'email');
  assert.equal(preparerCommande(null).erreur.code, 'format');
});

test('téléphone au format international', () => {
  assert.equal(telephoneInternational('06 12 34 56 78'), '+33612345678');
  assert.equal(telephoneInternational('+33 6 12 34 56 78'), '+33612345678');
  assert.equal(telephoneInternational('bonjour'), undefined);
});

test('création du paiement : montant du serveur, somme des lignes exacte', async () => {
  reponses['POST /v2/payments'] = [201, { id: 'tr_abcdef12', _links: { checkout: { href: 'https://www.mollie.com/checkout/x' } } }];
  const r = await poster(commande([{ cle: 'housse-livre/tartan-rouge/broche', q: 1 }, { cle: 'chouchou/rose', q: 2 }]));
  assert.equal(r.status, 200);
  const { url, reference } = await r.json();
  assert.equal(url, 'https://www.mollie.com/checkout/x');
  const p = appels[0].corps;
  assert.equal(p.amount.value, '33.90');
  assert.equal(p.lines.reduce((s, l) => s + Math.round(l.totalAmount.value * 100), 0), 3390);
  assert.equal(p.lines[0].description, 'Housse pour livre, Tartan rouge, format broché');
  assert.equal(p.lines[0].productUrl, 'https://fil-good.store/produit/housse-livre/tartan-rouge/');
  assert.equal(p.webhookUrl, 'https://fil-good.store/.netlify/functions/mollie-webhook');
  assert.equal(p.redirectUrl, `https://fil-good.store/merci/?commande=${reference}`);
  assert.equal(p.shippingAddress.phone, '+33612345678');
});

test('clé Mollie absente ou Mollie en panne : message clair, aucun détail technique', async () => {
  reponses['POST /v2/payments'] = [500, { detail: 'secret interne' }];
  const r = await poster(commande([{ cle: 'chouchou/rose', q: 1 }]));
  assert.equal(r.status, 502);
  assert.doesNotMatch(await r.text(), /secret/);
  delete process.env.MOLLIE_API_KEY;
  assert.equal((await poster(commande([{ cle: 'chouchou/rose', q: 1 }]))).status, 503);
});

test('état du paiement : ni adresse ni e-mail dans la réponse', async () => {
  reponses['GET /v2/payments/tr_abcdef12'] = [200, { status: 'paid', amount: { value: '33.90' }, metadata: { reference: 'FG-1' }, shippingAddress: { email: 'lea@exemple.fr' } }];
  const r = await statut(new Request('https://x.fr/?id=tr_abcdef12'));
  assert.deepEqual(await r.json(), { etat: 'paid', montant: '33.90', reference: 'FG-1' });
  assert.equal((await statut(new Request('https://x.fr/?id=../customers'))).status, 400);
});

const notifier = () => webhook(new Request('https://x.fr/', { method: 'POST', body: 'id=tr_abcdef12', headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }));
const paye = { id: 'tr_abcdef12', status: 'paid', amount: { value: '6.50' }, metadata: { reference: 'FG-1', message: '<b>coucou</b>' }, lines: [{ quantity: 1, description: 'Chouchou', totalAmount: { value: '6.50' } }], shippingAddress: { email: 'lea@exemple.fr', givenName: 'Léa', familyName: 'Martin', streetAndNumber: '3 rue des Pins', postalCode: '44000', city: 'Nantes' } };

test('webhook : deux e-mails une seule fois, contenu échappé', async () => {
  process.env.RESEND_API_KEY = 're_x'; process.env.MAIL_EXPEDITEUR = 'Fil Good <commande@fil-good.store>';
  reponses['GET /v2/payments/tr_abcdef12'] = [200, paye];
  assert.equal((await notifier()).status, 200);
  const mails = appels.filter((a) => a.url.includes('resend'));
  assert.deepEqual(mails.map((m) => m.corps.to[0]), ['filgood.charlotte@gmail.com', 'lea@exemple.fr']);
  assert.doesNotMatch(mails[0].corps.html, /<b>coucou/);
  assert.equal(appels.at(-1).corps.metadata.mails, true);

  appels = []; reponses['GET /v2/payments/tr_abcdef12'] = [200, { ...paye, metadata: { ...paye.metadata, mails: true } }];
  await notifier();
  assert.equal(appels.length, 1, 'une notification répétée ne renvoie rien');
});

test('webhook : rien sur un paiement échoué, nouvelle tentative si le mail échoue', async () => {
  process.env.RESEND_API_KEY = 're_x'; process.env.MAIL_EXPEDITEUR = 'x@fil-good.store';
  reponses['GET /v2/payments/tr_abcdef12'] = [200, { ...paye, status: 'failed' }];
  assert.equal((await notifier()).status, 200); assert.equal(appels.length, 1);
  reponses['GET /v2/payments/tr_abcdef12'] = [200, paye]; reponses['POST /emails'] = [500, {}];
  assert.equal((await notifier()).status, 500);
});

/* Règles communes aux fonctions de paiement : les prix viennent toujours
   du catalogue, jamais du navigateur. */
import { produits } from '../../data/catalogue.mjs';
import { boutique } from '../../data/boutique.mjs';

const centimes = (euros) => Math.round(euros * 100);
export const enEuros = (c) => (c / 100).toFixed(2);

/* Clé d'un article : produit/coloris, ou produit/coloris/format. */
export const articles = new Map(produits.flatMap((p) => p.coloris.flatMap((c) => (p.formats ?? [null]).map((f) => {
  const page = `${p.id}/${c.id}`;
  const cle = f ? `${page}/${f.id}` : page;
  const tarif = f ? f.prix : p.prix;
  return [cle, {
    cle, page,
    nom: [p.nom, p.coloris.length > 1 && c.nom, f?.nom.toLowerCase()].filter(Boolean).join(', '),
    prix: tarif == null ? null : centimes(tarif),
    epuise: Boolean(c.epuise || p.epuise || f?.epuise),
  }];
}))));

export function calculer(lignes) {
  const sousTotal = lignes.reduce((s, l) => s + l.prix * l.q, 0);
  const livraison = sousTotal >= centimes(boutique.livraison.offerteDes) ? 0 : centimes(boutique.livraison.tarif);
  return { sousTotal, livraison, total: sousTotal + livraison };
}

const texte = (v, max) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max) : '');

export function preparerCommande(corps) {
  const refus = (code, message, champ) => ({ erreur: { code, message, champ } });
  if (!corps || typeof corps !== 'object') return refus('format', 'Commande illisible.');

  if (!Array.isArray(corps.lignes) || corps.lignes.length === 0) return refus('panier', 'Votre panier est vide.');
  if (corps.lignes.length > 40) return refus('panier', 'Votre panier contient trop d’articles différents.');
  const lignes = [];
  for (const l of corps.lignes) {
    const article = articles.get(l?.cle);
    if (!article || article.prix == null || article.epuise) {
      return refus('panier', `${article?.nom ?? 'Un article'} n’est plus disponible. Retirez-le du panier pour continuer.`);
    }
    if (!Number.isInteger(l.q) || l.q < 1 || l.q > 20) return refus('panier', `Quantité non valable pour ${article.nom}.`);
    if (lignes.some((x) => x.cle === article.cle)) return refus('panier', 'Un article est présent deux fois dans le panier.');
    lignes.push({ ...article, q: l.q });
  }

  const c = corps.client ?? {};
  const client = {
    email: texte(c.email, 120), prenom: texte(c.prenom, 60), nom: texte(c.nom, 60),
    adresse: texte(c.adresse, 100), complement: texte(c.complement, 100),
    cp: texte(c.cp, 10).replace(/\s/g, ''), ville: texte(c.ville, 80),
    telephone: texte(c.telephone, 25), message: texte(c.message, 250),
  };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(client.email)) return refus('champ', 'Indiquez une adresse e-mail valable.', 'email');
  for (const [champ, nom] of [['prenom', 'votre prénom'], ['nom', 'votre nom'], ['adresse', 'votre adresse'], ['ville', 'votre ville']]) {
    if (client[champ].length < (champ === 'adresse' ? 3 : 1)) return refus('champ', `Indiquez ${nom}.`, champ);
  }
  if (!/^\d{5}$/.test(client.cp)) return refus('champ', 'Indiquez un code postal à 5 chiffres.', 'cp');
  if (/^9[78]/.test(client.cp)) return refus('champ', 'La livraison en ligne couvre la France métropolitaine. Écrivez-moi pour les autres destinations.', 'cp');
  if (corps.cgv !== true) return refus('champ', 'Acceptez les conditions de vente pour continuer.', 'cgv');

  const totaux = calculer(lignes);
  if (corps.total !== totaux.total) return refus('prix', 'Un prix a changé depuis l’ouverture de cette page. Rechargez-la pour voir le bon total.');
  return { lignes, client, totaux };
}

export function reference(date = new Date()) {
  const jour = date.toISOString().slice(2, 10).replaceAll('-', '');
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const alea = [...crypto.getRandomValues(new Uint8Array(5))].map((n) => alphabet[n % 32]).join('');
  return `FG-${jour}-${alea}`;
}

/** Mollie exige un format international ; un numéro inattendu reste dans les notes. */
export function telephoneInternational(t) {
  const n = t.replace(/[\s.\-()]/g, '');
  if (/^0[1-9]\d{8}$/.test(n)) return `+33${n.slice(1)}`;
  return /^\+[1-9]\d{7,14}$/.test(n) ? n : undefined;
}

export async function mollie(chemin, options = {}) {
  const r = await fetch(`https://api.mollie.com/v2${chemin}`, {
    ...options,
    headers: { Authorization: `Bearer ${process.env.MOLLIE_API_KEY}`, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(8000),
  });
  const donnees = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(`Mollie ${r.status} : ${donnees.detail ?? 'erreur inconnue'} ${donnees.field ?? ''}`), { statut: r.status });
  return donnees;
}

export const json = (statut, corps) => Response.json(corps, { status: statut, headers: { 'Cache-Control': 'no-store' } });

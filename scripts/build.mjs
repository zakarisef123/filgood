/* Construit le site dans « dist » : npm run build */
import { mkdir, readFile, writeFile, rm, access, copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';
import { boutique } from '../data/boutique.mjs';
import { categories, produits, duos, vitrine, selection } from '../data/catalogue.mjs';
import { page } from '../src/gabarits.mjs';
import * as P from '../src/pages.mjs';

const racine = path.resolve(import.meta.dirname, '..');
const dist = path.join(racine, 'dist');
const cache = path.join(racine, '.cache');
const LARGEURS = [360, 600, 900, 1600];

const hache = (x) => createHash('sha256').update(x).digest('hex').slice(0, 10);
const existe = (f) => access(f).then(() => true, () => false);
const slug = (s) => s.replace(/\.[^.]+$/, '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-');

/* ---------- Vérification du catalogue : une erreur de saisie arrête la mise en ligne ---------- */
const erreurs = [];
const cles = new Set();
for (const p of produits) {
  if (!categories.some((c) => c.id === p.categorie)) erreurs.push(`${p.id} : catégorie « ${p.categorie} » inconnue`);
  for (const x of p.formats ?? [p]) if (x.prix !== null && !(typeof x.prix === 'number' && x.prix > 0)) erreurs.push(`${p.id} : prix non valable`);
  for (const c of p.coloris) {
    const cle = `${p.id}/${c.id}`;
    if (!/^[a-z0-9-]+\/[a-z0-9-]+$/.test(cle)) erreurs.push(`${cle} : un id n'accepte que minuscules, chiffres et tirets`);
    if (cles.has(cle)) erreurs.push(`${cle} : présent deux fois`);
    cles.add(cle);
    for (const f of p.formats ?? []) cles.add(`${cle}/${f.id}`);
    for (const f of c.photos ?? p.photos ?? ['(aucune photo)']) if (!(await existe(path.join(racine, 'photos', f)))) erreurs.push(`${cle} : photo « ${f} » absente du dossier photos`);
  }
}
for (const k of [...duos.flatMap((d) => d.articles), ...vitrine.map((x) => x.article), ...selection]) if (!cles.has(k)) erreurs.push(`accueil : « ${k} » n'existe pas`);
if (erreurs.length) { console.error(`\nCatalogue à corriger :\n- ${erreurs.join('\n- ')}\n`); process.exit(1); }

await rm(dist, { recursive: true, force: true });
await mkdir(path.join(dist, 'assets'), { recursive: true });
await mkdir(cache, { recursive: true });

/* ---------- Images ---------- */
async function rendre(source, nom, ext, etapes, signature) {
  const h = hache(source + signature);
  const fichier = `${nom}.${h}.${ext}`;
  if (!(await existe(path.join(cache, fichier)))) await writeFile(path.join(cache, fichier), await etapes().toBuffer());
  await copyFile(path.join(cache, fichier), path.join(dist, 'assets', fichier));
  return `/assets/${fichier}`;
}
const images = new Map();
async function image(f) {
  if (images.has(f)) return images.get(f);
  const buf = await readFile(path.join(racine, 'photos', f));
  const source = hache(buf);
  const base = await sharp(buf).rotate().toBuffer({ resolveWithObject: true });
  const { width: w, height: h } = base.info;
  const tailles = [...new Set(LARGEURS.map((x) => Math.min(x, w)))];
  const rendus = await Promise.all(tailles.map(async (t) => [t, await rendre(source, `${slug(f)}-${t}`, 'webp', () => sharp(base.data).resize(t).webp({ quality: 80 }), `v1-${t}`)]));
  const jpg = await rendre(source, slug(f), 'jpg', () => sharp(base.data).resize(1000, 1000, { fit: 'inside', withoutEnlargement: true }).flatten({ background: '#fff' }).jpeg({ quality: 82 }), 'v1-jpg');
  const im = { w, h, src: (rendus.find(([t]) => t >= 600) ?? rendus.at(-1))[1], petite: rendus[0][1], grande: rendus.at(-1)[1], srcset: rendus.map(([t, u]) => `${u} ${t}w`).join(', '), jpg, donnees: base.data, source };
  images.set(f, im);
  return im;
}
async function echantillon(c, photos) {
  if (!Array.isArray(c.echantillon)) return {};
  const [x, y, taille, f] = c.echantillon;
  const im = await image(f ?? photos[0]);
  const cote = Math.round((im.w * taille) / 100);
  const borne = (v, max) => Math.max(0, Math.min(Math.round(v - cote / 2), max - cote));
  const zone = { left: borne((im.w * x) / 100, im.w), top: borne((im.h * y) / 100, im.h), width: cote, height: cote };
  const carre = (t) => rendre(im.source, `tissu-${t}`, 'webp', () => sharp(im.donnees).extract(zone).resize(t, t).webp({ quality: 80 }), t + JSON.stringify(zone));
  const [echantillonUrl, tissuUrl] = await Promise.all([carre(112), carre(300)]);
  return { echantillonUrl, tissuUrl };
}
/** Bande de tissu qui remplit le mot « couleur » de l'accueil. */
async function bande([f, x, y, l, h]) {
  const im = await image(f);
  const pc = (v, t) => Math.round((v * t) / 100);
  const zone = { left: pc(x, im.w), top: pc(y, im.h), width: pc(l, im.w), height: pc(h, im.h) };
  return rendre(im.source, 'bande', 'webp', () => sharp(im.donnees).extract(zone).modulate({ saturation: 1.15 }).gamma(1, 1.25).resize(1200).webp({ quality: 76 }), `v2${JSON.stringify(zone)}`);
}

const variantes = [];
for (const p of produits) {
  const freres = [];
  for (const [i, c] of p.coloris.entries()) {
    const photos = c.photos ?? p.photos;
    const v = {
      ...c, produit: p, cle: `${p.id}/${c.id}`, url: `/produit/${p.id}/${c.id}/`, freres,
      formats: p.formats, prix: p.formats ? Math.min(...p.formats.map((f) => f.prix)) : p.prix,
      epuise: Boolean(c.epuise || p.epuise), vignette: !p.memePhoto || i === 0, cadrage: c.cadrage ?? p.cadrage,
      images: await Promise.all(photos.map(image)), ...(await echantillon(c, photos)),
    };
    v.achetable = v.prix != null && !v.epuise;
    freres.push(v); variantes.push(v);
  }
}
for (const c of categories) await image(c.photo);
for (const f of ['sacbananevert1.jpg', 'livrefleur1.png', 'chouchoumultifleurs1.png']) await image(f);
const parCle = new Map(variantes.map((v) => [v.cle, v]));
/** Un article précis, format compris : « housse-livre/fleuri/poche ». */
function article(cle) {
  const [p, c, f] = cle.split('/');
  const v = parCle.get(`${p}/${c}`);
  const format = v.formats?.find((x) => x.id === f);
  return { ...v, cle, prix: format?.prix ?? v.prix, libelle: format ? `${v.produit.nom} (${format.nom.toLowerCase()})` : v.produit.nom };
}
const bandes = await Promise.all(vitrine.map((x) => bande(x.bande)));
for (const x of vitrine) await image(x.sac);
const cat = { variantes, images, parCle, article, bandes };

/* ---------- Fichiers communs ---------- */
async function fichier(nom, contenu) {
  const { name, ext } = path.parse(nom);
  const f = `${name}.${hache(contenu)}${ext}`;
  await writeFile(path.join(dist, 'assets', f), contenu);
  return `/assets/${f}`;
}
const src = (f) => readFile(path.join(racine, 'src', f));
const police = async (nom) => fichier(`${nom}.woff2`, await src(`fonts/${nom}.woff2`));
const [bricolage, figtree, amatic] = await Promise.all(['bricolage', 'figtree', 'amatic'].map(police));
const partage = sharp({ create: { width: 1200, height: 630, channels: 3, background: '#F6C7D5' } }).composite(await Promise.all(
  ['tabletterosejaune.png', 'sacbananefleurs.jpg', 'etuilunettejaune.png'].map(async (f, i) => ({ input: await sharp((await image(f)).donnees).resize(400, 630, { fit: 'cover' }).toBuffer(), left: i * 400, top: 0 })))).jpeg({ quality: 84 });
const catalogue = {
  livraison: { tarif: Math.round(boutique.livraison.tarif * 100), offerteDes: Math.round(boutique.livraison.offerteDes * 100) },
  email: boutique.email,
  articles: variantes.map((v) => ({
    cle: v.cle, p: v.produit.nom, c: v.produit.coloris.length > 1 ? v.nom : '', prix: v.prix == null ? null : Math.round(v.prix * 100), url: v.url, img: v.images[0].petite, dos: v.images[1]?.petite, cadrage: v.cadrage,
    cat: categories.find((c) => c.id === v.produit.categorie).nom, mots: v.couleurs.join(' '), formats: v.formats?.map((f) => ({ id: f.id, nom: f.nom, prix: Math.round(f.prix * 100) })), tissu: v.tissu, vignette: v.vignette, nouveau: v.nouveau, ok: v.achetable, epuise: v.epuise,
  })),
};
const fichiers = {
  bricolage, figtree,
  css: await fichier('site.css', (await src('site.css')).toString().replace('bricolage.woff2', bricolage).replace('figtree.woff2', figtree).replace('amatic.woff2', amatic)),
  js: await fichier('site.js', await src('site.js')),
  icone: await fichier('icone.svg', await src('icone.svg')),
  partage: await fichier('partage.jpg', await partage.toBuffer()),
  catalogue: await fichier('catalogue.json', JSON.stringify(catalogue)),
};

/* ---------- Pages ---------- */
const plan = [];
async function ecrire(chemin, options) {
  const f = path.join(dist, chemin.endsWith('/') ? `${chemin}index.html` : chemin);
  await mkdir(path.dirname(f), { recursive: true });
  // Typographie française : espace insécable avant « : ; ! ? » et les unités dans les textes (jamais dans les scripts ni les attributs).
  const html = page({ chemin, fichiers, ...options }).replace(/(<script[\s\S]*?<\/script>)|>([^<]+)</g, (tout, script, texte) => (script ? tout : `>${texte.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (h|€|%)(?![a-zà-ÿ])/g, '$1\u00a0$2')}<`));
  await writeFile(f, html);
  if (!options.noindex && !options.canonique) plan.push(chemin);
}
const organisation = { '@context': 'https://schema.org', '@type': 'OnlineStore', name: 'Fil Good', url: boutique.url, email: boutique.email, telephone: boutique.telephone, sameAs: [boutique.instagram], address: { '@type': 'PostalAddress', postalCode: boutique.codePostal, addressLocality: boutique.ville, addressCountry: 'FR' } };
const ariane = (...l) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: l.map(([name, u], i) => ({ '@type': 'ListItem', position: i + 1, name, item: boutique.url + u })) });

await ecrire('/', { titre: 'Fil Good : accessoires faits main en Vendée, joyeux et colorés', description: 'Sacs banane, pochettes, housses pour livre, étuis à lunettes, chouchous et lingettes lavables cousus main par Charlotte en Vendée. Livraison offerte dès 49 €.', contenu: P.accueil(cat), jsonld: [organisation] });
await ecrire('/boutique/', { titre: 'La boutique | Fil Good', description: 'Toutes les créations Fil Good, cousues main en Vendée : choisissez votre tissu.', contenu: P.rayon(cat), actif: 'tout' });
for (const c of categories) {
  await ecrire(`/boutique/${c.id}/`, { titre: `${c.titre} faits main | Fil Good`, description: `${c.intro} Cousu main en Vendée par Fil Good.`, contenu: P.rayon(cat, c), actif: c.id, image: images.get(c.photo).jpg, jsonld: [ariane(['Boutique', '/boutique/'], [c.nom, `/boutique/${c.id}/`])] });
}
for (const v of variantes) {
  const p = v.produit; const c = categories.find((x) => x.id === p.categorie);
  const nom = p.coloris.length > 1 ? `${p.nom} ${v.nom}` : p.nom;
  const produitLd = { '@context': 'https://schema.org', '@type': 'Product', name: nom, description: p.description, sku: v.cle, image: v.images.map((i) => boutique.url + i.jpg), color: v.nom, brand: { '@type': 'Brand', name: 'Fil Good' },
    ...(v.prix != null && { offers: (v.formats ?? [{ prix: v.prix }]).map((f) => ({ '@type': 'Offer', ...(f.nom && { name: f.nom }), url: boutique.url + v.url, priceCurrency: 'EUR', price: f.prix.toFixed(2), availability: `https://schema.org/${v.epuise ? 'OutOfStock' : 'InStock'}`, itemCondition: 'https://schema.org/NewCondition',
      shippingDetails: { '@type': 'OfferShippingDetails', shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'FR' }, shippingRate: { '@type': 'MonetaryAmount', currency: 'EUR', value: (f.prix >= boutique.livraison.offerteDes ? 0 : boutique.livraison.tarif).toFixed(2) } },
      hasMerchantReturnPolicy: { '@type': 'MerchantReturnPolicy', applicableCountry: 'FR', returnPolicyCategory: 'https://schema.org/MerchantReturnFiniteReturnWindow', merchantReturnDays: 14, returnMethod: 'https://schema.org/ReturnByMail', returnFees: 'https://schema.org/ReturnFeesCustomerResponsibility' } })) }) };
  await ecrire(v.url, { titre: `${nom}, fait main | Fil Good`, description: `${p.description} ${v.nom}.${v.prix != null ? ` ${v.formats ? 'Dès ' : ''}${v.prix.toFixed(2).replace('.', ',')} €.` : ''}`, contenu: P.fiche(cat, v), actif: c.id, classe: 'page-fiche', image: v.images[0].jpg,
    canonique: p.memePhoto && !v.vignette ? v.freres[0].url : undefined, jsonld: [produitLd, ariane(['Boutique', '/boutique/'], [c.nom, `/boutique/${c.id}/`], [nom, v.url])] });
}
await ecrire('/commande/', { titre: 'Commande | Fil Good', description: 'Finaliser votre commande.', contenu: P.commande(), noindex: true });
await ecrire('/merci/', { titre: 'Votre commande | Fil Good', description: 'Suivi du paiement.', contenu: P.merci(), noindex: true });
await ecrire('/favoris/', { titre: 'Mes favoris | Fil Good', description: 'Vos créations préférées.', contenu: P.favoris(), noindex: true });
await ecrire('/a-propos/', { titre: 'L’atelier de Charlotte en Vendée | Fil Good', description: 'L’histoire de Fil Good, accessoires imaginés et cousus main à Saint-Jean-de-Monts.', contenu: P.apropos(cat), actif: 'atelier' });
await ecrire('/contact/', { titre: 'Contact | Fil Good', description: 'Une question sur un tissu ou une commande ? Écrivez à Charlotte.', contenu: P.contact() });
await ecrire('/livraison-retours/', { titre: 'Livraison et retours | Fil Good', description: 'Délais, tarifs de livraison et retours sous 14 jours.', contenu: P.livraison() });
await ecrire('/cgv/', { titre: 'Conditions générales de vente | Fil Good', description: 'Conditions générales de vente de Fil Good.', contenu: P.cgv() });
await ecrire('/mentions-legales/', { titre: 'Mentions légales | Fil Good', description: 'Mentions légales de Fil Good.', contenu: P.mentions() });
await ecrire('/confidentialite/', { titre: 'Confidentialité | Fil Good', description: 'Comment Fil Good utilise vos données.', contenu: P.confidentialite() });
await ecrire('/404.html', { titre: 'Page introuvable | Fil Good', description: 'Page introuvable.', contenu: P.introuvable(), noindex: true });

await writeFile(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${plan.map((u) => `<url><loc>${boutique.url}${u}</loc></url>`).join('')}</urlset>\n`);
/* Villes par département : la commande remplit la ville d'après le code postal, sans service extérieur. */
await mkdir(path.join(dist, 'villes'));
for (const [d, v] of Object.entries(JSON.parse(await readFile(path.join(racine, 'data', 'villes.json'), 'utf8')))) await writeFile(path.join(dist, 'villes', `${d}.json`), JSON.stringify(v));
await writeFile(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${boutique.url}/sitemap.xml\n`);
await writeFile(path.join(dist, '_redirects'), produits.map((p) => `/produit/${p.id}/ /produit/${p.id}/${p.coloris[0].id}/ 302`).join('\n') + '\n');

console.log(`Site construit : ${plan.length} pages, ${variantes.length} articles.`);
const rappels = [
  ...produits.filter((p) => p.prix == null && !p.formats).map((p) => `Prix à renseigner : ${p.nom} (data/catalogue.mjs)`),
  ...Object.entries(boutique.legal).filter(([, v]) => !v).map(([k]) => `Mention légale vide : ${k} (data/boutique.mjs)`),
];
if (rappels.length) console.log(`\nÀ compléter :\n- ${rappels.join('\n- ')}`);

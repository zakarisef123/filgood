import { boutique } from '../data/boutique.mjs';
import { categories } from '../data/catalogue.mjs';

export const e = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const prix = (n) => `${n.toFixed(2).replace('.', ',')}\u00a0€`;
export const prixAffiche = (v) => (v.prix == null ? 'Prix à venir' : v.formats ? `Dès ${prix(v.prix)}` : prix(v.prix));
const L = boutique.livraison;

const trait = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${d}</svg>`;
export const ico = {
  menu: trait('<path d="M4 7h16M4 12h16M4 17h10"/>'),
  loupe: trait('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'),
  coeur: trait('<path d="M12 20s-7.5-4.6-7.5-10.1A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.7C19.500 15.400 12 20 12 20z"/>'),
  panier: trait('<path d="M5 8h14l-1 12H6L5 8z"/><path d="M8.500 10.500V7a3.500 3.500 0 0 1 7 0v3.500"/>'),
  croix: trait('<path d="M6 6l12 12M18 6 6 18"/>'),
  plus: trait('<path d="M12 5v14M5 12h14"/>'),
  fleche: trait('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  insta: trait('<rect x="3.500" y="3.500" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.800"/><path d="M16.900 7.100h.01"/>'),
  camion: trait('<path d="M3 6.500h11v10H3zM14 10h4l3 3.200v3.300h-7z"/><circle cx="7" cy="17.500" r="1.800"/><circle cx="17.500" cy="17.500" r="1.800"/>'),
  horloge: trait('<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>'),
  aiguille: trait('<path d="M20 4 9 15M20 4c-2.500-.7-4 .8-3.300 3.300M9 15l-1.500 1.500"/><path d="M12.500 13.500c3 3-1 6.500-4 5s-4.500 1-5 2"/>'),
  cadenas: trait('<rect x="5" y="10.500" width="14" height="9.500" rx="2"/><path d="M8 10.500V8a4 4 0 0 1 8 0v2.500"/>'),
};
export const drapeaux = `<span class="drapeaux"><svg viewBox="0 0 18 12" role="img" aria-label="France"><path fill="#0055A4" d="M0 0h6v12H0z"/><path fill="#fff" d="M6 0h6v12H6z"/><path fill="#EF4135" d="M12 0h6v12h-6z"/></svg><svg viewBox="0 0 18 12" role="img" aria-label="Vendée"><path fill="#fff" d="M0 0h18v12H0z"/><g fill="#D52B1E"><path d="M8.400 1h1.200v3H8.400z"/><path d="M7.700 1.600h2.600v1.200H7.700z"/><path d="M9 10.100S5.700 8.100 5.700 6c0-1 .8-1.700 1.750-1.700.6 0 1.200.4 1.550.95.35-.55.95-.95 1.550-.95.95 0 1.750.7 1.750 1.700C12.300 8.100 9 10.100 9 10.100Z"/></g></svg></span>`;

/* Le logo reprend l'étiquette cousue sur les créations. */
export const logo = `<svg class="logo" viewBox="0 0 176 72" role="img" aria-label="Fil Good"><path class="logo-tissu" d="M3 4.500 172 2.500l1.500 66L4 70z"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path class="logo-couture" d="M9 9v55M167 8v55"/><g class="logo-encre"><path d="M28 16c-2 14-5 27-9 41M22 21c8-4 17-6.500 27-7.500M24 37c6-2 12-3 18-3.500"/><path d="M51 33c-2 6-4 12-4 16.500 0 4 4.500 3 8-2C60 38 64 25 66 15c-4 11-7.500 23-7 30.500.3 5 5 4 9-1.500"/><path d="M52.500 24.500h.1"/><path d="M107 19c-5-5-13-3-17 5-4.500 9-4 20 3 23 6 2.500 12.500-3 14-12.500H97M107 34.500c0 6-.5 10-1.500 15"/><path d="M122 32c-5 0-8 5-7.500 10s6 7 9.500 3.500 3.500-13.500-2-13.500zM139.500 32c-5 0-8 5-7.500 10s6 7 9.500 3.500 3.500-13.500-2-13.500z"/><path d="M159 34c-4-3.500-9.500-1.500-11 5s2.500 11 6.500 9c3-1.500 5.500-9 7.500-19l2-14.500c-1.500 11-4 24-2.500 33"/></g></g></svg>`;

export function photo(img, { alt = '', sizes = '100vw', cadrage, prioritaire = false, classe = '' } = {}) {
  return `<img src="${img.src}" srcset="${img.srcset}" sizes="${sizes}" width="${img.w}" height="${img.h}" alt="${e(alt)}"${classe ? ` class="${classe}"` : ''}${cadrage ? ` style="object-position:${cadrage}"` : ''} ${prioritaire ? 'fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}
export const pastille = (v) => (v.echantillonUrl ? `background-image:url(${v.echantillonUrl})` : `background-color:${v.echantillon}`);

export function carte(v, { sizes = '(min-width:1100px) 300px, (min-width:760px) 31vw, 47vw', prioritaire = false, classe = '' } = {}) {
  const groupe = v.produit.memePhoto;
  const n = v.produit.coloris.length;
  const nom = groupe ? v.produit.nom : v.nom;
  const sous = groupe ? `${n} couleurs de zip` : v.produit.nom;
  const etiquette = v.epuise ? 'Épuisé' : v.nouveau ? 'Nouveau' : '';
  return `<article class="carte${classe ? ` ${classe}` : ''}" data-carte data-cle="${v.cle}" data-couleurs="${(groupe ? v.produit.coloris.flatMap((c) => c.couleurs) : v.couleurs).join(' ')}" data-prix="${v.prix ?? ''}">
  <div class="carte-photo">
    <a href="${v.url}" tabindex="-1" aria-hidden="true">${photo(v.images[0], { sizes, cadrage: v.cadrage, prioritaire })}${v.images[1] ? photo(v.images[1], { sizes, classe: 'dos' }) : ''}</a>
    ${etiquette ? `<span class="etiquette">${etiquette}</span>` : ''}
    <button class="coeur" type="button" data-favori="${v.cle}" aria-pressed="false" aria-label="Ajouter ${e(v.produit.nom)} ${e(v.nom)} aux favoris">${ico.coeur}</button>
    ${v.formats ? `<a class="ajout" href="${v.url}" data-choisir="${v.cle}" aria-label="Choisir le format : ${e(v.produit.nom)} ${e(v.nom)}">${ico.plus}</a>` : v.achetable && !groupe ? `<button class="ajout" type="button" data-ajouter="${v.cle}" aria-label="Ajouter ${e(v.produit.nom)} ${e(v.nom)} au panier">${ico.plus}</button>` : ''}
  </div>
  <div class="carte-texte"><h3><a href="${v.url}">${e(nom)}</a></h3><p>${e(sous)}</p><span class="carte-prix">${prixAffiche(v)}</span></div>
</article>`;
}

const nav = categories.map((c) => ({ href: `/boutique/${c.id}/`, nom: c.nom, id: c.id }));

export function page({ titre, description, chemin, contenu, actif = '', jsonld = [], image, noindex = false, classe = '', fichiers, sansPied = false, canonique }) {
  const url = boutique.url + (canonique ?? chemin);
  const lien = (l) => `<a href="${l.href}"${actif === l.id ? ' aria-current="page"' : ''}>${e(l.nom)}</a>`;
  return `<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${e(titre)}</title>
<meta name="description" content="${e(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta name="theme-color" content="#F6C7D5">
<meta property="og:type" content="website"><meta property="og:site_name" content="Fil Good"><meta property="og:locale" content="fr_FR">
<meta property="og:title" content="${e(titre)}"><meta property="og:description" content="${e(description)}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${boutique.url}${image ?? fichiers.partage}"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${fichiers.icone}" type="image/svg+xml">
<link rel="preload" href="${fichiers.bricolage}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${fichiers.figtree}" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${fichiers.css}">
<script src="${fichiers.js}" defer data-catalogue="${fichiers.catalogue}"></script>
${jsonld.map((j) => `<script type="application/ld+json">${JSON.stringify(j).replaceAll('<', '\\u003c')}</script>`).join('\n')}
</head>
<body${classe ? ` class="${classe}"` : ''}>
<a class="evitement" href="#contenu">Aller au contenu</a>
<div class="annonce" role="region" aria-label="Livraison"><strong>Livraison offerte dès ${L.offerteDes}&nbsp;€</strong><span>Commandé avant ${L.heureLimite.replace(' ', '&nbsp;')}, expédié le jour même</span></div>
<header class="entete">
  <div class="cadre">
    <button class="rond burger" type="button" data-ouvrir="menu" aria-label="Ouvrir le menu">${ico.menu}</button>
    <a class="entete-logo" href="/" aria-label="Fil Good, accueil">${logo}</a>
    <nav class="entete-nav" aria-label="Boutique">${lien({ href: '/boutique/', nom: 'Tout voir', id: 'tout' })}${nav.map(lien).join('')}${lien({ href: '/a-propos/', nom: 'L’atelier', id: 'atelier' })}</nav>
    <div class="entete-actions">
      <button class="rond" type="button" data-ouvrir="recherche" aria-label="Rechercher">${ico.loupe}</button>
      <a class="rond grand" href="/favoris/" aria-label="Mes favoris">${ico.coeur}<span class="pastille-nb" data-nb-favoris hidden></span></a>
      <button class="rond" type="button" data-ouvrir="panier" aria-label="Ouvrir le panier">${ico.panier}<span class="pastille-nb" data-nb-panier hidden></span></button>
    </div>
  </div>
</header>
<main id="contenu">
${contenu}
</main>
${sansPied ? '' : pied()}
<dialog id="menu" class="tiroir gauche" aria-label="Menu" closedby="any">
  <div class="tiroir-tete">${logo}<button class="rond" type="button" data-fermer aria-label="Fermer le menu" autofocus>${ico.croix}</button></div>
  <nav class="menu-liens" aria-label="Menu principal">${lien({ href: '/boutique/', nom: 'Toute la boutique', id: 'tout' })}${nav.map((l) => `<a href="${l.href}"${actif === l.id ? ' aria-current="page"' : ''}>${l.nom}${ico.fleche}</a>`).join('')}</nav>
  <nav class="menu-plus" aria-label="Informations"><a href="/favoris/">Mes favoris</a><a href="/a-propos/">L’atelier</a><a href="/livraison-retours/">Livraison et retours</a><a href="/contact/">Contact</a></nav>
</dialog>
<dialog id="recherche" class="recherche" aria-label="Recherche" closedby="any">
  <form class="recherche-champ" action="/boutique/" role="search">${ico.loupe}<input type="search" name="q" placeholder="Chouchou, cerises, velours…" aria-label="Rechercher une création" autocomplete="off" autofocus><button class="rond" type="button" data-fermer aria-label="Fermer la recherche">${ico.croix}</button></form>
  <div class="recherche-idees" data-idees><p>Idées de recherche</p>${['Velours', 'Fleurs', 'Léopard', 'Vichy', 'Cerises', 'Bleu', 'Rose'].map((m) => `<button type="button" data-idee="${m}">${m}</button>`).join('')}</div>
  <div class="recherche-resultats" data-resultats></div>
  <p class="sr" role="status" data-resultats-nb></p>
</dialog>
<dialog id="panier" class="tiroir droite" aria-labelledby="panier-titre" closedby="any">
  <div class="tiroir-tete"><h2 id="panier-titre">Mon panier</h2><button class="rond" type="button" data-fermer aria-label="Fermer le panier" autofocus>${ico.croix}</button></div>
  <div class="panier-corps" data-panier></div>
</dialog>
<dialog id="choix" class="feuille" aria-labelledby="choix-titre" closedby="any"><div data-choix></div></dialog>
<div class="avis" role="status" aria-live="polite" data-avis></div>
</body>
</html>`;
}

export const formulaireLettre = `<form class="lettre-form" name="newsletter" method="post" data-netlify="true" netlify-honeypot="site" data-envoi>
  <input type="hidden" name="form-name" value="newsletter"><p hidden><label>Ne pas remplir <input name="site"></label></p>
  <label for="lettre-email">Votre adresse e-mail</label>
  <div class="lettre-ligne"><input id="lettre-email" type="email" name="email" autocomplete="email" required placeholder="prenom@exemple.fr"><button class="btn" type="submit">Je m’inscris</button></div>
  <p class="form-retour" role="status" data-retour></p>
</form>`;

function pied() {
  return `<section class="lettre cadre" aria-labelledby="lettre-titre">
  <div class="lettre-carte">
    <div><h2 id="lettre-titre">Les nouveaux tissus, avant tout le monde</h2><p>Un mail quand une création sort de l’atelier. Désinscription quand vous voulez.</p></div>
    ${formulaireLettre}
  </div>
</section>
<footer class="pied">
  <div class="cadre pied-grille">
    <div class="pied-marque">${logo}<p>Accessoires joyeux et colorés, cousus main à ${boutique.ville}, en Vendée.</p><a class="pied-insta" href="${boutique.instagram}" rel="noopener" target="_blank">${ico.insta}@filgood.charlotte</a></div>
    <nav aria-label="Catégories"><h2>Boutique</h2>${nav.map((l) => `<a href="${l.href}">${l.nom}</a>`).join('')}</nav>
    <nav aria-label="Aide"><h2>Aide</h2><a href="/livraison-retours/">Livraison et retours</a><a href="/contact/">Contact</a><a href="/a-propos/">L’atelier</a></nav>
    <div><h2>Me joindre</h2><a href="mailto:${boutique.email}">${boutique.email}</a><a href="tel:${boutique.telephone.replace(/ /g, '')}">${boutique.telephone}</a></div>
  </div>
  <div class="cadre pied-bas"><p>${drapeaux} © ${new Date().getFullYear()} Fil Good, cousu main en Vendée</p><nav aria-label="Informations légales"><a href="/cgv/">Conditions de vente</a><a href="/mentions-legales/">Mentions légales</a><a href="/confidentialite/">Confidentialité</a></nav></div>
</footer>`;
}

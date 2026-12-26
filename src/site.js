/* Fil Good : panier, favoris, recherche, filtres, fiche et commande.
   Les pages fonctionnent sans ce script ; il ajoute l'interactivité. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ech = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const euro = (c) => `${(c / 100).toFixed(2).replace('.', ',')}\u00a0€`;
const plat = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[’']/g, ' ');
const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const PLUS = svg('<path d="M12 5v14M5 12h14"/>');
const COEUR = $('[data-favori] svg, .rond.grand svg').outerHTML;
const QMAX = 20;

/* ---------- Mémoire du navigateur ---------- */
const lire = (k, defaut) => { try { return JSON.parse(localStorage.getItem(k)) ?? defaut; } catch { return defaut; } };
const garder = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* navigation privée : on continue sans mémoire */ } };
let panier = lire('fg_panier', []);
if (!Array.isArray(panier)) panier = [];
let favoris = lire('fg_favoris', []);
if (!Array.isArray(favoris)) favoris = [];

/* ---------- Catalogue ---------- */
const adresse = document.currentScript?.dataset.catalogue ?? $('script[data-catalogue]').dataset.catalogue;
let attente;
const catalogue = () => (attente ??= fetch(adresse).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }).then((c) => ({ ...c, parCle: new Map(c.articles.map((a) => [a.cle, a])) })).catch((e) => { attente = null; throw e; }));

/** « housse-livre/fleuri/poche » : l'article et son format, ou null s'il n'est plus vendu. */
function trouver(cat, cle) {
  const [p, c, f] = cle.split('/');
  const a = cat.parCle.get(`${p}/${c}`);
  if (!a?.ok) return null;
  if (!a.formats) return f ? null : { ...a, cle, page: a.cle };
  const format = a.formats.find((x) => x.id === f);
  return format ? { ...a, cle, page: a.cle, prix: format.prix, c: [a.c, format.nom.toLowerCase()].filter(Boolean).join(', ') } : null;
}
/** Lignes du panier encore vendues ; les autres sont retirées. */
function lignes(cat) {
  const valides = panier.filter((l) => trouver(cat, l.cle) && Number.isInteger(l.q) && l.q > 0 && l.q <= QMAX);
  if (valides.length !== panier.length) { panier = valides; garder('fg_panier', panier); compteurs(); }
  return valides.map((l) => ({ ...trouver(cat, l.cle), q: l.q }));
}
function totaux(cat, l) {
  const sousTotal = l.reduce((s, x) => s + x.prix * x.q, 0);
  const livraison = sousTotal >= cat.livraison.offerteDes ? 0 : cat.livraison.tarif;
  return { sousTotal, livraison, total: sousTotal + livraison };
}

function compteurs() {
  for (const [sel, n] of [['[data-nb-panier]', panier.reduce((s, l) => s + l.q, 0)], ['[data-nb-favoris]', favoris.length]]) $$(sel).forEach((b) => { b.textContent = n; b.hidden = !n; });
}
let minuterie;
function avis(t) { const a = $('[data-avis]'); a.textContent = t; a.classList.add('visible'); clearTimeout(minuterie); minuterie = setTimeout(() => a.classList.remove('visible'), 3200); }

/* ---------- Panier ---------- */
function ajouter(cle, q = 1) {
  const l = panier.find((x) => x.cle === cle);
  if (l) l.q = Math.min(QMAX, l.q + q); else panier.push({ cle, q: Math.min(QMAX, q) });
  changer();
}
function regler(cle, q) { panier = q > 0 ? panier.map((l) => (l.cle === cle ? { ...l, q: Math.min(QMAX, q) } : l)) : panier.filter((l) => l.cle !== cle); changer(); }
function changer() { garder('fg_panier', panier); compteurs(); dessinerPanier(); dessinerCommande(); }
const vignette = (a) => `<img src="${a.img}" alt="" width="84" height="84" loading="lazy"${a.cadrage ? ` style="object-position:${a.cadrage}"` : ''}>`;

async function dessinerPanier() {
  const zone = $('[data-panier]');
  let cat;
  try { cat = await catalogue(); } catch { zone.innerHTML = '<div class="vide"><h2>Le panier ne charge pas</h2><p>Vérifiez votre connexion puis rechargez la page. Vos articles sont conservés.</p></div>'; return; }
  const l = lignes(cat);
  if (!l.length) { zone.innerHTML = '<div class="vide"><h2>Votre panier est vide</h2><p>Laissez-vous tenter par une création.</p><a class="btn" href="/boutique/">Visiter la boutique</a></div>'; return; }
  const t = totaux(cat, l);
  const reste = cat.livraison.offerteDes - t.sousTotal;
  const pages = new Set(l.map((x) => x.page));
  const assorti = cat.articles.find((a) => a.tissu && a.ok && !pages.has(a.cle) && l.some((x) => x.tissu === a.tissu && x.p !== a.p));
  const actif = document.activeElement?.closest?.('[data-panier]') ? [document.activeElement.dataset.regler, document.activeElement.dataset.sens] : null;
  const haut = $('.panier-lignes', zone)?.scrollTop ?? 0;
  zone.innerHTML = `<div class="offert">${reste > 0 ? `Plus que <strong>${euro(reste)}</strong> pour la livraison offerte` : '<strong>La livraison est offerte.</strong>'}<div class="jauge"><i style="width:${Math.min(100, (t.sousTotal / cat.livraison.offerteDes) * 100)}%"></i></div></div>
  <div class="panier-lignes"><ul>${l.map((x) => `<li class="ligne"><a href="${x.url}" tabindex="-1" aria-hidden="true">${vignette(x)}</a><div class="ligne-nom"><strong>${ech(x.p)}</strong><span>${ech(x.c)}</span></div><span class="ligne-prix">${euro(x.prix * x.q)}</span><div class="ligne-bas"><div class="quantite"><button type="button" data-regler="${x.cle}" data-sens="-1" aria-label="Diminuer : ${ech(x.p)} ${ech(x.c)}">−</button><input type="number" value="${x.q}" readonly tabindex="-1" aria-label="Quantité"><button type="button" data-regler="${x.cle}" data-sens="1" aria-label="Augmenter : ${ech(x.p)} ${ech(x.c)}"${x.q >= QMAX ? ' disabled' : ''}>+</button></div><button class="retirer" type="button" data-regler="${x.cle}" data-sens="0" aria-label="Retirer ${ech(x.p)} ${ech(x.c)}">Retirer</button></div></li>`).join('')}</ul>
  ${assorti ? `<div class="assorti">${vignette(assorti)}<div>Dans le même tissu<strong>${ech(assorti.p)}</strong>${assorti.formats ? 'Dès ' : ''}${euro(assorti.prix)}</div>${assorti.formats ? `<a class="ajout" href="${assorti.url}" data-choisir="${assorti.cle}" aria-label="Choisir le format : ${ech(assorti.p)} ${ech(assorti.c)}">${PLUS}</a>` : `<button class="ajout" type="button" data-ajouter="${assorti.cle}" aria-label="Ajouter ${ech(assorti.p)} ${ech(assorti.c)}">${PLUS}</button>`}</div>` : ''}</div>
  <div class="panier-pied"><p class="somme"><span>Livraison</span><span>${t.livraison ? euro(t.livraison) : 'Offerte'}</span></p><p class="somme total"><span>Total</span><span>${euro(t.total)}</span></p><a class="btn grand" href="/commande/">Passer commande</a></div>`;
  $('.panier-lignes', zone).scrollTop = haut;
  if (actif) ($$('[data-regler]', zone).find((b) => b.dataset.regler === actif[0] && b.dataset.sens === actif[1]) ?? $('[data-fermer]', $('#panier'))).focus();
}

/* ---------- Favoris ---------- */
function marquerFavoris(racine = document) {
  $$('[data-favori]', racine).forEach((b) => { const oui = favoris.includes(b.dataset.favori); b.setAttribute('aria-pressed', oui); const t = $('[data-favori-texte]', b); if (t) t.textContent = oui ? 'Dans mes favoris' : 'Ajouter aux favoris'; });
}
const carte = (a) => `<article class="carte"><div class="carte-photo"><a href="${a.url}" tabindex="-1" aria-hidden="true">${vignette(a)}</a><button class="coeur" type="button" data-favori="${a.cle}" aria-pressed="${favoris.includes(a.cle)}" aria-label="Favori : ${ech(a.p)} ${ech(a.c)}">${COEUR}</button>${a.ok ? (a.formats ? `<a class="ajout" href="${a.url}" data-choisir="${a.cle}" aria-label="Choisir le format : ${ech(a.p)} ${ech(a.c)}">${PLUS}</a>` : `<button class="ajout" type="button" data-ajouter="${a.cle}" aria-label="Ajouter ${ech(a.p)} ${ech(a.c)} au panier">${PLUS}</button>`) : ''}</div><div class="carte-texte"><h3><a href="${a.url}">${ech(a.c || a.p)}</a></h3><p>${ech(a.p)}</p><span class="carte-prix">${a.prix == null ? 'Prix à venir' : (a.formats ? 'Dès ' : '') + euro(a.prix)}</span></div></article>`;
async function dessinerFavoris() {
  const zone = $('[data-favoris]'); if (!zone) return;
  const cat = await catalogue();
  const l = favoris.map((k) => cat.parCle.get(k)).filter(Boolean);
  $('[data-favoris-vide]').hidden = l.length > 0;
  zone.innerHTML = l.map(carte).join('');
}

/* ---------- Recherche ---------- */
async function chercher(q) {
  const zone = $('[data-resultats]');
  const mots = plat(q).split(/\s+/).filter(Boolean).map((m) => (m.length > 3 ? m.replace(/[sx]$/, '') : m));
  $('[data-idees]').hidden = mots.length > 0;
  if (!mots.length) { zone.innerHTML = ''; $('[data-resultats-nb]').textContent = ''; return; }
  const cat = await catalogue();
  const tous = cat.articles.filter((a) => a.vignette).filter((a) => { const t = plat(`${a.p} ${a.c} ${a.cat} ${a.mots}`); return mots.every((m) => t.includes(m)); });
  zone.innerHTML = tous.length ? tous.slice(0, 12).map((a) => `<a class="resultat" href="${a.url}">${vignette(a)}<span><strong>${ech(a.vignette && a.c && !/^Zip/.test(a.c) ? a.c : a.p)}</strong>${ech(a.p)}</span><span>${a.prix == null ? '' : (a.formats ? 'Dès ' : '') + euro(a.prix)}</span></a>`).join('') : `<p>Aucune création pour « ${ech(q)} ». Essayez une couleur ou un type d’accessoire.</p>`;
  $('[data-resultats-nb]').textContent = `${tous.length} résultat${tous.length > 1 ? 's' : ''}`;
}
$('#recherche form').addEventListener('submit', (ev) => { ev.preventDefault(); const r = $('.resultat'); if (r) location.href = r.href; });
$('#recherche input').addEventListener('keydown', (ev) => { if (ev.key === 'Escape') { ev.preventDefault(); $('#recherche').close(); } }); // sinon la 1re pression vide seulement le champ
$$('[data-idee]').forEach((b) => b.addEventListener('click', () => { const i = $('#recherche input'); i.value = b.dataset.idee; i.focus(); chercher(i.value); }));
let pause;
$('#recherche input').addEventListener('input', (ev) => { clearTimeout(pause); pause = setTimeout(() => chercher(ev.target.value), 120); });

/* ---------- Choix du format sans quitter la page ---------- */
async function choisir(lien) {
  let a; try { a = (await catalogue()).parCle.get(lien.dataset.choisir); } catch { /* hors ligne */ }
  if (!a?.formats) { location.href = lien.href; return; }
  $('[data-choix]').innerHTML = `<div class="feuille-tete">${vignette(a)}<div><h2 id="choix-titre">${ech(a.c)}</h2><p>${ech(a.p)}</p></div><button class="rond" type="button" data-fermer aria-label="Fermer">${svg('<path d="M6 6l12 12M18 6 6 18"/>')}</button></div><div class="feuille-choix">${a.formats.map((f) => `<button class="btn grand" type="button" data-ajouter="${a.cle}/${f.id}"><span>${ech(f.nom)}</span><span>${euro(f.prix)}</span></button>`).join('')}</div>`;
  $('#choix').showModal();
}

/* ---------- Ajout au panier : la photo s'envole vers le sac ---------- */
function imageDe(b) {
  if (b.closest('#panier')) return null;
  if (b.closest('[data-hero]')) return $('.sac.active img');
  if (b.closest('.achat')) return $('.fiche-photos img');
  return $('img', b.closest('#choix, .podium li, .carte, .routine-liste li, .duo') ?? document.createElement('i'));
}
async function envoler(im, r) {
  if (!anime || !im?.currentSrc || !r.width || r.bottom < 0 || r.top > innerHeight) return;
  const cible = $('[data-ouvrir="panier"]'); const c = cible.getBoundingClientRect();
  const vol = new Image(); vol.src = im.currentSrc; vol.alt = ''; vol.className = 'vol';
  const { objectFit, objectPosition, borderRadius } = getComputedStyle(im);
  Object.assign(vol.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, objectFit, objectPosition, borderRadius: borderRadius === '0px' && objectFit === 'cover' ? '24px' : borderRadius });
  document.body.append(vol);
  const x = c.left + c.width / 2 - r.left - r.width / 2; const y = c.top + c.height / 2 - r.top - r.height / 2; const s = 26 / Math.max(r.width, r.height);
  await vol.animate([
    { transform: 'none', opacity: 1 },
    { transform: `translate(${x * .35}px, ${y * .62}px) scale(${Math.max(s, .42)}) rotate(-8deg)`, opacity: 1, offset: .5 },
    { transform: `translate(${x}px, ${y}px) scale(${s}) rotate(10deg)`, opacity: .6 },
  ], { duration: 720, easing: 'cubic-bezier(.5, 0, .3, 1)' }).finished.catch(() => {});
  vol.remove();
  cible.animate([{ scale: 1 }, { scale: 1.28 }, { scale: 1 }], { duration: 380, easing: 'ease-out' });
}

/* ---------- Clics communs ---------- */
document.addEventListener('click', (ev) => {
  const c = (s) => ev.target.closest(s);
  let b;
  if ((b = c('[data-ouvrir]'))) { const d = $(`#${b.dataset.ouvrir}`); if (d.id === 'panier') dessinerPanier(); d.showModal(); return; }
  if ((b = c('[data-fermer]'))) return void b.closest('dialog').close();
  if (ev.target.tagName === 'DIALOG' && !('closedBy' in HTMLDialogElement.prototype)) { const r = ev.target.getBoundingClientRect(); if (ev.clientX < r.left || ev.clientX > r.right || ev.clientY < r.top || ev.clientY > r.bottom) ev.target.close(); return; }
  if ((b = c('[data-choisir]')) && !ev.metaKey && !ev.ctrlKey) { ev.preventDefault(); return void choisir(b); }
  if (c('[data-acheter]')) { // l'article va au panier (sans doublon), puis direction la commande
    const cle = $('.achat [data-ajouter]').dataset.ajouter; const q = Math.min(QMAX, Math.max(1, Math.round(Number($('.achat input').value)) || 1));
    const l = panier.find((x) => x.cle === cle); if (l) l.q = q; else panier.push({ cle, q });
    garder('fg_panier', panier); location.href = '/commande/'; return;
  }
  if ((b = c('[data-ajouter]'))) {
    const depart = imageDe(b); const cadre = depart?.getBoundingClientRect();
    $('#choix').close();
    const q = 'avecQuantite' in b.dataset ? Number($('.achat input').value) || 1 : 1;
    b.dataset.ajouter.split(' ').forEach((k) => ajouter(k, Math.max(1, Math.round(q))));
    const d = $('#panier'); if (d.open) return void avis('Ajouté au panier');
    envoler(depart, cadre).then(() => { if (!$('dialog[open]')) d.showModal(); });
    return;
  }
  if ((b = c('[data-regler]'))) { const s = Number(b.dataset.sens); const l = panier.find((x) => x.cle === b.dataset.regler); if (l) regler(l.cle, s ? l.q + s : 0); return; }
  if ((b = c('[data-favori]'))) {
    const k = b.dataset.favori; const oui = !favoris.includes(k);
    favoris = oui ? [...favoris, k] : favoris.filter((x) => x !== k);
    garder('fg_favoris', favoris); compteurs(); marquerFavoris(); dessinerFavoris(); avis(oui ? 'Ajouté aux favoris' : 'Retiré des favoris'); return;
  }
  if ((b = c('[data-quantite] button'))) { const i = $('input', b.parentElement); i.value = Math.min(QMAX, Math.max(1, (Number(i.value) || 1) + ('plus' in b.dataset ? 1 : -1))); return; }
  if ((b = c('[data-zoom]'))) return void zoomer(b);
  if ((b = c('[data-tissu]'))) return void vitrine(b);
  if ((b = c('a[data-coloris]')) && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey) { ev.preventDefault(); return void coloris(b); }
  if ((b = c('.carte a, .duo-photos a')) && !ev.metaKey && !ev.ctrlKey) { const im = $('img', b.closest('.carte') ?? b); if (im && anime) im.style.viewTransitionName = 'photo'; }
});
addEventListener('pageshow', () => $$('img[style*=view-transition]').forEach((i) => { if (!i.closest('.fiche-photos')) i.style.viewTransitionName = ''; }));

/* ---------- Accueil : les sacs défilent, le mot « couleur » change de tissu avec eux ---------- */
const anime = matchMedia('(prefers-reduced-motion: no-preference)').matches;
const DOUX = 'cubic-bezier(.16, 1, .3, 1)';
/** Change le contenu en fondu quand le navigateur sait le faire. */
const fondu = (f) => (anime && document.startViewTransition ? document.startViewTransition(f) : f());
function vitrine(b) {
  if (b.getAttribute('aria-pressed') === 'true') return;
  const h = b.closest('[data-hero]'); const mot = $('[data-hero-mot]', h);
  const avant = $('.sac.active', h); const apres = $(`[data-vue="${b.dataset.tissu}"]`, h); const image = $('img', apres); image.loading = 'eager';
  const sens = Number(b.dataset.tissu) > Number(avant.dataset.vue) ? 1 : -1;
  $$('[data-tissu]', h).forEach((x) => x.setAttribute('aria-pressed', x === b));
  $('[data-hero-nom]', h).textContent = b.getAttribute('aria-label');
  $('[data-hero-lien]', h).href = b.dataset.url; $('[data-hero-ajout]', h).dataset.ajouter = b.dataset.cle;
  const choisi = () => b.getAttribute('aria-pressed') === 'true';
  (async () => {
    const bande = new Image(); bande.src = b.dataset.bande;
    await Promise.all([bande.decode(), image.decode()]).catch(() => {});
    if (!choisi()) return;
    h.style.setProperty('--sol', b.dataset.sol);
    const partants = $$('.sac.active', h);
    apres.classList.add('active'); apres.inert = false;
    partants.forEach((s) => { s.inert = true; if (!anime) return s.classList.remove('active');
      s.animate([{ transform: 'none', opacity: 1 }, { transform: `translateX(${-70 * sens}%) rotate(${-16 * sens}deg) scale(.8)`, opacity: 0 }], { duration: 620, easing: 'cubic-bezier(.5, 0, .75, .4)', fill: 'forwards' }).finished.then((x) => { s.classList.remove('active'); x.cancel(); }).catch(() => {}); });
    if (anime) {
      apres.getAnimations().forEach((x) => x.cancel());
      apres.animate([{ transform: `translateX(${85 * sens}%) rotate(${20 * sens}deg) scale(.8)`, opacity: 0 }, { opacity: 1, offset: .35 }, { transform: 'none', opacity: 1 }], { duration: 1250, delay: 160, easing: DOUX, fill: 'backwards' });
      mot.style.setProperty('--bande-suivante', `url(${b.dataset.bande})`);
      await mot.animate([{ clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% -5% -20% 0)' }], { duration: 1000, delay: 120, easing: 'cubic-bezier(.65, 0, .25, 1)', fill: 'backwards', pseudoElement: '::after' }).finished.catch(() => {});
      if (!choisi()) return;
    }
    h.style.setProperty('--bande', `url(${b.dataset.bande})`);
    mot.style.removeProperty('--bande-suivante');
  })();
}
const sacs = $('[data-sacs]');
if (sacs) {
  const h = sacs.closest('[data-hero]'); const boutons = $$('[data-tissu]', h);
  const preparer = () => { boutons.forEach((b) => { new Image().src = b.dataset.bande; $(`[data-vue="${b.dataset.tissu}"] img`, h).loading = 'eager'; }); };
  $('.defile', h).addEventListener('pointerover', preparer, { once: true });
  let depart = null; // glisser du doigt pour passer au sac suivant
  sacs.addEventListener('touchstart', (ev) => { depart = ev.touches[0].clientX; preparer(); }, { passive: true });
  sacs.addEventListener('touchend', (ev) => { const d = ev.changedTouches[0].clientX - depart; if (Math.abs(d) < 40) return; const i = boutons.findIndex((b) => b.getAttribute('aria-pressed') === 'true'); vitrine(boutons[(i + (d < 0 ? 1 : boutons.length - 1)) % boutons.length]); }, { passive: true });
  if (anime && matchMedia('(hover: hover)').matches) { // le sac suit doucement la souris
    h.addEventListener('pointermove', (ev) => { const r = h.getBoundingClientRect(); sacs.style.translate = `${((ev.clientX - r.left) / r.width - .5) * -26}px ${((ev.clientY - r.top) / r.height - .5) * -20}px`; });
    h.addEventListener('pointerleave', () => { sacs.style.translate = ''; });
  }
}
/* Le défilé suit le clavier : le sac qui reçoit le focus vient à l'écran. */
const podium = $('[data-podium]');
podium?.addEventListener('focusin', (ev) => {
  if (podium.offsetHeight < innerHeight * 1.5 || !ev.target.matches(':focus-visible')) return;
  const n = $$('li', podium).indexOf(ev.target.closest('li')); if (n < 0) return;
  const debut = podium.getBoundingClientRect().top + scrollY;
  scrollTo({ top: debut + (podium.offsetHeight - innerHeight) * (n / ($$('li', podium).length - 1)), behavior: 'instant' });
});
/* La page suivante se prépare au survol du lien : elle s'affiche sans attente. */
const prevues = new Set();
document.addEventListener('pointerover', (ev) => {
  const a = ev.target.closest?.('a[href^="/"]'); if (!a || a.target || a.matches('[data-coloris]') || prevues.has(a.pathname) || a.pathname === location.pathname || navigator.connection?.saveData) return;
  prevues.add(a.pathname); const l = document.createElement('link'); l.rel = 'prefetch'; l.href = a.pathname; document.head.append(l);
});

/* ---------- Accueil : le patchwork met une couleur en avant ---------- */
const quilt = $('[data-quilt]');
quilt?.addEventListener('click', (ev) => {
  const b = ev.target.closest('[data-couleur]'); if (!b) return;
  const c = b.getAttribute('aria-pressed') === 'true' ? '' : b.dataset.couleur;
  $$('[data-couleur]', quilt).forEach((x) => x.setAttribute('aria-pressed', x.dataset.couleur === c));
  $$('[data-couleurs]', quilt).forEach((x) => x.classList.toggle('discret', Boolean(c) && !x.dataset.couleurs.split(' ').includes(c)));
  const lien = $('[data-quilt-lien]', quilt);
  lien.href = c ? `/boutique/?couleur=${c}` : '/boutique/';
  lien.textContent = c ? `Voir les créations avec ${c === 'ecru' ? 'de l’écru' : `du ${b.dataset.nom.toLowerCase()}`}` : 'Voir toutes les créations';
});

/* ---------- Fiche produit ---------- */
function zoomer(b) {
  const d = document.createElement('dialog'); d.className = 'zoom'; d.setAttribute('closedby', 'any'); d.setAttribute('aria-label', 'Photo agrandie');
  d.innerHTML = `<img src="${b.dataset.zoom}" alt="${ech($('img', b).alt)}"><button class="rond" type="button" data-fermer aria-label="Fermer la photo">${svg('<path d="M6 6l12 12M18 6 6 18"/>')}</button>`;
  d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal();
}
const pages = new Map();
const charger = (url) => { if (!pages.has(url)) pages.set(url, fetch(url).then((r) => (r.ok ? r.text() : Promise.reject(new Error(r.status))))); return pages.get(url); };
let demande = 0;
async function coloris(lien) {
  const n = ++demande; const format = $('.formats :checked')?.value.split('/')[2]; const clavier = lien.matches(':focus-visible');
  try {
    const doc = new DOMParser().parseFromString(await charger(lien.href), 'text/html');
    if (n !== demande) return;
    const poser = () => {
      $('[data-fiche]').replaceWith(document.adoptNode($('[data-fiche]', doc)));
      $('.suite')?.replaceWith(document.adoptNode($('.suite', doc)));
      retenir();
      document.title = doc.title; history.replaceState(null, '', lien.href);
      const r = format && $(`.formats [value$="/${format}"]`); if (r) { r.checked = true; choisirFormat(r); }
      marquerFavoris(); nommerPhoto(); if (clavier) $('.choix [aria-current]').focus();
    };
    const im = new Image(); im.src = $('.fiche-photos img', doc).getAttribute('src'); await im.decode().catch(() => {});
    if (n === demande) fondu(poser);
  } catch { location.href = lien.href; }
}
document.addEventListener('pointerover', (ev) => { const l = ev.target.closest?.('a[data-coloris]'); if (l) charger(l.href).catch(() => pages.delete(l.href)); });
function choisirFormat(r) { $('.achat [data-ajouter]').dataset.ajouter = r.value; $$('[data-prix-fiche]').forEach((p) => { p.textContent = r.dataset.prix; }); }
document.addEventListener('change', (ev) => { if (ev.target.matches('.formats input')) choisirFormat(ev.target); if (ev.target.matches('.achat input')) ev.target.value = Math.min(QMAX, Math.max(1, Math.round(Number(ev.target.value)) || 1)); });
function nommerPhoto() { const i = $('.fiche-photos img'); if (i) i.style.viewTransitionName = 'photo'; }
nommerPhoto();

/* Vus récemment : gardés dans le navigateur, un seul coloris par produit. */
function retenir() {
  const cle = $('[data-fiche]')?.dataset.cle; if (!cle) return;
  const vus = lire('fg_vus', []); const produit = (k) => String(k).split('/')[0];
  garder('fg_vus', [cle, ...(Array.isArray(vus) ? vus : []).filter((k) => produit(k) !== produit(cle))].slice(0, 5));
}
(async () => {
  const zone = $('[data-recents]'); if (!zone) return;
  const ici = $('[data-fiche]').dataset.cle.split('/')[0]; const vus = lire('fg_vus', []);
  retenir();
  const l = (Array.isArray(vus) ? vus : []).filter((k) => String(k).split('/')[0] !== ici).slice(0, 4);
  if (l.length < 3) return;
  const cat = await catalogue(); const articles = l.map((k) => cat.parCle.get(k)).filter(Boolean);
  if (articles.length < 3) return;
  $('.grille', zone).innerHTML = articles.map(carte).join(''); zone.hidden = false;
})().catch(() => {});

/* ---------- Boutique : filtres et tri, conservés dans l'adresse ---------- */
const filtres = $('[data-filtres]');
if (filtres) {
  const grille = $('[data-grille]'); const cartes = $$('[data-carte]', grille);
  const appliquer = () => {
    const couleurs = $$('[name=couleur]:checked', filtres).map((i) => i.value); const tri = filtres.tri.value;
    let n = 0;
    cartes.forEach((c) => { const oui = !couleurs.length || couleurs.some((k) => c.dataset.couleurs.split(' ').includes(k)); c.hidden = !oui; n += oui; });
    const sens = { croissant: 1, decroissant: -1 }[tri];
    grille.append(...(sens ? [...cartes].sort((a, b) => sens * (Number(a.dataset.prix) - Number(b.dataset.prix))) : cartes));
    $('[data-nb]').textContent = `${n} création${n > 1 ? 's' : ''}`; $('[data-vide]').hidden = n > 0;
    const p = new URLSearchParams(); if (couleurs.length) p.set('couleur', couleurs.join(',')); if (tri) p.set('tri', tri);
    history.replaceState(null, '', p.size ? `?${p}` : location.pathname);
  };
  const p = new URLSearchParams(location.search);
  (p.get('couleur') ?? '').split(',').forEach((v) => { const i = $$('[name=couleur]', filtres).find((x) => x.value === v); if (i) i.checked = true; });
  if ([...filtres.tri.options].some((o) => o.value === p.get('tri'))) filtres.tri.value = p.get('tri');
  if (p.size) appliquer();
  /* Les vignettes visibles glissent vers leur nouvelle place. */
  const visibles = () => cartes.filter((c) => { const y = c.getBoundingClientRect(); return !c.hidden && y.bottom > 0 && y.top < innerHeight; });
  const glisser = () => {
    if (!anime || !document.startViewTransition) return appliquer();
    const nommer = () => visibles().forEach((c) => { c.style.viewTransitionName = `c-${cartes.indexOf(c)}`; });
    nommer();
    document.startViewTransition(() => { appliquer(); nommer(); }).finished.finally(() => cartes.forEach((c) => { c.style.viewTransitionName = ''; }));
  };
  filtres.addEventListener('change', glisser);
  filtres.addEventListener('submit', (ev) => ev.preventDefault());
  $('[data-effacer]').addEventListener('click', () => { filtres.reset(); appliquer(); });
}

/* ---------- Champs : état d'erreur lisible par les lecteurs d'écran ---------- */
function etatChamp(i) {
  if (!i.matches?.('[data-erreur]')) return;
  const faux = i.matches(':user-invalid') || Boolean(i.closest('.refuse'));
  i.setAttribute('aria-invalid', faux);
  if (faux) i.setAttribute('aria-describedby', i.dataset.erreur); else i.removeAttribute('aria-describedby');
}
$$('[data-erreur]').forEach((i) => i.setAttribute('aria-invalid', 'false'));
document.addEventListener('input', (ev) => { ev.target.closest?.('.refuse')?.classList.remove('refuse'); etatChamp(ev.target); });
document.addEventListener('change', (ev) => etatChamp(ev.target));
document.addEventListener('blur', (ev) => { if (ev.target instanceof Element) etatChamp(ev.target); }, true);
document.addEventListener('invalid', (ev) => { ev.preventDefault(); const i = ev.target; requestAnimationFrame(() => etatChamp(i)); if (i === $(':invalid:not(form, fieldset)', i.form)) i.focus(); }, true);

/* ---------- Contact et lettre d'information (Netlify Forms) ---------- */
$$('form[data-envoi]').forEach((f) => f.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const b = $('[type=submit]', f); const r = $('[data-retour]', f);
  b.setAttribute('aria-busy', 'true');
  try {
    const rep = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams(new FormData(f)).toString() });
    if (!rep.ok) throw new Error(rep.status);
    f.reset(); r.className = 'form-retour ok'; r.textContent = f.name === 'newsletter' ? 'C’est noté, à très vite.' : 'Message envoyé. Je vous réponds dès que possible.';
  } catch { r.className = 'form-retour ko'; r.textContent = 'L’envoi n’a pas fonctionné. Écrivez-moi à filgood.charlotte@gmail.com.'; } finally { b.removeAttribute('aria-busy'); }
}));
const sujet = new URLSearchParams(location.search).get('produit');
if (sujet && $('form[name=contact]')) $('#c-message').value = `Bonjour Charlotte, je suis intéressé·e par : ${sujet.slice(0, 120)}. `;

/* ---------- Commande ---------- */
async function dessinerCommande() {
  const zone = $('[data-commande]'); if (!zone) return;
  const cat = await catalogue().catch(() => null); if (!cat) return;
  const l = lignes(cat);
  zone.hidden = !l.length; $('[data-commande-vide]').hidden = l.length > 0;
  if (!l.length) return;
  const t = totaux(cat, l);
  $('[data-recap]').innerHTML = `<ul>${l.map((x) => `<li class="ligne"><a href="${x.url}" tabindex="-1" aria-hidden="true">${vignette(x)}</a><div class="ligne-nom"><strong>${ech(x.p)}</strong><span>${ech(x.c)}${x.c ? ', ' : ''}quantité ${x.q}</span></div><span class="ligne-prix">${euro(x.prix * x.q)}</span></li>`).join('')}</ul><p class="somme"><span>Sous-total</span><span>${euro(t.sousTotal)}</span></p><p class="somme"><span>Livraison</span><span>${t.livraison ? euro(t.livraison) : 'Offerte'}</span></p><p class="somme total"><span>Total</span><span>${euro(t.total)}</span></p>`;
  $('[data-payer]').textContent = `Commander et payer ${euro(t.total)}`; $('[data-recap-total]').textContent = euro(t.total);
}
const formulaire = $('[data-form-commande]');
if (formulaire) {
  if (new URLSearchParams(location.search).has('annule')) $('[data-annule]').hidden = false;
  const memoire = lire('fg_client', {});
  for (const [k, v] of Object.entries(memoire)) if (formulaire.elements[k] && typeof v === 'string') formulaire.elements[k].value = v;
  /* Déjà venu·e : l'adresse gardée sur cet appareil est résumée, il ne reste qu'à payer. */
  const champs = $('[data-champs]'); const connu = $('[data-connu]'); const F = formulaire.elements;
  const deplier = () => { champs.hidden = false; connu.hidden = true; };
  if ([...$$('input', champs)].every((i) => i.checkValidity())) {
    $('[data-connu-texte]').textContent = `${F.prenom.value} ${F.nom.value}, ${[F.adresse.value, F.complement.value].filter(Boolean).join(', ')}, ${F.cp.value} ${F.ville.value}. Confirmation à ${F.email.value}.`;
    champs.hidden = true; connu.hidden = false;
  }
  $('[data-modifier]').addEventListener('click', () => { deplier(); F.email.focus(); });
  if (F.complement.value || F.telephone.value) $('[data-options]').open = true;
  if (matchMedia('(max-width: 960px)').matches) $('[data-recap-pli]').open = false;
  /* Le code postal remplit la ville ; s'il en couvre plusieurs, on les propose. */
  const villes = $('[data-villes]'); let posee = '';
  const poserVille = (v) => { F.ville.value = v; posee = v; F.ville.dispatchEvent(new Event('input', { bubbles: true })); };
  F.cp.addEventListener('input', async () => {
    const cp = F.cp.value.replace(/\s/g, ''); villes.hidden = true;
    if (!/^\d{5}$/.test(cp) || /^9[78]/.test(cp)) return;
    const l = await fetch(`/villes/${cp.slice(0, 2)}.json`).then((r) => (r.ok ? r.json() : {})).then((d) => d[cp] ?? []).catch(() => []);
    if (cp !== F.cp.value.replace(/\s/g, '')) return;
    const libre = !F.ville.value || F.ville.value === posee;
    if (l.length === 1 && libre) poserVille(l[0]);
    else if (l.length > 1 && !l.includes(F.ville.value)) { if (libre) { F.ville.value = ''; posee = ''; } villes.innerHTML = l.map((v) => `<button type="button" data-ville="${ech(v)}">${ech(v)}</button>`).join(''); villes.hidden = false; }
  });
  villes.addEventListener('click', (ev) => { const b = ev.target.closest('[data-ville]'); if (b) { poserVille(b.dataset.ville); villes.hidden = true; F.ville.focus(); } });
  const erreur = (html) => { const z = $('[data-erreur-commande]'); z.innerHTML = html; z.hidden = false; z.scrollIntoView({ block: 'center' }); };
  formulaire.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const bouton = $('[data-payer]'); if (bouton.getAttribute('aria-busy') === 'true') return;
    $('[data-erreur-commande]').hidden = true;
    const { cgv, ...client } = Object.fromEntries(new FormData(formulaire));
    const { message, ...aRetenir } = client; garder('fg_client', aRetenir);
    bouton.setAttribute('aria-busy', 'true');
    try {
      const cat = await catalogue(); const l = lignes(cat); const t = totaux(cat, l);
      const rep = await fetch('/.netlify/functions/create-payment', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lignes: l.map(({ cle, q }) => ({ cle, q })), client, cgv: cgv === 'on', total: t.total }) });
      const r = await rep.json().catch(() => ({}));
      if (rep.ok && r.url) { garder('fg_commande', { id: r.id, reference: r.reference }); location.href = r.url; return; }
      if (r.champ) { const c = $(`[data-champ="${r.champ}"]`); if (c) { if (champs.contains(c)) deplier(); c.classList.add('refuse'); $('.erreur', c).textContent = r.message; const i = $('input', c); etatChamp(i); i.focus(); bouton.removeAttribute('aria-busy'); return; } }
      if (r.code === 'inactif') {
        const corps = `Bonjour Charlotte,\n\nJe souhaite commander :\n${l.map((x) => `- ${x.q} x ${x.p}${x.c ? `, ${x.c}` : ''} : ${euro(x.prix * x.q)}`).join('\n')}\nLivraison : ${t.livraison ? euro(t.livraison) : 'offerte'}\nTotal : ${euro(t.total)}\n\nÀ livrer à :\n${client.prenom} ${client.nom}\n${client.adresse}${client.complement ? `\n${client.complement}` : ''}\n${client.cp} ${client.ville}\n${client.telephone}\n\n${message}`;
        erreur(`Le paiement en ligne n’est pas encore ouvert. Envoyez-moi votre commande par e-mail, je vous réponds avec un moyen de payer.<br><a class="btn" href="mailto:${cat.email}?subject=${encodeURIComponent('Commande Fil Good')}&body=${encodeURIComponent(corps)}">Envoyer ma commande par e-mail</a>`);
      } else erreur(ech(r.message ?? 'La commande n’est pas partie. Rien n’a été débité : réessayez dans un instant.'));
    } catch { erreur('La connexion a échoué. Rien n’a été débité : vérifiez votre réseau et réessayez.'); }
    bouton.removeAttribute('aria-busy');
  });
  addEventListener('pageshow', () => $('[data-payer]').removeAttribute('aria-busy'));
}

/* ---------- Retour du paiement ---------- */
const merci = $('[data-merci]');
if (merci) (async () => {
  const c = lire('fg_commande', null); const ref = new URLSearchParams(location.search).get('commande');
  const dire = (titre, texte, lien = ['/boutique/', 'Retour à la boutique']) => { merci.innerHTML = `<h1>${titre}</h1><p>${texte}</p><a class="btn" href="${lien[0]}">${lien[1]}</a>`; };
  if (!c?.id || (ref && ref !== c.reference)) return dire('Merci', 'Si votre paiement est passé, votre commande est bien enregistrée. Une question ? Écrivez-moi, je vérifie tout de suite.', ['/contact/', 'M’écrire']);
  const nom = ech(c.reference);
  for (let essai = 0; essai < 6; essai++) {
    if (essai) await new Promise((r) => setTimeout(r, 2500));
    const r = await fetch(`/.netlify/functions/payment-status?id=${encodeURIComponent(c.id)}`).then((x) => (x.ok ? x.json() : null)).catch(() => null);
    if (r?.etat === 'paid') {
      if (!c.vide) { panier = []; garder('fg_panier', panier); compteurs(); garder('fg_commande', { ...c, vide: true }); }
      return dire('Merci pour votre commande&nbsp;!', `Votre paiement de ${ech(r.montant).replace('.', ',')}&nbsp;€ est confirmé. Je prépare la commande <strong>${nom}</strong> à l’atelier.`);
    }
    if (['failed', 'canceled', 'expired'].includes(r?.etat)) return dire('Le paiement n’est pas passé', 'Rien n’a été débité et votre panier est intact. Vous pouvez réessayer avec un autre moyen de paiement.', ['/commande/', 'Reprendre ma commande']);
  }
  dire('Paiement en attente', `Votre banque n’a pas encore confirmé. Inutile de payer une seconde fois : gardez le numéro <strong>${nom}</strong> et rechargez cette page dans quelques minutes.`, ['/contact/', 'M’écrire']);
})();

/* ---------- Démarrage ---------- */
compteurs(); marquerFavoris(); dessinerFavoris(); dessinerCommande();
addEventListener('storage', (ev) => { if (ev.key === 'fg_panier') { panier = lire('fg_panier', []); compteurs(); dessinerPanier(); dessinerCommande(); } if (ev.key === 'fg_favoris') { favoris = lire('fg_favoris', []); compteurs(); marquerFavoris(); dessinerFavoris(); } });

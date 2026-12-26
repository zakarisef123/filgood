import { boutique } from '../data/boutique.mjs';
import { categories, duos, vitrine, selection } from '../data/catalogue.mjs';
import { e, prix, prixAffiche, ico, drapeaux, photo, pastille, carte } from './gabarits.mjs';

const L = boutique.livraison;
const phrase = (s) => s.charAt(0).toLowerCase() + s.slice(1);

const atouts = `<ul class="atouts cadre">
  <li>${ico.aiguille}<div><strong>Fabriqué en Vendée</strong><span>Cousu main, pièce par pièce</span></div></li>
  <li>${ico.camion}<div><strong>Livraison offerte</strong><span>Dès ${L.offerteDes} € d’achat en France</span></div></li>
  <li>${ico.horloge}<div><strong>Expédition rapide</strong><span>Commandé avant ${L.heureLimite}, parti le jour même</span></div></li>
  <li>${ico.cadenas}<div><strong>Paiement sécurisé</strong><span>Page de paiement chiffrée Mollie</span></div></li>
</ul>`;

const COULEURS = { ecru: ['Écru', '#F3EADB'], rose: ['Rose', '#EE86AE'], rouge: ['Rouge', '#D23A35'], jaune: ['Jaune', '#F5C93B'], vert: ['Vert', '#3E8F78'], bleu: ['Bleu', '#4A6FA8'], violet: ['Violet', '#A53C9B'], noir: ['Noir', '#26232B'] };

/** Un carré par tissu, mélangés pour que deux voisins ne se ressemblent pas. */
function patchwork(cat) {
  const vus = new Set();
  const tissus = cat.variantes.filter((v) => v.tissuUrl && !vus.has(v.tissu ?? v.cle) && vus.add(v.tissu ?? v.cle));
  return tissus.map((_, i) => tissus[(i * 11) % tissus.length]).filter((v, i, l) => l.indexOf(v) === i).concat(tissus).filter((v, i, l) => l.indexOf(v) === i);
}

export function accueil(cat) {
  const v = (cle) => cat.parCle.get(cle);
  const choix = vitrine.map((x, i) => ({ ...x, v: v(x.article), bande: cat.bandes[i] }));
  const premier = choix[0];
  const tissus = patchwork(cat);
  const nb = (c) => cat.variantes.filter((x) => x.produit.categorie === c.id && x.vignette).length;
  const routine = ['lingettes-lavables/fleurs-bleu-rose', 'gant-demaquillant/rose-bleu', 'panier-rangement/velours-rose-fleurs', 'filet-lavage/zip-rose'].map(v);
  return `<section class="hero cadre"><div class="scene" style="--sol:${premier.sol};--bande:url(${premier.bande})" data-hero>
  <div class="hero-texte">
    <p class="hero-origine">${drapeaux} Artisanat français, fait main en Vendée</p>
    <h1>Des accessoires qui mettent de&nbsp;la <span class="mot" data-mot="couleur" data-hero-mot>couleur</span></h1>
    <div class="hero-suite">
      <p>Les sacs banane sont arrivés. Cousus main, un par un, dans mon atelier vendéen.</p>
      <div class="hero-actions"><a class="btn" href="/boutique/sacs-banane/">Voir les sacs banane ${ico.fleche}</a><a class="lien-fort" href="/boutique/">Toute la boutique</a></div>
    </div>
  </div>
  <div class="hero-sacs" data-sacs>${choix.map((x, i) => `<a href="${x.v.url}" class="sac${i ? '' : ' active'}"${i ? ' inert' : ''} data-vue="${i}" tabindex="-1" aria-hidden="true">${photo(cat.images.get(x.sac), { sizes: '(min-width:960px) 56vw, 100vw', prioritaire: i === 0 })}</a>`).join('')}</div>
  <div class="hero-barre">
    <div class="defile" role="group" aria-label="Choisir un sac banane">${choix.map((x, i) => `<button type="button" aria-pressed="${i === 0}" aria-label="${e(x.v.nom)}" data-tissu="${i}" data-sol="${x.sol}" data-bande="${x.bande}" data-cle="${x.v.cle}" data-url="${x.v.url}"><img src="${cat.images.get(x.sac).petite}" alt="" width="360" height="200"></button>`).join('')}</div>
    <div class="hero-produit"><p aria-live="polite"><a href="${premier.v.url}" data-hero-lien><strong data-hero-nom>${e(premier.v.nom)}</strong></a><span>Sac banane, ${prix(premier.v.prix)}</span></p>
      <button class="btn grand" type="button" data-ajouter="${premier.v.cle}" data-hero-ajout>Ajouter au panier</button></div>
  </div>
</div></section>
${atouts}
<section class="bloc cadre">
  <div class="tete"><h2>Trouvez votre bonheur</h2><a class="lien-fort" href="/boutique/">Toute la boutique</a></div>
  <ul class="rayons">${categories.map((c, i) => `<li><a href="/boutique/${c.id}/">${photo(cat.images.get(c.photo), { sizes: i === 0 ? '(min-width:900px) 50vw, 100vw' : '(min-width:900px) 26vw, 50vw' })}<span><strong>${c.nom}</strong><small>${nb(c)} créations</small></span><i>${ico.fleche}</i></a></li>`).join('')}</ul>
</section>
<section class="bloc quilt" data-quilt>
  <div class="cadre">
    <div class="tete"><div><h2>Quel tissu vous fait sourire&nbsp;?</h2><p>${tissus.length} tissus, choisis un par un. Touchez-en un pour voir ce que j’en ai cousu.</p></div>
      <div class="quilt-couleurs" role="group" aria-label="Mettre une couleur en avant">${Object.entries(COULEURS).filter(([c]) => tissus.some((x) => x.couleurs.includes(c))).map(([c, [nom, hex]]) => `<button type="button" aria-pressed="false" data-couleur="${c}" data-nom="${nom}"><span style="--c:${hex}"></span>${nom}</button>`).join('')}</div></div>
    <ul class="quilt-grille">${tissus.map((x) => `<li data-couleurs="${x.couleurs.join(' ')}"><a href="${x.url}" aria-label="${e(x.nom)}, ${e(phrase(x.produit.nom))}"><img src="${x.tissuUrl}" alt="" width="300" height="300" loading="lazy" decoding="async"><span class="quilt-dos">${`<img src="${x.images[0].petite}" alt="" width="360" height="360" loading="lazy" decoding="async"${x.cadrage ? ` style="object-position:${x.cadrage}"` : ''}>`}<b>${e(x.nom)}</b></span></a></li>`).join('')}</ul>
    <p class="quilt-suite" aria-live="polite"><a class="lien-fort" href="/boutique/" data-quilt-lien>Voir toutes les créations</a></p>
  </div>
</section>
<section class="bloc cadre">
  <div class="tete"><h2>Nos créations du moment</h2><a class="lien-fort" href="/boutique/">Tout voir</a></div>
  <div class="moment">${selection.map((k, i) => carte(v(k), i === 0 ? { classe: 'geante', sizes: '(min-width:900px) 50vw, 100vw' } : { sizes: '(min-width:900px) 24vw, 48vw' })).join('')}</div>
</section>
<section class="podium" data-podium aria-labelledby="podium-titre">
  <div class="podium-scene">
    <h2 id="podium-titre">Un sac banane par humeur</h2>
    <ul class="podium-piste">${choix.map((x, i) => `<li style="--i:${i};--sol:${x.sol};--bande:url(${x.bande})">
      <span class="podium-mot" aria-hidden="true">${e(x.mot)}</span>
      <a class="podium-sac" href="${x.v.url}" tabindex="-1" aria-hidden="true">${photo(cat.images.get(x.sac), { sizes: '(min-width:960px) 58vw, 92vw' })}</a>
      <div class="podium-texte"><div><h3><a href="${x.v.url}">${e(x.v.nom)}</a></h3><p>${e(x.v.detail ?? '')}</p></div>
        <button class="btn" type="button" data-ajouter="${x.v.cle}" aria-label="Ajouter au panier : sac banane ${e(x.v.nom)}, ${prix(x.v.prix)}">Ajouter, ${prix(x.v.prix)}</button></div></li>`).join('')}</ul>
    <div class="podium-fil" aria-hidden="true"><i></i></div>
  </div>
</section>
<section class="bloc duos">
  <div class="cadre">
    <div class="tete"><h2>Même tissu, deux créations</h2><p>Certains imprimés existent en plusieurs versions. Prenez la paire.</p></div>
    <div class="duos-grille">${duos.map((d) => {
      const [a, b] = d.articles.map((k) => cat.article(k));
      return `<article class="duo">
        <div class="duo-photos"><a href="${a.url}" aria-label="${e(a.produit.nom)} ${e(a.nom)}">${photo(a.images[0], { sizes: '(min-width:900px) 220px, 46vw', cadrage: a.cadrage })}</a><a href="${b.url}" aria-label="${e(b.produit.nom)} ${e(b.nom)}">${photo(b.images[0], { sizes: '(min-width:900px) 220px, 46vw', cadrage: b.cadrage })}</a><span class="tissu" style="${pastille(b)}"></span></div>
        <div class="duo-texte"><h3>${e(d.nom)}</h3><p>${e(a.libelle)} et ${e(phrase(b.libelle))}</p>
        <button class="btn clair" type="button" data-ajouter="${a.cle} ${b.cle}">Ajouter les deux, ${prix(a.prix + b.prix)}</button></div>
      </article>`;
    }).join('')}</div>
  </div>
</section>
<section class="bloc cadre routine">
  <div class="routine-photo">${photo(v('panier-rangement/velours-rose-fleurs').images[0], { alt: 'Panier de rangement en velours rose et tissu fleuri', sizes: '(min-width:900px) 46vw, 100vw' })}</div>
  <div class="routine-texte">
    <h2>Se démaquiller sans coton jetable</h2>
    <p class="chapeau">Tout se lave, tout ressert. Le filet protège les lingettes en machine, le panier les range joliment.</p>
    <ul class="routine-liste">${routine.map((x) => `<li><a href="${x.url}">${photo(x.images[0], { sizes: '76px', cadrage: x.cadrage })}<span><strong>${e(x.produit.nom)}</strong><small>${prix(x.prix)}</small></span></a><button class="ajout" type="button" data-ajouter="${x.cle}" aria-label="Ajouter ${e(x.produit.nom)} ${e(x.nom)} au panier">${ico.plus}</button></li>`).join('')}</ul>
  </div>
</section>
<section class="cadre histoire">
  <div class="histoire-photo">${photo(cat.images.get('sacbananevert1.jpg'), { alt: 'Sac banane en velours vert sapin ouvert sur sa doublure à roses, étiquette Fil Good cousue', sizes: '(min-width:900px) 50vw, 100vw' })}</div>
  <div class="histoire-texte"><h2>L’histoire de Fil&nbsp;Good</h2>
    <p>Fil Good, c’est une marque d’accessoires 100&nbsp;% artisanaux, imaginés et cousus main en Vendée. Des couleurs qui pétillent, des tissus qui donnent le sourire et des accessoires pensés pour vous suivre partout.</p>
    <p class="signature">Charlotte</p>
    <a class="btn clair" href="/a-propos/">Découvrir l’atelier</a></div>
</section>
<section class="cadre temoin"><blockquote><p>J’adore les créations de Fil Good&nbsp;! Chaque accessoire est unique et fait avec beaucoup de soin. On sent la passion du fait main dans chaque détail.</p><footer>Sophie L.</footer></blockquote></section>`;
}

export function rayon(cat, categorie) {
  const liste = cat.variantes.filter((v) => v.vignette && (!categorie || v.produit.categorie === categorie.id));
  if (!categorie) { // toute la boutique : on alterne les produits pour ne pas aligner treize chouchous
    const files = new Map();
    for (const v of liste) files.set(v.produit.id, [...(files.get(v.produit.id) ?? []), v]);
    const total = liste.length; liste.length = 0;
    while (liste.length < total) for (const f of files.values()) if (f.length) liste.push(f.shift());
  }
  const couleurs = Object.keys(COULEURS).filter((c) => liste.some((v) => (v.produit.memePhoto ? v.produit.coloris.flatMap((x) => x.couleurs) : v.couleurs).includes(c)));
  return `<section class="cadre rayon">
  <div class="rayon-tete"><div><h1>${categorie ? e(categorie.titre) : 'Toute la boutique'}</h1><p>${categorie ? e(categorie.intro) : 'Choisissez d’abord un tissu qui vous plaît. Le reste suivra.'}</p></div></div>
  <nav class="onglets" aria-label="Types de création"><a href="/boutique/"${categorie ? '' : ' aria-current="page"'}>Tout</a>${categories.map((c) => `<a href="/boutique/${c.id}/"${c === categorie ? ' aria-current="page"' : ''}><img src="${cat.images.get(c.photo).petite}" alt="" width="40" height="40">${c.nom}</a>`).join('')}</nav>
  <form class="filtres" data-filtres>
    ${couleurs.length > 1 ? `<fieldset><legend>Couleur</legend>${couleurs.map((c) => `<label class="couleur"><input type="checkbox" name="couleur" value="${c}"><span style="--c:${COULEURS[c][1]}"></span>${COULEURS[c][0]}</label>`).join('')}</fieldset>` : ''}
    <label class="tri">Trier <select name="tri"><option value="">Notre sélection</option><option value="croissant">Prix croissant</option><option value="decroissant">Prix décroissant</option></select></label>
  </form>
  <h2 class="sr">Les créations</h2><p class="rayon-nb" role="status" data-nb>${liste.length} créations</p>
  <div class="grille" data-grille>${liste.map((v, i) => carte(v, { prioritaire: i < 2 })).join('')}</div>
  <div class="vide" data-vide hidden><h2>Rien dans cette couleur pour l’instant</h2><p>Retirez un filtre, ou demandez-moi : j’ai peut-être le tissu à l’atelier.</p><button class="btn clair" type="button" data-effacer>Effacer les filtres</button></div>
</section>`;
}

export function fiche(cat, v) {
  const p = v.produit;
  const c = categories.find((x) => x.id === p.categorie);
  const nb = v.images.length;
  const memeTissu = v.tissu ? cat.variantes.filter((x) => x.tissu === v.tissu && x.produit !== p) : [];
  const autres = [...memeTissu, ...cat.variantes.filter((x) => x.vignette && x.produit !== p && !memeTissu.includes(x) && x.couleurs.some((k) => v.couleurs.includes(k)))];
  const vus = new Set(); const suggestions = autres.filter((x) => !vus.has(x.produit.id) && vus.add(x.produit.id)).slice(0, 4);
  const infos = [['Matière', p.matiere], ['Dimensions', p.dimensions], ['Entretien', p.entretien]].filter(([, t]) => t);
  return `<div class="cadre">
  <nav class="fil" aria-label="Fil d’Ariane"><a href="/boutique/">Boutique</a><a href="/boutique/${c.id}/">${c.nom}</a><span aria-current="page">${e(p.nom)}</span></nav>
  <div class="fiche" data-fiche data-cle="${v.cle}">
    <div class="fiche-photos n${Math.min(nb, 4)}" tabindex="0" role="group" aria-label="Photos">${v.images.map((im, i) => `<button type="button" class="${im.w > im.h ? 'large' : ''}" data-zoom="${im.grande}" aria-label="Agrandir la photo ${i + 1} sur ${nb}">${photo(im, { alt: `${p.nom} ${v.nom}, photo ${i + 1}`, sizes: nb > 1 && im.w <= im.h ? '(min-width:960px) 30vw, 88vw' : '(min-width:960px) 60vw, 100vw', prioritaire: i === 0, cadrage: i === 0 ? v.cadrage : undefined })}</button>`).join('')}</div>
    <div class="fiche-infos">
      <div class="fiche-titre">${v.nouveau ? '<span class="etiquette fixe">Nouveau</span>' : ''}<h1>${e(p.nom)}</h1>
        <p class="fiche-prix"><span data-prix-fiche>${v.formats ? prix(v.formats[0].prix) : prixAffiche(v)}</span></p></div>
      <p>${e(p.description)}${v.detail ? ` ${e(v.detail)}` : ''}</p>
      ${p.coloris.length > 1 ? `<div class="choix"><p>${p.memePhoto ? 'Couleur' : 'Tissu'} : <strong>${e(v.nom)}</strong></p><div class="choix-tissus">${v.freres.map((f) => `<a class="tissu${f.epuise ? ' epuise' : ''}" href="${f.url}" style="${pastille(f)}" aria-label="${e(f.nom)}${f.epuise ? ', épuisé' : ''}" title="${e(f.nom)}"${f === v ? ' aria-current="true"' : ''} data-coloris></a>`).join('')}</div></div>` : ''}
      ${v.formats ? `<fieldset class="formats"><legend>Format</legend>${v.formats.map((f, i) => `<label><input type="radio" name="format" value="${v.cle}/${f.id}" data-prix="${prix(f.prix)}"${i ? '' : ' checked'}><span><strong>${e(f.nom)}</strong><small>${prix(f.prix)}</small></span></label>`).join('')}</fieldset>` : ''}
      ${v.achetable ? `<div class="achat"><div class="quantite" data-quantite><button type="button" data-moins aria-label="Diminuer la quantité">−</button><input type="number" value="1" min="1" max="20" inputmode="numeric" aria-label="Quantité"><button type="button" data-plus aria-label="Augmenter la quantité">+</button></div>
        <button class="btn grand" type="button" data-ajouter="${v.formats ? `${v.cle}/${v.formats[0].id}` : v.cle}" data-avec-quantite>Ajouter au panier <span class="btn-prix" data-prix-fiche>${v.formats ? prix(v.formats[0].prix) : prix(v.prix)}</span></button></div>
        <button class="btn clair" type="button" data-acheter>Acheter maintenant</button>`
        : v.epuise ? `<div class="attente"><p>Ce tissu est épuisé. Dites-moi s’il vous plaît : je vous réponds si j’en retrouve.</p><a class="btn grand" href="/contact/?produit=${encodeURIComponent(`${p.nom} ${v.nom}`)}">M’écrire</a></div>`
        : `<div class="attente"><p>Cette nouveauté arrive en boutique, son prix sera bientôt affiché.</p><a class="btn grand" href="/contact/?produit=${encodeURIComponent(`${p.nom} ${v.nom}`)}">Demander le prix</a></div>`}
      <button class="lien-coeur" type="button" data-favori="${v.cle}" aria-pressed="false">${ico.coeur}<span data-favori-texte>Ajouter aux favoris</span></button>
      <ul class="promesses"><li>${ico.horloge}Commandé avant ${L.heureLimite}, expédié le jour même</li><li>${ico.camion}Livraison ${prix(L.tarif)}, offerte dès ${L.offerteDes} €</li><li>${ico.aiguille}Cousu main à ${boutique.ville}</li></ul>
      ${infos.map(([t, x]) => `<details name="infos"><summary>${t}</summary><p>${e(x)}</p></details>`).join('')}
      <details name="infos"><summary>Livraison et retours</summary><p>Livraison en ${L.zone}. Vous avez 14 jours après réception pour changer d’avis. <a href="/livraison-retours/">Tout savoir</a></p></details>
      <details name="infos"><summary>Fait main, donc unique</summary><p>Chaque pièce est coupée et cousue individuellement : le motif ne tombe jamais exactement au même endroit que sur la photo.</p></details>
    </div>
  </div>
  <section class="bloc suite"><div class="tete"><h2>${memeTissu.length ? 'Dans le même tissu, et dans le ton' : 'Dans le même ton'}</h2></div><div class="grille">${suggestions.map((x) => carte(x)).join('')}</div></section>
</div>
<section class="bloc cadre recents" data-recents hidden><div class="tete"><h2>Vus récemment</h2></div><div class="grille"></div></section>`;
}

const champ = (id, label, attrs, erreur, opt = false) => `<div class="champ" data-champ="${id}"><label for="c-${id}">${label}${opt ? ' <span>(facultatif)</span>' : ''}</label><input id="c-${id}" name="${id}" ${attrs}${opt ? '' : ' required'} data-erreur="e-${id}"><p class="erreur" id="e-${id}">${erreur}</p></div>`;

export const commande = () => `<section class="cadre commande">
  <div class="commande-tete"><h1>Commande</h1></div>
  <p class="alerte" data-annule hidden>Le paiement a été interrompu. Rien n’a été débité et votre panier est intact.</p>
  <div class="commande-grille" data-commande hidden>
    <form data-form-commande>
      <div class="connu" data-connu hidden><div><strong>Livrer à</strong><p data-connu-texte></p></div><button class="lien-fort" type="button" data-modifier>Modifier</button></div>
      <div data-champs>
      <fieldset><legend>Vos coordonnées</legend>
        ${champ('email', 'E-mail', 'type="email" autocomplete="email" maxlength="120"', 'Indiquez une adresse e-mail valable, comme prenom@exemple.fr.')}
      </fieldset>
      <fieldset><legend>Livraison en ${L.zone}</legend>
        <div class="deux">${champ('prenom', 'Prénom', 'autocomplete="given-name" maxlength="60"', 'Indiquez votre prénom.')}${champ('nom', 'Nom', 'autocomplete="family-name" maxlength="60"', 'Indiquez votre nom.')}</div>
        ${champ('adresse', 'Adresse', 'autocomplete="address-line1" maxlength="100" minlength="3"', 'Indiquez votre adresse, avec le numéro et la rue.')}
        <div class="deux court">${champ('cp', 'Code postal', 'autocomplete="postal-code" inputmode="numeric" pattern="\\s*[0-9]{2}\\s?[0-9]{3}\\s*" maxlength="7"', 'Indiquez un code postal à 5 chiffres.')}${champ('ville', 'Ville', 'autocomplete="address-level2" maxlength="80"', 'Indiquez votre ville.')}</div>
        <div class="villes" role="group" aria-label="Villes de ce code postal" data-villes hidden></div>
      </fieldset>
      <details class="options" data-options><summary>Complément d’adresse, téléphone, mot pour l’atelier</summary><div>
        ${champ('complement', 'Complément d’adresse', 'autocomplete="address-line2" maxlength="100"', '', true)}
        ${champ('telephone', 'Téléphone', 'type="tel" autocomplete="tel" maxlength="25"', '', true)}
        <div class="champ"><label for="c-message">Un mot pour l’atelier <span>(facultatif)</span></label><textarea id="c-message" name="message" rows="3" maxlength="250"></textarea></div>
      </div></details>
      </div>
      <div class="champ case" data-champ="cgv"><label><input type="checkbox" name="cgv" required data-erreur="e-cgv"> <span>J’accepte les <a href="/cgv/" target="_blank">conditions de vente</a>.</span></label><p class="erreur" id="e-cgv">Acceptez les conditions de vente pour continuer.</p></div>
      <div class="alerte" role="alert" data-erreur-commande hidden></div>
      <button class="btn grand" type="submit" data-payer>Commander et payer</button>
      <p class="petit">Vous choisissez votre moyen de paiement sur la page sécurisée de Mollie. Fil Good ne voit jamais votre numéro de carte.</p>
    </form>
    <aside class="recap" aria-label="Récapitulatif"><details open data-recap-pli><summary><span>Votre panier</span><b data-recap-total></b></summary><div data-recap></div></details></aside>
  </div>
  <div class="vide" data-commande-vide hidden><h2>Votre panier est vide</h2><p>Choisissez une création et revenez ici pour la commander.</p><a class="btn" href="/boutique/">Visiter la boutique</a></div>
  <noscript><p class="alerte">Activez JavaScript pour commander, ou écrivez-moi à ${boutique.email}.</p></noscript>
</section>`;

export const merci = () => `<section class="cadre etroit merci" data-merci aria-live="polite"><h1>Vérification du paiement</h1><p>Un instant, je demande confirmation à la banque.</p></section>`;

export const favoris = () => `<section class="cadre rayon"><div class="rayon-tete"><h1>Mes favoris</h1><p>Ils sont gardés sur cet appareil, sans compte à créer.</p></div><div class="grille" data-favoris></div><div class="vide" data-favoris-vide hidden><h2>Aucun favori pour l’instant</h2><p>Touchez le cœur d’une création pour la retrouver ici.</p><a class="btn" href="/boutique/">Visiter la boutique</a></div></section>`;

export const contact = () => `<section class="cadre contact">
  <div><h1>Écrivez-moi</h1><p class="chapeau">Une question sur un tissu, une commande, une envie particulière ? C’est moi qui réponds.</p>
    <dl><dt>E-mail</dt><dd><a href="mailto:${boutique.email}">${boutique.email}</a></dd><dt>Téléphone</dt><dd><a href="tel:${boutique.telephone.replace(/ /g, '')}">${boutique.telephone}</a></dd><dt>Atelier</dt><dd>${boutique.codePostal} ${boutique.ville}</dd><dt>Instagram</dt><dd><a href="${boutique.instagram}" target="_blank" rel="noopener">@filgood.charlotte</a></dd></dl></div>
  <form name="contact" method="post" data-netlify="true" netlify-honeypot="site" data-envoi>
    <input type="hidden" name="form-name" value="contact"><p hidden><label>Ne pas remplir <input name="site"></label></p>
    ${champ('nom', 'Votre nom', 'autocomplete="name" maxlength="100"', 'Indiquez votre nom.')}
    ${champ('email', 'Votre e-mail', 'type="email" autocomplete="email"', 'Indiquez une adresse e-mail valable, comme prenom@exemple.fr.')}
    <div class="champ"><label for="c-message">Votre message</label><textarea id="c-message" name="message" rows="6" required maxlength="3000" data-erreur="e-message"></textarea><p class="erreur" id="e-message">Écrivez votre message.</p></div>
    <button class="btn" type="submit">Envoyer le message</button><p class="form-retour" role="status" data-retour></p>
  </form>
</section>`;

export const apropos = (cat) => `<section class="cadre apropos">
  <div class="apropos-texte"><h1>Du fil, des tissus et beaucoup de couleurs</h1>
    <p class="chapeau">Fil Good, c’est une marque d’accessoires 100&nbsp;% artisanaux, imaginés et cousus main en Vendée. Joyeux, pratiques et bourrés de bonnes ondes.</p>
    <p>Chaque pièce est unique, fabriquée avec amour (et une bonne dose de bonne humeur) dans mon atelier de ${boutique.ville}. Du vrai fait main, jamais d’usine.</p>
    <p>Des tissus qui donnent le sourire et des accessoires pensés pour vous suivre partout : pour vous faire plaisir, offrir un cadeau qui sort de l’ordinaire ou simplement ajouter une touche de fun à votre journée.</p>
    <p class="signature">Charlotte</p><p class="hero-origine">${drapeaux} Artisanat français, fait main en Vendée</p><a class="btn" href="/boutique/">Visiter la boutique</a></div>
  <div class="apropos-photos">${[['sacbananevert1.jpg', 'Sac banane en velours vert sapin, doublure à roses'], ['livrefleur1.png', 'Housse pour livre fleurie avec l’étiquette Fil Good'], ['chouchoumultifleurs1.png', 'Chouchous à fleurs rouges']].map(([f, a]) => photo(cat.images.get(f), { alt: a, sizes: '(min-width:900px) 45vw, 100vw' })).join('')}</div>
</section>`;

export const texte = (titre, corps) => `<article class="cadre etroit texte"><h1>${titre}</h1>${corps}</article>`;

export const livraison = () => texte('Livraison et retours', `
<h2>Quand ma commande part-elle ?</h2><p>Commandée avant ${L.heureLimite}, elle est expédiée le jour même.</p>
<h2>Combien coûte la livraison ?</h2><p>${prix(L.tarif)} en ${L.zone}, offerte dès ${L.offerteDes} € d’achat.</p>
<h2>Livrez-vous ailleurs ?</h2><p>La commande en ligne couvre la ${L.zone}. Pour une autre destination, <a href="/contact/">écrivez-moi</a>.</p>
<h2>Je veux renvoyer un article, comment faire ?</h2><p>Vous avez 14 jours après réception pour m’avertir, sans donner de raison : <a href="mailto:${boutique.email}">${boutique.email}</a>. Vous avez ensuite 14 jours pour renvoyer l’article, non utilisé. Les frais de retour sont à votre charge. Je rembourse le prix de l’article et la livraison standard.</p>
<h2>Mon article a un défaut</h2><p>Envoyez-moi une photo : je répare, je remplace ou je rembourse, et le retour ne vous coûte rien.</p>
<h2>Comment puis-je payer ?</h2><p>Par les moyens proposés sur la page de paiement sécurisée de Mollie. Votre numéro de carte ne passe jamais par Fil Good.</p>
<h2>Le tissu sera-t-il exactement comme sur la photo ?</h2><p>Oui pour le tissu, non pour la coupe : chaque pièce est unique, le motif tombe donc un peu différemment à chaque fois.</p>`);

const G = boutique.legal;
const vendeur = () => [G.raisonSociale || 'Fil Good', G.adresse || `${boutique.codePostal} ${boutique.ville}, France`, G.siret && `SIRET ${G.siret}`, G.tva].filter(Boolean).map(e).join('<br>');
const joindre = `<a href="mailto:${boutique.email}">${boutique.email}</a>, ${boutique.telephone}`;

export const mentions = () => texte('Mentions légales', `<h2>Éditeur du site</h2><p>${vendeur()}<br>${joindre}</p>${G.raisonSociale ? `<p>Responsable de la publication : ${e(G.raisonSociale)}</p>` : ''}
<h2>Hébergeur</h2><p>Netlify, Inc., 101 2nd Street, San Francisco, CA 94105, États-Unis<br><a href="https://www.netlify.com" rel="noopener">netlify.com</a></p>
<h2>Contenus</h2><p>Les photos, textes et créations présentés sur ce site appartiennent à Fil Good. Toute reprise demande un accord écrit.</p>`);

export const cgv = () => texte('Conditions générales de vente', `<p class="petit">Version du ${G.majLe}.</p>
<h2>1. Vendeur</h2><p>${vendeur()}<br>${joindre}</p>
<h2>2. Produits</h2><p>Les accessoires sont cousus à la main. Le placement du motif et de légères variations de dimensions ou de teinte sont propres à cette fabrication. Les offres sont valables tant que les articles sont visibles et disponibles sur le site.</p>
<h2>3. Prix</h2><p>Les prix sont indiqués en euros, toutes taxes comprises, hors livraison. La livraison coûte ${prix(L.tarif)} en ${L.zone} ; elle est offerte dès ${L.offerteDes} € d’achat. Le total à payer est affiché avant la validation de la commande.</p>
<h2>4. Commande et paiement</h2><p>La commande est ferme une fois le paiement accepté. Le paiement s’effectue en totalité à la commande, sur la page sécurisée du prestataire Mollie B.V. Le vendeur n’a pas accès aux données bancaires.</p>
<h2>5. Livraison</h2><p>Les commandes sont livrées en ${L.zone}, à l’adresse indiquée par le client. Une commande passée avant ${L.heureLimite} est expédiée le jour même. À défaut de livraison dans les 30 jours suivant la commande, le client peut annuler la vente et être remboursé dans les conditions du Code de la consommation.</p>
<h2>6. Droit de rétractation</h2><p>Le client dispose de 14 jours à compter de la réception pour se rétracter, sans motif, en écrivant à ${boutique.email} ou au moyen du formulaire ci-dessous. L’article est renvoyé dans les 14 jours suivants, en bon état et non utilisé ; les frais de retour sont à la charge du client. Le vendeur rembourse les sommes versées, frais de livraison standard compris, dans les 14 jours suivant la rétractation, au besoin après réception de l’article ou de la preuve de son envoi, avec le même moyen de paiement. Les articles confectionnés sur mesure à la demande du client ne sont pas repris.</p>
<h2>7. Garanties légales</h2><p>Tous les articles bénéficient de la garantie légale de conformité (articles L.217-3 et suivants du Code de la consommation), pendant deux ans à compter de la délivrance, et de la garantie des vices cachés (articles 1641 et suivants du Code civil), pendant deux ans à compter de la découverte du vice. Pour en bénéficier : ${joindre}.</p>
<h2>8. Réclamations et médiation</h2><p>Pour toute réclamation, écrivez à ${boutique.email}.${G.mediateur ? ` Sans solution amiable, le client peut saisir gratuitement le médiateur de la consommation : ${e(G.mediateur)}.` : ''}</p>
<h2>9. Droit applicable</h2><p>Ces conditions sont soumises au droit français.</p>
<h2>Formulaire de rétractation</h2><p>À l’attention de Fil Good, ${boutique.email} :<br>Je vous notifie ma rétractation du contrat portant sur la vente du bien ci-dessous.<br>Article :<br>Commandé le / reçu le :<br>Numéro de commande :<br>Nom et adresse :<br>Date :</p>`);

export const confidentialite = () => texte('Confidentialité', `<p class="chapeau">Ce site n’utilise ni cookie publicitaire, ni mesure d’audience. C’est pour cela qu’aucun bandeau ne vous demande votre avis.</p>
<h2>Ce que vous me transmettez</h2><p>Pour une commande : nom, e-mail, adresse, téléphone si vous l’indiquez, et votre message. Pour la lettre d’information : votre e-mail. Pour le formulaire de contact : ce que vous y écrivez.</p>
<h2>Pourquoi</h2><p>Préparer et livrer votre commande (exécution du contrat), tenir la comptabilité (obligation légale), vous répondre et vous envoyer les nouveautés si vous l’avez demandé (consentement).</p>
<h2>Qui y a accès</h2><p>Fil Good, le transporteur, et les prestataires techniques : Mollie pour le paiement, Netlify pour l’hébergement et les formulaires, Resend pour l’envoi des e-mails. Netlify et Resend sont établis aux États-Unis. Vos données ne sont jamais vendues.</p>
<h2>Combien de temps</h2><p>Les pièces comptables sont conservées 10 ans. Votre e-mail est retiré de la lettre d’information dès que vous le demandez. Les messages sont supprimés au plus tard 3 ans après le dernier échange.</p>
<h2>Sur votre appareil</h2><p>Votre panier, vos favoris et l’adresse saisie lors d’une commande sont enregistrés dans votre navigateur, pour vous éviter de tout ressaisir. Ils ne me sont pas transmis tant que vous ne commandez pas. Pour les effacer, supprimez les données du site dans votre navigateur.</p>
<h2>Vos droits</h2><p>Vous pouvez consulter, corriger ou faire supprimer vos données, ou vous opposer à leur usage, en écrivant à ${boutique.email}. Vous pouvez aussi saisir la <a href="https://www.cnil.fr" rel="noopener">CNIL</a>.</p>`);

export const introuvable = () => `<section class="cadre etroit merci"><h1>Cette page a filé</h1><p>Elle n’existe pas, ou plus. La création que vous cherchez est peut-être en boutique.</p><a class="btn" href="/boutique/">Visiter la boutique</a></section>`;

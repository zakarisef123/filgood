/* ================================================================
   CATALOGUE FIL GOOD — le seul fichier à modifier pour vos produits.

   Ajouter un coloris : déposez les photos dans le dossier « photos »,
   puis copiez une ligne « { id: … } » et adaptez-la.

   prix        en euros, avec un point : 14.50. « null » = prix à venir :
               le produit est visible mais ne peut pas être acheté.
   formats     facultatif, à la place de « prix » : plusieurs tailles, chacune à son prix.
   photos      la première est la photo principale.
   echantillon [x %, y %, taille %] : la zone de la 1re photo utilisée pour la
               pastille de tissu. On peut viser une autre photo en ajoutant
               son nom à la fin. Une couleur ('#E86A9A') marche aussi.
   couleurs    pour le filtre : ecru, rose, rouge, jaune, vert, bleu, violet, noir
   tissu       même mot = même tissu. Relie les produits assortis entre eux.
   cadrage     facultatif, recentre la photo dans les vignettes carrées.
   nouveau     true : affiche l'étiquette « Nouveau ».
   epuise      true : visible mais plus achetable.

   Ne changez pas un « id » déjà en ligne : il sert d'adresse à la page.
   ================================================================ */

export const categories = [
  { id: 'sacs-banane', nom: 'Sacs banane', titre: 'Sacs banane en velours et tissus fleuris',
    intro: 'Zippés, doublés et réglables. Un seul suffit à réveiller une tenue.', photo: 'sacbananeleopard.jpg' },
  { id: 'beaute', nom: 'Beauté', titre: 'L’essentiel beauté',
    intro: 'Trousse, lingettes lavables, gants démaquillants : de quoi se passer du coton jetable avec le sourire.', photo: 'troussemaquillage.png' },
  { id: 'cheveux', nom: 'Cheveux', titre: 'Chouchous et accessoires cheveux',
    intro: 'Des chouchous tout doux, dans tous les tissus que j’aime.', photo: 'chouchoufleurroseclaire.png' },
  { id: 'housses-livre', nom: 'Livres', titre: 'Housses pour livre',
    intro: 'Pour que vos lectures survivent au fond du sac.', photo: 'livrebleu1.png' },
  { id: 'pochettes-tablette', nom: 'Tablettes', titre: 'Pochettes pour tablette',
    intro: 'Matelassées, fermées d’un nœud, impossibles à confondre avec celle du voisin.', photo: 'tablettecerise1.png' },
  { id: 'etuis-lunettes', nom: 'Lunettes', titre: 'Étuis à lunettes',
    intro: 'Souples dehors, doux dedans, et enfin faciles à retrouver.', photo: 'etuilunettejaune.png' },
];

export const produits = [
  { id: 'sac-banane', nom: 'Sac banane', categorie: 'sacs-banane', prix: 35.00,
    description: 'Sac banane cousu main, doublé, avec fermeture zippée et sangle réglable.',
    coloris: [
      { id: 'grandes-fleurs', nom: 'Grandes fleurs', photos: ['sacbananefleurs.jpg'], cadrage: '49% 50%', echantillon: [36, 63, 20], couleurs: ['jaune', 'vert', 'violet'], detail: 'Doublure terracotta.', nouveau: true },
      { id: 'velours-vert-sapin', nom: 'Velours vert sapin', photos: ['sacbananevert.jpg', 'sacbananevert1.jpg'], cadrage: '46% 50%', echantillon: [45, 70, 14], couleurs: ['vert'], detail: 'Velours côtelé, doublure à grosses roses.', nouveau: true },
      { id: 'velours-violet', nom: 'Velours violet', photos: ['sacbananeviolet.jpg'], cadrage: '46% 50%', echantillon: [36, 62, 14], couleurs: ['violet'], detail: 'Velours côtelé.', nouveau: true },
      { id: 'velours-bleu', nom: 'Velours bleu', photos: ['sacbananebleu.jpg'], cadrage: '49% 50%', echantillon: [42, 62, 14], couleurs: ['bleu'], detail: 'Velours côtelé.', nouveau: true },
      { id: 'leopard', nom: 'Léopard', photos: ['sacbananeleopard.jpg'], cadrage: '50% 72%', echantillon: [45, 68, 24], couleurs: ['noir', 'ecru'], detail: 'Doublure écrue.', nouveau: true },
    ] },

  { id: 'pochette-tablette', nom: 'Pochette pour tablette', categorie: 'pochettes-tablette', prix: 15.95,
    description: 'Housse matelassée cousue main, fermeture nouée.',
    coloris: [
      { id: 'toile-jaune-rose', nom: 'Toile jaune & rose', photos: ['tabletterosejaune.png', 'tabletterosejaune1.png'], echantillon: [25, 64, 22], couleurs: ['jaune', 'rose'] },
      { id: 'cerises', nom: 'Cerises', photos: ['tablettecerise1.png', 'tablettecerise.png'], cadrage: '50% 35%', echantillon: [35, 48, 24], couleurs: ['vert', 'rouge'] },
      { id: 'wax-fuchsia', nom: 'Wax fuchsia', photos: ['tabletterondviolet1.png', 'tabletterondviolet.png'], echantillon: [24, 59, 26], couleurs: ['rose'] },
      { id: 'fleurs-indiennes-bleu', nom: 'Fleurs indiennes bleu', photos: ['tablettebleu1.png', 'tablettebleu.png'], echantillon: [62, 58, 20], couleurs: ['bleu', 'jaune'] },
      { id: 'fleuri', nom: 'Fleuri', photos: ['tablettefleur1.png', 'tablettefleur.png'], echantillon: [57, 60, 22], couleurs: ['ecru', 'rose', 'vert'] },
    ] },

  { id: 'trousse-maquillage', nom: 'Trousse à maquillage', categorie: 'beaute', prix: 14.50,
    description: 'Trousse zippée et doublée pour ranger vos essentiels beauté avec style.',
    coloris: [
      { id: 'fleurs-pastel', nom: 'Fleurs pastel', photos: ['troussemaquillage.png', 'troussemaquillage1.png', 'troussemaquillage2.png'], echantillon: [38, 70, 18, 'troussemaquillage1.png'], couleurs: ['rose', 'ecru'] },
    ] },

  { id: 'lingettes-lavables', nom: 'Lingettes lavables (x5)', categorie: 'beaute', prix: 9.90,
    description: 'Recto tissu fleuri, verso éponge douce. Réutilisables, lavables, et bien plus jolies qu’un coton.',
    coloris: [
      { id: 'fleurs-bleu-rose', nom: 'Fleurs bleu & rose', photos: ['lingettelavable.png'], cadrage: '50% 70%', echantillon: [38, 77, 20], couleurs: ['bleu', 'violet'], tissu: 'fleurs-bleu-rose' },
    ] },

  { id: 'gant-demaquillant', nom: 'Gant démaquillant', categorie: 'beaute', prix: 7.50,
    description: 'Tout doux en minky, il démaquille rien qu’avec de l’eau. Lavable et réutilisable.',
    coloris: [
      { id: 'rose-bleu', nom: 'Rose & biais vert', photos: ['gantsrosebleu.png', 'gantsrosebleu2.png'], cadrage: '50% 75%', echantillon: [43, 42, 24, 'gantsrosebleu2.png'], couleurs: ['rose'] }, // ancien nom : Rose & bleu
      { id: 'rose-rose', nom: 'Gris & fleurs roses', photos: ['gantsroserose.png', 'gantsroserose1.png', 'gantsroserose2.png', 'gantsroserose3.png'], cadrage: '50% 60%', echantillon: [31, 35, 20, 'gantsroserose3.png'], couleurs: ['rose'] }, // ancien nom : Rose & rose
      { id: 'multicolore', nom: 'Crème multicolore', photos: ['gantsmulticolor.png', 'gantsmulticolor2.png'], cadrage: '50% 60%', echantillon: [31, 35, 18, 'gantsmulticolor2.png'], couleurs: ['ecru'] }, // ancien nom : Multicolore
      { id: 'rose-rouge', nom: 'Crème & fleurs rouges', photos: ['gantsroserouge.png', 'gantsroserouge1.png', 'gantsroserouge2.png'], cadrage: '50% 60%', echantillon: [60, 41, 18, 'gantsroserouge1.png'], couleurs: ['ecru', 'rouge'] }, // ancien nom : Rose & rouge
    ] },

  { id: 'panier-rangement', nom: 'Panier de rangement', categorie: 'beaute', prix: 12.90,
    description: 'Petit panier en tissu, base en velours côtelé, pour ranger joliment vos lingettes lavables.',
    coloris: [
      { id: 'velours-rose-fleurs', nom: 'Velours rose & fleurs', photos: ['panierrangementlingette.png', 'panierrangementlingette1.png', 'panierrangementlingette2.png'], cadrage: '50% 65%', echantillon: [48, 64, 28], couleurs: ['rose', 'bleu', 'violet'], tissu: 'fleurs-bleu-rose' },
    ] },

  { id: 'filet-lavage', nom: 'Filet de lavage', categorie: 'beaute', prix: 8.90,
    description: 'Filet en maille pour protéger le linge délicat en machine. Choisissez la couleur du zip.',
    memePhoto: true, // tous les coloris partagent les mêmes photos : une seule vignette en boutique
    photos: ['filetlavage.png', 'filetlavage 1.png'],
    coloris: [
      { id: 'zip-rose', nom: 'Zip rose', echantillon: '#E86A9A', couleurs: ['rose'] },
      { id: 'zip-rose-pale', nom: 'Zip rose pâle', echantillon: '#F3C5CE', couleurs: ['rose'] },
      { id: 'zip-rouge', nom: 'Zip rouge', echantillon: '#D7352E', couleurs: ['rouge'] },
      { id: 'zip-orange', nom: 'Zip orange', echantillon: '#E8902E', couleurs: ['jaune'] },
      { id: 'zip-vert', nom: 'Zip vert', echantillon: '#3FAE64', couleurs: ['vert'] },
      { id: 'zip-bleu', nom: 'Zip bleu', echantillon: '#2E9BD6', couleurs: ['bleu'] },
      { id: 'zip-marine', nom: 'Zip marine', echantillon: '#243B66', couleurs: ['bleu'] },
      { id: 'zip-blanc', nom: 'Zip blanc', echantillon: '#FFFFFF', couleurs: ['ecru'] },
    ] },

  { id: 'chouchou', nom: 'Chouchou en tissu', categorie: 'cheveux', prix: 6.50,
    description: 'Chouchou tout doux, cousu main, qui prend soin de vos cheveux.',
    coloris: [
      { id: 'fleurs-roses-clair', nom: 'Petites fleurs roses', photos: ['chouchoufleurroseclaire1.png', 'chouchoufleurroseclaire.png'], cadrage: '50% 60%', echantillon: [70, 71, 18], couleurs: ['rose'] }, // ancien nom : Fleurs roses clair
      { id: 'bleu-liberty', nom: 'Bleu liberty', photos: ['chouchoubleu1.png', 'chouchoubleu.png'], echantillon: [61, 76, 17], couleurs: ['bleu'], tissu: 'bleu-liberty' },
      { id: 'vichy-rose', nom: 'Vichy rose', photos: ['chouchoucarreau1.png', 'chouchoucarreau.png'], cadrage: '50% 70%', echantillon: [82, 48, 22], couleurs: ['rose'] },
      { id: 'multi-fleurs', nom: 'Multi-fleurs', photos: ['chouchoumultifleurs.png', 'chouchoumultifleurs1.png'], cadrage: '50% 60%', echantillon: [42, 88, 18, 'chouchoumultifleurs1.png'], couleurs: ['rouge', 'vert'] },
      { id: 'leopard', nom: 'Léopard', photos: ['chouchoublancnoir.png', 'chouchoublancnoir1.png'], cadrage: '50% 75%', echantillon: [63, 57, 20, 'chouchoublancnoir1.png'], couleurs: ['noir', 'ecru'] },
      { id: 'bleu-paillete-or', nom: 'Fleurs or & bleu', photos: ['chouchougoldblue1.png', 'chouchougoldblue.png'], cadrage: '50% 60%', echantillon: [59, 55, 22], couleurs: ['jaune', 'bleu'], tissu: 'or-bleu' }, // ancien nom : Bleu pailleté or
      { id: 'fleurs-roses', nom: 'Fleurs bordeaux', photos: ['chouchoufleurrose1.png', 'chouchoufleurrose.png'], cadrage: '50% 80%', echantillon: [55, 80, 22, 'chouchoufleurrose.png'], couleurs: ['rouge', 'rose'] }, // ancien nom : Fleurs roses
      { id: 'rose', nom: 'Rose', photos: ['chouchourose1.png', 'chouchourose.png'], cadrage: '50% 90%', echantillon: [50, 82, 15], couleurs: ['rose'] },
      { id: 'violet', nom: 'Framboise pailleté', photos: ['chouchouviolet1.png', 'chouchouviolet.png'], cadrage: '50% 85%', echantillon: [62, 70, 15], couleurs: ['rose', 'violet'] }, // ancien nom : Violet
      { id: 'blanc-fleuri', nom: 'Blanc fleuri', photos: ['chouchoublancfleur.png', 'chouchoublancfleur1.png'], echantillon: [78, 40, 20], couleurs: ['ecru', 'rouge', 'bleu'] },
      { id: 'marbre', nom: 'Marbré', photos: ['chouchoumarbre1.png', 'chouchoumarbre.png'], cadrage: '50% 75%', echantillon: [72, 66, 18], couleurs: ['ecru', 'jaune'] },
      { id: 'creme', nom: 'Crème', photos: ['chouchoucreme1.png', 'chouchoucreme.png'], cadrage: '50% 80%', echantillon: [57, 78, 20], couleurs: ['ecru'] },
      { id: 'blanc', nom: 'Blanc', photos: ['chouchoublanc.png', 'chouchoublanc1.png'], echantillon: [55, 48, 18], couleurs: ['ecru'] },
    ] },

  { id: 'housse-livre', nom: 'Housse pour livre', categorie: 'housses-livre',
    formats: [
      { id: 'poche', nom: 'Format poche', prix: 13.00 },
      { id: 'broche', nom: 'Format broché', prix: 16.00 },
    ],
    description: 'Protégez vos lectures préférées. Fermeture par bouton et élastique.',
    coloris: [
      { id: 'tartan-rouge', nom: 'Tartan rouge', photos: ['livretartan.jpg'], cadrage: '50% 52%', echantillon: [55, 56, 34], couleurs: ['rouge', 'vert'], nouveau: true },
      { id: 'fleurs-bleues', nom: 'Petites fleurs bleues', photos: ['livrefleurbleue.jpg'], cadrage: '50% 58%', echantillon: [62, 63, 26], couleurs: ['bleu', 'ecru'], nouveau: true },
      { id: 'velours-bleu-marine', nom: 'Velours bleu marine', photos: ['livrebleu1.png', 'livrebleu.png'], cadrage: '50% 55%', echantillon: [48, 43, 24], couleurs: ['bleu'], tissu: 'or-bleu' },
      { id: 'velours-rose', nom: 'Velours rose', photos: ['livrerose2.png', 'livrerose.png', 'livrerose1.png'], cadrage: '50% 70%', echantillon: [44, 56, 20], couleurs: ['rose'], tissu: 'velours-fuchsia' },
      { id: 'fleuri', nom: 'Fleuri', photos: ['livrefleur1.png', 'livrefleur.png', 'livrefleur2.png'], cadrage: '50% 75%', echantillon: [40, 39, 24], couleurs: ['ecru', 'rose'], tissu: 'fleurs-corail' },
      { id: 'velours-ecru', nom: 'Velours écru', photos: ['livreblanc1.png', 'livreblanc.png'], cadrage: '50% 45%', echantillon: [50, 31, 24], couleurs: ['ecru'], tissu: 'velours-ecru' },
    ] },

  { id: 'etui-lunettes', nom: 'Étui à lunettes', categorie: 'etuis-lunettes', prix: 12.90,
    description: 'Étui souple, doublé et matelassé, fermeture par bouton-pression.',
    coloris: [
      { id: 'jaune-multicolore', nom: 'Jaune multicolore', photos: ['etuilunettejaune.png', 'etuilunettejaune1.png'], cadrage: '50% 75%', echantillon: [38, 63, 26], couleurs: ['jaune', 'rouge'] },
      { id: 'violet', nom: 'Velours fuchsia', photos: ['etuilunetteviolet.png', 'etuilunetteviolet1.png'], cadrage: '50% 80%', echantillon: [49, 72, 18], couleurs: ['rose'], tissu: 'velours-fuchsia' }, // ancien nom : Violet
      { id: 'bleu-liberty', nom: 'Bleu liberty', photos: ['etuilunettebleu.png', 'etuilunettebleu1.png'], cadrage: '50% 65%', echantillon: [52, 65, 22], couleurs: ['bleu'], tissu: 'bleu-liberty' },
      { id: 'fleuri', nom: 'Fleuri', photos: ['etuilunettefleur1.png', 'etuilunettefleur.png'], cadrage: '50% 70%', echantillon: [57, 74, 22], couleurs: ['ecru', 'rose'], tissu: 'fleurs-corail' },
      { id: 'vert-rose', nom: 'Vert & rose', photos: ['etuilunettevertrose.png', 'etuilunettevertrose1.png'], cadrage: '50% 75%', echantillon: [47, 67, 24], couleurs: ['rose', 'vert'] },
      { id: 'creme', nom: 'Velours crème', photos: ['etuilunettecreme1.png', 'etuilunettecreme.png'], cadrage: '50% 80%', echantillon: [47, 70, 24], couleurs: ['ecru'], tissu: 'velours-ecru' }, // ancien nom : Crème
      { id: 'violet-carreaux', nom: 'Velours fuchsia & vichy', photos: ['etuilunettevioletcarreau1.png', 'etuilunettevioletcarreau.png'], cadrage: '50% 75%', echantillon: [55, 53, 18, 'etuilunettevioletcarreau.png'], couleurs: ['rose'], tissu: 'velours-fuchsia' }, // ancien nom : Violet à carreaux
    ] },
];

/* Les tissus présents sur plusieurs créations (section « Assortissez » de l'accueil). */
export const duos = [
  { nom: 'Fleurs corail', articles: ['housse-livre/fleuri/poche', 'etui-lunettes/fleuri'] },
  { nom: 'Velours écru et feuillage', articles: ['etui-lunettes/creme', 'housse-livre/velours-ecru/poche'] },
  { nom: 'Bleu liberty', articles: ['chouchou/bleu-liberty', 'etui-lunettes/bleu-liberty'] },
];

/* Accueil : choix de tissus du haut de page.
   sac   = photo détourée (fond transparent), dans « photos/detoures ».
   mot   = le mot géant derrière le sac, dans le défilé de l'accueil.
   sol   = couleur du panneau, prise dans la palette du site.
   bande = [photo, x %, y %, largeur %, hauteur %] : le morceau de tissu qui remplit le mot « couleur ». */
export const vitrine = [
  { article: 'sac-banane/grandes-fleurs', sac: 'detoures/sacbananefleurs.webp', mot: 'Fleurs', sol: '#F6C7D5', bande: ['sacbananefleurs.jpg', 20, 46, 63, 15.5] },
  { article: 'sac-banane/velours-vert-sapin', sac: 'detoures/sacbananevert.webp', mot: 'Sapin', sol: '#DFE5D0', bande: ['sacbananevert1.jpg', 30, 60, 56, 18] },
  { article: 'sac-banane/velours-violet', sac: 'detoures/sacbananeviolet.webp', mot: 'Violet', sol: '#FCE6EC', bande: ['sacbananeviolet.jpg', 22, 50, 50, 14] },
  { article: 'sac-banane/velours-bleu', sac: 'detoures/sacbananebleu.webp', mot: 'Bleu', sol: '#F0E5D5', bande: ['sacbananebleu.jpg', 22, 50, 52, 14] },
  { article: 'sac-banane/leopard', sac: 'detoures/sacbananeleopard.webp', mot: 'Léopard', sol: '#F2CDBC', bande: ['sacbananeleopard.jpg', 18, 70.5, 58, 9.5] },
];

/* Accueil : « Nos créations du moment ». La première est affichée en grand. */
export const selection = [
  'pochette-tablette/cerises', 'housse-livre/tartan-rouge', 'chouchou/vichy-rose', 'etui-lunettes/jaune-multicolore', 'housse-livre/fleurs-bleues',
];

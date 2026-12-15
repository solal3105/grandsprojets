/* ============================================================================
   LES RÉGLAGES PARTAGÉS DU GÉNÉRATEUR DE DÉMO

   Les bornes et le vocabulaire que plusieurs étapes lisent : le texte gardé
   d'une page, les PDF, les catégories d'une fiche, le budget d'une tranche,
   et ce que l'écran dit d'une carte courte ou vide.
   ============================================================================ */

import { deLaCommune } from '../../../../admin-src/src/lib/texte.js';

// Texte conserve AVANT le retrait du gabarit : il faut voir la page entiere
// pour reconnaitre ce qui s'y repete d'une page a l'autre. La repartition de la
// place de lecture n'intervient qu'ensuite, sur du contenu reel.
// Mesure sur un panel de 18 communes : une page de mairie rend 5 000 a 7 000
// caracteres de texte. 20 000 couvre tres largement, sans faire enfler le
// calcul de gabarit, qui indexe des enchainements de mots page par page.
export const PAGE_TEXT_BRUT_CHARS = 20000;
// Documents officiels : ce qu'on soumet au jugement pour UNE page, et ce qu'on
// retient pour tout le site. Le tri, lui, appartient a la lecture de la page.
export const PDF_PAR_PAGE_MAX = 20;
export const PDF_OCTETS_MAX = 30000000;

/* Le nom d'une catégorie est aussi son libellé sur la carte : il s'écrit avec
   ses accents (« mobilité »), comme dans les espaces faits à la main. */
export const CATEGORIES = {
  'urbanisme': 'urbanisme',
  'renovation-urbaine': 'rénovation urbaine',
  'mobilite': 'mobilité',
  'environnement': 'environnement',
  'equipement-public': 'équipement public',
  'patrimoine': 'patrimoine',
  'economique': 'économique',
  'logement': 'logement',
  'cadre-de-vie': 'cadre de vie',
};


// Icônes Font Awesome et couleurs des catégories créées avec chaque espace
// (mêmes colonnes que les villes réelles : category_icons.category_styles)
export const CATEGORY_META = {
  'urbanisme': { icon: 'fa-solid fa-building', color: '#6366F1' },
  'renovation-urbaine': { icon: 'fa-solid fa-trowel-bricks', color: '#F97316' },
  'mobilite': { icon: 'fa-solid fa-bus', color: '#0EA5E9' },
  'environnement': { icon: 'fa-solid fa-leaf', color: '#22C55E' },
  'equipement-public': { icon: 'fa-solid fa-school', color: '#8B5CF6' },
  'patrimoine': { icon: 'fa-solid fa-landmark', color: '#B45309' },
  'economique': { icon: 'fa-solid fa-briefcase', color: '#0891B2' },
  'logement': { icon: 'fa-solid fa-house', color: '#EC4899' },
  'cadre-de-vie': { icon: 'fa-solid fa-tree', color: '#10B981' },
};

/* ─── Schémas de sortie IA ─── */

/* Champs d'un projet, partagés par la lecture d'une page et par le
   dépouillement des avis de marchés : c'est le même objet, décrit par deux
   sources différentes. Les décrire deux fois les ferait diverger au premier
   ajustement. */
export const CHAMPS_PROJET = {
  title: { type: 'string', description: 'Nom court et propre du projet, sans le nom de la commune' },
  description: { type: 'string', description: '2 à 4 phrases factuelles en français, dates si connues, aucun superlatif' },
  category_slug: { type: 'string', enum: Object.keys(CATEGORIES) },
  place: { type: 'string', description: 'Lieu géocodable le plus précis (rue, quartier, équipement), vide si inconnu' },
  address: { type: 'string', description: 'Adresse postale EXACTE du projet SI elle figure telle quelle dans le texte (ex : "12 rue Voltaire" ou "avenue des Belges"). Recopie-la fidèlement. Chaîne vide si aucune adresse n\'est écrite - N\'INVENTE JAMAIS d\'adresse. L\'adresse où l\'on consulte le dossier, où se tient une enquête publique ou une permanence (mairie, services techniques) n\'est PAS celle du projet : laisse alors ce champ vide, sauf si le projet porte sur ce bâtiment lui-même.' },
  geo_query: { type: 'string', description: 'Requête qui permettra de trouver CE projet sur une carte OpenStreetMap de la commune. Par ordre de préférence : l\'adresse (n° + rue), sinon une VOIE citée dans le texte au sujet de ce projet (ex : "rue de Kerjolys"), sinon le nom EXACT d\'un équipement (ex : "Centre nautique Robert Sautin"). N\'utilise le nom d\'un secteur ou d\'un quartier ("secteur de l\'ancienne gare") QUE si le texte ne cite aucune voie ni aucun équipement : un nom de secteur ne figure sur aucune carte et le projet ne pourra pas être situé. Chaîne vide seulement si aucun lieu n\'est identifiable.' },
  evidence_quote: { type: 'string', description: 'Citation exacte copiée MOT POUR MOT depuis le texte fourni, une seule phrase, 200 caractères maximum. C\'est la preuve que le projet existe : si tu ne peux pas citer, ne retiens pas le projet.' },
  confidence: { type: 'string', enum: ['haute', 'moyenne', 'basse'] },
};
export const CHAMPS_PROJET_REQUIS = Object.keys(CHAMPS_PROJET);

/* En dessous de ce nombre de projets situes, la carte est COURTE. Ce seuil ne
   commande PLUS l'arret de la generation : il commande seulement ce que
   l'ecran annonce au visiteur. Une carte d'un seul projet reste une carte de
   sa commune, ce qui vaut infiniment mieux qu'un ecran de texte. */
export const CARTE_COURTE = 3;

/* Une commune dont le web ne parle pas n'est pas un echec de la demonstration,
   c'est le constat qui justifie la carte. Le texte ne dit donc jamais que la
   commune manque de projets, mais que les SOURCES PUBLIQUES n'en documentent
   pas, puis il enchaine sur ce que ses propres documents permettraient. Le
   nom est celui que le visiteur a choisi : « de Le Havre » serait sous ses
   yeux, d'ou deLaCommune. */
export function messageSansProjet(nom) {
  return `Les sources publiques ne documentent aujourd’hui aucun projet ${deLaCommune(nom).join('')}. `
    + 'Beaucoup de communes se trouvent dans cette situation, et c’est précisément ce qu’une carte vient corriger. '
    + 'Vos documents internes nous suffisent pour la construire en quelques jours.';
}

/* Annonce faite AVANT l'arrivee, pour que le visiteur ne decouvre pas la
   brievete de sa carte a l'ecran de fin. Le nombre annonce ici est definitif :
   il est calcule apres le geocodage, seule etape qui peut encore reduire la
   liste. Annoncer plus tot exposerait a se contredire d'un ecran a l'autre. */
export function messageCarteCourte(nom, n) {
  const trouve = n > 1 ? `que ${n} projets documentés` : 'qu’un seul projet documenté';
  return `Nous n’avons trouvé ${trouve} dans les sources publiques ${deLaCommune(nom).join('')}. `
    + `Nous construisons la carte avec ${n > 1 ? 'ces projets' : 'ce projet'}, `
    + 'et vos propres documents nous permettront de la compléter.';
}
/* BUDGET DE MATIERE, le vrai curseur du mode salon. Mesure sur la trace
   exhaustive de Vannes : les projets arrivent jusqu'a la derniere page et les
   pistes froides produisent presque autant que les chaudes (24 % contre 28 %),
   donc ni un tri plus dur ni un arret au rendement ne tiennent - le premier
   perd de vrais projets, le second perd 56 % des projets ou n'economise rien.
   S'arreter quand ON A ASSEZ DE MATIERE, en revanche, coupe tot sur les villes
   riches (Bordeaux : 60 projets reperes des la 80e page sur 266) et jamais sur
   les communes pauvres. ACTIF PAR DEFAUT a cent projets, calibre pour une carte
   finale de quarante a cinquante fiches une fois la fusion et le geocodage
   passes ; zero = illimite, le mode exhaustif. */
export const EXPLO_BRUTS_MAX = process.env.DEMO_BRUTS_MAX !== undefined
  ? Number(process.env.DEMO_BRUTS_MAX)
  : 100;

/* Durée de travail d'une tranche (exploration, localisation, illustrations,
   rédaction) : passé ce budget, aucune nouvelle étape ne commence et la
   phase rend la main jusqu'à l'invocation suivante. */
export const PHASE_BUDGET_MS = 22000;

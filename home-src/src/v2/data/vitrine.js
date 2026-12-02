import { UGAP_FICHE_URL } from '@/data/siteUrls.js'
import { bfm, lyonDemain, gazette } from './press.js'

/* Ce que la vitrine ajoute aux modules (data/modules.js reste la source des
 * textes) : les captures prises sur téléphone, les fonctions en quelques mots,
 * et les preuves qui font qu'une collectivité nous fait confiance.
 *
 * Les captures mobiles ont été prises le 2 décembre 2026 sur les espaces de
 * démonstration (Métropole de Lyon, Ville de Lyon), en iPhone 15 Pro émulé.
 * Chaque fonction citée ici est décrite dans data/modules.js. */

export const mobiles = {
  carte: {
    src: 'img/mobile/carte-categorie.webp',
    alt: "L'espace de démonstration de la Métropole de Lyon sur téléphone, catégorie urbanisme ouverte : les projets en cartes illustrées, dont Gratte-Ciel centre-ville.",
  },
  fiche: {
    src: 'img/mobile/fiche.webp',
    alt: "La fiche du projet Gratte-Ciel centre-ville sur téléphone : la vue en relief de son emprise, puis la photo du projet.",
  },
  travaux: {
    src: 'img/mobile/travaux-chronologie.webp',
    alt: "La chronologie des travaux de l'espace de démonstration de la Métropole de Lyon sur téléphone : 838 chantiers en cours le 3 décembre 2026, et la frise de mars 2019 à 2034.",
  },
  participer: {
    src: 'img/mobile/participer.webp',
    alt: "L'espace de démonstration de la Ville de Lyon sur téléphone, panneau Participer ouvert : Signaler un problème ou une idée, et Explorer les signalements et leur avancement.",
  },
}

// Les fonctions de chaque module, en quelques mots : le bandeau qui défile
// montre l'étendue de la suite, pas une fonction de plus que ce qui existe.
export const fonctions = {
  carte: [
    'Une fiche publique par projet', 'Référencée sur les moteurs', 'Photos aériennes de 1960 et 1980',
    'Bâtiments en relief', 'Mode sombre', 'Recherche dans la Base Adresse Nationale',
    'Documents PDF lisibles en ligne', 'Vos logos et votre couleur', 'Assistant de rédaction',
  ],
  travaux: [
    'Chronologie des chantiers', "L'emprise réelle de chaque chantier", 'Filtres nature, commune et état',
    'Avancement en jours', 'Flux GeoJSON branché', 'Saisie par vos agents',
  ],
  chantiers: [
    'Dépôt en ligne par les entreprises', 'Un fil daté par dossier', 'Arrêtés rédigés au modèle Cerfa',
    "Plan de l'emprise", 'Carte des chantiers autorisés', "Générateur d'arrêté sans compte",
  ],
  participer: [
    'Signalement sans compte', 'Formulaire géolocalisé', 'Carte des signalements publiés',
    'Frise du traitement', 'File à quatre onglets', 'Vos textes, vos catégories',
  ],
  diagnostic: [
    'Une question en langage courant', 'Sources citées une à une', 'Chiffres calculés, pas devinés',
    'Accidents corporels du fichier national', 'Baromètre vélo de la FUB', 'Aménagements cyclables OpenStreetMap',
  ],
}

/* L'assistant de diagnostic terrain, sur l'espace d'essai de Grenoble-Alpes-
 * Métropole (agente fictive « Camille Martin »). Les nombres ci-dessous se
 * lisent tels quels sur les captures. */
export const assistant = {
  question: 'Que disent les cyclistes sur le cours Jean Jaurès entre la gare et Alsace-Lorraine ?',
  captures: {
    reponse: {
      src: 'img/assistant/reponse.webp', largeur: 1800, hauteur: 1125,
      alt: "La réponse de l'assistant sur le cours Jean Jaurès à Grenoble : une carte de la zone étudiée avec les aménagements cyclables, les accidents et les remarques, puis le texte de la réponse.",
    },
    sources: {
      src: 'img/assistant/sources.webp', largeur: 1800, hauteur: 1125,
      alt: "La carte agrandie à côté des sept sources citées : remontées de terrain et réponses du Baromètre vélo 2025, chacune située sur la carte.",
    },
    graphique: {
      src: 'img/assistant/graphique.webp', largeur: 1800, hauteur: 1125,
      alt: "Les accidents impliquant un vélo à Grenoble de 2020 à 2024, en barres par gravité : 11, 14, 14, 13 puis 21.",
    },
  },
  chiffres: [
    { valeur: 10.5, decimales: 1, unite: 's', libelle: 'pour chercher dans les données du territoire' },
    { valeur: 7, decimales: 0, unite: '', libelle: 'sources citées, chacune placée sur la carte' },
    { valeur: 56.5, decimales: 1, unite: '', libelle: 'remarques par kilomètre sur la rue, contre 20,2 en moyenne à Grenoble' },
  ],
}

/* Les preuves, dans l'ordre où un acheteur public les cherche : peut-il
 * acheter simplement, qui en a parlé, à qui a-t-il affaire. */
export const preuves = [
  {
    cle: 'ugap',
    logo: 'img/partners/ugap-editeur-reference.png', logoAlt: 'Éditeur référencé UGAP-SCC', hauteurLogo: 'h-9',
    titre: "Référencé à l'UGAP",
    texte: "Au catalogue multi-éditeurs de la centrale d'achat public de l'État : vous commandez sans lancer de consultation.",
    url: UGAP_FICHE_URL,
  },
  {
    cle: 'gazette',
    logo: gazette.logo, logoAlt: gazette.logoAlt, hauteurLogo: 'h-7',
    titre: 'Cité par La Gazette des communes',
    texte: `Dans son webinaire « ${gazette.titre} », le ${gazette.date}.`,
    url: gazette.url,
  },
  {
    cle: 'bfm',
    logo: bfm.logo, logoAlt: bfm.logoAlt, hauteurLogo: 'h-8',
    titre: 'Un reportage sur BFM Lyon',
    texte: `Diffusé le ${bfm.date}, sur la carte des travaux et des projets de la Métropole de Lyon.`,
    url: bfm.url,
  },
  {
    cle: 'lyon-demain',
    logo: lyonDemain.logo, logoAlt: lyonDemain.logoAlt, hauteurLogo: 'h-7',
    titre: 'Invités de Lyon Demain',
    texte: `Dans « ${lyonDemain.audio.emission} », le ${lyonDemain.audio.date}, puis dans un article.`,
    url: lyonDemain.url,
  },
]

// Ce qu'une collectivité vérifie avant de signer : chaque phrase se retrouve
// sur la page À propos et dans le produit.
export const garanties = [
  { titre: "Données hébergées dans l'Union européenne", texte: "Nous signons le contrat de sous-traitance de l'article 28 du RGPD. Rien n'est revendu ni utilisé pour de la publicité." },
  { titre: 'Vos données repartent avec vous', texte: "Les couches publiées sont servies en GeoJSON et les signalements s'exportent en CSV, des formats que votre SIG relit sans nous." },
  { titre: 'Un code que votre DSI peut lire', texte: 'Le dépôt est public : on vérifie comment les données sont traitées avant de signer.' },
  { titre: 'Un éditeur français, société à mission', texte: 'VAZY, à Villeurbanne. Une demande est traitée par ceux qui écrivent le logiciel.' },
]

export const questions = [
  {
    question: 'Peut-on commander Open Projets sans lancer de consultation ?',
    reponse: "Oui. Open Projets est au catalogue multi-éditeurs de l'UGAP, la centrale d'achat public de l'État : quel que soit le montant, une commande qui passe par elle vaut publicité et mise en concurrence. Sous 60 000 € HT sur toute la durée, mise en service comprise, votre collectivité peut aussi commander directement, en retenant une offre pertinente.",
  },
  {
    question: 'Faut-il prendre les cinq modules ?',
    reponse: "Non. Chaque module s'active séparément, et vous en ajoutez un plus tard sans rien refaire : il rejoint la même carte que les autres.",
  },
  {
    question: 'Vos habitants doivent-ils créer un compte ?',
    reponse: "Non. La carte des projets, les travaux et les signalements publiés se consultent sans compte ni application. Pour signaler un problème, l'habitant place un point, choisit une catégorie et laisse son adresse e-mail.",
  },
  {
    question: 'Combien coûte Open Projets ?',
    reponse: "Le prix suit la population de votre collectivité, les modules que vous activez et la durée d'engagement. La page Tarification donne une estimation hors taxes en trois réglages, que vous pouvez imprimer pour votre budget.",
  },
  {
    question: "Que récupère-t-on si l'on arrête ?",
    reponse: "Tout ce que vous avez publié. Vos projets et vos chantiers sont servis en GeoJSON à une adresse stable, les signalements s'exportent en CSV. C'est la réversibilité qu'un marché public doit vous garantir, et elle est dans le produit.",
  },
  {
    question: "Que fait l'intelligence artificielle, et que ne fait-elle pas ?",
    reponse: "Elle sert à deux endroits. L'assistant de rédaction aide vos agents à écrire la fiche d'un projet, qu'ils relisent avant de la publier. L'assistant de diagnostic terrain répond à une question sur un lieu en cherchant dans les données du territoire, et cite chaque source. Les chiffres, comme le nombre d'accidents ou la longueur des aménagements, sont comptés sur les données et non estimés par l'IA, et l'assistant ne recommande aucun aménagement.",
  },
]

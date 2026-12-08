import { UGAP_FICHE_URL } from '@/data/siteUrls.js'
import { bfm, lyonDemain, gazette } from './press.js'

/* Ce que la vitrine ajoute aux modules (data/modules.js reste la source des
 * textes) : les captures prises sur téléphone, les fonctions en quelques mots,
 * et les preuves qui font qu'une collectivité nous fait confiance.
 *
 * Les captures mobiles ont été prises dans la nuit du 5 au 6 décembre 2026 sur
 * l'espace de démonstration de la Métropole de Lyon, cartes sur Mapbox, en
 * iPhone 15 Pro émulé : 393 x 804 points, l'écran que dessine IphoneMockup
 * sous sa barre d'état.
 * Chaque fonction citée ici est décrite dans data/modules.js. */

export const mobiles = {
  carte: {
    src: 'img/mobile/carte-categorie.webp',
    alt: "L'espace de démonstration de la Métropole de Lyon sur téléphone, catégorie Urbanisme choisie : ses 26 projets dessinés sur la carte de Lyon et Villeurbanne, puis en vignettes sous la carte.",
  },
  fiche: {
    src: 'img/mobile/fiche.webp',
    alt: "La fiche du projet Lyon Confluence phase 2 sur téléphone : sa catégorie, son titre et son résumé, puis sa photo, une vue aérienne de la presqu'île.",
  },
  travaux: {
    src: 'img/mobile/travaux-carte.webp',
    alt: "Les chantiers de l'espace de démonstration de la Métropole de Lyon sur téléphone : 737 ouverts ce jour-là, dessinés en orange sur le centre de Lyon, et la frise qui fait défiler les mois.",
  },
  participer: {
    src: 'img/mobile/participer-explorer.webp',
    alt: "Les signalements de l'espace de démonstration de la Métropole de Lyon sur téléphone : 398 publiés, regroupés sur la carte du centre de Lyon, le bouton Signaler un problème et les catégories, dont Embouteillages.",
  },
}

/* Les preuves, dans l'ordre où un acheteur public les cherche : peut-il
 * acheter simplement, qui en a parlé, à qui a-t-il affaire. */
export const preuves = [
  {
    cle: 'ugap',
    logo: 'img/partners/ugap-editeur-reference.png', logoAlt: 'Éditeur référencé UGAP-SCC', hauteurLogo: 'h-9',
    titre: "Référencé à l'UGAP",
    texte: "Votre collectivité commande sans appel d'offres.",
    url: UGAP_FICHE_URL,
  },
  {
    cle: 'gazette',
    logo: gazette.logo, logoAlt: gazette.logoAlt, hauteurLogo: 'h-7',
    titre: 'Cité par La Gazette des communes',
    texte: `Dans son webinaire du ${gazette.date}.`,
    url: gazette.url,
  },
  {
    cle: 'bfm',
    logo: bfm.logo, logoAlt: bfm.logoAlt, hauteurLogo: 'h-8',
    titre: 'Un reportage sur BFM Lyon',
    texte: `Diffusé le ${bfm.date}.`,
    url: bfm.url,
  },
  {
    cle: 'lyon-demain',
    logo: lyonDemain.logo, logoAlt: lyonDemain.logoAlt, hauteurLogo: 'h-7',
    titre: 'Invités de Lyon Demain',
    texte: `À la radio le ${lyonDemain.audio.date}, puis dans un article.`,
    url: lyonDemain.url,
  },
]

/* Les collectivités qui ont accepté d'être citées comme partenaires. Chaque
 * logo est celui que la collectivité publie sur son propre site ; sa hauteur
 * équilibre les trois à l'œil, un logo en longueur se pose plus bas. */
export const partenaires = [
  { cle: 'annemasse-agglo', nom: 'Annemasse Agglo', logo: 'img/partners/annemasse-agglo.png', largeur: 676, hauteur: 82, hauteurLogo: 'h-6 sm:h-7' },
  { cle: 'ville-la-grand', nom: 'Ville-la-Grand', logo: 'img/partners/ville-la-grand.png', largeur: 881, hauteur: 255, hauteurLogo: 'h-10 sm:h-11' },
  { cle: 'pays-de-l-ozon', nom: "Communauté de communes du Pays de l’Ozon", logo: 'img/partners/pays-de-l-ozon.png', largeur: 263, hauteur: 99, hauteurLogo: 'h-11 sm:h-12' },
]

// Ce qu'une collectivité vérifie avant de signer : chaque phrase se retrouve
// sur la page À propos et dans le produit.
export const garanties = [
  { titre: "Données hébergées dans l'Union européenne", texte: "Nous signons le contrat RGPD, et rien n'est revendu." },
  { titre: 'Vos données repartent avec vous', texte: 'Vos projets sortent en GeoJSON et vos signalements en CSV.' },
  { titre: 'Un code que votre DSI peut lire', texte: 'Le code source est public et se vérifie avant de signer.' },
  { titre: 'Un éditeur français, société à mission', texte: 'VAZY, à Villeurbanne. Ceux qui vous répondent écrivent le logiciel.' },
]

export const questions = [
  {
    question: 'Peut-on commander Open Projets sans lancer de consultation ?',
    reponse: "Oui. Open Projets est au catalogue multi-éditeurs de l'UGAP, la centrale d'achat public de l'État : quel que soit le montant, une commande qui passe par elle vaut publicité et mise en concurrence. Sous 60 000 € HT sur toute la durée, mise en service comprise, votre collectivité peut aussi commander directement, en retenant une offre pertinente.",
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

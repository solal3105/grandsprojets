/* Le modèle de prix, à part de la page qui l'affiche.
 *
 * Tout ce qui est un chiffre de politique tarifaire est ici, en tête, et
 * nulle part ailleurs : la page ne fait que lire `estimer()`. Les règles :
 *
 *  1. Le prix d'un module suit la population en PUISSANCE 0,5 : une commune
 *     dix fois plus peuplée paie un peu plus de trois fois plus. C'est la
 *     forme des grilles publiées par le marché (étude de marché conservée
 *     hors dépôt, septembre 2026) ; une droite logarithmique, essayée
 *     d'abord, était quatre à six fois trop chère pour les villages et très
 *     en dessous du marché pour les grandes villes. Une seule ancre fixe
 *     toute la courbe : le prix d'une unité de poids pour 12 000 habitants.
 *  2. Chaque module a un POIDS : son prix est l'unité fois son poids. Le
 *     module chantiers fait exception : il a sa propre grille, par espace de
 *     travail, au kilomètre de route et à l'arrêté (tarification-chantiers.mjs).
 *     La page en calcule le prix mensuel et le passe à `estimer()`, qui lui
 *     applique les mêmes remises et la même mise en service qu'aux autres.
 *  3. Prendre plusieurs modules fait baisser LE PLUS CHER d'entre eux :
 *     10 % par module ajouté (2 modules : -10 % sur le plus cher, 3 : -20 %,
 *     4 : -30 %, 5 : -40 %).
 *  4. L'engagement fait baisser l'abonnement entier, chaque année : 2 ans
 *     -10 %, 3 ans -15 %, 4 ans -20 % (le marché offre trois mois pour deux
 *     ans et six mois pour trois ans).
 *  5. La mise en service coûte six mois d'abonnement, tel qu'il sort après
 *     toutes les remises, une seule fois. Elle n'est offerte à aucune commune
 *     (le seuil `offerteSous` est à zéro ; un seuil d'habitants la rendrait
 *     gratuite en dessous).
 *
 * Les chiffres en vigueur sont ceux validés par l'équipe commerciale le
 * 9 septembre 2026 avec le classeur de `docs/tarification/` : quand ils
 * changent, on met aussi à jour le bloc « site aujourd'hui » du générateur
 * de ce classeur et le test `tests/unauth.tarification.spec.js`.
 *
 * Tous les montants sont hors taxes. */

import { nombre } from '../../../admin-src/src/lib/nombres.js'

/* La courbe : prix mensuel HT d'une unité de poids à l'ancre, et l'exposant
 * qui dit à quelle vitesse il monte avec la population. Ce sont LES deux
 * chiffres à régler pour déplacer toute la grille. */
export const ANCRE = { population: 12000, prix: 200 }
export const EXPOSANT = 0.5

/* La population que la page laisse choisir. En dessous de 500 habitants le
 * curseur n'a plus de sens, au-dessus de 2,5 millions il n'y a plus de
 * commune française. */
export const POPULATION = { min: 500, max: 2500000, defaut: 12000 }

/* Le poids de chaque module, par clé de data/modules.js. Un module absent
 * d'ici n'a pas de prix et n'apparaît pas sur la page. Le signalement
 * (`participer`) est passé de 2 à 1 le 10 novembre 2026 : son prix est divisé
 * par deux et rejoint celui de la carte. */
export const POIDS = {
  carte: 1,
  travaux: 0.6,
  participer: 1,
  diagnostic: 0.8,
}

/* Les modules qui ont un prix : ceux de la courbe, et chantiers, chiffré à part */
export const estTarife = (cle) => POIDS[cle] != null || cle === 'chantiers'

/* La mise en service : six mois d'abonnement. `offerteSous` à 0 : jamais
 * offerte ; un nombre d'habitants l'offrirait aux communes en dessous. */
export const MISE_EN_SERVICE = { mois: 6, offerteSous: 0 }

/* Remise sur le module le plus cher : ce taux par module ajouté au premier */
export const REMISE_PAR_MODULE_AJOUTE = 0.10

/* Les durées d'engagement proposées, et la remise annuelle de chacune */
export const ENGAGEMENTS = [
  { annees: 1, remise: 0 },
  { annees: 2, remise: 0.10 },
  { annees: 3, remise: 0.15 },
  { annees: 4, remise: 0.20 },
]

/* Les seuils de la commande publique, tels qu'ils s'appliquent aux
 * collectivités pour un achat de services (vérifiés en septembre 2026) :
 *
 *  - la valeur du besoin s'apprécie sur le montant TOTAL hors taxes du marché,
 *    sur toute sa durée, options et reconductions comprises (R2121-1), et
 *    l'acheteur y agrège les services homogènes de l'année (R2121-6) ; un
 *    marché de plus de 48 mois ou sans terme compte pour 48 mois (R2121-7) ;
 *  - sous 60 000 € HT (depuis le 1er avril 2026, décret 2025-1386, R2122-8),
 *    l'acheteur commande sans publicité ni mise en concurrence préalables,
 *    mais doit retenir une offre pertinente, faire bon usage des deniers
 *    publics et ne pas contracter systématiquement avec le même fournisseur ;
 *  - de 60 000 à 90 000 € HT, procédure adaptée : mise en concurrence, avec
 *    une publicité librement adaptée (R2131-12, 1°) ;
 *  - à partir de 90 000 € HT, l'avis de marché paraît au BOAMP ou dans un
 *    journal d'annonces légales (R2131-12, 2°) ;
 *  - à partir de 216 000 € HT (seuil européen 2026-2027 pour les
 *    collectivités), procédure formalisée : appel d'offres publié au JOUE.
 *
 * Un contrat écrit est de toute façon obligatoire dès 25 000 € HT (R2112-1),
 * et un accord-cadre ne dépasse pas quatre ans (L2125-1) : c'est pourquoi la
 * page s'arrête à quatre ans d'engagement. */
export const SOUS_LES_SEUILS = "Sous 60 000 € HT sur toute la durée, mise en service comprise, votre collectivité peut commander sans publicité ni mise en concurrence préalables. Elle doit seulement retenir une offre pertinente, faire bon usage des deniers publics et ne pas contracter systématiquement avec le même fournisseur."

/* Le texte de chaque seuil est celui qu'on lit quand le total le DÉPASSE */
export const SEUILS = [
  {
    montant: 60000,
    nom: 'Procédure adaptée',
    court: '60 000 €',
    texte: "Au-delà de 60 000 € HT sur toute la durée, votre collectivité passe une procédure adaptée : elle met en concurrence et choisit elle-même la publicité qui convient à ce montant.",
  },
  {
    montant: 90000,
    nom: 'Publicité obligatoire',
    court: '90 000 €',
    texte: "À partir de 90 000 € HT sur toute la durée, l'avis de marché doit paraître au BOAMP ou dans un journal d'annonces légales, toujours en procédure adaptée.",
  },
  {
    montant: 216000,
    nom: 'Procédure formalisée',
    court: '216 000 €',
    texte: "À partir de 216 000 € HT sur toute la durée, seuil européen 2026-2027, le marché passe en procédure formalisée : un appel d'offres, publié au Journal officiel de l'Union européenne.",
  },
]

/* Des communes types, pour choisir en un geste plutôt qu'au curseur */
export const REPERES = [
  { nom: 'Village', population: 800 },
  { nom: 'Bourg', population: 3000 },
  { nom: 'Petite ville', population: 12000 },
  { nom: 'Ville moyenne', population: 50000 },
  { nom: 'Grande ville', population: 150000 },
  { nom: 'Métropole', population: 500000 },
]

/* Le curseur de la page va de 0 à 1 et parcourt la population en
 * logarithme : la moitié du curseur est à la moyenne géométrique des bornes,
 * pas à 1,25 million. */
const LOG_MIN = Math.log(POPULATION.min)
const LOG_MAX = Math.log(POPULATION.max)

export function curseurVersPopulation(t) {
  const x = Math.min(1, Math.max(0, Number(t) || 0))
  return Math.round(Math.exp(LOG_MIN + (LOG_MAX - LOG_MIN) * x))
}

export function populationVersCurseur(population) {
  const p = borner(population)
  return (Math.log(p) - LOG_MIN) / (LOG_MAX - LOG_MIN)
}

export function borner(population) {
  const p = Math.round(Number(population) || POPULATION.defaut)
  return Math.min(POPULATION.max, Math.max(POPULATION.min, p))
}

/* Le prix mensuel HT d'une unité de poids pour cette population : la courbe
 * en puissance qui passe par l'ancre. */
export function prixUnitaire(population) {
  const p = borner(population)
  return ANCRE.prix * (p / ANCRE.population) ** EXPOSANT
}

/* Le poids d'un module : celui de la table */
export function poidsDe(cle) {
  return POIDS[cle] ?? null
}

export function remiseEngagement(annees) {
  return ENGAGEMENTS.find((e) => e.annees === Number(annees))?.remise ?? 0
}

/* L'estimation complète. `modules` : les clés retenues. `prix` : les prix
 * mensuels déjà calculés ailleurs, aujourd'hui celui de chantiers ; un module
 * chantiers sans prix est laissé de côté, la page ne le compte qu'une fois
 * son territoire décrit. Tous les montants rendus sont mensuels HT, sauf ceux
 * qui portent « annuel », « setup » et « total » dans leur nom. Rien n'est
 * arrondi ici : la page arrondit à l'affichage, pour que les lignes
 * s'additionnent encore. */
export function estimer({ population, modules, annees, prix = {} }) {
  const unite = prixUnitaire(population)
  const lignes = (modules || []).flatMap((cle) => {
    if (POIDS[cle] != null) return [{ cle, poids: POIDS[cle], prix: unite * POIDS[cle] }]
    if (cle === 'chantiers' && Number(prix.chantiers) >= 0 && prix.chantiers != null) return [{ cle, poids: null, prix: Number(prix.chantiers) }]
    return []
  })
  const brut = lignes.reduce((s, l) => s + l.prix, 0)

  // Le plus cher des modules retenus porte la remise multi-modules
  const plusCher = lignes.reduce((max, l) => (max && max.prix >= l.prix ? max : l), null)
  const tauxModules = Math.min(0.9, Math.max(0, lignes.length - 1) * REMISE_PAR_MODULE_AJOUTE)
  const remiseModules = plusCher ? plusCher.prix * tauxModules : 0
  const apresModules = brut - remiseModules

  const tauxEngagement = remiseEngagement(annees)
  const remiseEngagementMontant = apresModules * tauxEngagement
  const mensuel = apresModules - remiseEngagementMontant
  const annuel = mensuel * 12
  const setupOfferte = borner(population) < MISE_EN_SERVICE.offerteSous
  const setup = setupOfferte ? 0 : mensuel * MISE_EN_SERVICE.mois
  const duree = Number(annees) || 1
  const total = setup + annuel * duree

  return {
    population: borner(population),
    unite,
    lignes,
    brut,
    remiseModules: { taux: tauxModules, montant: remiseModules, module: plusCher?.cle || null },
    remiseEngagement: { taux: tauxEngagement, montant: remiseEngagementMontant },
    mensuel,
    annuel,
    setup,
    setupOfferte,
    annees: duree,
    total,
    // Le premier seuil que le total dépasse, du plus haut au plus bas
    seuilDepasse: [...SEUILS].reverse().find((s) => total >= s.montant) || null,
  }
}

export function euros(montant) {
  return `${nombre(montant)} €`
}

export function pourcent(taux) {
  return `${Math.round((Number(taux) || 0) * 100)} %`
}

/* Une estimation est établie un jour et vaut soixante jours. Les jours
 * s'écrivent comme un champ de date (« 2026-12-23 ») : c'est ainsi que le
 * lien du document les porte, pour qu'il dise la même chose à chaque
 * ouverture. */
const VALIDITE_JOURS = 60
const deuxChiffres = (n) => String(n).padStart(2, '0')

/** Le jour d'une date, à l'heure du lieu ; aujourd'hui par défaut */
export const jourDe = (date = new Date()) => `${date.getFullYear()}-${deuxChiffres(date.getMonth() + 1)}-${deuxChiffres(date.getDate())}`

/** Le dernier jour de validité d'une estimation établie tel jour */
export function finDeValidite(etablie) {
  // Lu à midi : aucun fuseau ne fait glisser le jour à la veille
  const d = new Date(`${etablie}T12:00:00`)
  d.setDate(d.getDate() + VALIDITE_JOURS)
  return jourDe(d)
}


/* Le prix dans une réponse à un appel d'offres (page /tarification/appel-offres).
 *
 * Un candidat (entreprise de travaux, maîtrise d'œuvre, bureau d'études)
 * propose Open Projets dans son offre. On ne connaît pas sa collectivité,
 * mais on connaît le montant estimé du marché : il remplace le nombre
 * d'habitants, et tout le reste de la grille s'applique tel quel (poids des
 * modules, remise multi-modules, remise sur la durée, mise en service).
 *
 * Le montant est converti en habitants à raison de 12 000 habitants pour un
 * million d'euros HT : un marché d'un million coûte ce que coûte une petite
 * ville. C'est le seul chiffre à régler pour déplacer cette grille. Chantiers
 * n'y figure pas : il est payé par le gestionnaire des routes, et l'entreprise
 * y dépose gratuitement. */
export const HABITANTS_PAR_EURO = 12000 / 1000000

/* Les montants que la page laisse choisir : ceux qui tombent dans les bornes
 * de population de la grille */
export const MARCHE = {
  min: Math.ceil(POPULATION.min / HABITANTS_PAR_EURO / 1000) * 1000,
  max: Math.floor(POPULATION.max / HABITANTS_PAR_EURO / 1000000) * 1000000,
  defaut: 1000000,
}

export function bornerMarche(montant) {
  const m = Math.round(Number(montant) || MARCHE.defaut)
  return Math.min(MARCHE.max, Math.max(MARCHE.min, m))
}

export function populationEquivalente(montant) {
  return borner(bornerMarche(montant) * HABITANTS_PAR_EURO)
}

const LOG_MARCHE_MIN = Math.log(MARCHE.min)
const LOG_MARCHE_MAX = Math.log(MARCHE.max)

export function curseurVersMarche(t) {
  const x = Math.min(1, Math.max(0, Number(t) || 0))
  const brut = Math.exp(LOG_MARCHE_MIN + (LOG_MARCHE_MAX - LOG_MARCHE_MIN) * x)
  // Arrondi à deux chiffres significatifs : 1 200 000, pas 1 187 342
  const pas = 10 ** Math.max(3, Math.floor(Math.log10(brut)) - 1)
  return bornerMarche(Math.round(brut / pas) * pas)
}

export function marcheVersCurseur(montant) {
  return (Math.log(bornerMarche(montant)) - LOG_MARCHE_MIN) / (LOG_MARCHE_MAX - LOG_MARCHE_MIN)
}

/* La formation dans une offre : une journée comprise, chaque journée en plus
 * facturée au prix de journée. Elle s'ajoute au total, hors des remises : c'est
 * du temps passé, pas de l'abonnement. */
export const FORMATION = { comprises: 1, prixJour: 800, max: 30 }

export function bornerJours(jours) {
  const j = Math.round(Number(jours) || 0)
  return Math.min(FORMATION.max, Math.max(0, j))
}

/* L'estimation d'une offre : la même que celle d'une collectivité, à la
 * population équivalente au montant. `annees` : la durée du marché,
 * `joursFormation` : les journées de formation en plus de celle comprise. */
export function estimerMarche({ montant, modules, annees, joursFormation = 0 }) {
  const retenus = (modules || []).filter((cle) => POIDS[cle] != null)
  const base = estimer({ population: populationEquivalente(montant), modules: retenus, annees })
  const jours = bornerJours(joursFormation)
  const formation = { jours, montant: jours * FORMATION.prixJour }
  return {
    ...base,
    montant: bornerMarche(montant),
    formation,
    total: base.total + formation.montant,
  }
}

/* Ce que l'écran dit de la génération : ses cinq étapes, l'avancement de
 * chaque étape du serveur, les mots des issues. Aucun texte d'issue n'est
 * écrit dans les composants : ils lisent ces tables. */

import { deLaCommune } from '@admin/texte.js'

/* Les cinq étapes montrées. Chaque étape interne du serveur appartient à
 * l'une d'elles ; `exists` n'en a pas : à une reprise, elle précède un retour
 * à une phase antérieure, et l'avancement ne recule jamais. */
export const ETAPES = ['Sources', 'Analyse', 'Localisation', 'Illustrations', 'Espace']
export const ETAPE_DE = {
  resolve: 0, mairie: 0, news: 0, boamp: 0,
  ai1: 1, ai2: 1,
  geo: 2,
  media: 3, articles: 3,
  create: 4, covers: 4, publish: 4,
}

// La part de la génération faite à la fin de chaque étape du serveur, en %
export const AVANCEMENT = {
  resolve: 6, mairie: 18, news: 34, boamp: 40, ai1: 54, ai2: 66,
  geo: 76, media: 84, articles: 90, exists: 20, create: 93, covers: 95, publish: 98,
}

// D'où vient l'illustration d'une fiche. La vue aérienne se revendique :
// montrer le lieu exact du chantier est un argument devant un élu.
export const ORIGINE_ILLUSTRATION = {
  photo: 'photo trouvée',
  aerien: 'vue aérienne du lieu exact',
}

// Un titre en trois morceaux, le nom de la commune à part pour être coloré : « Le recensement du Mans… »
function avecLaCommune(debut, nom, fin) {
  const [de, commune] = deLaCommune(nom)
  return [`${debut} ${de}`, commune, fin]
}

/* Les issues qui n'ouvrent aucun espace. Elles partagent le même écran, la
 * même demande d'adresse et la même sortie, sans rien emprunter à l'erreur :
 * le visiteur vient d'attendre trois minutes devant sa commune.
 *
 * Elles ne promettent aucune suite : l'adresse laissée est enregistrée avec
 * la commune (demo_leads), mais aucun message ne part sans carte à montrer,
 * ni au visiteur ni à l'équipe, et la relance l'écarte (demo-relance.mjs). */
const ADRESSE_SANS_CARTE = 'Votre adresse e-mail, pour que nous puissions vous écrire'

export const CONSTATS = {
  'sans-projet': {
    embleme: 'loupe',
    titre: (nom) => avecLaCommune('Les projets', nom, ' ne sont pas encore documentés en ligne'),
    adresse: ADRESSE_SANS_CARTE,
    relance: 'Refaire le recensement',
    // Le texte vient du serveur : il nomme la commune et enchaîne sur l'offre
    detail: null,
  },
  quota: {
    embleme: 'demain',
    titre: (nom) => avecLaCommune('Le recensement', nom, ' attendra demain'),
    adresse: ADRESSE_SANS_CARTE,
    relance: 'Refaire le recensement',
    detail: 'Nous avons atteint notre nombre de générations pour aujourd’hui. Revenez demain pour lancer la carte de votre commune.',
  },
  technique: {
    embleme: 'reprise',
    titre: (nom) => avecLaCommune('Le recensement', nom, ' s’est interrompu'),
    adresse: ADRESSE_SANS_CARTE,
    relance: 'Réessayer cette commune',
    detail: 'Notre machine n’a pas pu terminer la carte, et nous préférons ne rien vous montrer plutôt qu’un travail à moitié fait. Vous pouvez la relancer dès maintenant.',
  },
}

export const constatDe = (motif) => CONSTATS[motif] || CONSTATS.technique

/** « 2 min 05 s » ou « 48 s ». */
export function duree(secondes) {
  const s = Math.max(0, Math.round(secondes))
  return s >= 60 ? `${Math.floor(s / 60)} min ${String(s % 60).padStart(2, '0')} s` : `${s} s`
}

/* Ce que dit l'écran de fin d'une carte publiée. Sur une carte courte, le
 * compte rendu de performance sonnerait comme un aveu : on dit ce que le web
 * public documente, puis ce que les documents de la commune y ajouteraient. */
export function detailDeFin(fin, secondes) {
  if (fin.existing) return 'Cette carte avait déjà été construite : la voici.'
  const n = fin.projectsCount || 0
  if (!fin.courte) return `${n} projets recensés, vérifiés et publiés en ${duree(secondes)}.`
  const trouve = n > 1 ? `${n} projets documentés` : 'un seul projet documenté'
  return `Nous avons trouvé ${trouve} dans les sources publiques de votre commune. Vous en menez certainement davantage : vos délibérations, votre PLU et vos marchés en cours nous permettront de les ajouter à cette carte en quelques jours.`
}

/* Les chiffres de l'écran de fin, dans l'ordre du recensement */
export const STATISTIQUES = [
  { cle: 'sources', libelle: 'sources publiques lues' },
  { cle: 'verified', libelle: 'projets vérifiés' },
  { cle: 'precise', libelle: 'emplacements réels' },
  { cle: 'illustrated', libelle: 'fiches illustrées' },
]

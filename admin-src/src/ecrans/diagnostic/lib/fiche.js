/**
 * La fiche d'un objet de la carte, ouverte d'un clic : sa couche, son nom,
 * le détail que donne le moteur et ses champs lisibles, nommés comme le
 * territoire les nomme. Les champs de fabrication (référence, couche, rang,
 * couleur) restent cachés. Fonctions pures.
 */
import { jourEnClair } from '@/lib/dates.js'
import { nombre } from '@/lib/nombres.js'
import { enMinutes } from './trajets.js'

const CACHES = new Set(['ref', 'layer', 'cite', 'text', 'nom', 'name', 'etiquette', 'couleur', 'color', 'precision_localisation', 'rang', 'muet', 'id', 'zone', 't', 'o', 'w', 'n', 'focus'])
// Une position approchée se dit, pour ne pas prendre le point pour un lieu exact.
const APPROCHEE = {
  rue: 'Position approchée : seule la rue de l\'adresse est connue.',
  'lieu-dit': 'Position approchée : seul le lieu-dit est connu.',
  commune: 'Position approchée : centre de la commune.',
  introuvable: 'Adresse introuvable : position non vérifiée.',
}
const parties = (texte) => String(texte || '').split(' · ').map((x) => x.trim()).filter(Boolean)
// Un nom reste tel quel, même quand il a la forme d'une date (« 6197-01-01 », un programme de logements).
const enDetails = (suite) => suite.filter((x) => !/^(non|oui)$/.test(x)).map(jourEnClair).join(', ')
// Un entier de quatre chiffres s'écrit sans espace, année ou compte : « 1975 », jamais « 1 975 ».
const enChiffres = (v) => (Number.isInteger(v) && Math.abs(v) < 10000 ? String(v) : nombre(v, 2))
const couche = (nom) => String(nom || '').replace(/\s*\([^)]*\)$/, '')

/** La fiche d'un objet cliqué : `p` ses propriétés, `T` les noms du territoire, `noms` ceux que l'assistant a donnés aux champs de sa couche. */
export function ficheDObjet(p, T, nomCouche, noms) {
  const [titre, ...details] = parties(p.text)
  const champs = Object.entries(p)
    .filter(([k, v]) => !k.startsWith('_') && !CACHES.has(k) && v !== '' && v != null && typeof v !== 'object' && String(v).length <= 80 && !/^\{|^\[/.test(String(v)))
    .slice(0, 8)
    .map(([k, v]) => [noms?.[k] || T.champ(k), typeof v === 'number' ? enChiffres(v) : jourEnClair(T.valeur(k, v))])
  return {
    couche: couche(nomCouche),
    titre: titre || p.nom || p.name || couche(nomCouche),
    details: enDetails(details),
    champs,
    note: APPROCHEE[p.precision_localisation] || '',
  }
}

/** La fiche d'un renvoi de la réponse (un objet, ou un groupe d'objets cerclés sur la carte). */
export function ficheDeRenvoi(o) {
  if (o.group) {
    return { couche: couche(o.layer), titre: parties(o.label).slice(1).join(', ') || o.label || couche(o.layer), details: `${nombre(o.count ?? (o.members || []).length)} objets, cerclés sur la carte`, champs: [], note: '' }
  }
  const [titre, ...details] = parties(o.text)
  return { couche: couche(o.layer), titre: titre || couche(o.layer), details: enDetails(details), champs: [], note: '' }
}

// Ce que dit chaque niveau de trafic d'un itinéraire, mesuré contre le même trajet la nuit (seuils de Mapbox).
const NIVEAUX = {
  fluide: ['Fluide', 'Moins de 40 % de vitesse perdue par rapport à la nuit.'],
  ralenti: ['Ralenti', 'De 40 à 59 % de vitesse perdue par rapport à la nuit.'],
  dense: ['Dense', 'De 60 à 79 % de vitesse perdue par rapport à la nuit.'],
  bouche: ['Bouché', '80 % de vitesse perdue ou plus par rapport à la nuit.'],
  inconnu: ['Non mesuré', 'Le trajet de nuit ne passe pas par ce tronçon.'],
}

/** La fiche d'un objet que Mapbox a calculé : un lieu d'un temps de trajet, ou un tronçon d'itinéraire et son trafic. */
export function ficheDeCalcul(p, nomCouche) {
  if (p.layer === 'trafic') {
    const [titre, details] = NIVEAUX[p.niveau] || NIVEAUX.inconnu
    return { couche: `Trafic habituel du ${p.moment}`, titre, details, champs: [], note: 'Selon Mapbox : le trafic habituel de ce jour de la semaine à cette heure, pas celui d\'une date précise.' }
  }
  const role = p.role === 'arrivee' ? 'Lieu d\'arrivée' : 'Lieu de départ'
  return { couche: couche(nomCouche), titre: p.text || role, details: p.minutes != null ? enMinutes(p.minutes) : role, champs: [], note: '' }
}

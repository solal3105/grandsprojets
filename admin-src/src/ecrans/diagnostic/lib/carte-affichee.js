/**
 * La carte que la personne voit, dite à l'assistant avec chaque question :
 * la question dont elle montre la réponse, ses couches visibles (titre, nombre
 * d'objets montrés, forme, filtre, champ qui colorie, champ qui fait la
 * taille), la partie du territoire affichée (emprise en degrés) et les
 * réglages de la vue. L'assistant la lit (outil lire_la_carte) pour la
 * reprendre, et mesure ce qu'on regarde (zone carte_affichee).
 *
 * Chaque carte de réponse ouverte s'inscrit ; la dernière inscrite (la carte
 * agrandie quand elle est ouverte) est celle qu'on décrit.
 */
import { conditions, montre, nomCourt } from './carte.js'

const cartes = []

/** Inscrit une carte : `decrire()` rend sa description, ou null. Rend la fonction qui la retire. */
export function inscrireCarte(decrire) {
  cartes.push(decrire)
  return () => { const i = cartes.indexOf(decrire); if (i >= 0) cartes.splice(i, 1) }
}

/** La description de la carte vue en dernier, ou null. */
export function decrireCarteAffichee() {
  for (let i = cartes.length - 1; i >= 0; i--) {
    try { const d = cartes[i](); if (d) return d } catch { /* une carte en cours de fermeture ne dit rien */ }
  }
  return null
}

const r5 = (x) => Math.round(x * 1e5) / 1e5

/**
 * La description d'une carte de réponse : `r` la réponse montrée, `plan` son
 * plan (carte.js), `T` les noms du territoire, `emprise` [ouest, sud, est,
 * nord], `vue` les réglages de la vue.
 */
export function descriptionDeCarte({ r, plan, T, emprise = null, vue = {} }) {
  if (!r || !plan) return emprise ? { emprise: emprise.map(r5), vue } : null
  const couches = plan.ordre.filter((k) => plan.styles[k].forme !== 'masquee').slice(0, 12).map((k) => {
    const s = plan.styles[k], m = plan.couches[k], spec = r.carte?.find((c) => c.key === k)
    const seulement = conditions(s.seulement), avant = conditions(s.mettre_en_avant)
    return {
      titre: s.titre || nomCourt(k, m.label, T), source: spec?.source || k.replace(/__ctx$/, ''),
      objets_montres: r.ov.filter((f) => f.properties.layer === k && montre(r, plan, f)).length,
      forme: s.forme, ...(s.fond ? { fond: true } : {}),
      ...(spec?.filtre ? { filtre: spec.filtre } : {}), ...(spec?.zone ? { zone: spec.zone } : {}),
      ...(seulement.length ? { seulement } : {}), ...(avant.length ? { en_avant: avant } : {}),
      ...Object.fromEntries(['couleur_par', 'taille_par', 'etiquette_par', 'effectif_par', 'degrade_inverse', 'degrade_neutre'].filter((x) => s[x]).map((x) => [x, s[x]])),
      // Les couleurs telles que la carte les dessine : l'assistant les reprend au tour suivant pour les mêmes objets.
      ...(!s.couleur_par ? { couleur: plan.couleur(k) } : plan.echelle(k).length ? { couleurs: Object.fromEntries(plan.echelle(k)) } : {}),
    }
  })
  return {
    question: String(r.question || '').slice(0, 300),
    ...(r.zoneLabel ? { zones: r.zoneLabel.slice(0, 300) } : {}),
    couches,
    ...(emprise ? { emprise: emprise.map(r5) } : {}),
    ...(Object.keys(vue || {}).length ? { vue } : {}),
  }
}

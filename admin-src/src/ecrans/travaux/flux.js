import { computed, ref } from 'vue'

/* Le flux open data que lit la carte publique quand l'espace ne saisit pas ses
 * chantiers : on le lit comme elle (modules/datamodule.js), et chaque entité
 * devient une ligne de la liste. Les noms de propriétés suivent ceux de la
 * carte publique (getChantierDisplayName de modules/travaux/travauxmodule.js),
 * et l'avancement se déduit des dates, comme sa frise : un flux a son propre
 * vocabulaire d'état (« Ouvert », « Validé »), les dates sont communes. */

const texte = (v) => (v == null ? '' : String(v).trim())
const jour = (v) => texte(v).slice(0, 10)

/** `en_cours`, `a_venir` ou `termine` à la date du jour ; sans dates, en cours (la frise de la carte fait de même). */
export function etatParDates(debut, fin, maintenant = new Date()) {
  const aujourdhui = maintenant.toLocaleDateString('sv-SE')
  if (jour(fin) && jour(fin) < aujourdhui) return 'termine'
  if (jour(debut) && jour(debut) > aujourdhui) return 'a_venir'
  return 'en_cours'
}

/** Les chantiers d'un GeoJSON de flux, dans la forme des chantiers saisis (nom, nature, dates, lieu, état), avec leur géométrie pour la carte. */
export function chantiersDuFlux(geo, maintenant = new Date()) {
  const entites = Array.isArray(geo?.features) ? geo.features : []
  return entites.map((f, i) => {
    const p = f?.properties || {}
    const nom = texte(p.project_name || p.name || p.nature_travaux || p.nature || p.nature_chantier)
    const nature = [p.nature_chantier, p.nature].map(texte).find((n) => n && n !== nom) || ''
    const lieu = [texte(p.adresse || p.localisation), texte(p.commune)].filter(Boolean)
    return {
      id: texte(f?.id ?? p.gid ?? p.id) || `flux-${i}`,
      name: nom,
      nature,
      localisation: lieu[0] && lieu[1] && lieu[0].includes(lieu[1]) ? lieu[0] : lieu.join(', '),
      date_debut: jour(p.date_debut) || null,
      date_fin: jour(p.date_fin) || null,
      etat: etatParDates(p.date_debut, p.date_fin, maintenant),
      approved: true,
      geometrie: f?.geometry || null,
    }
  })
}

/** Le nom de domaine d'une adresse de flux, pour la nommer en peu de place. */
export function hoteDe(url) {
  try { return new URL(url).hostname.replace(/^www\./, '') } catch { return '' }
}

/** « 11 h 16 » */
export function heure(d) {
  return `${d.getHours()} h ${String(d.getMinutes()).padStart(2, '0')}`
}

/** La lecture du flux : son GeoJSON (pour la carte), ses chantiers, l'heure de lecture ou l'erreur. */
export function useFlux() {
  const geo = ref(null)
  const lu = ref(null)
  const erreur = ref('')
  const chargement = ref(false)
  const chantiers = computed(() => chantiersDuFlux(geo.value, lu.value || new Date()))

  async function lire(url) {
    if (!url) return
    chargement.value = true
    erreur.value = ''
    try {
      const reponse = await fetch(url)
      if (!reponse.ok) throw new Error(`le service répond ${reponse.status}`)
      const donnees = await reponse.json()
      if (!Array.isArray(donnees?.features)) throw new Error('la réponse n\'est pas un GeoJSON')
      geo.value = donnees
      lu.value = new Date()
    } catch (e) {
      // Un flux illisible n'est pas un flux vide : la carte publique n'affiche alors rien
      console.error('[administration] flux des chantiers', e)
      geo.value = null
      erreur.value = e instanceof TypeError ? 'le service ne répond pas' : e.message
    } finally {
      chargement.value = false
    }
  }
  return { geo, lu, erreur, chargement, chantiers, lire }
}

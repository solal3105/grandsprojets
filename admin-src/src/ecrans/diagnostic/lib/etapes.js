/**
 * Les étapes d'une réponse, lues dans ses événements : une ligne par geste de
 * l'assistant (trouver un lieu, lister des objets, lire des remarques), dite
 * en français à la première personne. Le moteur écrit lui-même la phrase d'un
 * outil quand il le peut (avancement) ; sinon elle vient d'ici. Fonctions
 * pures : `nom(cle)` donne le nom court d'une couche du territoire.
 */

const PHRASES = {
  plan: 'Je prépare le plan de l\'analyse', redaction: 'J\'écris la réponse', relecture: 'Je relis la réponse avant de la rendre',
  recherche_web: 'Je cherche sur le web', releve_fichier: 'Je lis le fichier joint', transit_between: 'Je cherche les lignes directes',
  dvf_evolution: 'Je lis l\'évolution des prix', document_pdf: 'Je rédige la note', hotspots: 'Je classe les rues de la zone',
  rank_places: 'Je compare les lieux entre eux', query_osm: 'Je cherche dans OpenStreetMap', street_attributes: 'Je lis les caractéristiques des voies',
  nearby_areas: 'Je cherche les quartiers voisins', widen_zone: 'J\'élargis la zone', union_zone: 'Je réunis les zones',
  compare_zones: 'Je rapporte les chiffres au km de rue', population: 'Je regarde qui habite la zone', communes_table: 'Je fais le tableau des communes',
  stops_metrics: 'Je mesure les arrêts un par un', barometre_notes: 'Je lis les notes du Baromètre vélo', recensement: 'Je lis le recensement',
  count_by_commune: 'Je compte par commune', dvf_ventes: 'Je lis les ventes immobilières', zfe_regles: 'Je lis les règles de la zone à faibles émissions',
  cross_section: 'Je découpe la rue en séquences', route_section: 'Je trace le tronçon d\'itinéraire', bilan: 'Je fais le bilan de la zone',
  itinerary: 'Je trace un itinéraire', transit: 'Je lis la desserte en transports en commun', transit_line: 'Je lis la ligne de transport',
  reseau_prevu: 'Je compare le réseau prévu à l\'existant', axes: 'Je repère les grands axes', junctions: 'Je repère les carrefours',
  lighting: 'Je regarde l\'éclairage', slope: 'Je mesure la pente', counter_history: 'Je lis l\'historique des compteurs', zone_part: 'Je découpe la zone en parties',
}

// La nature de chaque geste, pour son icône dans la liste des étapes.
const NATURES = {
  zone_overview: 'zone', locate: 'zone', make_zone: 'zone', union_zone: 'zone', widen_zone: 'zone', nearby_areas: 'zone', zone_part: 'zone',
  itinerary: 'trajet', route_section: 'trajet', transit: 'trajet', transit_line: 'trajet', transit_between: 'trajet', reseau_prevu: 'trajet',
  zone_temps_de_trajet: 'trajet', temps_de_trajet: 'trajet',
  list_features: 'liste', query_osm: 'carte', street_attributes: 'carte', axes: 'carte', lighting: 'carte', slope: 'carte', regler_carte: 'carte',
  hotspots: 'classement', rank_places: 'classement', junctions: 'classement', compare_zones: 'classement', communes_table: 'classement',
  read_texts: 'lecture', barometre_notes: 'lecture', releve_fichier: 'lecture', recherche_web: 'web',
  redaction: 'redaction', relecture: 'redaction', document_pdf: 'redaction', plan: 'redaction',
}

const CHAMPS = { annee: 'année', mois: 'mois', heure: 'heure', jour: 'jour', gravite: 'gravité', rue: 'rue' }

// Le résultat d'un outil arrive en texte JSON, parfois tronqué : on en tire ce qui se lit encore.
function resultat(r) {
  if (typeof r !== 'string') return r || {}
  try { return JSON.parse(r) } catch {
    const lire = (k, n) => { const m = r.match(n ? new RegExp(`"${k}":(\\d+)`) : new RegExp(`"${k}":"([^"]+)"`)); return m ? (n ? Number(m[1]) : m[1]) : undefined }
    return { total: lire('total', 1), returned: lire('returned', 1), n_zone: lire('n_zone', 1), label: lire('label'), zone: lire('zone') }
  }
}

/** La phrase d'un outil, ou null pour un outil qui ne se montre pas. */
export function phraseOutil(e, nom = (k) => k) {
  if (e.name === 'document_pdf') return e.error ? 'Je corrige un chiffre de la note' : 'Je mets la note en page'
  if (e.name === 'answer') return e.error ? 'Un chiffre n\'était pas dans les données : je reprends la réponse' : null
  if (['ask_user', 'answer_ready', 'rediger'].includes(e.name)) return null
  if (e.avancement) return e.avancement
  const a = e.args || {}, r = resultat(e.result), lieu = r.label || r.zone || a.place
  const couche = (k) => (k ? nom(k) : '').toLowerCase()
  switch (e.name) {
    case 'zone_overview': return lieu ? `Je situe ${lieu} et compte ce qui s'y trouve` : 'Je compte ce qui se trouve dans la zone'
    case 'locate': case 'make_zone': return lieu ? `Je trouve ${lieu}` : 'Je construis la zone étudiée'
    case 'read_texts': {
      const lues = r.returned ?? r.transmises_au_redacteur ?? r.total
      return r.total > lues ? `Je lis ${lues} remarques sur ${r.total}` : r.total ? `Je lis les ${r.total} remarques de la zone` : 'Je lis les remarques de la zone'
    }
    case 'list_features': return `Je liste ${a.layer === 'accidents' ? 'les accidents' : `les ${couche(a.layer)}`}${r.total ? ` (${r.total})` : ''}`
    case 'field_stats': return `Je calcule ${a.field ? CHAMPS[a.field] || a.field : 'les chiffres'}${a.group_by ? ` par ${CHAMPS[a.group_by] || a.group_by}` : ''}${r.n_zone ? ` sur ${r.n_zone} ${couche(a.layer) || 'objets'}` : ''}`
    default: return PHRASES[e.name] || 'Je rassemble les données'
  }
}

// « Chargement des données de Grenoble… » devient « Je charge les données de Grenoble ».
const phraseChargement = (m) => String(m || '').replace(/…$/, '').replace(/^Chargement des données/, 'Je charge les données').replace(/^Préparation des données/, 'Je prépare les données')

/** Les étapes faites : { texte, nature, ms }, les gestes identiques qui se suivent réunis. */
export function etapesDe(events, nom) {
  const out = []
  const ajouter = (texte, nature, ms) => {
    if (!texte) return
    const prec = out.at(-1)
    if (prec?.texte === texte) prec.ms = Math.max(prec.ms, ms || 0)
    else out.push({ texte, nature, ms: ms || 0 })
  }
  for (const e of events) {
    if (e.type === 'loading') ajouter(phraseChargement(e.message), 'chargement', 0)
    if (e.type === 'tool') ajouter(phraseOutil(e, nom), NATURES[e.name] || 'calcul', e.ms)
    if (e.type === 'model' && e.role === 'writer') ajouter('Je rédige la réponse', 'redaction', e.ms)
  }
  // La dernière réflexion du modèle, suivie d'aucun outil, est la rédaction.
  const dernier = events.findLastIndex((e) => e.type === 'model')
  if (dernier >= 0 && events[dernier].role === 'agent' && events.some((e) => e.type === 'delta') && !events.slice(dernier + 1).some((e) => e.type === 'tool' && phraseOutil(e, nom))) {
    ajouter('Je rédige la réponse', 'redaction', events[dernier].ms)
  }
  if (!out.length && events.some((e) => e.type === 'tool' && e.name === 'answer_ready')) out.push({ texte: 'Je vérifie quelles données du territoire couvrent la question', nature: 'calcul', ms: 0 })
  return out
}

/**
 * L'étape en cours, déduite du dernier événement reçu. Le moteur prévient à la
 * fin de chaque réflexion du modèle et de chaque outil : après un `model`, les
 * outils tournent ; après des `tool`, le modèle réfléchit à la suite.
 */
export function etapeEnCours(events) {
  const dernier = events.findLast((e) => ['tool', 'zone', 'model', 'overlay', 'loading'].includes(e.type) && !(e.type === 'overlay' && e.context))
  if (!dernier) return 'Je choisis les données à lire'
  if (dernier.type === 'loading') return phraseChargement(dernier.message)
  if (dernier.type === 'zone') return `Je trace ${dernier.label} sur la carte`
  if (dernier.type === 'overlay') return 'Je place les données sur la carte'
  if (dernier.type === 'tool') {
    if (dernier.name === 'answer' && dernier.error) return 'Je reprends la réponse avec les bons chiffres'
    if (dernier.name === 'answer_ready') return 'Je rédige la réponse'
    return 'Je fais le point sur ce que j\'ai lu'
  }
  return dernier.role === 'writer' ? 'Je rédige la réponse' : 'Je lis les données choisies'
}

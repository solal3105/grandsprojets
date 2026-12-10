/**
 * Le territoire de l'assistant tel que la page le lit (GET
 * /api/diagnostic/territoire) : ses couches (celles du moteur et celles de
 * l'espace), les noms de leurs champs et de leurs valeurs, ses lieux connus et
 * les sources présentes. On en tire les noms affichés partout (étapes, légende,
 * sources) et les idées de questions de l'accueil, posées sur de vrais lieux du
 * territoire. Fonctions pures.
 */

/**
 * Les noms d'un territoire : nom(cle), court(cle), source(cle), champ(nom),
 * valeur(champ, valeur). C'est l'objet `T` que lisent carte.js et etapes.js.
 */
export function nomsDuTerritoire(t) {
  const layers = t?.layers || {}
  return {
    nom: (k) => layers[k]?.short || layers[k]?.label || k,
    court: (k) => layers[k]?.short || '',
    source: (k) => layers[k]?.source || '',
    champ: (c) => t?.fields?.[c] || String(c).replace(/_/g, ' '),
    valeur: (c, v) => t?.values?.[c]?.[v] || String(v),
  }
}

// Couches de calcul (lieux cités, classements) : elles servent les réponses, ce ne sont pas des données.
const CALCUL = new Set(['named', 'hotspots', 'hotspots_label', 'ranked_places', 'route_heat', 'place_outline', 'area_rank', 'area_rank_label'])

/** Les couches de données du territoire : [cle, description], celles de l'espace comprises. */
export const couchesDeDonnees = (t) => Object.entries(t?.layers || {}).filter(([k, l]) => (l.kind ? l.kind === 'donnees' : !CALCUL.has(k)))

/**
 * Tous les jeux de données que lit l'assistant, rangés par thème : [{ theme, jeux }]. Ceux du territoire viennent du
 * moteur (t.jeux : ses couches et chaque source nationale chargée, déjà dans l'ordre des thèmes ; un moteur qui ne les
 * donne pas encore laisse ses couches de données, sans thème). Avec `espace`, les données de l'espace (fichiers de la
 * collectivité, modules publiés) les précèdent sous leur propre titre. Un jeu vide n'est pas lu : il n'est pas listé.
 * Un jeu s'écrit { cle, nom, producteur, periode, n, theme }.
 */
export function jeuxParTheme(t, { espace = false } = {}) {
  const jeu = ([cle, l], theme) => ({ cle, nom: l.label, producteur: l.source || null, periode: l.periode || null, n: l.count ?? null, theme })
  const couches = couchesDeDonnees(t).filter(([, l]) => l.enabled !== false)
  const propres = espace ? couches.filter(([, l]) => l.origine === 'espace').map((c) => jeu(c, 'Données de l\'espace')) : []
  const territoire = Array.isArray(t?.jeux) ? t.jeux : couches.filter(([, l]) => l.origine !== 'espace').map((c) => jeu(c, c[1].group || null))
  const groupes = []
  for (const j of [...propres, ...territoire]) {
    if (j.n === 0) continue
    const theme = j.theme || 'Autres données'
    const g = groupes.find((x) => x.theme === theme)
    if (g) g.jeux.push(j)
    else groupes.push({ theme, jeux: [j] })
  }
  return groupes
}

/** Combien de jeux comptent ces groupes (jeuxParTheme). */
export const totalDesJeux = (groupes) => groupes.reduce((n, g) => n + g.jeux.length, 0)

/* ── Idées de questions ───────────────────────────────────────────────────── */

const norm = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const voyelle = (x) => /^[aeiouyhàâéèêëîïôöûü]/i.test(x)
// Genre des noms de lieux, pour écrire « de la gare », « du parc », « de l'avenue ».
const GENRES = { parc: 'm', lac: 'm', jardin: 'm', campus: 'm', cours: 'm', boulevard: 'm', quai: 'm', pont: 'm', square: 'm', stade: 'm', centre: 'm', chemin: 'm', marché: 'm', quartier: 'm', bois: 'm', canal: 'm', port: 'm', hôpital: 'm', musée: 'm', château: 'm', place: 'f', gare: 'f', rue: 'f', avenue: 'f', route: 'f', voie: 'f', promenade: 'f', rivière: 'f', piste: 'f', esplanade: 'f', université: 'f', allée: 'f', passerelle: 'f', véloroute: 'f', berge: 'f', base: 'f', cité: 'f' }

/** « de la gare de Lyon », « la gare de Lyon » : un nom de lieu dans une phrase. */
function lieu(nom) {
  const m = nom.match(/^(Le|La|Les)\s+(.+)$/) || nom.match(/^(L['’])(.+)$/)
  if (m) {
    const [, a, r] = m
    return { de: a === 'Le' ? `du ${r}` : a === 'Les' ? `des ${r}` : a === 'La' ? `de la ${r}` : `de l'${r}`, le: `${a.toLowerCase()}${/['’]$/.test(a) ? '' : ' '}${r}` }
  }
  const genre = GENRES[nom.split(/[\s'’-]/)[0].toLowerCase()]
  if (!genre) return { de: voyelle(nom) ? `d'${nom}` : `de ${nom}`, le: nom }
  const n = nom[0].toLowerCase() + nom.slice(1)
  return voyelle(n) ? { de: `de l'${n}`, le: `l'${n}` } : genre === 'm' ? { de: `du ${n}`, le: `le ${n}` } : { de: `de la ${n}`, le: `la ${n}` }
}

/** « d'Auxonne », « du Creusot », « au Creusot » : seul l'article du nom officiel se contracte. */
function commune(nom) {
  const m = nom.match(/^(Le|La|Les)\s+(.+)$/) || nom.match(/^(L['’])(.+)$/)
  if (m) {
    const [, a, r] = m
    return a === 'Le' ? { de: `du ${r}`, a: `au ${r}` } : a === 'Les' ? { de: `des ${r}`, a: `aux ${r}` } : { de: `de ${nom}`, a: `à ${nom}` }
  }
  return { de: voyelle(nom) ? `d'${nom}` : `de ${nom}`, a: `à ${nom}` }
}

/**
 * Les idées de questions de l'accueil, par thème : { cle, titre, questions }.
 * Une question dont la source manque sur le territoire disparaît, et un thème
 * sans question aussi. Les données de l'espace ont leur thème quand il en a.
 */
export function ideesDeQuestions(t) {
  if (!t) return []
  const c = t.commune_centre || t.nom || 'la commune', C = commune(c)
  const D = t.donnees || {}
  const L = (type) => {
    const x = (t.lieux || []).find((y) => norm(y.type).startsWith(type))
    return x && (x.commune ? `${x.nom} ${commune(x.commune).a}` : x.nom)
  }
  const gare = L('gare'), rue = L('rue')
  const place = (t.lieux || []).some((y) => norm(y.type).startsWith('place') && !y.commune) ? L('place') : null
  const Q = (texte, ...sources) => (texte && sources.every((k) => D[k] !== false) ? texte : null)
  // Des quartiers seulement si la commune centre est découpée en plusieurs IRIS ; sinon les communes du territoire.
  const quartiers = !(D.quartiers_centre <= 1), plusieurs = !(D.communes <= 1)
  const parZone = (surQuartiers, surCommunes) => (quartiers ? surQuartiers : plusieurs ? surCommunes : null)
  const espace = (k) => t.layers?.[k]?.origine === 'espace'
  const themes = [
    { cle: 'velo', titre: 'Vélo', questions: [Q(`Combien de kilomètres d'aménagements cyclables compte ${c}, et de quels types ?`), rue && Q(`Que reprochent les cyclistes sur ${lieu(rue).le} ?`), gare && Q(`Où les gens demandent-ils du stationnement vélo autour ${lieu(gare).de} ?`), Q(`Quelle part des actifs ${C.de} va travailler à vélo ?`, 'rp-activite-iris')] },
    { cle: 'marche', titre: 'Marche', questions: [Q(`Combien d'habitants ${C.de} vivent à moins de 300 m d'une école élémentaire ?`), Q(`Quels carrefours ${C.de} cumulent le plus d'accidents de piétons ?`), place && Q(`Combien de commerces à moins de 300 m ${lieu(place).de} ?`, 'bpe')] },
    { cle: 'tc', titre: 'Transports en commun', questions: [Q(parZone(`Quels quartiers ${C.de} sont les moins bien desservis par les transports en commun le matin ?`, 'Quelles communes du territoire sont les moins bien desservies par les transports en commun le matin ?'), 'horaires'), gare && Q(`Quelles lignes passent près ${lieu(gare).de}, et à quelle fréquence le matin ?`, 'horaires')] },
    { cle: 'securite', titre: 'Sécurité routière', questions: [Q(`Les accidents graves baissent-ils ${C.a} depuis 2020 ?`), Q(`Quelles écoles ${C.de} ont le plus d'accidents à moins de 150 m ?`), Q(`Quelles rues ${C.de} concentrent les accidents impliquant un vélo ?`)] },
    { cle: 'habitants', titre: 'Habitants et logement', questions: [Q(parZone(`Quels quartiers ${C.de} ont la plus forte part de ménages sans voiture ?`, 'Quelles communes du territoire ont la plus forte part de ménages sans voiture ?'), 'rp-logement-iris'), Q(plusieurs ? 'Quelles communes du territoire ont le plus de logements vacants ?' : `Combien de logements sont vacants ${C.a} ?`, 'rp-logement-iris'), Q(`Quel est le prix médian des ${quartiers ? 'appartements' : 'maisons'} ${C.a} depuis 2021 ?`, 'dvf')] },
    { cle: 'espace', titre: 'Données de l\'espace', questions: [espace('signalements') && 'Quels signalements des habitants reviennent le plus souvent, et où ?', espace('projets') && 'Quels projets publiés se trouvent près des rues où les accidents sont les plus nombreux ?', espace('travaux') && 'Quels chantiers publiés gênent les itinéraires cyclables ?'] },
  ]
  return themes.map((x) => ({ ...x, questions: x.questions.filter(Boolean) })).filter((x) => x.questions.length)
}

/**
 * Les questions proposées sur une zone tracée, selon ce qu'elle contient
 * (chiffres.presentes : les couches qui y ont des objets) et les sources du
 * territoire. La comparaison se fait avec la commune quand la zone tient dans
 * une seule, avec le territoire sinon. Quatre au plus.
 */
export function questionsDeZone(chiffres, t) {
  const presentes = new Set(chiffres?.presentes || []), D = t?.donnees || {}
  const communes = chiffres?.communes || []
  return [
    presentes.has('accidents') && 'Où se produisent les accidents dans cette zone, et qui en sont les victimes ?',
    D.horaires !== false && 'Comment cette zone est-elle desservie par les transports en commun le matin ?',
    [...presentes].some((k) => k.startsWith('barometre')) && 'Que demandent les cyclistes dans cette zone ?',
    D['rp-logement-iris'] !== false && 'Qui habite cette zone, et dans quels logements ?',
    D.bpe !== false && 'Quels commerces et services trouve-t-on à pied dans cette zone ?',
    `En quoi cette zone diffère-t-elle du reste ${communes.length === 1 ? commune(communes[0]).de : 'du territoire'} ?`,
  ].filter(Boolean).slice(0, 4)
}

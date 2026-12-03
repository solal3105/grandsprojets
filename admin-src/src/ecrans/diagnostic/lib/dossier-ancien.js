/**
 * Les dossiers de zone de l'ancien Diagnostic terrain (table
 * diagnostic_reports), relus tels qu'ils ont été enregistrés. Quatre formats
 * s'y sont succédé : le dossier versionné (analysis.dossier) et trois
 * rapports plus anciens (par couche, par constat, par sujet). `lireDossier`
 * les ramène à une seule lecture, que la page et le PDF montrent sans savoir
 * d'où elle vient. Une ligne peut avoir été écrite par n'importe quel
 * administrateur de la ville : un texte reste un texte, un nombre qui n'en
 * est pas un disparaît, une image n'est gardée que si c'est une image, un
 * lien que s'il mène en https vers une page publique.
 */
const nombre = (v, decimales = 1) => (Number.isFinite(Number(v)) && v !== '' && v !== null && typeof v !== 'boolean' ? Number(v).toLocaleString('fr-FR', { maximumFractionDigits: decimales }) : '')
const texte = (v) => (v === null || v === undefined || typeof v === 'object' ? '' : String(v).trim())
const liste = (v) => (Array.isArray(v) ? v.filter((x) => x !== null && x !== undefined) : [])
const pluriel = (n, mot, motPluriel = `${mot}s`) => `${nombre(n, 0)} ${Number(n) > 1 ? motPluriel : mot}`
const IMAGE = /^data:image\/(?:jpeg|png|webp);base64,[a-z0-9+/=]+$/i

/** Un lien public en https, sans jeton ni identifiant. */
export function lienPublic(valeur) {
  try {
    const url = new URL(valeur)
    return url.protocol === 'https:' && !url.username && !url.password && !url.search && !url.hash ? url.href : ''
  } catch { return '' }
}

// Une carte du dossier : son image (en ligne, ou rangée dans le compartiment privé de la ville) et les observations à situer dessus.
const mercator = (lat) => Math.log(Math.tan(Math.PI / 4 + Math.max(-85, Math.min(85, lat)) * Math.PI / 360))
function carte(f, ville, points = []) {
  const chemin = texte(f?.path)
  const image = IMAGE.test(f?.url || '') ? f.url : ''
  const rangee = new RegExp(`^${ville}/figures/[0-9a-f]{64}\\.(jpg|png)$`).test(chemin) ? chemin : ''
  const b = f?.bounds, largeur = Number(f?.width), hauteur = Number(f?.height)
  if ((!image && !rangee) || !(largeur > 0 && hauteur > 0)) return null
  const situes = Array.isArray(b) && b.length === 4 && b.every(Number.isFinite) ? points.flatMap((p) => {
    const x = (p[0] - b[0]) / (b[2] - b[0] || 1) * largeur
    const y = hauteur - (mercator(p[1]) - mercator(b[1])) / (mercator(b[3]) - mercator(b[1]) || 1) * hauteur
    return Number.isFinite(x + y) && x >= 0 && x <= largeur && y >= 0 && y <= hauteur ? [[Math.round(x), Math.round(y)]] : []
  }) : []
  return { image, chemin: rangee, largeur, hauteur, points: situes, credit: texte(f?.credit) || 'Fond © OpenStreetMap contributors' }
}

// La vue rapprochée d'un constat porte le nom de l'emprise de ses observations (dossier/presentation.js de l'ancien diagnostic).
function cleDeDetail(points) {
  const v = points.filter((p) => Array.isArray(p) && p.length >= 2 && Number.isFinite(p[0]) && Number.isFinite(p[1]) && Math.abs(p[0]) <= 180 && Math.abs(p[1]) <= 85)
  if (!v.length) return null
  const xs = v.map((p) => p[0]), ys = v.map((p) => p[1])
  let [o, e, s, n] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const dy = Math.max((n - s) * 0.12, 180 / 111320), dx = Math.max((e - o) * 0.12, 180 / (111320 * Math.cos((n + s) * Math.PI / 360)))
  ;[o, s, e, n] = [Math.max(-180, o - dx), Math.max(-85, s - dy), Math.min(180, e + dx), Math.min(85, n + dy)]
  return `detail:${[o, s, e, n].map((x) => x.toFixed(6)).join(':')}`
}

const LIMITES = [
  'Le périmètre et les sources sont ceux retenus au moment de la création du dossier. Une absence d’observation ne démontre pas une absence de difficulté.',
  'Les témoignages décrivent des expériences rapportées. Les rapprochements proposés ne démontrent ni une cause, ni une fréquence, ni une évolution.',
  'Les lectures ont été proposées par l’IA ; les citations reproduisent les textes d’origine.',
]

function lireVersionne(d, row, ville) {
  const sources = liste(d.sources), observations = liste(d.observations), faits = liste(d.facts), figures = d.figures || {}
  const sourceDe = (id) => sources.find((s) => s.id === id)
  const parId = new Map(observations.map((o) => [o.id, o]))
  const retenus = liste(d.findings).filter((f) => f.included !== false)
  const temoignages = retenus.filter((f) => f.kind === 'testimony'), mesures = retenus.filter((f) => f.kind !== 'testimony')
  const lisibles = observations.filter((o) => texte(o.text))
  const termine = d.analysis?.status === 'complete'

  const constat = (f, i) => {
    const obs = liste(f.observationIds).map((id) => parId.get(id)).filter(Boolean)
    const distinctes = obs.filter((o, k) => texte(o.text) && obs.findIndex((x) => texte(x.text) === texte(o.text)) === k)
    const srcs = liste(f.sourceIds).map(sourceDe).filter(Boolean)
    const mesure = f.kind !== 'testimony'
    const fig = mesure ? figures[f.sourceIds?.[0]] : figures[cleDeDetail(obs.map((o) => o.point))] || figures.cover
    return {
      id: texte(f.id) || `c${i}`, numero: i + 1, titre: texte(f.title),
      meta: [f.edited ? 'Reformulé par la collectivité' : mesure ? 'Données de référence' : 'Lecture des témoignages', ...new Set(srcs.map((s) => texte(s.period?.label)).filter(Boolean))].join(' · '),
      lecture: texte(f.reading) !== texte(f.title) ? texte(f.reading) : '',
      mesures: faits.filter((x) => liste(f.factIds).includes(x.id)).map((x) => ({ libelle: texte(x.label), valeur: [nombre(x.value), texte(x.unit)].filter(Boolean).join(' '), note: texte(x.note) })).filter((x) => x.valeur),
      cas: srcs.flatMap((s) => liste(s.records)).map((r) => ({ titre: texte(r.title), detail: texte(r.detail) })),
      citations: distinctes.slice(0, 2).map((o) => ({ texte: texte(o.text), source: texte(sourceDe(o.sourceId)?.label), id: texte(o.id).toUpperCase() })),
      observations: obs.map((o) => ({ id: texte(o.id).toUpperCase(), texte: texte(o.text), source: texte(sourceDe(o.sourceId)?.label) })),
      limite: texte(f.caveat), question: texte(f.question), piste: '',
      carte: carte(fig, ville, mesure ? [] : obs.map((o) => o.point).filter(Boolean)),
    }
  }

  const resume = texte(d.editorialSummary)
    || (termine && texte(d.overview?.text))
    || (!sources.some((s) => Number(s.count) > 0) ? 'Aucune observation des sources retenues ne se trouvait dans ce périmètre. Ce dossier décrit sa couverture ; il ne permet pas de conclure sur la situation du terrain.'
      : !lisibles.length ? 'Le dossier rassemble les mesures et les données disponibles dans le périmètre. Aucun texte de témoignage n’était disponible pour compléter cette lecture.'
        : !termine ? 'L’analyse des témoignages ne s’est pas terminée pour ce dossier : il n’a pas de synthèse. Ses observations et ses mesures restent consultables.'
          : temoignages.length ? `${temoignages.length > 1 ? `Les ${nombre(temoignages.length, 0)} constats retenus sont documentés` : 'Le constat retenu est documenté'} par les témoignages.`
            : 'Les textes ont été examinés, sans constat suffisamment étayé à regrouper.')
  return {
    titre: texte(d.title) || 'Dossier de zone', objet: texte(d.objective), date: d.capturedAt || row.created_at, version: Number(d.revision) || 1,
    resume, resumeCollectivite: Boolean(texte(d.editorialSummary)), essentiel: [], notes: texte(d.notes),
    chiffres: [
      { libelle: 'Périmètre étudié', valeur: nombre(d.zone?.areaKm2, 2), unite: 'km²' },
      { libelle: 'Observations', valeur: nombre(observations.length, 0), unite: '' },
      { libelle: 'Jeux de données', valeur: nombre(sources.length, 0), unite: '' },
    ].filter((c) => c.valeur),
    carte: carte(figures.cover, ville, observations.map((o) => o.point).filter(Boolean)),
    parties: [
      { titre: 'Les constats documentés', intro: '', constats: temoignages.map(constat) },
      { titre: 'Les repères chiffrés', intro: '', constats: mesures.map((f, i) => constat(f, temoignages.length + i)) },
    ].filter((p) => p.constats.length),
    tableaux: [],
    sources: sources.map((s) => ({
      libelle: texte(s.label), provenance: [texte(s.provider) !== texte(s.label) ? texte(s.provider) : '', texte(s.credit)].filter(Boolean).join(' · '),
      periode: texte(s.period?.label), lien: lienPublic(s.url),
      contenu: s.status === 'ready' ? `${pluriel(s.count, 'élément')} dans la zone${nombre(s.total, 0) ? `, sur ${nombre(s.total, 0)} chargés` : ''}` : 'Non chargée',
    })),
    limites: [...LIMITES, ...(lisibles.length && !termine ? [`La lecture des témoignages est restée incomplète : ${nombre(liste(d.analysis?.completedIds).length, 0)} textes traités sur ${nombre(lisibles.length, 0)}.`] : [])],
    polygone: d.zone?.polygon?.type === 'Polygon' ? d.zone.polygon : null,
  }
}

// Les rapports d'avant le dossier versionné : un résumé, des sujets par couche ou des constats, des chiffres de zone et des points cités.
function lireRapport(row) {
  const a = row.analysis || {}, s = row.stats || {}, ins = s.insights || {}
  const couches = liste(a.couches).filter((c) => typeof c === 'object')
  const sujet = (x, i, source = '') => ({
    id: `s${i}`, numero: i + 1, titre: texte(x.sujet || x.titre), meta: [source, liste(x.refs).length ? pluriel(liste(x.refs).length, 'point') : '', texte(x.categorie)].filter(Boolean).join(' · '),
    lecture: texte(x.correlation) ? `Sources rapprochées : ${texte(x.correlation)}.` : '', mesures: [], cas: [],
    citations: liste(x.verbatims).map((v) => ({ texte: texte(v), source: '', id: '' })).filter((v) => v.texte),
    observations: [], limite: '', question: '', piste: texte(x.piste), carte: null,
  })
  let n = 0
  const parties = couches.length
    ? couches.map((c) => ({
      titre: texte(c.label), intro: texte(c.synthese) || (!liste(c.sujets).length ? (c.hasText ? 'Aucun sujet récurrent ne se dégageait de ces points.' : 'Ces points ne portaient pas de texte descriptif : seul leur décompte était exploitable.') : ''),
      constats: liste(c.sujets).map((x) => sujet(x, n++, pluriel(c.count, 'point'))),
    }))
    : [{ titre: 'Les sujets relevés', intro: '', constats: liste(a.insights || a.sujets).map((x) => sujet(x, n++)) }]
  const themes = ins.themes || {}, st = themes.usage?.strava, ac = themes.securite?.accidents, vel = themes.equipement?.cycleways
  const ligne = (libelle, valeur) => ({ libelle, valeur })
  const tableaux = [
    st && { titre: 'Flux cyclistes Strava', lignes: [ligne('Axe le plus emprunté', st.busiestPerDay != null ? `${nombre(st.busiestPerDay, 0)} trajets par jour` : ''), ligne('Tronçons dans la zone', nombre(st.segments, 0)), ligne('Vitesse moyenne', st.speedKmh != null ? `${nombre(st.speedKmh)} km/h` : '')], note: 'Strava compte un échantillon de pratiquants équipés de l’application : un ordre de grandeur, pas un comptage exhaustif.' },
    ac && { titre: 'Accidents corporels', lignes: [ligne('Accidents', nombre(ac.count, 0)), ligne('Tués', nombre(ac.tues, 0)), ligne('Blessés hospitalisés', nombre(ac.hospitalises, 0)), ligne('Avec un vélo', nombre(ac.velo, 0)), ligne('Avec un piéton', nombre(ac.pieton, 0))], note: 'Seuls les accidents constatés par la police ou la gendarmerie figurent au fichier national.' },
    vel && { titre: 'Aménagements cyclables', lignes: [ligne('Longueur aménagée', vel.km != null ? `${nombre(vel.km)} km` : ''), ...liste(vel.byType).map((x) => ligne(texte(x.type), x.km != null ? `${nombre(x.km)} km` : ''))], note: 'D’après OpenStreetMap : un aménagement récent peut manquer.' },
    ...liste(s.context).map((c) => ({ titre: texte(c.label), lignes: [ligne('Éléments dans la zone', nombre(c.count, 0)), ...liste(c.metrics).map((m) => ligne(texte(m.label || m.field), nombre(m.value)))], note: '' })),
    liste(row.cites || a.cites).length && { titre: 'Points cités', colonnes: ['Point cité', 'Texte'], lignes: liste(row.cites || a.cites).map((c) => ligne(`#${nombre(c.n, 0)} · ${texte(c.couche)}`, texte(c.texte) || texte(c.label) || 'Sans texte')), note: '' },
  ].filter(Boolean).map((t) => ({ colonnes: ['Indicateur', 'Valeur'], ...t, lignes: t.lignes.filter((l) => l.libelle && l.valeur) })).filter((t) => t.lignes.length)
  const total = Number(row.point_count) > 0 ? Number(row.point_count) : couches.reduce((x, c) => x + (Number(c.count) || 0), 0)
  return {
    titre: texte(row.title) || 'Zone analysée', objet: '', date: row.created_at, version: 1,
    resume: texte(a.resume), resumeCollectivite: false, essentiel: liste(ins.constats).map(texte).filter(Boolean), notes: '',
    chiffres: [
      { libelle: 'Périmètre étudié', valeur: nombre(row.zone?.area_km2, 2), unite: 'km²' },
      { libelle: 'Témoignages lus', valeur: nombre(total, 0), unite: '' },
      ...liste(ins.kpis).map((k) => ({ libelle: texte(k.label), valeur: nombre(k.value), unite: texte(k.unit) })),
    ].filter((c) => c.valeur && c.libelle),
    carte: null, parties: parties.filter((p) => p.constats.length || p.intro), tableaux,
    sources: [
      ...liste(s.sources).map((x) => ({ libelle: texte(x.label), provenance: [texte(x.source), texte(x.credit)].filter(Boolean).join(' · '), periode: '', lien: '', contenu: `${nombre(x.inZone, 0)} dans la zone, sur ${nombre(x.total, 0)}` })),
      ...(!liste(s.sources).length ? liste(s.couches || s.breakdown).map((x) => ({ libelle: texte(x.label), provenance: '', periode: '', lien: '', contenu: `${pluriel(x.count, 'point')} dans la zone` })) : []),
    ].filter((x) => x.libelle),
    limites: [...LIMITES, 'Ce rapport date d’une version antérieure du Diagnostic terrain : ses chiffres ont été calculés par les données, ses sujets proposés par l’IA à partir des seuls textes.'],
    polygone: row.zone?.polygon?.type === 'Polygon' ? row.zone.polygon : null,
  }
}

/** La lecture d'un dossier enregistré, quel que soit son format. */
export function lireDossier(row, ville) {
  const d = row?.analysis?.dossier
  return d && typeof d === 'object' ? lireVersionne(d, row, ville) : lireRapport(row || {})
}

/** Le titre et le résumé d'un dossier dans une liste (ligne sans le détail de l'analyse). */
export function apercuDossier(row) {
  const n = Number(row.point_count)
  return {
    id: row.id, titre: texte(row.title) || 'Dossier de zone', date: row.created_at,
    detail: [row.zone?.area_km2 != null ? `${nombre(row.zone.area_km2, 2)} km²` : '', n > 0 ? pluriel(n, 'observation') : ''].filter(Boolean).join(', '),
  }
}

/** Le contour du périmètre en SVG (viewBox de 1 000 de large), quand le dossier n'a pas gardé d'image de carte. */
export function contourSvg(polygone) {
  const anneau = liste(polygone?.coordinates?.[0]).filter((p) => Number.isFinite(p?.[0]) && Number.isFinite(p?.[1]))
  if (anneau.length < 3) return null
  const xs = anneau.map((p) => p[0]), ys = anneau.map((p) => mercator(p[1]) * 180 / Math.PI)
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const echelle = 900 / Math.max(x1 - x0, y1 - y0, 1e-9), hauteur = Math.round((y1 - y0) * echelle + 100)
  const d = anneau.map((p, i) => `${i ? 'L' : 'M'}${((p[0] - x0) * echelle + 50).toFixed(1)},${(hauteur - 50 - (ys[i] - y0) * echelle).toFixed(1)}`).join('') + 'Z'
  return { viewBox: `0 0 ${Math.round((x1 - x0) * echelle + 100)} ${hauteur}`, d }
}

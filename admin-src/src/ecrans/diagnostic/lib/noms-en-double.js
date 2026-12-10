// Les noms de lieux que le fond de carte écrit déjà : quand la réponse nomme elle-même ses communes (étiquettes d'une
// couche), le plan de Mapbox écrivait les plus grandes une seconde fois, un peu à côté (Til-Châtel, Chenôve, Dijon en
// double sur les cartes de communes, nuit du 10/12/2026). Le nom du fond se masque alors par l'état `hide` que le
// plan Standard prévoit pour ses noms de lieux (featureset `place-labels`), sans toucher aux autres noms.
//
// Seul un nom que la réponse a réellement écrit à cet instant masque celui du fond : une étiquette de la réponse que la
// place manque à poser (Marey-sur-Tille, coincée entre ses voisines) laisse le fond nommer la commune. Un nom n'est donc
// jamais écrit deux fois ni effacé des deux côtés.

const NOMS_DU_FOND = { featuresetId: 'place-labels', importId: 'basemap' }
const suivis = new WeakMap()

// Les noms rendus par la réponse : `ecrits`, chaque calque de texte et le champ qu'il écrit ([{ calque, champ }]).
function nomsRendus(map, ecrits) {
  const presents = ecrits.filter((e) => map.getLayer(e.calque))
  if (!presents.length) return new Set()
  const champDe = new Map(presents.map((e) => [e.calque, e.champ]))
  const noms = new Set()
  for (const f of map.queryRenderedFeatures({ layers: presents.map((e) => e.calque) })) {
    const v = f.properties?.[champDe.get(f.layer?.id)]
    if (v != null && v !== '') noms.add(String(v))
  }
  return noms
}

// À la fin de chaque rendu : masque les noms du fond que la réponse écrit, rend ceux qu'elle n'écrit plus. Un nom masqué
// n'est plus rendu, et un nom déjà masqué ne change plus rien : le rendu s'arrête de lui-même.
function accorder(map, s) {
  let ecrits, fond
  try {
    ecrits = s.ecrits.length ? nomsRendus(map, s.ecrits) : new Set()
    fond = ecrits.size ? map.queryRenderedFeatures({ target: NOMS_DU_FOND }) : []
  } catch { return }
  for (const [id, m] of s.masques) {
    if (ecrits.has(m.nom)) continue
    s.masques.delete(id)
    try { map.setFeatureState(m.f, { hide: false }) } catch { /* fond changé */ }
  }
  for (const f of fond || []) {
    const nom = f.properties?.name
    if (f.id == null || s.masques.has(f.id) || !ecrits.has(nom)) continue
    s.masques.set(f.id, { f, nom })
    try { map.setFeatureState(f, { hide: true }) } catch { /* un fond sans ces noms */ }
  }
}

/**
 * Le fond de carte n'écrit pas une seconde fois les noms que la réponse écrit : `ecrits`, ses calques de texte et le
 * champ de chacun ([{ calque, champ }]) ; une liste vide rend au fond tous ses noms.
 */
export function masquerNomsEnDouble(map, ecrits) {
  let s = suivis.get(map)
  if (!s) {
    s = { ecrits: [], masques: new Map() }
    suivis.set(map, s)
    map.on('idle', () => accorder(map, s))
    // Un autre style efface les états : les noms se masquent de nouveau au rendu suivant.
    map.on('style.load', () => s.masques.clear())
  }
  s.ecrits = ecrits
  accorder(map, s)
}

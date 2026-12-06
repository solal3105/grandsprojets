/* Les repères que la scène pose sur la carte en HTML : le point de la
 * mairie, la punaise étiquetée de chaque projet, les photos. Leur allure est
 * dans components/demo/scene.css. Le sonar et les arcs, eux, sont dessinés
 * par la carte (signaux.js). */
import { mapboxgl } from '@admin/carte/nouvelle.js'

export function creerReperes(map) {
  let mairie = null
  const poses = []
  // Les punaises et les photos de chaque projet, pour mettre en avant celui que la visite regarde
  const parProjet = new Map()
  let enAvant = null
  // Une fois la vue d'ensemble venue, toute photo est réduite : la carte reste lisible
  let toutReduire = false

  // Deux images : la première laisse la carte placer le repère, la seconde le dévoile
  const devoiler = (el) => requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('est-pose')))
  const fiche = (cle) => {
    if (!parProjet.has(cle)) parProjet.set(cle, { punaise: null, photo: null })
    return parProjet.get(cle)
  }

  return {
    /** Le point de la mairie, d'où partent le sonar et les arcs ; `null` le retire. */
    mairie(lngLat) {
      if (!lngLat) { mairie?.remove(); mairie = null; return }
      if (mairie) { mairie.setLngLat(lngLat); return }
      const el = document.createElement('div')
      el.className = 'scene-mairie'
      el.innerHTML = '<i></i><span>Mairie</span>'
      mairie = new mapboxgl.Marker({ element: el, anchor: 'center' }).setLngLat(lngLat).addTo(map)
      devoiler(el)
    },

    punaise(lngLat, titre, { accent, etiquetteMs, cle }) {
      const el = document.createElement('div')
      el.className = 'scene-punaise'
      el.style.setProperty('--teinte', accent)
      const point = document.createElement('span')
      point.className = 'scene-punaise__point'
      el.append(point)
      if (titre) {
        const etiquette = document.createElement('span')
        etiquette.className = 'scene-punaise__etiquette'
        etiquette.textContent = titre
        el.append(etiquette)
      }
      poses.push(new mapboxgl.Marker({ element: el, anchor: 'center' }).setLngLat(lngLat).addTo(map))
      if (cle) fiche(cle).punaise = el
      devoiler(el)
      setTimeout(() => el.classList.add('est-replie'), etiquetteMs)
    },

    /* Une photo de projet, posée comme un tirage sur la carte. Elle est
     * chargée avant d'être posée : une image sans dimensions sautait à son
     * arrivée, et le repère paraissait un instant en haut à gauche. */
    photo(lngLat, url, { reduite = false, cle } = {}) {
      if (!url) return
      const img = new Image()
      img.alt = ''
      img.onload = () => {
        const el = document.createElement('div')
        el.className = 'scene-photo'
        const tirage = document.createElement('div')
        tirage.className = 'scene-photo__tirage'
        tirage.style.setProperty('--angle', `${(Math.random() * 10 - 5).toFixed(1)}deg`)
        tirage.append(img)
        el.append(tirage)
        try { poses.push(new mapboxgl.Marker({ element: el, anchor: 'bottom', offset: [0, -16] }).setLngLat(lngLat).addTo(map)) } catch { return }
        devoiler(el)
        if (cle) fiche(cle).photo = el
        // Une carte dense reçoit ses photos déjà réduites, sinon elles se recouvrent
        if ((reduite || toutReduire) && cle !== enAvant) el.classList.add('est-reduite')
        else if (cle !== enAvant) setTimeout(() => { if (cle !== enAvant) el.classList.add('est-reduite') }, 6500)
      }
      img.src = String(url)
    },

    /** Le projet que la visite regarde : sa punaise bat, sa photo se montre en grand ; `null` rend la main. */
    mettreEnAvant(cle) {
      const avant = enAvant && parProjet.get(enAvant)
      avant?.punaise?.classList.remove('est-visite')
      avant?.photo?.classList.add('est-reduite')
      enAvant = cle
      const ici = cle && parProjet.get(cle)
      ici?.punaise?.classList.add('est-visite')
      ici?.photo?.classList.remove('est-reduite')
    },

    reduirePhotos() {
      toutReduire = true
      this.mettreEnAvant(null)
      for (const { photo } of parProjet.values()) photo?.classList.add('est-reduite')
    },

    vider() {
      mairie?.remove()
      mairie = null
      for (const m of poses) m.remove()
      poses.length = 0
      parProjet.clear()
      enAvant = null
      toutReduire = false
    },
  }
}

/* Les repères que la scène pose sur la carte en HTML : le sonar de la
 * mairie, la punaise étiquetée de chaque projet, les photos. Leur allure est
 * dans components/demo/scene.css. */
import { mapboxgl } from '@admin/carte/nouvelle.js'

export function creerReperes(map) {
  let sonar = null
  const poses = []
  const photos = []
  // Une fois la vue d'ensemble venue, toute photo est réduite : la carte reste lisible
  let toutReduire = false

  // Deux images : la première laisse la carte placer le repère, la seconde le dévoile
  const devoiler = (el) => requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('est-pose')))

  return {
    sonar(lngLat) {
      sonar?.remove()
      sonar = null
      if (!lngLat) return
      const el = document.createElement('div')
      el.className = 'scene-sonar'
      el.innerHTML = '<span></span><span></span><span></span><i></i>'
      sonar = new mapboxgl.Marker({ element: el, anchor: 'center' }).setLngLat(lngLat).addTo(map)
    },

    deplacerSonar(lngLat) { sonar?.setLngLat(lngLat) },

    punaise(lngLat, titre, { accent, etiquetteMs }) {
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
      devoiler(el)
      setTimeout(() => el.classList.add('est-replie'), etiquetteMs)
    },

    /* Une photo de projet, posée comme un tirage sur la carte. Elle est
     * chargée avant d'être posée : une image sans dimensions sautait à son
     * arrivée, et le repère paraissait un instant en haut à gauche. */
    photo(lngLat, url, { reduite = false } = {}) {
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
        photos.push(el)
        // Une carte dense reçoit ses photos déjà réduites, sinon elles se recouvrent
        if (reduite || toutReduire) el.classList.add('est-reduite')
        else setTimeout(() => el.classList.add('est-reduite'), 6500)
      }
      img.src = String(url)
    },

    reduirePhotos() {
      toutReduire = true
      for (const el of photos) el.classList.add('est-reduite')
    },

    vider() {
      sonar?.remove()
      sonar = null
      for (const m of poses) m.remove()
      poses.length = 0
      photos.length = 0
      toutReduire = false
    },
  }
}

<template>
  <!-- Les films des modules, sur l'écran du salon. Deux crans : le choix du
       module, puis son film, qui prend toute la place. Le retour de la barre
       (VideoView) remonte du film au choix, puis du choix à la vidéo. -->
  <div class="absolute inset-0 overflow-y-auto">
    <div v-if="!film" class="choix">
      <ul class="choix__grille" aria-label="Les films des cinq modules">
        <li v-for="f in films" :key="f.key">
          <button type="button" class="carte-film" :class="f.socle" @click="lancer(f)">
            <span class="carte-film__image">
              <img :src="f.affiche" alt="" loading="lazy" decoding="async">
              <span class="carte-film__lecture" aria-hidden="true">
                <Icone :icone="PlayIcon" class="w-7 h-7 translate-x-0.5" />
              </span>
            </span>
            <span class="carte-film__texte">
              <span class="carte-film__nom">{{ f.nom }}</span>
              <span class="carte-film__duree">{{ dureeLisible(f.duree) }}</span>
            </span>
          </button>
        </li>
      </ul>
    </div>

    <div v-else class="lecteur-film">
      <LecteurSalon
        :key="film.key"
        :src="film.fichier"
        :affiche="film.affiche"
        :libelle="`Film du module ${film.nom}`"
        nom="le film"
        :duree="film.duree"
        :sous-titres="film.sousTitres"
        avec-son
        remplir
        @avance="emit('geste')"
        @fin="revenir"
      />
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { PlayIcon } from '@hugeicons/core-free-icons'
import Icone from '@/components/Icone.vue'
import LecteurSalon from './LecteurSalon.vue'
import { modules } from '../data/modules.js'
import { filmsModules } from '../data/filmsModules.js'

/* L'ordre et les noms sont ceux des modules du site ; un module sans film
 * n'apparaît pas. */
const films = modules
  .filter((m) => filmsModules[m.key])
  .map((m) => ({ key: m.key, nom: m.name, socle: m.tone.socle, ...filmsModules[m.key] }))

// `etat` dit à la barre de l'écran où on en est ; `geste` compte comme un
// toucher pour la veille : un film qu'on regarde ne se referme pas.
const emit = defineEmits(['etat', 'geste'])

const film = ref(null)

// Lancé d'un geste du visiteur : le lecteur part avec le son s'il le peut
function lancer(f) {
  film.value = f
  emit('etat', { niveau: 1, titre: f.nom, retour: 'Revenir aux films' })
}

// Remonte d'un cran : du film au choix. Rend false s'il n'y avait pas de film.
function revenir() {
  if (!film.value) return false
  film.value = null
  emit('etat', { niveau: 0 })
  return true
}

function dureeLisible(s) {
  const t = Math.round(s || 0)
  const m = Math.floor(t / 60)
  const r = t % 60
  if (!m) return `${r} s`
  return r ? `${m} min ${String(r).padStart(2, '0')}` : `${m} min`
}

defineExpose({ revenir })
</script>

<style scoped>
/* Le choix : les cinq films en grille, l'image du film puis un aplat de la
   couleur du module qui porte son nom. Trois par ligne sur un écran large, deux
   sur une tablette, un seul sur un téléphone. */
.choix {
  max-width: 1280px;
  margin: 0 auto;
  padding: 24px 16px 32px;
}
.choix__grille {
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
}
@media (min-width: 640px) {
  .choix { padding: 32px 24px 40px; }
  .choix__grille { grid-template-columns: repeat(2, 1fr); gap: 20px; }
}
@media (min-width: 1024px) {
  .choix__grille { grid-template-columns: repeat(6, 1fr); gap: 24px; }
  /* Trois films sur la première ligne, deux centrés sur la seconde */
  .choix__grille > li { grid-column: span 2; }
  .choix__grille > li:nth-child(4) { grid-column: 2 / span 2; }
}
.carte-film {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-radius: 16px;
  overflow: hidden;
  text-align: left;
  color: #fff;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  -webkit-tap-highlight-color: transparent;
}
.carte-film:hover { transform: scale(1.02); }
.carte-film:active { transform: scale(0.98); }
.carte-film:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 4px;
}
.carte-film__image {
  position: relative;
  display: block;
  aspect-ratio: 16 / 9;
  background: #000;
}
.carte-film__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.carte-film__lecture {
  position: absolute;
  left: 50%;
  top: 50%;
  display: grid;
  place-items: center;
  width: 64px;
  height: 64px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  transform: translate(-50%, -50%);
}
.carte-film__texte {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px 16px;
}
.carte-film__nom {
  font-family: var(--font-heading);
  font-weight: 600;
  font-size: 20px;
  line-height: 1.2;
}
.carte-film__duree {
  flex-shrink: 0;
  font-size: 14px;
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.85);
}

/* Le film : toute la place disponible, les commandes dessous pour ne pas
   cacher les sous-titres. */
.lecteur-film {
  display: flex;
  flex-direction: column;
  height: 100%;
  padding: 16px;
}
@media (min-width: 640px) {
  .lecteur-film { padding: 20px 24px 24px; }
}

@media (prefers-reduced-motion: reduce) {
  .carte-film { transition: none; }
}
</style>

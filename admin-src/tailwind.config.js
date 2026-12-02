import site from '../home-src/tailwind.config.js'

/** @type {import('tailwindcss').Config} */
// Les couleurs, polices et ombres sont celles du site vitrine (home-src) :
// la console les reprend telles quelles et n'ajoute que ce dont un outil de
// travail a besoin, le thème sombre.
export default {
  presets: [site],
  content: [
    './src/**/*.{vue,js}',
    '../home-src/src/components/inspira/*.vue',
    '../home-src/src/components/ui/*.{vue,js}',
  ],
  // La console bascule son thème par l'attribut data-theme ; un écran le
  // recopie sur sa racine (src/lib/monter.js).
  darkMode: ['variant', '&:is([data-theme="dark"] *)'],
  theme: {
    extend: {
      colors: {
        nuit: { DEFAULT: '#111113', carte: '#18181B' },
        'amber-soft': '#FBF3E0',
      },
    },
  },
}

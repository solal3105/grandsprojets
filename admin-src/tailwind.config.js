/** @type {import('tailwindcss').Config} */
// Les jetons de la refonte du site vitrine (home-src), repris pour la console :
// encre, papier, filets, une couleur par module. Quand la refonte sera fusionnée,
// les deux configurations partageront un seul preset.
export default {
  content: ['./src/**/*.{vue,js}'],
  // La console bascule son thème par l'attribut data-theme ; l'écran le recopie
  // sur sa racine, dans son ombre (src/lib/monter.js).
  darkMode: ['variant', '&:is([data-theme="dark"] *)'],
  theme: {
    extend: {
      colors: {
        ink: '#0B0B0C',
        'ink-soft': '#4B4B50',
        'ink-muted': '#6B6B70',
        'ink-hover': '#2A2A2D',
        paper: '#FAFAF8',
        line: 'rgba(0, 0, 0, 0.07)',
        nuit: { DEFAULT: '#111113', carte: '#18181B', filet: 'rgba(255,255,255,0.08)' },
        mod: {
          carte: '#C4002A',
          'carte-soft': '#F9E6EA',
          travaux: '#B45309',
          'travaux-soft': '#F8EEE6',
          participer: '#1B5FA8',
          'participer-soft': '#E8EFF6',
          diagnostic: '#7546CC',
          'diagnostic-soft': '#F1ECFA',
        },
        'amber-ink': '#8A5D00',
        'amber-soft': '#FBF3E0',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      letterSpacing: { display: '-0.035em', titre: '-0.025em' },
      boxShadow: {
        pill: '0 1px 2px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.05)',
        flottant: '0 24px 64px -16px rgba(0, 0, 0, 0.18), 0 2px 6px rgba(0, 0, 0, 0.04)',
      },
    },
  },
  plugins: [],
}

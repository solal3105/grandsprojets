/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#FF0037',
        // #FF0037 plafonne a 3,96:1 sur blanc : insuffisant pour du texte.
        // Cette declinaison tient 5,6:1 a teinte identique.
        'primary-ink': '#C4002A',
        'primary-light': 'rgba(255, 0, 55, 0.06)',
        'primary-10': 'rgba(255, 0, 55, 0.10)',
        amber: '#F2B327',
        // Declinaisons lisibles : l'ambre et le vert de marque sont trop clairs
        // pour du texte sur blanc, le violet trop sombre pour du texte sur noir.
        'amber-ink': '#8A5D00',
        green: '#5AAB7D',
        'green-ink': '#2F7551',
        purple: '#4E2BFF',
        'purple-light': '#A594FF',
        teal: '#0E7C86',
        // La marque d'Open Projets Chantiers, reprise telle quelle de sa rampe
        // (crans 500, 700, 200 et 50). Presenter ce produit en violet sur fond
        // noir donnait une fausse idee de l'outil avant meme le clic.
        chantiers: '#14AE5C',
        'chantiers-ink': '#09773C', // 5,7:1 sur blanc : le seul cran lisible en texte
        'chantiers-border': '#B9EFD2',
        'chantiers-bg': '#F0FCF6',
        /* Les cinq modules, en une seule gamme. Meme profondeur, meme
         * intensite, cinq teintes assez espacees sur la roue pour qu'on ne
         * confonde jamais deux sections : cramoisi, ocre, emeraude, bleu,
         * violet. Chaque ton tient au moins 5:1 sur blanc, il sert donc aussi
         * bien de fond de capture que de texte d'accent.
         * Le cramoisi est celui de la marque, les quatre autres sont cales
         * dessus. Le ton `-soft` est le meme melange a 10% sur blanc. */
        mod: {
          carte: '#C4002A',
          'carte-soft': '#F9E6EA',
          travaux: '#B45309',
          'travaux-soft': '#F8EEE6',
          chantiers: '#0B7A4A',
          'chantiers-soft': '#E7F2ED',
          participer: '#1B5FA8',
          'participer-soft': '#E8EFF6',
          diagnostic: '#7546CC',
          'diagnostic-soft': '#F1ECFA',
          // Le violet du Diagnostic en texte sur fond d'encre (9:1)
          'diagnostic-light': '#C3B2F5',
        },
        /* La refonte : un noir d'encre pour le texte et les boutons pleins,
         * deux gris de texte qui tiennent 7:1 et 5:1 sur blanc, un blanc cassé
         * pour les sections qui alternent. La couleur reste aux modules. */
        ink: '#0B0B0C',
        'ink-soft': '#4B4B50',
        'ink-muted': '#6B6B70',
        paper: '#FAFAF8',
        line: 'rgba(0, 0, 0, 0.07)',
        // Le survol d'un bouton d'encre : un cran plus clair
        'ink-hover': '#2A2A2D',
        // La barre du navigateur dessiné autour des captures, clair et sombre
        chrome: { DEFAULT: '#F6F6F5', dark: '#232325', 'dark-frame': '#1C1C1E' },
        dark: '#111111',
        'gray-text': '#555555',
        // Gris secondaire reellement lisible (5,3:1). Remplace les opacites
        // appliquees a gray-text, qui tombaient a 2,3:1.
        'gray-muted': '#6B6B6B',
        'gray-bg': '#FAFAFA',
        'gray-border': 'rgba(0, 0, 0, 0.08)',
      },
      fontFamily: {
        heading: ['"Space Grotesk"', 'sans-serif'],
        body: ['Inter', 'sans-serif'],
      },
      maxWidth: {
        container: '1280px',
        page: '1200px',
      },
      letterSpacing: {
        'tight-hero': '-1.824px',
        // Le nom d'un module, en gros et en Space Grotesk : resserre juste
        // assez pour qu'il se tienne comme un logotype.
        'tight-name': '-0.6px',
        // Les titres de la refonte, en Space Grotesk : serrés en proportion
        // de leur taille, pas d'une valeur fixe
        display: '-0.035em',
        titre: '-0.025em',
      },
      boxShadow: {
        card: '0 24px 64px -12px rgba(0, 0, 0, 0.10)',
        // Sur le gris de fond, une pastille blanche sans ombre ne se detache
        // plus du tout : ce cran la repose sans la faire flotter.
        pill: '0 1px 2px rgba(0, 0, 0, 0.04), 0 4px 12px rgba(0, 0, 0, 0.05)',
        // L'elevation d'une capture d'ecran presentee comme un objet.
        capture: '0 32px 80px -16px rgba(0, 0, 0, 0.18), 0 8px 24px -8px rgba(0, 0, 0, 0.10)',
        // Le cadre d'une capture ou d'une vidéo posée sur la page, avec son filet
        cadre: '0 40px 100px -30px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(0, 0, 0, 0.06)',
        // Ce qui flotte au-dessus du contenu : menu déroulant, formulaire, bouton de lecture
        flottant: '0 24px 64px -16px rgba(0, 0, 0, 0.18), 0 2px 6px rgba(0, 0, 0, 0.04)',
        // La même élévation sur un fond d'encre, où l'ombre doit être plus dense
        sombre: '0 30px 80px -20px rgba(0, 0, 0, 0.6)',
      },
      dropShadow: {
        // Le téléphone dessiné, posé devant une capture ou sur le fond
        telephone: '0 30px 40px rgba(0, 0, 0, 0.28)',
        'telephone-doux': '0 24px 32px rgba(0, 0, 0, 0.16)',
      },
    },
  },
  plugins: [],
}

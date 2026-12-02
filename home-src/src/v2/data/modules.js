import { Map as MapIcon, HardHat, ClipboardCheck, Megaphone, ScanSearch } from 'lucide-vue-next'
import { spaceUrl } from '@/data/siteUrls.js'

/* Les quatre modules de la plateforme.
 *
 * Source unique : l'accueil et les pages de modules (/carte, /travaux...) lisent
 * toutes ce fichier. Chaque affirmation ici doit etre verifiable dans le code
 * du produit : une vitrine qui promet ce que le produit ne fait pas se retourne
 * contre nous au premier rendez-vous.
 *
 * `side` porte la distinction structurante : trois modules produisent une page
 * que l'habitant consulte, le quatrieme un rapport que seule l'equipe utilise.
 *
 * Les classes Tailwind sont ecrites en toutes lettres : le scanner ne sait pas
 * reconstruire `text-${accent}`. */

export const SIDE_PUBLIC = 'habitants'
export const SIDE_INTERNAL = 'collectivite'

/* Chantiers est un module de la suite au meme titre que les autres, mais son
 * espace de travail est servi par un autre domaine. L'adresse vit donc ici,
 * avec le module qui s'en sert, et nulle part ailleurs. */
export const CHANTIERS_URL = 'https://openprojets-chantiers.com/'
export const ARRETE_URL = 'https://openprojets-chantiers.com/arrete/'
// Le meme generateur sur la tablette d'un stand : il ne retient rien d'un visiteur a
// l'autre, le brouillon du precedent ne s'affiche jamais au suivant
export const ARRETE_STAND_URL = `${ARRETE_URL}?stand=1`

// L'assistant de diagnostic terrain, en bêta : sur l'écran du salon, le bouton
// Diagnostic l'ouvre directement, à la place de la reproduction de la vitrine.
export const DIAGNOSTIC_ASSISTANT_URL = 'https://assistant-diagnostic-terrain.netlify.app/'
/* L'espace de travail lui-meme. Son ecran d'accueil porte « Essayer la démo » :
 * sans compte, avec un jeu de donnees deja rempli, et rien qui sorte de
 * l'appareil du visiteur. C'est ce que la vitrine embarque. */
export const CHANTIERS_APP_URL = 'https://openprojets-chantiers.com/app/'
// La meme, entree directement dans sa demonstration : sans l'ecran de connexion
export const CHANTIERS_DEMO_URL = `${CHANTIERS_APP_URL}?demo`

/* `demo` : l'outil lui-meme, tel qu'on le montre en direct. La page du module
 * l'embarque, et l'ecran du salon (/video) l'ouvre tel quel par-dessus sa
 * video. `titre` nomme le cadre, `consigne` dit au visiteur quoi y faire. Le
 * Diagnostic n'en a pas : l'assistant vit derriere un compte, la vitrine le
 * montre par ses captures. */

/* Les noms, arrêtés le 10 septembre 2026 : `name` est le nom complet (titres
 * de page, menus, document d'estimation, messages), `short` le nom d'usage
 * (boutons, pastilles étroites, phrases qui renvoient d'un module à l'autre).
 * La clé `participer` reste l'adresse du module Signalement : les liens déjà
 * partagés continuent de fonctionner. */
export const modules = [
  {
    key: 'carte',
    forme: 'cercle',
    name: 'Carte des projets urbains',
    short: 'Carte',
    side: SIDE_PUBLIC,
    icon: MapIcon,
    teinte: '#C4002A',
    tone: { text: 'text-mod-carte', bg: 'bg-mod-carte-soft', socle: 'bg-mod-carte' },
    capture: {
      src: 'img/modules/carte.webp',
      largeur: 1800,
      hauteur: 1125,
      alt: "L'espace de démonstration de la Métropole de Lyon, ouvert sur la catégorie urbanisme : les projets en cartes illustrées à gauche, l'emprise de l'un d'eux tracée sur la carte.",
    },
    live: { url: spaceUrl('metropole-lyon', 'carte'), label: "Ouvrir l'espace de démonstration" },
    showcase: 'carte',
    demo: {
      url: spaceUrl('metropole-lyon', 'carte'),
      titre: 'Carte des projets, espace de démonstration Métropole de Lyon',
      consigne: "L'espace de démonstration de la Métropole de Lyon. Ouvrez une catégorie, puis un projet.",
    },
    h1: "Vos projets d'aménagement deviennent une carte que vos habitants consultent",
    tagline: "Chaque projet a sa page, que vos habitants partagent et que les moteurs de recherche référencent.",
    titres: { combine: "Ce module travaille avec les autres" },
    problem: "Vos projets existent dans des délibérations et des PDF. Vos habitants ne les trouvent pas.",
    produces: "Vous placez chaque projet sur une carte publique, avec sa description, ses photos et ses documents. Vos habitants la consultent sur leur téléphone, sans compte ni application.",
    /* Les fonctions du module, une par planche, chacune montree par une
     * capture prise sur l'espace de demonstration. Ce que la page ne peut pas
     * montrer, elle ne le raconte pas : ces affirmations sont toutes visibles
     * a l'ecran d'a cote. `accueil` marque les trois que montre la page
     * d'accueil et dit qui s'en sert (voir ACTEURS). `capture.loupe` met
     * une loupe sur une capture dense, et `comparaison` remplace la capture
     * par deux images du même cadrage que le visiteur compare au curseur
     * (components/CaptureFonction.vue). */
    features: [
      {
        titre: "Vos projets sont rangés par catégorie, chacun avec sa photo",
        texte: "Le visiteur choisit une catégorie, puis un projet. Le projet s'affiche alors sur le plan, en point, en ligne ou en zone selon ce qu'il est sur le terrain.",
        points: [
          "Vous choisissez l'icône et la couleur de chaque catégorie.",
        ],
        capture: {
          src: 'img/modules/carte/navigation.webp', largeur: 1800, hauteur: 1125,
          alt: "La carte ouverte sur la catégorie urbanisme : les projets en cartes illustrées à gauche, l'emprise de l'un d'eux tracée sur le plan.",
        },
      },
      {
        accueil: 'habitants',
        titre: "Le visiteur compare son quartier en 1960, en 1980 et aujourd'hui",
        texte: "Il passe du plan au satellite, ou aux photographies aériennes de 1960 et de 1980, pour voir ce qu'il y avait avant le projet.",
        points: [
          "Huit fonds sont au choix : plan clair, sombre, couleur ou bleu nuit, satellite, 1960, 1980 et transports.",
          "Faites glisser le curseur de la capture pour comparer 1960 et 2025 sur le projet Lyon Confluence phase 2.",
        ],
        capture: {
          src: 'img/modules/carte/fonds.webp', largeur: 1800, hauteur: 1125,
          alt: 'Le sélecteur de fond de carte ouvert, avec ses vignettes.',
        },
        // Le même cadrage pris avec les deux fonds, sur l'espace de démonstration
        comparaison: {
          avant: {
            libelle: '1960', src: 'img/modules/carte/comparaison-1960.webp', largeur: 1800, hauteur: 1125,
            alt: "La carte de démonstration de la Métropole de Lyon sur la photographie aérienne de 1960 : le périmètre du projet Lyon Confluence phase 2 couvre des voies ferrées et des bâtiments industriels au bord du Rhône. La fiche du projet est ouverte à droite.",
          },
          apres: {
            libelle: '2025', src: 'img/modules/carte/comparaison-2025.webp', largeur: 1800, hauteur: 1125,
            alt: 'Le même cadrage sur la photographie satellite de 2025, avec le périmètre du projet Lyon Confluence phase 2 et sa fiche ouverte à droite.',
          },
        },
      },
      {
        accueil: 'habitants',
        titre: "Chaque projet a sa page, que vos habitants partagent",
        texte: "La page réunit la photo, la description, l'article et les documents du projet. Elle a sa propre adresse et apparaît dans les résultats des moteurs de recherche.",
        points: [
          "Vos documents de concertation en PDF se lisent dans la page, sans téléchargement.",
          "En bas de page, le visiteur trouve les autres projets de la même catégorie.",
        ],
        capture: {
          src: 'img/modules/carte/fiche.webp', largeur: 1800, hauteur: 1125,
          alt: "La fiche d'un projet : sa photo, son titre, sa description, et la carte de sa localisation en fond.",
        },
      },
      {
        titre: "La carte passe en 3D et montre la hauteur des bâtiments",
        texte: "Un bouton affiche le relief du terrain et les bâtiments à leur hauteur réelle. Un projet de tour ou de nouvelle rue se comprend d'un coup d'œil.",
        points: [
          "Le visiteur tourne et incline la carte, et la boussole la remet au nord.",
        ],
        capture: {
          src: 'img/modules/carte/relief.webp', largeur: 1800, hauteur: 1125,
          alt: 'Un quartier vu en relief : les bâtiments sortent du plan à leur hauteur réelle.',
        },
      },
      {
        titre: "La carte passe en mode sombre avec le téléphone du visiteur",
        texte: "Si son téléphone est réglé en mode sombre, la carte et son fond passent en sombre aussi. Le visiteur peut aussi choisir lui-même.",
        points: [],
        capture: {
          src: 'img/modules/carte/sombre.webp', largeur: 1800, hauteur: 1125,
          alt: 'La même carte en mode sombre, fond de plan compris.',
        },
      },
      {
        titre: "Le visiteur cherche son adresse ou se localise",
        texte: "Il tape une adresse, trouvée dans la Base Adresse Nationale, ou il demande sa position. Un cercle montre alors la précision réelle de sa localisation.",
        points: [],
        capture: {
          src: 'img/modules/carte/recherche.webp', largeur: 1800, hauteur: 1125,
          alt: "La recherche d'adresse ouverte, avec ses propositions sous le champ.",
        },
      },
      {
        titre: "Vos agents retrouvent tous les projets dans une seule liste",
        texte: "Chaque projet y apparaît avec sa photo, sa catégorie, sa date et son état. Vos agents cherchent un projet, filtrent par catégorie et trient la liste.",
        points: [
          "Trois onglets séparent tous les projets, ceux qui attendent une validation et ceux validés.",
        ],
        capture: {
          src: 'img/modules/carte/gestion.webp', largeur: 1800, hauteur: 1125,
          alt: "La liste des projets d'un espace dans l'administration, avec leur vignette, leur catégorie et leur état.",
        },
      },
      {
        titre: "Un projet se crée avec trois informations",
        texte: "Son nom, sa catégorie et son tracé sur la carte suffisent. La description, la photo et les documents s'ajoutent plus tard.",
        points: [],
        capture: {
          src: 'img/modules/carte/creation.webp', largeur: 1800, hauteur: 1125,
          alt: "Le formulaire de création d'un projet : son nom, ses catégories en pastilles, sa description courte.",
        },
      },
      {
        accueil: 'services',
        titre: "Un assistant rédige la fiche, vous la relisez",
        texte: "Il repère ce qui manque à la fiche, puis propose une description courte ou un article complet. Rien n'est publié sans votre accord.",
        points: [
          "Avec la recherche web activée, il s'appuie sur des sources et les cite.",
        ],
        capture: {
          src: 'img/modules/carte/assistant.webp', largeur: 1800, hauteur: 1125,
          alt: "Le panneau de l'assistant de rédaction : la complétion du dossier à 40%, la recherche web activée, et les deux boutons de génération.",
        },
      },
      {
        titre: "La carte porte votre nom, vos logos et votre couleur",
        texte: "Vous réglez vous-même le nom affiché, vos logos pour le mode clair et le mode sombre, l'icône d'onglet, votre couleur et le fond de carte de départ.",
        points: [
          "Le code de votre espace donne l'adresse de votre carte, par exemple openprojets.com/ville/metropole-lyon/carte.",
        ],
        capture: {
          src: 'img/modules/carte/marque.webp', largeur: 1800, hauteur: 1125,
          alt: "L'écran d'identité de l'espace : le nom affiché, le code de la ville, et les deux logos clair et sombre.",
        },
      },
    ],
    synergies: [
      { vers: 'participer', texte: "Les signalements de vos habitants s'affichent sur la même carte que vos projets." },
      { vers: 'travaux', texte: "Les chantiers en cours ont leur propre carte, avec leurs dates, pour ne pas se mélanger aux projets à long terme." },
      { vers: 'chantiers', texte: "Les demandes de travaux des entreprises s'instruisent dans Chantiers, pas sur la carte publique." },
    ],
  },
  {
    key: 'travaux',
    forme: 'barre',
    name: 'Travaux du quotidien',
    short: 'Travaux',
    side: SIDE_PUBLIC,
    icon: HardHat,
    teinte: '#B45309',
    tone: { text: 'text-mod-travaux', bg: 'bg-mod-travaux-soft', socle: 'bg-mod-travaux' },
    capture: {
      src: 'img/modules/travaux.webp',
      largeur: 1800,
      hauteur: 1125,
      alt: "Les chantiers d'une métropole entière sur une seule carte, chaque emprise colorée selon son avancement.",
    },
    live: { url: spaceUrl('metropole-lyon', 'travaux'), label: "Ouvrir l'espace de démonstration" },
    showcase: 'travaux',
    demo: {
      url: spaceUrl('metropole-lyon', 'travaux'),
      titre: 'Module Travaux, espace de démonstration Métropole de Lyon',
      consigne: "Le module Travaux sur l'espace de démonstration de la Métropole de Lyon. Faites glisser le curseur du calendrier : la carte ne garde que les chantiers ouverts ce jour-là.",
    },
    h1: "Vos riverains savent enfin quand la rue rouvre",
    tagline: "Chaque chantier apparaît sur la carte avec son emprise, ses dates et son avancement.",
    titres: { combine: "Ce module travaille avec les autres" },
    problem: "Vos services savent quand la rue rouvre, mais les riverains l'ignorent, alors ils appellent l'accueil.",
    produces: "Vous publiez vos chantiers sur une carte à part, avec leurs dates. Le riverain choisit un jour et voit les chantiers ouverts ce jour-là.",
    /* Les fonctions du module, une par planche, chacune montree par une
     * capture prise sur l'espace de demonstration, ou dans son administration.
     * Ce que la page ne peut pas montrer, elle ne le raconte pas. */
    features: [
      {
        accueil: 'habitants',
        titre: "Tous vos chantiers sur une carte, colorés selon leur avancement",
        texte: "Chaque chantier montre sa zone réelle, en rouge au démarrage puis en vert à l'approche de la fin. Le riverain voit d'un coup d'œil ce qui est ouvert près de chez lui.",
        points: [
          "Dans cette vue, la carte n'affiche que les chantiers, sans les projets.",
        ],
        capture: {
          src: 'img/modules/travaux/ensemble.webp', largeur: 1800, hauteur: 1125,
          alt: "Les chantiers d'une métropole entière sur une seule carte, chaque emprise colorée selon son avancement.",
        },
      },
      {
        accueil: 'habitants',
        titre: "Le riverain choisit un jour et voit les chantiers ouverts ce jour-là",
        texte: "Il fait glisser un curseur sur le calendrier, et la carte ne garde que les chantiers de cette date. Un graphique montre les périodes les plus chargées.",
        points: [
          "Un bouton ramène à aujourd'hui.",
        ],
        capture: {
          src: 'img/modules/travaux/chronologie.webp', largeur: 1800, hauteur: 1125,
          alt: "La chronologie ouverte : le nombre de chantiers en cours à la date choisie, l'histogramme de la période et le curseur.",
        },
      },
      {
        titre: "Le riverain filtre par type de travaux, par commune et par état",
        texte: "Chaque choix affiche à côté le nombre de chantiers concernés, avant même de cliquer. Les trois filtres se combinent.",
        points: [],
        capture: {
          src: 'img/modules/travaux/filtres.webp', largeur: 1800, hauteur: 1125,
          alt: 'Le panneau des filtres : la nature des travaux, avec le nombre de chantiers en face de chaque valeur.',
        },
      },
      {
        titre: "Un clic sur un chantier ouvre sa fiche",
        texte: "La fiche donne le type de travaux, la commune, l'état, les dates de début et de fin, l'avancement en jours et l'adresse.",
        points: [
          "L'adresse exacte s'affiche si vos données la contiennent.",
        ],
        capture: {
          src: 'img/modules/travaux/fiche.webp', largeur: 1800, hauteur: 1125,
          alt: "La fiche d'un chantier ouverte sur la carte : sa nature, son état, sa période et son adresse.",
        },
      },
      {
        accueil: 'services',
        titre: "Vos agents saisissent les chantiers, ou la carte lit vos données",
        texte: "Soit vos agents créent les chantiers un par un, soit vous donnez l'adresse d'un fichier GeoJSON publié par votre SIG ou votre portail de données ouvertes, et la carte se met à jour à partir de ce fichier.",
        points: [
          "L'espace de démonstration lit ainsi les données ouvertes de la Métropole de Lyon.",
          "Passer d'un mode à l'autre ne supprime aucun chantier déjà saisi.",
        ],
        capture: {
          src: 'img/modules/travaux/configuration.webp', largeur: 1800, hauteur: 1125,
          alt: "La configuration du module : l'activation, puis le choix entre la base interne et un flux GeoJSON externe.",
        },
      },
      {
        titre: "Vous ouvrez le module au public quand vous êtes prêts",
        texte: "Chaque module a son interrupteur dans votre administration. Vous activez Travaux, et son bouton apparaît sur votre carte publique.",
        points: [],
        capture: {
          src: 'img/modules/travaux/activation.webp', largeur: 1800, hauteur: 1125,
          alt: "La liste des modules d'un espace, chacun avec son interrupteur et son état.",
        },
      },
    ],
    synergies: [
      { vers: 'carte', texte: "Vos projets d'aménagement restent sur leur propre carte, à part des chantiers du jour." },
      { vers: 'participer', texte: "Un habitant gêné par un chantier peut le signaler depuis le même site." },
      { vers: 'chantiers', texte: "Chantiers sert à instruire les permissions de voirie et les arrêtés, avant que les travaux commencent." },
    ],
  },
  {
    /* Ce module a son propre espace de travail, sur son propre domaine. C'est
     * la seule difference avec les quatre autres, et elle est dite sur la page
     * plutot que rattrapee par une section a part sur l'accueil.
     *
     * Source des affirmations : le produit lui-meme (openprojets_chantiers,
     * README et landing/llms.txt). Deux choses annoncees ailleurs ne figurent
     * pas ici faute d'avoir ete retrouvees dans le code : la page publique par
     * QR code, et la reprise automatique des chantiers autorises par le module
     * Travaux. */
    key: 'chantiers',
    forme: 'triangle',
    name: 'Chantiers et arrêtés',
    short: 'Chantiers',
    side: SIDE_INTERNAL,
    icon: ClipboardCheck,
    teinte: '#0B7A4A',
    tone: { text: 'text-mod-chantiers', bg: 'bg-mod-chantiers-soft', socle: 'bg-mod-chantiers' },
    capture: {
      src: 'img/chantiers/instruction.webp',
      largeur: 1440,
      hauteur: 900,
      alt: "L'écran d'instruction : le gestionnaire de voirie lit une demande de permission et choisit de l'approuver, de demander une modification ou de la refuser.",
    },
    live: { url: CHANTIERS_URL, label: 'Ouvrir le site du module' },
    aussi: { url: ARRETE_URL, label: 'Générer un arrêté, sans compte' },
    note: "Ce module a son propre site et son propre abonnement. Son espace de travail est réservé à vos services, à vos communes et aux entreprises.",
    showcase: 'chantiers',
    /* L'espace de travail est derriere invitation, mais il s'ouvre aussi en
     * demonstration sans compte, avec un jeu de donnees deja rempli : le
     * visiteur manipule le produit, pas une capture. */
    demo: {
      url: CHANTIERS_DEMO_URL,
      titre: 'Open Projets Chantiers, espace de travail en démonstration',
      consigne: "La démonstration de Chantiers, déjà remplie et sans compte. Vos essais restent sur votre appareil.",
    },
    h1: "Vos permissions de voirie et vos arrêtés de circulation s'instruisent en ligne",
    tagline: "Les entreprises déposent leurs demandes en ligne. Vos services et vos communes y répondent dans le même dossier, et l'arrêté sort rédigé.",
    titres: { combine: 'Ce module travaille avec les autres', },
    problem: "Une demande de voirie circule en pièces jointes, entre le gestionnaire, la commune et l'entreprise. Personne ne sait où en est le dossier, et l'arrêté se retape à chaque fois.",
    produces: "Chaque demande devient un dossier en ligne, que partagent l'entreprise, vos services et la commune. La permission et l'arrêté en sortent rédigés, avec le plan des travaux.",
    /* Les fonctions du module, une par planche, photographiees dans sa
     * demonstration publique, celle qui s'ouvre sans compte. */
    features: [
      {
        accueil: 'services',
        titre: "Un seul dossier pour la permission, l'arrêté et le suivi du chantier",
        texte: "L'entreprise, le gestionnaire de voirie et la commune échangent dans le même fil de messages datés. Le gestionnaire approuve la demande, demande une modification ou refuse.",
        points: [
          "La demande indique la période, la nature des travaux et leur emprise, dessinée sur une carte.",
        ],
        capture: {
          src: 'img/modules/chantiers/instruction.webp', largeur: 1800, hauteur: 1125, loupe: true,
          alt: "Un dossier ouvert : ses trois volets, le fil daté de la demande, et les trois décisions possibles.",
        },
      },
      {
        accueil: 'entreprises',
        titre: "L'entreprise dépose et suit ses demandes elle-même",
        texte: "Elle dépose en ligne, voit où en est chacune de ses demandes et reçoit un courriel à chaque étape.",
        points: [
          "Elle entre par le lien reçu par courriel, sans mot de passe.",
          "Invitée par plusieurs collectivités, elle retrouve toutes ses demandes au même endroit.",
        ],
        capture: {
          src: 'img/modules/chantiers/demandeur.webp', largeur: 1800, hauteur: 1125,
          alt: "Le portail d'un demandeur : ses demandes, leur référence, leur date et leur état.",
        },
      },
      {
        titre: "Une carte montre tous les dossiers du territoire, en cours ou autorisés",
        texte: "Chaque dossier est coloré selon son étape, de la demande en attente au chantier terminé. Choisissez une date pour ne voir que les chantiers prévus ce jour-là.",
        points: [],
        capture: {
          src: 'img/modules/chantiers/carte.webp', largeur: 1800, hauteur: 1125,
          alt: 'La carte des chantiers du territoire, avec la légende de leurs états.',
        },
      },
      {
        accueil: 'tous',
        titre: "Le générateur d'arrêtés est gratuit et ouvert à tous, sans compte",
        texte: "Choisissez la situation et l'adresse : l'arrêté sort rédigé, avec ses visas, ses considérants, ses articles et la signalisation à poser.",
        points: [
          "Onze situations sont prévues, de la tranchée au tournage d'un film.",
          "Vous recevez l'arrêté en PDF, Word et OpenDocument, avec l'avis d'affichage et les notes qui l'accompagnent.",
        ],
        capture: {
          src: 'img/modules/chantiers/arrete.webp', largeur: 1800, hauteur: 1125, loupe: true,
          alt: "Le générateur d'arrêtés sur son exemple : deux actes rédigés, l'arrêté de circulation et la permission de voirie, avec l'en-tête de la commune, le titre de l'arrêté et ses visas.",
        },
      },
    ],
    synergies: [
      { vers: 'travaux', texte: "Travaux montre vos chantiers en cours aux riverains, sur la carte publique." },
      { vers: 'carte', texte: "Vos grands projets d'aménagement ont leur propre carte publique, à part des autorisations de voirie." },
      { vers: 'participer', texte: "Un riverain gêné par un chantier peut vous le signaler depuis votre carte publique." },
    ],
  },
  {
    key: 'participer',
    forme: 'arche',
    name: 'Signalement',
    short: 'Signalement',
    side: SIDE_PUBLIC,
    icon: Megaphone,
    teinte: '#1B5FA8',
    tone: { text: 'text-mod-participer', bg: 'bg-mod-participer-soft', socle: 'bg-mod-participer' },
    capture: {
      src: 'img/modules/participer.webp',
      largeur: 1800,
      hauteur: 1125,
      alt: "Les signalements publiés d'une ville, listés avec leur statut à gauche et posés sur la carte à droite.",
    },
    live: { url: spaceUrl('villedelyon', 'participer'), label: "Ouvrir l'espace de démonstration" },
    showcase: 'participer',
    demo: {
      url: spaceUrl('villedelyon', 'participer'),
      titre: 'Module Signalement, espace de démonstration',
      consigne: "L'espace de démonstration de la Ville de Lyon. Déposez un signalement, ou ouvrez Explorer pour lire ceux déjà publiés.",
    },
    h1: "Vos habitants vous signalent ce qui ne va pas, et suivent votre réponse",
    tagline: "Un habitant signale un problème depuis son téléphone, sans créer de compte. Vous choisissez ce qui devient public.",
    titres: { combine: "Ce module travaille avec les autres" },
    problem: "Les demandes arrivent par courriel, par téléphone ou en réunion. Personne n'en a la liste, et l'habitant ne sait jamais ce qu'est devenue la sienne.",
    produces: "L'habitant place son signalement sur une carte et le suit grâce à un lien reçu par courriel. Vos agents traitent tous les signalements dans une seule liste.",
    /* Les fonctions du module, une par planche, montrees sur l'espace de la
     * Ville de Lyon et dans son administration. */
    features: [
      {
        accueil: 'habitants',
        titre: "Un habitant signale un problème sans créer de compte",
        texte: "Il place un point sur la carte, choisit une catégorie, décrit le problème et laisse son adresse e-mail.",
        points: [
          "Il peut placer le point avec la position de son téléphone.",
        ],
        capture: {
          src: 'img/modules/participer/formulaire.webp', largeur: 1800, hauteur: 1125,
          alt: 'Le formulaire de signalement : où placer le point, puis la catégorie du problème.',
        },
      },
      {
        titre: "Les signalements publiés s'affichent avec leur état",
        texte: "Ceux que vous choisissez de publier apparaissent sur la carte et dans une liste, avec leur état : pris en compte, en cours de traitement, résolu ou hors compétence.",
        points: [],
        capture: {
          src: 'img/modules/participer/explorer.webp', largeur: 1800, hauteur: 1125,
          alt: 'La liste des signalements publiés avec leur statut, et leurs points sur la carte.',
        },
      },
      {
        accueil: 'habitants',
        titre: "L'habitant suit le traitement de son signalement",
        texte: "Chaque signalement a sa page, avec une frise datée de son traitement et vos messages.",
        points: [
          "Toute personne concernée peut demander le retrait d'un signalement publié.",
        ],
        capture: {
          src: 'img/modules/participer/detail.webp', largeur: 1800, hauteur: 1125,
          alt: "Le détail d'un signalement : sa référence, son adresse, sa description et la frise de son traitement.",
        },
      },
      {
        accueil: 'services',
        titre: "Vos agents traitent tous les signalements dans une seule liste",
        texte: "Quatre onglets séparent ce qui est à traiter, en cours, clos, et l'ensemble. Une recherche retrouve un signalement par sa référence, son adresse ou sa description.",
        points: [
          "La liste entière s'exporte en fichier CSV, lisible dans un tableur.",
        ],
        capture: {
          src: 'img/modules/participer/file.webp', largeur: 1800, hauteur: 1125,
          alt: "La file de traitement des signalements dans l'administration, avec ses quatre onglets.",
        },
      },
      {
        titre: "Vous écrivez les textes que lisent vos habitants",
        texte: "Vous rédigez l'introduction du formulaire et le message affiché après l'envoi, et vous choisissez l'adresse e-mail qui reçoit les signalements.",
        points: [
          "Cette adresse reçoit aussi les rappels de signalements non traités et les demandes de retrait.",
        ],
        capture: {
          src: 'img/modules/participer/reglages.webp', largeur: 1800, hauteur: 1125,
          alt: "Les réglages du module : les textes vus par l'habitant et l'adresse qui reçoit les notifications.",
        },
      },
    ],
    synergies: [
      { vers: 'carte', texte: "Les signalements s'affichent sur la même carte que vos projets." },
      { vers: 'travaux', texte: "Un habitant gêné par un chantier en cours peut le signaler depuis le même site." },
      { vers: 'chantiers', texte: "Un signalement sur un chantier vous arrive ici, et l'autorisation de ce chantier s'instruit dans Chantiers." },
    ],
  },
  {
    key: 'diagnostic',
    forme: 'etoile',
    name: 'Diagnostic terrain',
    short: 'Diagnostic',
    side: SIDE_INTERNAL,
    icon: ScanSearch,
    teinte: '#7546CC',
    tone: { text: 'text-mod-diagnostic', bg: 'bg-mod-diagnostic-soft', socle: 'bg-mod-diagnostic' },
    /* L'assistant de diagnostic terrain, qui remplace l'ancien module de
     * dossiers de zone : la vitrine ne parle plus que de lui. Les captures ont
     * ete prises le 2/12/2026 sur l'espace d'essai de Grenoble-Alpes-Metropole
     * (agente fictive « Camille Martin ») ; chaque phrase ci-dessous se lit
     * sur elles. Il n'a pas d'espace public a ouvrir : pas de `live`. */
    capture: {
      src: 'img/assistant/reponse.webp',
      largeur: 1800,
      hauteur: 1125,
      alt: "La réponse de l'assistant sur le cours Jean Jaurès à Grenoble : une carte de la zone étudiée avec les aménagements cyclables, les accidents et les remarques, puis le texte de la réponse.",
    },
    live: null,
    h1: "Vous posez une question sur un lieu, l'assistant répond avec la carte et ses sources",
    tagline: "L'assistant cherche dans les données de votre territoire et répond en quelques secondes, en citant la source de chaque phrase.",
    titres: { combine: "Ce module travaille avec les autres" },
    problem: "Sur une même rue, les remarques des habitants, les accidents et les comptages sont dans des fichiers différents, et personne n'a le temps de tout relire avant de décider.",
    produces: "L'assistant les lit pour vous. Vous posez votre question avec vos mots, il montre la zone sur une carte et répond en citant chaque source, sans recommander d'aménagement à votre place.",
    features: [
      {
        accueil: 'services',
        titre: "Vous posez votre question comme à un collègue",
        texte: "Vous écrivez le lieu et ce que vous voulez savoir, avec vos mots. Des exemples de questions vous aident à démarrer.",
        points: [
          "Vous pouvez demander ce que disent les habitants d'une rue, comment un lieu évolue, quels lieux ressortent le plus, ou comparer deux lieux.",
          "Une question de suite garde le même lieu, sans tout réécrire.",
        ],
        capture: {
          src: 'img/assistant/accueil.webp', largeur: 1800, hauteur: 1125,
          alt: "L'accueil de l'assistant : « Que voulez-vous savoir sur le territoire ? », quatre exemples de questions et le champ où l'on écrit la sienne.",
        },
      },
      {
        accueil: 'services',
        titre: "Chaque phrase renvoie à sa source, placée sur la carte",
        texte: "L'assistant montre la zone étudiée et y place ce qu'il a trouvé : aménagements cyclables, accidents, signalements. Chaque source porte un numéro, dans la réponse et sur la carte.",
        points: [
          "Un clic sur un numéro ouvre le texte d'origine.",
        ],
        capture: {
          src: 'img/assistant/sources.webp', largeur: 1800, hauteur: 1125, loupe: true,
          alt: "La carte agrandie à côté des sept sources citées : remontées de terrain et réponses du Baromètre vélo 2025, chacune située sur la carte.",
        },
      },
      {
        accueil: 'services',
        titre: "Les chiffres sont comptés dans les données, pas inventés par l'IA",
        texte: "Pour une évolution dans le temps, l'assistant trace un graphique et cite le fichier d'où viennent les chiffres.",
        points: [
          "Sur la capture : 73 accidents impliquant un vélo à Grenoble de 2020 à 2024, d'après le fichier national des accidents corporels.",
          "Chaque réponse rappelle de vérifier sur place avant de décider.",
        ],
        capture: {
          src: 'img/assistant/graphique.webp', largeur: 1800, hauteur: 1125, loupe: true,
          alt: 'Les accidents impliquant un vélo à Grenoble de 2020 à 2024, en barres par gravité : 11, 14, 14, 13 puis 21.',
        },
      },
    ],
    // L'assistant vit encore à part des autres modules : aucune liaison n'est
    // annoncée tant qu'elle n'existe pas dans le produit.
    synergies: [],
  },
]

export const moduleByKey = Object.fromEntries(modules.map((m) => [m.key, m]))

// Qui se sert d'une fonction marquée `accueil`
export const ACTEURS = {
  habitants: 'Vos habitants',
  services: 'Vos services',
  entreprises: 'Les entreprises de travaux',
  tous: 'Tout le monde, sans compte',
}

// L'adresse écrite dans la barre du navigateur qui encadre une capture
export const adresseAffichee = (m) => (m.live?.url || '').replace(/^https?:\/\//, '').replace(/\/$/, '') || m.name

/* Les titres disent le nombre de modules en toutes lettres. Le derivant du
 * tableau, en ajouter un ne laisse pas trois pages annoncer l'ancien compte. */
const EN_LETTRES = ['Aucun', 'Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit']
export const compteEnLettres = EN_LETTRES[modules.length] || String(modules.length)
export const publicModules = modules.filter((m) => m.side === SIDE_PUBLIC)
export const internalModules = modules.filter((m) => m.side === SIDE_INTERNAL)

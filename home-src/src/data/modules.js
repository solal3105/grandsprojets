import { CraneIcon, HardHatIcon, MapsLocation01Icon, Megaphone02Icon, ScanIcon } from '@hugeicons/core-free-icons'
import { spaceUrl } from '@/data/siteUrls.js'

/* Les cinq modules de la plateforme.
 *
 * Source unique : l'accueil et les pages de modules (/carte, /travaux...) lisent
 * toutes ce fichier. Chaque affirmation ici doit etre verifiable dans le code
 * du produit : une vitrine qui promet ce que le produit ne fait pas se retourne
 * contre nous au premier rendez-vous.
 *
 * Les classes Tailwind sont ecrites en toutes lettres : le scanner ne sait pas
 * reconstruire `text-${accent}`. */

/* Chantiers est un module de la suite au meme titre que les autres, mais son
 * espace de travail est servi par un autre domaine. L'adresse vit donc ici,
 * avec le module qui s'en sert, et nulle part ailleurs. */
export const CHANTIERS_URL = 'https://openprojets-chantiers.com/'
export const ARRETE_URL = 'https://openprojets-chantiers.com/arrete/'
// Le meme generateur sur la tablette d'un stand : il ne retient rien d'un visiteur a
// l'autre, le brouillon du precedent ne s'affiche jamais au suivant
export const ARRETE_STAND_URL = `${ARRETE_URL}?stand=1`

// L'essai public de Diagnostic terrain : sans compte, sur le territoire de sa commune,
// avec un petit crédit par visiteur (admin-src/src/essai/)
export const DIAGNOSTIC_ESSAI_URL = '/diagnostic/essai/'
// Le même sur la tablette d'un stand : chaque ouverture commence un essai neuf, avec
// son propre crédit, sans les questions du visiteur précédent
export const DIAGNOSTIC_ESSAI_STAND_URL = `${DIAGNOSTIC_ESSAI_URL}?stand=1`
/* L'espace de travail lui-meme. Son ecran d'accueil porte « Essayer la démo » :
 * sans compte, avec un jeu de donnees deja rempli, et rien qui sorte de
 * l'appareil du visiteur. C'est ce que la vitrine embarque. */
export const CHANTIERS_APP_URL = 'https://openprojets-chantiers.com/app/'
// La meme, entree directement dans sa demonstration : sans l'ecran de connexion
export const CHANTIERS_DEMO_URL = `${CHANTIERS_APP_URL}?demo`

/* `demo` : l'outil lui-meme, tel qu'on le montre en direct. La page du module
 * l'embarque, et l'ecran du salon (/video) l'ouvre tel quel par-dessus sa
 * video. `titre` nomme le cadre, `consigne` dit au visiteur quoi y faire. Le
 * Diagnostic n'en a pas : chaque question est payee, la page le montre par ses
 * captures et mene a son essai public (`aussi`). */

/* Les noms, arrêtés le 10 septembre 2026 : `name` est le nom complet (titres
 * de page, menus, document d'estimation, messages), `short` le nom d'usage
 * (boutons, pastilles étroites, phrases qui renvoient d'un module à l'autre).
 * La clé `participer` reste l'adresse du module Signalement : les liens déjà
 * partagés continuent de fonctionner. */
export const modules = [
  {
    key: 'carte',
    name: 'Carte des projets urbains',
    short: 'Carte',
    icon: MapsLocation01Icon,
    teinte: '#C4002A',
    tone: { text: 'text-mod-carte', bg: 'bg-mod-carte-soft', socle: 'bg-mod-carte' },
    capture: {
      src: 'img/modules/carte.webp',
      largeur: 1800,
      hauteur: 1125,
      alt: "L'espace de démonstration de la Métropole de Lyon, ouvert sur la catégorie urbanisme : les projets en cartes illustrées à gauche, et leurs vingt-six périmètres tracés sur toute la Métropole.",
    },
    live: { url: spaceUrl('metropole-lyon', 'carte'), label: "Ouvrir l'espace de démonstration" },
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
     * d'accueil. `capture.loupe` met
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
          alt: "La carte ouverte sur la catégorie Vélo : les onze Voies Lyonnaises en vignettes à gauche, chacune avec sa photo, et leurs tracés en vert sur la Métropole.",
        },
      },
      {
        accueil: true,
        titre: "Le visiteur compare son quartier en 1960, en 1980 et aujourd'hui",
        texte: "Il passe du plan au satellite, ou aux photographies aériennes de 1960 et de 1980, pour voir ce qu'il y avait avant le projet.",
        points: [
          "Le plan suit le thème clair ou sombre du visiteur, qui peut aussi le choisir clair, couleur, crépuscule ou bleu nuit. S'y ajoutent la vue du ciel de 2025, les photographies de 1960 et de 1980, et le plan des transports.",
          "Faites glisser le curseur de la capture pour comparer 1960 et 2025 sur le projet Lyon Confluence phase 2.",
        ],
        capture: {
          src: 'img/modules/carte/fonds.webp', largeur: 1800, hauteur: 1125,
          alt: "Le choix du fond ouvert sur le projet Lyon Confluence phase 2 : les plans (selon le thème, couleur, crépuscule, claire, bleu nuit), la vue du ciel de 2025, les photographies de 1960 et de 1980, le plan des transports, et la couche des transports à afficher.",
        },
        // Le même cadrage pris avec les deux fonds, sur l'espace de démonstration
        comparaison: {
          avant: {
            libelle: '1960', src: 'img/modules/carte/comparaison-1960.webp', largeur: 1800, hauteur: 1125,
            alt: "La carte de démonstration de la Métropole de Lyon sur la photographie aérienne de 1960 : le périmètre du projet Lyon Confluence phase 2 couvre des voies ferrées et des bâtiments industriels au bord du Rhône. Le projet est ouvert dans le panneau de gauche.",
          },
          apres: {
            libelle: '2025', src: 'img/modules/carte/comparaison-2025.webp', largeur: 1800, hauteur: 1125,
            alt: 'Le même cadrage sur la vue du ciel de 2025, avec le périmètre du projet Lyon Confluence phase 2, ouvert dans le panneau de gauche.',
          },
        },
      },
      {
        accueil: true,
        titre: "Chaque projet a sa page, que vos habitants partagent",
        texte: "La page réunit la photo, la description, l'article et les documents du projet. Elle a sa propre adresse et apparaît dans les résultats des moteurs de recherche.",
        points: [
          "Vos documents de concertation en PDF se lisent dans la page, sans téléchargement.",
          "En bas de page, le visiteur trouve les autres projets de la même catégorie.",
        ],
        capture: {
          src: 'img/modules/carte/fiche.webp', largeur: 1800, hauteur: 1125,
          alt: "La fiche du projet Lyon Confluence phase 2 : sa photo, son titre, son article, et à droite la carte de son périmètre.",
        },
      },
      {
        titre: "La carte montre les bâtiments à leur hauteur réelle",
        texte: "Les bâtiments sont en volume dès l'ouverture, sous une légère inclinaison. Un bouton penche franchement la carte : un projet de tour ou de nouvelle rue se comprend d'un coup d'œil.",
        points: [
          "Un second appui redresse la carte, le nord en haut.",
        ],
        capture: {
          src: 'img/modules/carte/relief.webp', largeur: 1800, hauteur: 1125,
          alt: 'Le quartier de la Part-Dieu, à Lyon, sur la carte penchée : les bâtiments à leur hauteur réelle, sous les périmètres des projets et les lignes de tram.',
        },
      },
      {
        titre: "La carte passe en mode sombre avec le téléphone du visiteur",
        texte: "Si son téléphone est réglé en mode sombre, la carte et son fond passent en sombre aussi. Le visiteur peut aussi choisir lui-même.",
        points: [],
        capture: {
          src: 'img/modules/carte/sombre.webp', largeur: 1800, hauteur: 1125,
          alt: 'La carte de la Métropole de Lyon en mode sombre : le panneau des projets et le plan du centre de Lyon, en lumière de crépuscule.',
        },
      },
      {
        titre: "Une seule recherche trouve un projet, un chantier ou une adresse",
        texte: "Le visiteur tape quelques lettres : la recherche propose les projets, les chantiers, les signalements publiés et les adresses de la Base Adresse Nationale. Il peut aussi demander sa position.",
        points: [],
        capture: {
          src: 'img/modules/carte/recherche.webp', largeur: 1800, hauteur: 1125,
          alt: "La recherche ouverte sur le mot Confluence : deux projets, un chantier, des signalements, puis les adresses.",
        },
      },
      {
        titre: "Vos agents retrouvent tous les projets dans une seule liste",
        texte: "Chaque projet y apparaît avec sa photo, sa catégorie et sa date, et sur la carte d'à côté. Vos agents cherchent un projet, filtrent par catégorie et trient la liste.",
        points: [
          "Trois onglets séparent tous les projets, ceux qui attendent une validation et ceux publiés.",
        ],
        capture: {
          src: 'img/modules/carte/gestion.webp', largeur: 1800, hauteur: 1125,
          alt: "La page Carte de l'administration, sur l'espace de démonstration de la Métropole de Lyon : les 45 projets en liste, avec leur photo, leur catégorie et leur date, filtrés par catégorie, et leur carte à droite.",
        },
      },
      {
        titre: "Un projet se crée avec trois informations",
        texte: "Son nom, sa catégorie et son tracé sur la carte suffisent. La description, la photo et les documents s'ajoutent plus tard.",
        points: [],
        capture: {
          src: 'img/modules/carte/creation.webp', largeur: 1800, hauteur: 1125,
          alt: "Le formulaire d'un nouveau projet : son nom, sa catégorie parmi quatre pastilles, sa description, et à droite la fiche à remplir, où le nom, la catégorie et l'emplacement sont marqués à remplir.",
        },
      },
      {
        accueil: true,
        titre: "Un assistant rédige la fiche, vous la relisez",
        texte: "Il propose une description courte ou un article complet, à partir du nom, de la catégorie et du lien officiel du projet. Vous relisez avant d'insérer, et rien n'est publié sans votre accord.",
        points: [
          "Avec la recherche web activée, il s'appuie sur des sources et les cite.",
        ],
        capture: {
          src: 'img/modules/carte/assistant.webp', largeur: 1800, hauteur: 1125,
          alt: "Le panneau de l'assistant de rédaction ouvert sur le projet Lyon Confluence phase 2 : les onglets Description et Article, la recherche sur le web activée, et le bouton Proposer une description.",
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
          alt: "La page Structure de l'administration : le nom de l'espace, l'adresse de sa carte publique, et ses deux logos, pour le fond clair et pour le fond sombre.",
        },
      },
    ],
    synergies: [
      { vers: 'participer', texte: "Les signalements de vos habitants ont leur onglet sur la même carte publique que vos projets." },
      { vers: 'travaux', texte: "Les chantiers en cours ont leur propre onglet, avec leurs dates, pour ne pas se mélanger aux projets à long terme." },
      { vers: 'chantiers', texte: "Les demandes de travaux des entreprises s'instruisent dans Chantiers, pas sur la carte publique." },
    ],
  },
  {
    key: 'travaux',
    name: 'Travaux du quotidien',
    short: 'Travaux',
    icon: HardHatIcon,
    teinte: '#B45309',
    tone: { text: 'text-mod-travaux', bg: 'bg-mod-travaux-soft', socle: 'bg-mod-travaux' },
    capture: {
      src: 'img/modules/travaux.webp',
      largeur: 1800,
      hauteur: 1125,
      alt: "Le module Travaux sur l'espace de démonstration de la Métropole de Lyon : les 737 chantiers ouverts ce jour-là, dessinés en orange sur toute la Métropole, avec à gauche la frise du calendrier et la liste.",
    },
    live: { url: spaceUrl('metropole-lyon', 'travaux'), label: "Ouvrir l'espace de démonstration" },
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
        accueil: true,
        titre: "Tous vos chantiers sur une carte, avec leur emprise réelle",
        texte: "Chaque chantier est dessiné comme il occupe la rue : une zone, un tracé ou un point. La liste à côté suit la carte : le riverain voit d'un coup d'œil ce qui est ouvert près de chez lui, et où en est chaque chantier.",
        points: [
          "Dans cette vue, la carte n'affiche que les chantiers, sans les projets.",
        ],
        capture: {
          src: 'img/modules/travaux/ensemble.webp', largeur: 1800, hauteur: 1125,
          alt: "Le centre de Lyon sur le module Travaux : 150 chantiers dans la zone affichée, dessinés en orange de la Croix-Rousse à la Guillotière, et la liste qui les suit.",
        },
      },
      {
        accueil: true,
        titre: "Le riverain choisit un jour et voit les chantiers ouverts ce jour-là",
        texte: "Il fait glisser un curseur sur le calendrier, et la carte ne garde que les chantiers de cette date. Un graphique montre les périodes les plus chargées.",
        points: [
          "Un bouton ramène à aujourd'hui, un autre fait défiler les semaines.",
        ],
        capture: {
          src: 'img/modules/travaux/chronologie.webp', largeur: 1800, hauteur: 1125,
          alt: "La frise réglée sur le samedi 16 janvier : 262 chantiers ouverts ce jour-là, le nombre de chantiers mois par mois d'octobre à août, et le curseur.",
        },
      },
      {
        titre: "Le riverain filtre par type de travaux",
        texte: "Les huit types de travaux les plus fréquents deviennent des filtres, chacun avec son nombre de chantiers. La carte et la liste ne gardent que le type choisi.",
        points: [],
        capture: {
          src: 'img/modules/travaux/filtres.webp', largeur: 1800, hauteur: 1125,
          alt: "Les types de travaux dépliés, chacun avec son nombre de chantiers : les aménagements pour les transports en commun sont choisis, et il en reste six dans la zone affichée.",
        },
      },
      {
        titre: "Un clic sur un chantier ouvre sa fiche",
        texte: "La fiche donne la nature des travaux, l'adresse, l'état, les dates de début et de fin, ce qu'il reste à attendre et qui mène le chantier.",
        points: [
          "L'adresse exacte s'affiche si vos données la contiennent.",
        ],
        capture: {
          src: 'img/modules/travaux/fiche.webp', largeur: 1800, hauteur: 1125,
          alt: "La fiche d'un chantier ouverte sur la carte : la création d'un trottoir avenue Lacassagne, en cours du 28 septembre au 7 décembre 2026, qui le mène, et son emprise en orange.",
        },
      },
      {
        accueil: true,
        titre: "Vos agents saisissent les chantiers, ou la carte lit vos données",
        texte: "Soit vos agents créent les chantiers un par un, soit vous donnez l'adresse d'un fichier GeoJSON ou d'un service WFS publié par votre SIG ou votre portail de données ouvertes, et la carte le relit à chaque visite.",
        points: [
          "L'espace de démonstration lit ainsi les données ouvertes de la Métropole de Lyon.",
          "Passer d'un mode à l'autre ne supprime aucun chantier déjà saisi.",
        ],
        capture: {
          src: 'img/modules/travaux/configuration.webp', largeur: 1800, hauteur: 1125,
          alt: "Les réglages de Travaux : la source des chantiers, saisis dans l'administration ou lus dans un flux open data, et l'adresse du flux de la Métropole de Lyon, qui répond avec 1 027 chantiers.",
        },
      },
      {
        titre: "Vos agents suivent tous les chantiers depuis l'administration",
        texte: "La page compte les chantiers en cours, à venir et terminés, puis les montre en liste et sur la carte, ou sur une frise. Chacun y a son état, son avancement et ses dates.",
        points: [
          "Avec un flux open data, elle dit quand le flux a été lu et combien de chantiers il contient.",
        ],
        capture: {
          src: 'img/modules/travaux/suivi.webp', largeur: 1800, hauteur: 1125,
          alt: "Les chantiers de Travaux dans l'administration : le flux open data de la Métropole de Lyon, lu à 0 h 45, compte 1 027 chantiers, dont 737 en cours, 247 à venir et 43 terminés, puis leur liste et leur carte.",
        },
      },
    ],
    synergies: [
      { vers: 'carte', texte: "Vos projets d'aménagement restent dans leur propre onglet, à part des chantiers du jour." },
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
    name: 'Chantiers et arrêtés',
    short: 'Chantiers',
    icon: CraneIcon,
    teinte: '#0B7A4A',
    tone: { text: 'text-mod-chantiers', bg: 'bg-mod-chantiers-soft', socle: 'bg-mod-chantiers' },
    capture: {
      src: 'img/chantiers/instruction.webp',
      largeur: 1440,
      hauteur: 900,
      alt: "L'écran d'instruction : le gestionnaire de voirie lit une demande de permission et choisit de l'approuver, de demander une modification ou de la refuser.",
    },
    live: { url: CHANTIERS_URL, label: 'Ouvrir le site du module' },
    // Le Trophée idealCO 2026 (data/distinctions.js), montré sous l'ouverture de sa page
    distinction: true,
    aussi: { url: ARRETE_URL, label: 'Générer un arrêté, sans compte' },
    note: "Ce module a son propre site et son propre abonnement. Son espace de travail est réservé à vos services, à vos communes et aux entreprises.",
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
     * demonstration publique, celle qui s'ouvre sans compte (dans la nuit du
     * 5 au 6 decembre 2026, sur Mapbox), et le generateur d'arretes sur son
     * exemple, en ligne. */
    features: [
      {
        accueil: true,
        titre: "Un seul dossier pour la permission, l'arrêté et le suivi du chantier",
        texte: "L'entreprise, le gestionnaire de voirie et la commune échangent dans le même fil de messages datés. Le gestionnaire approuve la demande, demande une modification ou refuse.",
        points: [
          "La demande indique la période, la nature des travaux et leur emprise, dessinée sur une carte.",
        ],
        capture: {
          src: 'img/modules/chantiers/negociation.webp', largeur: 1800, hauteur: 1125, loupe: true,
          alt: "Le même dossier chez l'entreprise : ses trois volets, la modification demandée par le gestionnaire de voirie, datée dans le fil, l'adresse d'avant barrée et le nouveau tracé dessiné sur l'ancien.",
        },
      },
      {
        accueil: true,
        titre: "L'entreprise dépose et suit ses demandes elle-même",
        texte: "Elle dépose en ligne, voit où en est chacune de ses demandes et reçoit un courriel à chaque étape.",
        points: [
          "Elle entre par le lien reçu par courriel, sans mot de passe.",
          "Invitée par plusieurs collectivités, elle retrouve toutes ses demandes au même endroit.",
        ],
        capture: {
          src: 'img/modules/chantiers/demandeur.webp', largeur: 1800, hauteur: 1125,
          alt: "L'accueil d'une entreprise dans la démonstration : ses demandes en instruction, celle qui attend sa réponse, son prochain chantier, et la liste de toutes ses demandes avec leur état.",
        },
      },
      {
        titre: "Une carte montre tous les dossiers du territoire, en cours ou autorisés",
        texte: "Chaque dossier est coloré selon son étape, de la demande en attente au chantier terminé. Choisissez une date pour ne voir que les chantiers prévus ce jour-là.",
        points: [],
        capture: {
          src: 'img/modules/chantiers/carte.webp', largeur: 1800, hauteur: 1125,
          alt: "La carte des dossiers de la démonstration, sur le Pays de l'Ozon : chacun coloré selon son étape, avec la légende et le choix d'un jour.",
        },
      },
      {
        accueil: true,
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
    name: 'Signalement',
    short: 'Signalement',
    icon: Megaphone02Icon,
    teinte: '#1B5FA8',
    tone: { text: 'text-mod-participer', bg: 'bg-mod-participer-soft', socle: 'bg-mod-participer' },
    capture: {
      src: 'img/modules/participer.webp',
      largeur: 1800,
      hauteur: 1125,
      alt: "Le module Signalement sur l'espace de démonstration de la Métropole de Lyon : 398 signalements publiés, listés à gauche avec leur statut, et regroupés sur la carte de Lyon, chacun avec l'icône de sa catégorie.",
    },
    live: { url: spaceUrl('metropole-lyon', 'participer'), label: "Ouvrir l'espace de démonstration" },
    demo: {
      url: spaceUrl('metropole-lyon', 'participer'),
      titre: 'Module Signalement, espace de démonstration Métropole de Lyon',
      consigne: "Les signalements publiés sur l'espace de démonstration de la Métropole de Lyon. Ouvrez-en un, ou signalez un problème.",
    },
    h1: "Vos habitants vous signalent ce qui ne va pas, et suivent votre réponse",
    tagline: "Un habitant signale un problème depuis son téléphone, sans créer de compte. Vous choisissez ce qui devient public.",
    titres: { combine: "Ce module travaille avec les autres" },
    problem: "Les demandes arrivent par courriel, par téléphone ou en réunion. Personne n'en a la liste, et l'habitant ne sait jamais ce qu'est devenue la sienne.",
    produces: "L'habitant place son signalement sur une carte et le suit grâce à un lien reçu par courriel. Vos agents traitent tous les signalements dans une seule liste.",
    /* Les fonctions du module, une par planche, montrees sur l'espace de
     * demonstration de la Metropole de Lyon et dans son administration. */
    features: [
      {
        accueil: true,
        titre: "Un habitant signale un problème sans créer de compte",
        texte: "Il place un point sur la carte, choisit une catégorie, décrit le problème et laisse son adresse e-mail.",
        points: [
          "Il peut placer le point avec la position de son téléphone.",
        ],
        capture: {
          src: 'img/modules/participer/formulaire.webp', largeur: 1800, hauteur: 1125,
          alt: "Le formulaire de signalement, à sa première étape sur quatre : l'habitant déplace la carte pour poser le repère, ici rue Simon Maupin à Lyon, ou prend sa position.",
        },
      },
      {
        titre: "Les signalements publiés s'affichent avec leur état",
        texte: "Ceux que vous choisissez de publier apparaissent sur la carte et dans une liste qui la suit, avec leur état : reçu, pris en compte, en cours de traitement, résolu ou hors compétence.",
        points: [
          "Vous nommez vous-même ces états, dans votre administration.",
        ],
        capture: {
          src: 'img/modules/participer/explorer.webp', largeur: 1800, hauteur: 1125,
          alt: "Les signalements publiés du centre de Lyon : la liste suit la carte, onze dans la zone affichée, chacun avec sa photo, son adresse, sa date et son statut.",
        },
      },
      {
        accueil: true,
        titre: "L'habitant suit le traitement de son signalement",
        texte: "Chaque signalement a sa page, avec une frise datée de son traitement et vos messages.",
        points: [
          "Toute personne concernée peut demander le retrait d'un signalement publié.",
        ],
        capture: {
          src: 'img/modules/participer/detail.webp', largeur: 1800, hauteur: 1125,
          alt: "Le détail d'un signalement d'accès difficile à Villeurbanne : sa référence, sa date, son adresse, sa description, puis son suivi daté jusqu'à la réponse de la collectivité.",
        },
      },
      {
        accueil: true,
        titre: "Vos agents traitent tous les signalements dans une seule liste",
        texte: "Quatre files séparent ce qui est à traiter, en cours, clos, et l'ensemble, et la première dit depuis quand attend le plus ancien. Une recherche retrouve un signalement par sa référence, sa description ou son adresse.",
        points: [
          "La file affichée s'exporte en fichier CSV, lisible dans un tableur.",
        ],
        capture: {
          src: 'img/modules/participer/file.webp', largeur: 1800, hauteur: 1125,
          alt: "Les signalements dans l'administration de la Métropole de Lyon : 87 à traiter, dont le plus ancien attend depuis cinq mois, 302 en cours, 9 clos, puis les catégories, la liste et sa carte.",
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
      { vers: 'carte', texte: "Les signalements ont leur onglet sur la même carte publique que vos projets." },
      { vers: 'travaux', texte: "Un habitant gêné par un chantier en cours peut le signaler depuis le même site." },
      { vers: 'chantiers', texte: "Un signalement sur un chantier vous arrive ici, et l'autorisation de ce chantier s'instruit dans Chantiers." },
    ],
  },
  {
    key: 'diagnostic',
    name: 'Diagnostic terrain',
    short: 'Diagnostic',
    icon: ScanIcon,
    teinte: '#7546CC',
    tone: { text: 'text-mod-diagnostic', bg: 'bg-mod-diagnostic-soft', socle: 'bg-mod-diagnostic' },
    /* L'assistant de diagnostic terrain, qui remplace l'ancien module de
     * dossiers de zone : la vitrine ne parle plus que de lui. Les captures ont
     * ete prises dans la nuit du 5 au 6/12/2026 sur l'espace de demonstration
     * de la Metropole de Lyon, compte de demonstration, dans la conversation
     * « Quels quartiers de Lyon ont la plus forte part de menages sans
     * voiture ? » et ses questions de suite ; chaque phrase ci-dessous se lit
     * sur elles. Il n'a pas d'espace public a ouvrir : pas de `live`, mais son
     * essai sans compte, sur la commune du visiteur. */
    capture: {
      src: 'img/assistant/reponse.webp',
      largeur: 1800,
      hauteur: 1125,
      alt: "Une réponse de l'assistant sur l'espace de démonstration de la Métropole de Lyon. À la question « Quels quartiers de Lyon ont la plus forte part de ménages sans voiture ? », il répond Moncey, avec 72,9 % selon le recensement de l'INSEE, compare les quartiers en barres et les numérote sur la carte de Lyon.",
    },
    live: null,
    // Une page de notre site, bâtie à part (admin-src) : elle s'ouvre sur place, pas dans un nouvel onglet
    aussi: { url: DIAGNOSTIC_ESSAI_URL, label: 'Essayer sur votre commune', surPlace: true },
    h1: "Vous posez une question sur un lieu, l'assistant répond avec la carte et ses sources",
    tagline: "L'assistant cherche dans les données de votre territoire et répond le plus souvent en moins d'une minute, en citant ses sources.",
    titres: { combine: "Ce module travaille avec les autres" },
    problem: "Sur une même rue, les remarques des habitants, les accidents et les comptages sont dans des fichiers différents, et personne n'a le temps de tout relire avant de décider.",
    produces: "L'assistant les lit pour vous. Vous posez votre question avec vos mots, il montre la zone sur une carte et répond en citant ses sources, sans recommander d'aménagement à votre place.",
    features: [
      {
        accueil: true,
        titre: "Vous posez votre question comme à un collègue",
        texte: "Vous écrivez le lieu et ce que vous voulez savoir, avec vos mots. Des exemples de questions vous aident à démarrer.",
        points: [
          "Vous pouvez demander ce que disent les habitants d'une rue, comment un lieu évolue, quels lieux ressortent le plus, ou comparer deux lieux.",
          "Une question de suite garde le même lieu, sans tout réécrire.",
        ],
        capture: {
          src: 'img/assistant/accueil.webp', largeur: 1800, hauteur: 1125,
          alt: "L'accueil de l'assistant sur l'espace de démonstration de la Métropole de Lyon : les 14 jeux de données qu'il lit sur les 58 communes, le champ où l'on écrit sa question, les dernières questions de l'espace, et sur la carte, les données affichées avec leur nombre d'objets.",
        },
      },
      {
        accueil: true,
        titre: "Ce que dit la réponse se retrouve sur la carte",
        texte: "L'assistant montre la zone étudiée et y place ce qu'il a trouvé. Un lieu classé porte le même numéro dans le tableau et sur la carte, et le tableau se copie dans un tableur.",
        points: [
          "Un clic sur un objet de la carte ouvre sa fiche, qui dit de quelle donnée il vient.",
          "Sous la réponse, la liste des données lues et des objets cités.",
        ],
        capture: {
          src: 'img/assistant/sources.webp', largeur: 1800, hauteur: 1125, loupe: true,
          alt: "Le classement des quartiers de Lyon où la part de ménages sans voiture est la plus forte : chaque quartier porte son rang dans le tableau et sur la carte, de 1, Moncey, à 14, Saint-Georges.",
        },
      },
      {
        accueil: true,
        titre: "Les chiffres sont comptés dans les données, pas inventés par l'IA",
        texte: "L'assistant mesure lui-même dans les données, trace un graphique et montre sur la carte ce qu'il a compté.",
        points: [
          "Sur la capture, une question de suite sur ces quartiers : 2,74 km d'aménagements cyclables à Centre Berthelot, contre 0,02 km à Chardonnet.",
        ],
        capture: {
          src: 'img/assistant/graphique.webp', largeur: 1800, hauteur: 1125, loupe: true,
          alt: "La longueur d'aménagements cyclables dans chaque quartier, en barres, de 2,74 km à Centre Berthelot à 0,02 km à Chardonnet, et sur la carte, les aménagements autour de la Guillotière, colorés par type.",
        },
      },
    ],
    // L'assistant vit encore à part des autres modules : aucune liaison n'est
    // annoncée tant qu'elle n'existe pas dans le produit.
    synergies: [],
  },
]

export const moduleByKey = Object.fromEntries(modules.map((m) => [m.key, m]))

// L'adresse écrite dans la barre du navigateur qui encadre une capture
export const adresseAffichee = (m) => (m.live?.url || '').replace(/^https?:\/\//, '').replace(/\/$/, '') || m.name

/* Les titres disent le nombre de modules en toutes lettres. Le derivant du
 * tableau, en ajouter un ne laisse pas trois pages annoncer l'ancien compte. */
const EN_LETTRES = ['Aucun', 'Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit']
export const compteEnLettres = EN_LETTRES[modules.length] || String(modules.length)

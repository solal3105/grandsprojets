import { CompassIcon, GlobeIcon, UserGroupIcon } from '@hugeicons/core-free-icons'

/* Le contenu du centre d'aide (/aide) et des deux guides imprimables
 * (/aide/guide-admin, /aide/guide-contributeur). Les rubriques suivent le menu
 * de l'administration ; chaque sujet est écrit une fois et dit pour qui il
 * vaut (`pour`, sinon celui de sa rubrique) : le guide d'un rôle reprend les
 * sujets qui le concernent. Chaque phrase décrit l'écran tel qu'il est
 * (admin-src/src/ecrans/) : un écran qui change fait changer son sujet.
 *
 * Un sujet porte un `texte` (un ou plusieurs paragraphes), des `etapes`
 * numérotées, une `note` et une `image` (nom d'une capture de
 * public/img/aide/, prise sur la base simulée des essais). Les espaces qui
 * précèdent : ? » et suivent « sont insécables : une ligne ne commence
 * jamais par l'un de ces signes. */

const TOUS = ['contributeur', 'administrateur']
const ADMIN = ['administrateur']

export const ROLES = {
  administrateur: { titre: 'Guide de l\'administrateur', court: 'Administrateur' },
  contributeur: { titre: 'Guide du contributeur', court: 'Contributeur' },
}

export const RUBRIQUES = [
  {
    id: 'premiers-pas',
    titre: 'Premiers pas',
    resume: 'Se connecter, trouver son chemin dans le menu, comprendre les rôles.',
    qui: 'Pour tout le monde.',
    icone: CompassIcon,
    pour: TOUS,
    sujets: [
      {
        titre: 'Se connecter',
        texte: 'Il n\'y a pas de mot de passe : un lien de connexion arrive par courriel à chaque fois. L\'accès se fait sur invitation, demandée à un administrateur de votre espace.',
        etapes: [
          'Ouvrez openprojets.com/login/, ou « Se connecter » dans le menu de la carte publique de votre espace.',
          'Saisissez votre adresse, puis cliquez sur « Recevoir un lien de connexion ».',
          'Ouvrez le courriel reçu et cliquez sur le lien, puis sur « Me connecter ».',
          'Vous arrivez sur la carte de votre espace. Son menu mène à l\'« Administration », qui s\'ouvre aussi à l\'adresse openprojets.com/admin/.',
        ],
        note: 'Rien après quelques minutes ? Regardez dans les courriers indésirables. Un lien ne sert qu\'une fois : s\'il a expiré, la page de connexion en envoie un nouveau.',
        image: 'connexion',
      },
      {
        titre: 'Le menu de l\'administration',
        texte: [
          'Le menu, à gauche, range les pages en trois groupes. Modules : Carte, Signalement, Travaux, Diagnostic terrain, et Chantiers, qui s\'ouvre dans un nouvel onglet. Espace : Utilisateurs, Structure et Modules. Toutes les villes : Villes et Référencement. Chacun ne voit que les pages de son rôle.',
          'En bas du menu, « Voir la carte publique » ouvre la carte de l\'espace. Votre adresse ouvre le menu du compte : passer en mode sombre, ouvrir l\'aide, se déconnecter. Sur téléphone, le menu s\'ouvre par le bouton en haut à gauche.',
        ],
        image: 'menu',
      },
      {
        titre: 'Les rôles',
        texte: [
          'Un contributeur propose des projets sur la Carte et modifie les siens. Il suit aussi les signalements des habitants et leur répond. Un administrateur relit ses projets avant de les publier.',
          'Un administrateur gère tout son espace : il publie, règle les modules Carte, Signalement et Travaux, pose ses questions à Diagnostic terrain, invite l\'équipe et règle la structure.',
          'Un super administrateur, chez Open Projets, crée les villes, allume les modules et choisit les espaces proposés aux moteurs de recherche.',
        ],
      },
      {
        titre: 'Changer d\'espace',
        texte: 'Si vous travaillez pour plusieurs espaces, leur nom figure en haut du menu. Cliquez dessus et choisissez l\'espace voulu : toutes les pages passent sur lui, et votre choix est retenu pour la prochaine visite.',
      },
    ],
  },
  {
    id: 'carte',
    titre: 'Carte',
    resume: 'Publier les projets de la collectivité sur la carte, avec leur fiche.',
    qui: 'Les contributeurs proposent et modifient leurs projets. Les administrateurs publient et gèrent les catégories.',
    module: 'carte',
    pour: TOUS,
    sujets: [
      {
        titre: 'La liste des projets',
        texte: 'La page Carte s\'ouvre sur les projets de l\'espace. Les onglets séparent ceux « À valider » de ceux « Publiés ». Cherchez par nom, filtrez par catégorie, triez, et passez de la liste à la carte. Un contributeur peut n\'afficher que ses projets.',
        image: 'carte-liste',
      },
      {
        titre: 'Créer un projet',
        etapes: [
          'Cliquez sur « Nouveau projet ».',
          'Donnez son nom et sa catégorie, puis une description de deux ou trois phrases et le lien de sa page officielle.',
          'Placez-le sur la carte : choisissez Point, Ligne ou Zone et cliquez sur la carte, ou importez un fichier GeoJSON en degrés (WGS 84).',
          'Ajoutez une image de couverture, l\'article de la fiche et des documents en PDF : plans, délibérations, dossiers de concertation.',
          'Enregistrez. Un administrateur choisit de publier aussitôt ou non ; un contributeur propose le projet, qu\'un administrateur relira.',
        ],
        note: 'Seuls le nom, la catégorie et l\'emplacement sont obligatoires. La fiche dit ce qui reste à remplir.',
        image: 'carte-formulaire',
      },
      {
        titre: 'Rédiger avec l\'assistant',
        texte: 'Une fois le nom et la catégorie donnés, « Rédiger avec l\'assistant » propose une description, et « Le rédiger avec l\'assistant » un article. Il s\'appuie sur le lien officiel quand il y en a un, et cite les pages consultées. Relisez sa proposition, demandez-en une autre si besoin, puis insérez-la : rien ne s\'écrit sans vous.',
      },
      {
        titre: 'Publier ou retirer un projet',
        pour: ADMIN,
        texte: 'Un projet proposé attend dans l\'onglet « À valider ». Ouvrez-le pour le relire, puis cliquez sur « Publier sur la carte » : il paraît sur la carte publique et dans la recherche. « Retirer de la carte » le cache sans le supprimer.',
        image: 'carte-projet',
      },
      {
        titre: 'Modifier ou supprimer un projet',
        texte: 'Le menu de chaque ligne ouvre la page du projet, le formulaire ou la suppression. Un contributeur ne modifie et ne supprime que les projets qu\'il a proposés. Une suppression efface aussi le tracé, l\'image et les documents du projet.',
      },
      {
        titre: 'Les catégories',
        pour: ADMIN,
        texte: 'L\'onglet Catégories donne aux projets leur icône et leur couleur, et les range dans le panneau de la carte publique.',
        etapes: [
          'Cliquez sur « Nouvelle catégorie », donnez-lui un nom, une icône et une couleur.',
          'Réglez ses tracés : épaisseur et opacité des lignes, fond des zones.',
          'Choisissez les couches de l\'espace qui s\'affichent avec elle, comme les pistes cyclables pour une catégorie Vélo.',
          'Glissez les catégories pour changer leur ordre sur la carte.',
        ],
        note: 'Avant de supprimer une catégorie, déplacez ses projets vers une autre : sinon la carte ne les range plus nulle part.',
        image: 'carte-categories',
      },
    ],
  },
  {
    id: 'signalement',
    titre: 'Signalement',
    resume: 'Recevoir les signalements des habitants et leur répondre.',
    qui: 'Toute l\'équipe suit les signalements et y répond. Les administrateurs publient, suppriment et règlent le module.',
    module: 'participer',
    pour: TOUS,
    sujets: [
      {
        titre: 'D\'où viennent les signalements',
        texte: 'Un habitant signale un problème ou une idée depuis la carte publique, sans créer de compte : un lieu, une catégorie, une description et une photo s\'il le souhaite. Il confirme ensuite son adresse par courriel, et le signalement arrive dans la file « À traiter ». L\'adresse de la collectivité, réglée dans Réglages, reçoit chaque nouveau signalement.',
      },
      {
        titre: 'La file',
        texte: 'Quatre files se partagent les signalements : À traiter, En cours, Clos et Tous. Chacune dit son nombre, et « À traiter » depuis quand attend le plus ancien. Cherchez par mot ou par référence, filtrez par catégorie, et passez de la liste à la carte. « Exporter en tableur » emporte la file affichée.',
        image: 'signalement-file',
      },
      {
        titre: 'Répondre à un habitant',
        etapes: [
          'Ouvrez le signalement : sa photo, sa description, son lieu et son historique.',
          'Dans « Répondre à l\'habitant », choisissez le nouveau statut.',
          'Écrivez ce qui va être fait, et sous quel délai.',
          'Cliquez sur « Appliquer le statut » : l\'habitant est prévenu par courriel, et l\'historique le garde.',
        ],
        note: 'Ne pas retenir un signalement demande toujours un mot à l\'habitant. Ce statut est réservé aux administrateurs.',
        image: 'signalement-fiche',
      },
      {
        titre: 'Publier, retirer ou supprimer',
        pour: ADMIN,
        texte: 'Un signalement reste visible de l\'équipe seule tant qu\'il n\'est pas publié. « Publier sur la carte » le montre aux habitants ; « Retirer de la carte » le cache de nouveau. « Supprimer » efface le signalement, sa photo et son historique.',
      },
      {
        titre: 'Catégories et statuts',
        pour: ADMIN,
        texte: [
          'L\'onglet Catégories liste ce que l\'habitant peut choisir en signalant : un libellé, une icône, une couleur, une phrase d\'aide et une place dans le formulaire. Plutôt que supprimer une catégorie, masquez-la : les signalements déjà déposés la gardent.',
          'L\'onglet Statuts règle les mots et la couleur de chaque étape. Le parcours, lui, ne change pas : nouveau, pris en compte, en cours, puis clos.',
        ],
      },
      {
        titre: 'Les réglages',
        pour: ADMIN,
        texte: 'L\'onglet Réglages porte les textes du formulaire, l\'adresse qui reçoit les nouveaux signalements et le délai avant un rappel. Il permet aussi de suspendre les dépôts avec un message, pendant des congés ou une période électorale, de fixer les limites contre les abus et la durée de conservation des données personnelles. « Recréer les valeurs par défaut » rend les catégories et statuts de départ que vous avez supprimés.',
        image: 'signalement-reglages',
      },
    ],
  },
  {
    id: 'travaux',
    titre: 'Travaux',
    resume: 'Annoncer les chantiers aux habitants, saisis ici ou lus dans un flux open data.',
    qui: 'Pour les administrateurs.',
    module: 'travaux',
    pour: ADMIN,
    sujets: [
      {
        titre: 'Choisir la source des chantiers',
        texte: 'Dans l\'onglet Réglages, choisissez d\'où la carte publique tire ses chantiers. Soit vous les saisissez dans l\'administration, chacun avec son tracé et ses dates. Soit la carte lit un flux open data, un fichier GeoJSON ou un service WFS publié par un autre service, toujours à jour sans saisie. « Essayer le flux » montre ce que la carte en lira avant d\'enregistrer.',
        note: 'Le même onglet choisit les couches qui s\'ajoutent aux chantiers sur la carte : déviations, périmètres, réseaux.',
      },
      {
        titre: 'Suivre les chantiers',
        texte: 'Les tuiles du haut comptent les chantiers en cours, à venir et terminés, et annoncent ceux qui commencent ou finissent bientôt. Passez de la liste avec sa carte à la frise, qui place chaque chantier dans le temps. Un chantier dont la fin est passée le signale : passez-le en Terminé, ou repoussez sa fin.',
        image: 'travaux-liste',
      },
      {
        titre: 'Saisir un chantier',
        etapes: [
          'Cliquez sur « Nouveau chantier ».',
          'Donnez son nom, la nature des travaux, l\'adresse en toutes lettres et ce qui change pour les habitants.',
          'Choisissez sa période. Son état se déduit des dates, et se corrige si besoin.',
          'Dessinez son emplacement sur la carte, ou importez un fichier GeoJSON.',
          'Publiez-le aussitôt, ou enregistrez-le sans le publier.',
        ],
        image: 'travaux-formulaire',
      },
    ],
  },
  {
    id: 'diagnostic',
    titre: 'Diagnostic terrain',
    resume: 'Poser ses questions sur le territoire à un assistant qui répond chiffres et sources à l\'appui.',
    qui: 'Pour les administrateurs, une fois le module allumé pour l\'espace.',
    module: 'diagnostic',
    pour: ADMIN,
    sujets: [
      {
        titre: 'Ce que fait l\'assistant',
        texte: [
          'Diagnostic terrain lit les données publiques du territoire et celles de votre espace, puis répond à une question écrite comme on la poserait à un collègue : accidents, transports en commun, population, logement, commerces. Il répond en texte, en tableau, en graphique et sur la carte, et cite la source de chaque chiffre.',
          'C\'est un module de l\'espace, allumé dans la page Modules. S\'il ne l\'est pas, la page le dit et propose d\'en demander l\'ouverture. Si les données du territoire ne sont pas encore prêtes, elle propose de nous écrire : nous les préparons.',
        ],
        image: 'diagnostic-reponse',
      },
      {
        titre: 'Poser une question',
        etapes: [
          'Ouvrez Diagnostic terrain. Les idées de questions de l\'accueil se placent dans la question d\'un clic.',
          'Écrivez votre question, par exemple « Combien d\'accidents autour de la gare ? », puis appuyez sur Entrée.',
          'L\'assistant montre ses étapes pendant qu\'il cherche. Vous pouvez l\'arrêter à tout moment.',
          'Lisez la réponse : ses tableaux se lisent aussi en barres, et ses renvois mènent au lieu sur la carte.',
        ],
        image: 'diagnostic-accueil',
      },
      {
        titre: 'Préciser le lieu et la demande',
        texte: 'Le bouton « + » de la question ajoute ce que l\'assistant ne devine pas seul : une zone ou un cercle tracés sur la carte, un fichier joint, une recherche sur le web, ou une note PDF à rédiger. Une zone tracée ouvre aussi « Rédiger le rapport de la zone » : habitants, logement, déplacements, sécurité routière, commerces, avec une carte par partie, puis les enjeux et des pistes d\'action.',
      },
      {
        titre: 'Emporter et retrouver une réponse',
        texte: 'Sous chaque réponse, « Copier » prend le texte, « Emporter » ses tableaux pour un tableur (CSV) ou la zone et les objets de la carte (GeoJSON), et « Reposer la question » la relance. Les questions sont partagées entre les administrateurs de l\'espace : « Questions posées » les retrouve, avec leur auteur.',
      },
      {
        titre: 'Les données lues par l\'assistant',
        texte: 'L\'onglet Données montre tout ce que l\'assistant lit. Les données suivies par Open Projets pour le territoire se mettent à jour seules. Les modules publiés par l\'espace sont relus à chaque question. Vos propres données s\'ajoutent par « Ajouter des données » : un fichier (GeoJSON, shapefile, tableau CSV avec latitude et longitude, archive zip, export Strava Metro) ou un flux Waze for Cities. Donnez à chacune un nom et une phrase qui dit ce qu\'elle contient : l\'assistant s\'en sert pour savoir quand la lire.',
        note: 'Vos fichiers ne servent qu\'à votre espace, et seuls ses administrateurs les voient.',
        image: 'diagnostic-donnees',
      },
    ],
  },
  {
    id: 'espace',
    titre: 'Équipe et structure',
    resume: 'Inviter l\'équipe, régler le nom, les logos, la couleur et la carte de l\'espace.',
    qui: 'Pour les administrateurs.',
    icone: UserGroupIcon,
    pour: ADMIN,
    sujets: [
      {
        titre: 'Inviter une personne',
        etapes: [
          'Dans Utilisateurs, cliquez sur « Inviter une personne ».',
          'Saisissez son adresse et choisissez son rôle : contributeur ou administrateur.',
          'Elle reçoit par courriel un lien pour se connecter à l\'espace.',
        ],
        note: 'Une personne qui n\'a jamais ouvert son lien est marquée « Jamais connecté » : « Renvoyer l\'invitation » lui en envoie un nouveau.',
        image: 'utilisateurs',
      },
      {
        titre: 'Changer le rôle d\'une personne',
        texte: 'Dans la liste de l\'équipe, cliquez sur le rôle d\'une personne pour la passer en administrateur ou en contributeur. Personne ne change son propre rôle, et un administrateur ne change que le rôle des comptes de ses espaces.',
      },
      {
        titre: 'Retirer l\'accès d\'une personne',
        texte: 'Un agent quitte la collectivité, une mission se termine : à droite de son nom, cliquez sur « Retirer l\'accès », puis confirmez. Dès cet instant, cette personne n\'ouvre plus l\'administration de l\'espace. Ses projets restent en place et vous continuez de les gérer.',
        note: 'Si elle recevait les avis de nouveaux signalements, la confirmation vous le rappelle : changez l\'adresse dans les réglages du Signalement. Pour lui rendre l\'accès, invitez-la de nouveau.',
      },
      {
        titre: 'Régler la structure',
        texte: 'La page Structure règle ce que les habitants voient de l\'espace : son nom, son logo sur fond clair et sur fond sombre, l\'icône de l\'onglet, la couleur des boutons et des liens, la vue et le fond sur lesquels s\'ouvre la carte, et les boutons proposés aux visiteurs. Enregistrez avec la barre qui paraît en bas de la page dès le premier changement.',
        image: 'structure',
      },
    ],
  },
  {
    id: 'plateforme',
    titre: 'Modules, villes et référencement',
    resume: 'Allumer les modules d\'un espace, créer les villes, choisir ce que voient les moteurs.',
    qui: 'Pour les super administrateurs d\'Open Projets. Les administrateurs d\'un espace leur en font la demande.',
    icone: GlobeIcon,
    pour: ['super'],
    sujets: [
      {
        titre: 'Les modules d\'un espace',
        texte: 'La page Modules liste les modules de l\'espace : Carte, Signalement, Travaux, Diagnostic terrain. L\'interrupteur de chaque ligne l\'allume ou l\'éteint ; son menu change son nom et son icône, son rang, ou le supprime. Éteint, un module quitte la carte publique mais garde ses données. « Ajouter un module » allume aussitôt le module choisi.',
      },
      {
        titre: 'Créer une ville',
        etapes: [
          'Dans Villes, cliquez sur « Nouvelle ville ».',
          'Donnez son nom et son code, qui figure dans l\'adresse de sa carte et ne change plus.',
          'Placez la carte sur son territoire, puis créez-la.',
          'Réglez ensuite ses logos, sa couleur et ses boutons dans Structure.',
        ],
        note: 'Supprimer une ville efface sa structure. Ses projets, couches, modules et comptes restent en base.',
      },
      {
        titre: 'Le référencement',
        texte: 'La page Référencement dit quels espaces sont proposés aux moteurs de recherche. Chaque changement est noté avec sa date et son auteur dans « Derniers changements ».',
      },
    ],
  },
]

/** Une rubrique par son identifiant. */
export const rubrique = (id) => RUBRIQUES.find((r) => r.id === id) || null

/** Pour qui vaut un sujet : le sien, sinon celui de sa rubrique. */
const pourSujet = (r, s) => s.pour || r.pour

/** Les rubriques et sujets d'un guide imprimable, ceux du rôle seulement. */
export function guide(role) {
  return RUBRIQUES
    .map((r) => ({ ...r, sujets: r.sujets.filter((s) => pourSujet(r, s).includes(role)) }))
    .filter((r) => r.sujets.length)
}

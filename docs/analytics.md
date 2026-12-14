# Mesure d'audience PostHog

Un seul module, `modules/analytics.js`, sert les huit espaces Open Projets. Il
est chargé par une balise `<script>` dans chaque page, expose `window.OPAnalytics`
et n'a besoin d'aucun build.

## Mise en service

1. Ouvrir `modules/analytics.js` et remplacer `POSTHOG_KEY` par la clé de projet
   (`phc_...`). C'est le SEUL endroit à modifier. La clé est publique par nature,
   comme la clé anon Supabase : ce sont les réglages du projet PostHog qui
   protègent les données.
2. Si le projet est en région **US** et non EU, changer quatre valeurs :
   - `UI_HOST` dans `modules/analytics.js` → `https://us.posthog.com`
   - les trois destinations `/ph/*` dans **`_redirects`** → `us-assets.i.posthog.com`
     (deux fois) et `us.i.posthog.com`
3. Dans les réglages du projet PostHog, activer **Discard client IP data** si
   vous voulez vous passer de la géolocalisation, ou l'anonymisation d'IP si vous
   voulez garder le pays. La collecte d'IP se règle côté serveur, pas ici.

Tant que la clé n'est pas renseignée, le module se charge, expose son API et ne
capte rien : aucune page n'est cassée pendant l'attente.

## Espaces branchés

| Espace | Fichier de la balise | `data-op-space` | Pages vues |
|---|---|---|---|
| Carte publique (`/ville/{ville}/{module}`) | `carte-src/index.html` | `carte` | manuelles (`carte-src/src/router.js`) : changer de ville, de module ou de fiche ; ouvrir un projet dans la carte n'est pas une page vue, son événement le dit |
| Administration | `admin-src/index.html` | `admin` | manuelles (`admin-src/src/router.js`, après chaque navigation de vue-router) : chaque section, et chaque page qu'un écran ouvre lui-même dans une nouvelle entrée de l'historique (onglet, fiche, conversation), retour arrière compris. Un simple remplacement d'adresse n'en compte pas |
| Fiche projet | `carte-src/fiche.html` | `fiche` | manuelles (même routeur : la carte et les fiches sont une seule application, l'espace de mesure suit l'adresse) |
| Pages des villes | `carte-src/ville.html` | `ville` | automatiques |
| Démo salon | `carte-src/demo.html` | `demo` | automatiques |
| L'écran des communes du stand (`/cartes/?kiosk=1`) | `carte-src/cartes.html` | `cartes` | automatiques |
| Carte postale (`/carte-postale/`) | `carte-src/carte-postale.html` | `carte-postale` | automatiques |
| Connexion | `carte-src/connexion.html` (`/login/`) | `login` | automatiques |
| Déconnexion | `carte-src/deconnexion.html` (`/logout/`) | `logout` | automatiques |
| Site vitrine (Vue, à la racine) | `home-src/vite.config.js` | `home` | manuelles (`src/router.js`) |
| Essai public de Diagnostic terrain (`/diagnostic/essai/`) | `admin-src/essai.html` | `diagnostic-essai` | manuelles (`admin-src/src/essai/router.js`) : le choix de la commune (`trial_choice`), puis les questions d'un territoire (`trial_questions`) ; sans enregistrement de session |

Le site n'écrit pas la balise dans son `index.html` : le plugin `sharedAnalytics`
de `vite.config.js` l'injecte au build et sert le fichier de la racine en dev.
Sans cela, Vite chercherait le module dans `home-src/` et le site chargerait une
copie divergente. L'injection se fait en `head-prepend` : les scripts
différés s'exécutent dans l'ordre du document, et le bundle Vue déclenche sa
navigation initiale dès son évaluation. Injectée après lui, la balise arrivait
trop tard et la page vue de l'accueil n'était jamais comptée.

La refonte a été servie sous `/home2/` avec l'espace `home2` d'août à
septembre 2026, le temps de la comparer à l'ancien site : cet espace est
l'historique de cette période, le tableau de bord `home` continue avec le
site mis en ligne à la racine le 14 septembre 2026.

## Attributs de la balise

| Attribut | Effet |
|---|---|
| `data-op-space` | Identifiant de l'espace, rattaché à tous les événements (obligatoire) |
| `data-op-pageview="manual"` | La page ne compte pas ses vues elle-même : c'est le routeur SPA qui les émet. Le routeur du site n'en émet pas quand seule l'adresse de la page change (réglages de l'estimateur, rubrique de l'aide) : ces gestes passent par les événements de la page. Avant le 04/10/2026, chaque réglage de `/tarification` comptait une page vue (2 570 pour 42 visiteurs en septembre) |
| `data-op-replay="off"` | Coupe l'enregistrement de session sur cet espace uniquement. Posé sur l'administration (`admin`) et la connexion (`login`) |

## API

```js
window.OPAnalytics.capture('demo_lead_submitted', { municipality: 'Gex' });
window.OPAnalytics.pageview({ route: 'contact' });   // SPA uniquement
window.OPAnalytics.identify(userId, { role, city }); // comptes connectés
window.OPAnalytics.reset();                          // déconnexion
window.OPAnalytics.setCity('metropole-lyon');        // super-propriété `city`
window.OPAnalytics.register({ embedded: true });     // super-propriétés libres
window.OPAnalytics.optOut() / optIn() / isOptedOut();
window.OPAnalytics.isEnabled() / disabledReason() / space();
```

Toujours appeler en optional chaining depuis le code applicatif
(`window.OPAnalytics?.capture(...)`) : un bloqueur de traceurs peut empêcher le
module de se charger, et aucune fonctionnalité ne doit en dépendre.

Les appels émis avant la fin du chargement de la librairie sont mis en file et
rejoués. Il n'y a donc pas d'ordre d'initialisation à respecter.

## Événements en place

| Événement | Espace | Ce qu'il sert à décider |
|---|---|---|
| `project_opened` | carte | Quels projets une ville doit mettre en avant |
| `module_opened` | carte | Quels modules (Carte, Travaux, Signalement) vivent réellement |
| `category_opened` | carte, ville | Quelles catégories méritent d'exister (`module` : le module de la carte, ou `ville` sur la page d'une ville) |
| `participer_detail_opened` | carte | Les signalements publiés sont-ils lus par les habitants |
| `participer_submitted` | carte | Combien de signalements sont déposés depuis la carte, et dans quelles catégories |
| `project_page_viewed` | fiche | Le référencement des fiches rapporte-t-il du trafic |
| `city_index_clicked` | ville | La liste des villes mène-t-elle aux pages des villes (`depuis` : `liste` ou `carte`) |
| `city_project_clicked` | ville | La page d'une ville convertit-elle vers les fiches (`depuis` : `liste` ou `carte`) |
| `demo_generation_started` | demo | Combien de communes sont testées en salon |
| `demo_generation_completed` | demo | Taux de réussite et durée réelle de génération |
| `demo_generation_failed` | demo | Où le tunnel casse, et à quelle phase |
| `demo_lead_submitted` | demo | La conversion de la démo salon |
| `demo_space_opened` | demo | Le visiteur ouvre-t-il l'espace généré |
| `demo_theme_toggled` | demo | Le stand préfère-t-il montrer la démo en clair ou en sombre |
| `cartes_ville_ouverte` | cartes | Quelles cartes déjà construites les visiteurs ouvrent (`origine` : scène, liste, recherche ou retour de génération ; `vitrine` et `lyon` venaient de la page du site, retirée le 06/12/2026) |
| `cartes_generation_lancee` | cartes | Combien de passants demandent la carte d'une commune qui n'en a pas encore |
| `cartes_adresse_laissee` | cartes | La conversion d'une carte déjà construite (lien envoyé ou non) |
| `cartes_retour_veille` | cartes | Combien de cartes sont refermées par la veille, sans geste du visiteur |
| `postcard_place_chosen` | carte-postale | Combien de visiteurs du stand cherchent leur commune, et quoi (`commune`, `insee`, `type` : adresse, rue, lieu ou commune) |
| `postcard_era_chosen` | carte-postale | Quelles époques font réagir (`epoque` ; `partie`, `premiere` ou `seconde`, quand deux époques sont comparées) |
| `postcard_comparison_chosen` | carte-postale | Combien de visiteurs comparent deux époques, et comment (`comparaison` : `curseur`, `cercle` ou `aucune` quand on revient à une seule) |
| `postcard_printed` | carte-postale | Combien de cartes partent de l'imprimante du stand (`commune`, `insee`, `epoque`, `bandeau` ; avec deux époques, `comparaison` et `epoque_comparee`) |
| `postcard_downloaded` | carte-postale | Combien de cartes sont gardées en image plutôt qu'imprimées (mêmes propriétés) |
| `contact_request_submitted` | home | La conversion du site vitrine, par `referrer` |
| `contact_request_failed` | home | Les demandes perdues sur erreur technique |
| `pricing_territory_selected` | home | Quelles collectivités cherchent un prix (nom, type, population), sur la page ou dans le parcours Chantiers |
| `pricing_population_entered` | home | Les tailles réglées sans collectivité : tapées, au curseur ou par commune type |
| `pricing_settings_changed` | home | L'estimation réellement regardée, une fois le visiteur arrêté 1,5 s : modules, durée, période, prix |
| `pricing_chantiers_wizard_opened` | home | Ce qui ouvre le parcours Chantiers (module coché, nouvelle collectivité, modification) |
| `pricing_chantiers_wizard_abandoned` | home | La question où le parcours Chantiers perd les visiteurs |
| `pricing_chantiers_configured` | home | Ce que les collectivités veulent faire dans Chantiers (usage, abonné, kilomètres, communes) et le prix annuel |
| `pricing_estimate_document_opened` | home | Les estimations préparées pour être envoyées |
| `tarif_demande_envoyee` | home | Les estimations demandées par e-mail sur la page de tarifs |
| `help_section_opened` | home | Les rubriques de l'aide réellement ouvertes (`category` : `carte`, `signalement`...) |
| `login_link_sent` | login | Les connexions demandées |
| `login_link_failed` | login | Les comptes bloqués à l'entrée |
| `login_github_started` | login | L'usage réel de la connexion GitHub |
| `contribution_created` | admin | La métrique d'activation d'un compte client |
| `contribution_approved` | admin | La modération est-elle suivie |
| `participer_published`, `participer_status_changed` | admin | Les signalements sont-ils traités |
| `diagnostic_*` | admin | L'usage réel de l'assistant du Diagnostic terrain : voir ci-dessous |

### Diagnostic terrain

Le catalogue vit dans un seul fichier, `admin-src/src/ecrans/diagnostic/lib/mesure.js`,
et se vérifie dans `tests/unauth.administration.diagnostic.spec.js` (20.10.13 à 20.10.15).
Rien de ce qu'une personne écrit ou dépose ne part : ni le texte d'une question,
ni le nom d'un fichier, ni le lien d'un flux, ni la forme d'une zone. Seulement des
identifiants techniques, des comptes, des durées, des états et les clés des couches.

| Événement | Ce qu'il sert à décider |
|---|---|
| `diagnostic_territory_opened` | Les espaces couverts par l'assistant, et ceux qui ouvrent la page sans territoire (`state`) |
| `diagnostic_territory_preparation_started`, `diagnostic_territory_preparation_finished` | Les territoires préparés depuis la page d'un espace sans territoire (super administrateur), et combien de temps la préparation a pris (`succeeded`, `duration_ms`, mesurés quand la page la voit finir) |
| `diagnostic_territory_loaded` | Le moteur avait-il le territoire en mémoire (`cold`), et combien de temps son chargement fait attendre |
| `diagnostic_idea_picked` | Les thèmes d'idées de l'accueil réellement choisis |
| `diagnostic_question_asked` | Le volume de questions et d'où elles partent (`origin` : écrite, idée telle quelle ou retouchée, suite proposée, nouvel essai, lieu choisi, autre commune, panneau ou rapport de la zone), avec ce qui les accompagne (fichiers, zone, lieu, note, web) |
| `diagnostic_answer_finished` | L'issue de chaque réponse posée dans la page (`outcome` : complete, clarification, failed, stopped, refused avec son `http_status`, abandoned), sa durée, son coût en dollars, ce qu'elle contient (dont `mapbox_calculation_count`, les calculs de Mapbox refaits dans la page) |
| `diagnostic_answer_map_composed` | Le moteur compose-t-il la carte, et en combien de temps |
| `diagnostic_answer_exported` | Ce qu'on emporte d'une réponse : copie, CSV, GeoJSON, note PDF, présentation PowerPoint, document Word, classeur Excel, rapport de zone |
| `diagnostic_reference_opened` | Les renvois suivis, depuis le texte, la liste des sources ou la carte |
| `diagnostic_map_object_opened`, `diagnostic_map_styled`, `diagnostic_map_layer_toggled`, `diagnostic_map_expanded` | La carte est-elle lue et réglée, et sur quelles couches |
| `diagnostic_map_view_changed` | La vue de la carte d'une conversation (fond, relief, volumes, lumière, trafic du moment, inclinaison, orientation, couleurs du plan, noms affichés, époque où elle remonte) et ses gestes de caméra (tour, survol, rapprochement) : demandée à l'assistant (`source` : assistant) ou réglée à la main (`panel`) |
| `diagnostic_map_calculation_failed` | Un calcul de Mapbox (zone atteinte en N minutes, temps de trajet, itinéraire en voiture) que la page n'a pas pu refaire, une fois par réponse et par `service`, conversation rouverte comprise |
| `diagnostic_zone_drawn`, `diagnostic_zone_measured` | Les zones tracées (contour, cercle) et le calcul de leurs chiffres |
| `diagnostic_attachment_failed` | Les fichiers joints à une question que la page n'a pas su lire, par extension |
| `diagnostic_history_opened`, `diagnostic_conversation_opened` | Les questions de l'espace sont-elles relues, et par quel chemin |
| `diagnostic_data_add_opened`, `diagnostic_data_added`, `diagnostic_data_add_failed`, `diagnostic_data_changed` | Les collectivités ajoutent-elles leurs données (formats, exports reconnus, flux Waze), et où l'ajout casse |

L'essai public (`/diagnostic/essai/`, espace `diagnostic-essai`) envoie les
mêmes `diagnostic_*` depuis les écrans partagés, et les siens par
`admin-src/src/essai/mesure.js` :

| Événement | Ce qu'il dit |
|---|---|
| `diagnostic_trial_commune_picked` | La commune choisie est-elle couverte (`covered`, `commune_code`, `territory`) : la demande des territoires qui manquent |
| `diagnostic_trial_film_played` | Le film du module lancé, avec le son, depuis la page de choix de la commune |
| `diagnostic_trial_territory_picked` | Le territoire ouvert, et par quel chemin (`from` : search, nearby, list) |
| `diagnostic_trial_started` | Un essai ouvert pour un nouveau visiteur ; `stand` vrai sur la tablette d'un stand (`?stand=1`) |
| `diagnostic_trial_credit_exhausted` | Le crédit épuisé, avant ou après l'adresse (`confirmed`) |
| `diagnostic_trial_offer_opened` | L'offre de prolonger l'essai, ouverte par la jauge ou par une question retenue (`from`) |
| `diagnostic_trial_email_requested`, `diagnostic_trial_email_confirmed` | Le lien demandé (`outcome` : sent, invalid, limited, already_confirmed, failed) et l'adresse confirmée |
| `diagnostic_trial_demo_clicked` | La démonstration demandée, et d'où (`from` : header, offer, uncovered, refused, footer) |

Ni l'adresse, ni le nom tapé, ni le texte d'une question ne partent (essai 0.109.9).

Une réponse n'est mesurée que dans la page qui a posé la question : une
conversation rouverte compte son ouverture, pas les réponses qu'elle relit. Les
coûts mesurés ici servent à lire l'usage ; le décompte qui fait foi reste celui
de la base (`reserve_diagnostic_question`, `settle_diagnostic_question`).

Convention : nom en anglais `snake_case`, propriétés en anglais `snake_case`.
Aucune adresse électronique, aucun nom de personne dans les propriétés
d'événement. Les seules données nominatives sont celles de `identify()`, réservé
aux comptes connectés de l'espace d'administration.

## Vie privée

Aucun bandeau de consentement. Les garde-fous qui rendent ce choix tenable :

- **Refus en un clic** sur `/confidentialite` (lien dans le pied de page du
  site vitrine), et `?tracking=off` ajouté à n'importe quelle URL du site produit
  le même effet depuis n'importe quel espace.
- **Do Not Track et Global Privacy Control respectés** : si le navigateur envoie
  l'un des deux signaux, rien n'est capté.
- **Proxy inverse `/ph/*`** (`_redirects`) : aucune requête vers un domaine
  tiers, cookie strictement première partie, `cross_subdomain_cookie: false`.
- **Jeton d'authentification retiré des URL** (`sanitize_properties`) : un lien de
  connexion Supabase revient avec le jeton dans le fragment, il ne doit jamais
  partir vers PostHog.
- **Rien n'est mesuré dans les iframes du site** (vitrines du home) : les compter
  inventerait des visites de la carte. Dans une iframe cliente (portail Phaos),
  la visite est comptée mais l'enregistrement de session est coupé, faute de
  pouvoir y proposer le refus.
- **Pas de profil pour les visiteurs anonymes** (`person_profiles: 'identified_only'`).
- **Saisies masquées dans les enregistrements de session** (`maskAllInputs`).
  `data-op-mask` masque le texte d'un bloc entier, `data-op-noreplay` l'exclut
  complètement de l'enregistrement.

### L'enregistrement de session, décision du 16 septembre 2026

L'enregistrement de session (session replay) n'entre pas dans l'exemption de
consentement que la CNIL accorde à la mesure d'audience anonyme. Solal a tranché :
on l'assume et on le dit. Il reste actif sur tous les espaces, il est annoncé sur
`/confidentialite` en trois endroits (ce qui est mesuré, ce qui ne l'est jamais,
et les limites qu'on assume), et il est décrit dans la fiche de registre
`docs/engagements/registre-mesure-audience.md`.

Le refus se donne depuis la même page, sans compte : il coupe PostHog et Google
Analytics d'un coup sur tous les espaces ouverts depuis ce navigateur.
L'enregistrement se coupe aussi de lui-même dans une iframe cliente, là où le
visiteur ne pourrait pas exprimer son refus, et sur un espace qui porte
`data-op-replay="off"`.

Depuis le 10 novembre 2026, deux espaces le portent : l'administration et la page de
connexion. Leurs écrans affichent des comptes, des signalements de citoyens et
des extraits de dossiers, que le masquage des saisies ne couvre pas. La mesure
d'audience y reste (pages vues, clics), seul l'enregistrement de l'écran est
coupé. Le test 15.2.4 de `tests/unauth.analytics.spec.js` lit la configuration
remise à PostHog pour ces deux pages et pour la carte. Un nouvel écran qui
affiche des données de comptes ou de citoyens derrière une connexion porte
`data-op-replay="off"` lui aussi.

## Ce qui n'émet jamais d'événement

Le module se désactive de lui-même, et l'expose via `disabledReason()` :

- navigateur piloté (`navigator.webdriver`) : toute la suite Playwright et le
  prérendu du home ;
- audit Lighthouse ou Chrome headless ;
- `localhost` et les aperçus `*.netlify.app` (forcer avec `?ph_debug=1`) ;
- iframe d'une page du site (vitrines du home) ;
- refus enregistré par le visiteur ;
- Do Not Track ou Global Privacy Control actif ;
- clé de projet non renseignée.

Le garde-fou `navigator.webdriver` est évalué **en premier**, et le test 15.2.2 de
`tests/unauth.analytics.spec.js` assère le motif exact : le retirer ferait tomber
le test au lieu de le laisser vert par accident. Sans lui, chaque exécution de la
suite polluerait les statistiques de production.

## Seul outil de mesure

GA4 a été retiré le 5 décembre 2026 : personne ne le lisait. Le référencement se
suit dans Google Search Console, par la propriété de domaine, sans balise sur les pages.

Hotjar a été retiré : PostHog couvre les enregistrements de session et les cartes
de chaleur.

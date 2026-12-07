# Diagnostic terrain

Diagnostic terrain est l'assistant qui répond aux questions des administrateurs
d'un espace sur leur territoire, chiffres à l'appui et sur la carte. Il vit dans
l'administration, à `/admin/diagnostic/`, comme les autres pages en Vue.

## Ce que voit un administrateur

| Adresse | Vue |
|---|---|
| `/admin/diagnostic/` | une nouvelle question : l'accueil, la carte du territoire et la zone de question |
| `/admin/diagnostic/conversations/{id}/` | une conversation de l'espace, rouverte telle qu'elle a été posée |
| `/admin/diagnostic/donnees/` | les données que lit l'assistant, et l'ajout de celles de la collectivité |

Les questions d'un espace sont communes à ses administrateurs : chacun voit
celles des autres dans « Questions posées », avec leur auteur. Un contributeur
invité ne voit qu'un message qui lui dit à qui demander le rôle.

Une réponse se lit en texte, en tableaux, en graphiques et sur la carte. Elle
s'emporte de deux façons : la note PDF de la réponse, et le rapport de la zone
étudiée (`lib/note.js`, `lib/rapport.js`, mise en page dans `lib/pdf.js`).

## Où est le code

| Partie | Fichiers |
|---|---|
| Écran | `admin-src/src/ecrans/diagnostic/` : `EcranDiagnostic.vue` (en-tête, onglets, adresses), `VueQuestions.vue`, `carte/`, `reponse/`, `donnees/`, et la logique sans interface dans `lib/` |
| Essai public | `admin-src/src/essai/` (deuxième entrée de l'application, `admin-src/essai.html`), qui monte les écrans ci-dessus ; voir « L'essai public » plus bas |
| Relais | `netlify/functions/assistant-diagnostic.mjs` (routes `/api/diagnostic/*`, liste en tête du fichier), décisions sans réseau dans `lib/assistant-diagnostic.mjs`, appel du moteur dans `lib/assistant-moteur.mjs`, flux Waze dans `lib/waze-feed.mjs` |
| Base | `supabase/migrations/20261204090000_assistant_diagnostic.sql` : la table `diagnostic_questions`, la réserve et le règlement d'une question ; `20261204100000_ancien_diagnostic_retire.sql` : le retrait de l'ancien outil, appliqué à la mise en ligne ; `20261207090000_essai_diagnostic.sql` : les visiteurs de l'essai public et leur crédit |
| Moteur | le site de l'assistant (dépôt privé `solal3105/diagnostic-assistant`, déployé par Netlify depuis sa branche `main`), qui calcule la réponse ; son contrat avec le relais est dans son `docs/contrat-administration.md` |

Le navigateur ne parle jamais au moteur. Le relais vérifie que le compte
administre l'espace (`isAdminForVille`), tient le budget en base, donne au
moteur les données de l'espace et garde chaque réponse terminée dans le
compartiment privé `diagnostic` (`<ville>/questions/<id>.json.gz`).

Le relais et le moteur se reconnaissent par une clé partagée,
`CLE_ADMINISTRATION` (au moins 32 caractères, la même des deux côtés, jamais
envoyée au navigateur). Côté administration, `ASSISTANT_URL` donne l'adresse
du moteur ; côté moteur, `ADMINISTRATION_URL` donne celle de l'administration,
où il lit les flux de l'espace (`GET /api/diagnostic/couche`). Le moteur ne
reçoit jamais la clé de service de Supabase : le relais lui signe des liens de
lecture de quinze minutes vers les fichiers de l'espace.

## Budget

Chaque espace a une enveloppe de 5 $ par jour, à l'heure de Paris, pour toutes
ses questions (`ENVELOPPE_MICRO`). Une question réserve 0,50 $ avant de partir
(`RESERVE_MICRO` : sa réponse, que le moteur borne à 0,40 $, et une marge), puis
règle ce qu'elle a réellement coûté. La carte de la réponse, demandée une fois
la réponse terminée, réserve à son tour 0,10 $ (`CARTE_MICRO`) dans la même
enveloppe, puis inscrit son coût réel. La base tient le plafond sous verrou
(`reserve_diagnostic_question`, `reserve_diagnostic_carte`) : deux demandes
simultanées ne dépassent jamais l'enveloppe. Une question restée en cours plus
de vingt minutes passe « expirée » et compte sa réserve entière, jusqu'à un
règlement tardif ; une carte dont le coût n'arrive pas garde sa réserve.

## L'essai public

`/diagnostic/essai/` laisse un visiteur sans compte poser ses questions à
l'assistant, sur les données publiques du territoire de sa commune. C'est le
même assistant, le même relais et les mêmes écrans que dans l'administration :
seuls changent qui demande et ce que la page montre autour.

- La page est une deuxième entrée de l'application de l'administration
  (`admin-src/essai.html`, construite dans `admin/essai.html` et servie sous
  `/diagnostic/essai/` par `_redirects`), hors index. Elle propose de taper sa
  commune (l'annuaire officiel, chaque commune avec le territoire qui la
  couvre, ou les territoires couverts de son département et la demande du
  sien), puis ouvre `/diagnostic/essai/{territoire}/`. Les écrans de
  l'assistant y sont ceux de l'administration, montés par le contexte
  `provide('diagnostic', …)` que donne `EcranEssai.vue` à la place
  d'`EcranDiagnostic.vue` : le relais de l'essai, le territoire au lieu de
  l'espace, ni onglet Données ni noms de comptes. Une conversation garde son
  territoire (le relais refuse une question sur un autre).
- Le visiteur n'a pas de compte : le relais le reconnaît à un témoin
  `op_essai_diagnostic` qu'il signe avec `CLE_ADMINISTRATION` (HttpOnly,
  limité à `/api/diagnostic/`, quatre-vingt-dix jours). Ce n'est pas
  l'inscription anonyme de Supabase : elle se règle pour tout le projet, que
  Chantiers partage, et donnerait au visiteur le rôle `authenticated` de
  toutes les tables. Un réseau n'ouvre que cinquante essais par jour, assez
  pour le Wi-Fi d'un salon ou d'une mairie (empreinte de son adresse, effacée
  au bout de trente jours).
- Le crédit, tenu par la base (`ESSAI` dans `lib/essai-diagnostic.mjs`) :
  0,20 $ sans adresse, 2 $ une fois l'adresse e-mail confirmée. Une question
  part tant que le crédit n'est pas épuisé, et sa réponse s'affiche en entier
  même si elle le dépasse : une première réponse à 0,21 $ se lit, puis la
  question suivante reste dans son champ et l'essai propose de confirmer son
  adresse. Chaque question reste bornée par sa réserve de 0,50 $ : le moteur
  vise 0,40 $, et le relais l'arrête net s'il atteint la réserve
  (`depasseSaReserve`). Toutes les questions d'essai sont celles d'un espace à
  part, `essai-diagnostic`, dont l'enveloppe du jour (100 $) plafonne l'essai
  entier : une sécurité contre qui recommence sans fin en effaçant son témoin
  ou en changeant de réseau, qu'aucun jour normal n'atteint.
- L'adresse se confirme par un lien signé de quarante-huit heures, envoyé par
  Resend sur le gabarit commun, qui ne fait rien avant le clic sur
  « Confirmer et continuer » (les antivirus de messagerie visitent les liens).
  Il vaut sur n'importe quel appareil, qui reprend alors l'essai du visiteur ;
  une adresse déjà confirmée retrouve son essai. Les envois passent par la
  même réservation que les formulaires publics (`reserve_public_mail`).
- La table `diagnostic_essais` porte les adresses : aucune lecture ni écriture
  par l'API, le relais seul. Un visiteur sans adresse absent depuis trente
  jours est effacé, ses questions restent sans lui.
- Sur la tablette d'un stand, l'écran du salon (`/video`) ouvre
  `/diagnostic/essai/?stand=1` : chaque ouverture demande un essai neuf
  (`POST essai/commencer` avec `{ neuf: true }`), avec son propre crédit et
  sans les questions du visiteur précédent, même si la tablette porte déjà un
  témoin. Les cinquante essais par réseau et l'enveloppe du jour tiennent. Un
  visiteur qui confirme son adresse depuis le stand reprend son essai sur son
  téléphone, au clic sur le lien. Tant qu'une réponse s'écrit, la page le dit
  à l'écran du salon (message `salon:etat` avec `attente`), qui ne la referme
  pas au bout d'une minute sans geste. Le site mène à l'essai depuis la page
  du module (« Essayer sur votre commune », `home-src/src/data/modules.js`).

## Les données de l'assistant

L'onglet Données montre trois familles.

1. **Ajoutées par la collectivité** : les lignes de `diagnostic_layers` de
   l'espace. Un fichier (GeoJSON, CSV géolocalisé, shapefile, archive zip,
   export Strava Metro reconnu par `donnees/lib/recettes.js`) est lu dans le
   navigateur (`donnees/lib/depot.js`), réglé (nom, nature, description, champs
   gardés, mesures additionnées ou moyennées : `donnees/lib/couche.js`), compressé
   puis déposé dans le compartiment privé `diagnostic`. Un flux Waze for Cities
   se relie par `POST /api/diagnostic/waze` : le relais vérifie le lien, le lit
   une fois, puis écrit ses deux couches (alertes et ralentissements), relues à
   chaque question (référence `waze:?feed=&part=`). Le lien porte le jeton de
   la collectivité : il ne passe jamais dans une adresse.
2. **Publiées par l'espace sur Open Projets** : ses modules Carte, Travaux et
   Signalement, relus à chaque question tels qu'ils sont publiés.
3. **Suivies par Open Projets pour le territoire** : les données nationales que
   le moteur tient à jour pour tout le territoire (accidents, Baromètre vélo,
   compteurs, aménagements cyclables et le reste de sa légende).

Une couche de la collectivité a une nature : des témoignages (textes que
l'assistant lit) ou des mesures (comptages qu'il additionne ou moyenne). Le
moteur ne sait faire que la somme et la moyenne, et lit au plus douze champs par
couche ; l'écran ne propose rien d'autre.

La carte d'accueil montre les trois familles et les nomme dans « Données sur
la carte ». L'aperçu publié avec le territoire n'a que la troisième : celui
des deux autres est calculé par le moteur au préchauffage (`POST
/api/diagnostic/prechauffer` lui passe les couches de l'espace), pour chaque
couche nouvelle ou modifiée, et la page relit l'aperçu quand le préchauffage
est prêt (`useTerritoire.js`). À la première ouverture après un dépôt, une
couche arrive donc sur la carte quelques secondes après les autres.

## Les anciens dossiers de zone

Les dossiers de l'ancien Diagnostic terrain (table `diagnostic_reports`, images
sous `<ville>/figures/` du compartiment `diagnostic`) sont retirés depuis le
05/12/2026 : plus personne ne les relisait. Ils sont archivés hors ligne, la
table est supprimée par `20261205200000_anciens_dossiers_diagnostic_retires.sql`.
Leurs anciennes adresses (`/admin/diagnostic/dossiers/{id}/`, et
`/admin/diagnostic/{id}/` imprimée dans leurs PDF) mènent à une nouvelle question.

## Mesure

Chaque geste de l'écran part dans PostHog sous un nom `diagnostic_*`, par un
seul fichier, `lib/mesure.js` : les questions et d'où elles partent, l'issue,
la durée et le coût de chaque réponse, les exports, la carte, les zones, les
données ajoutées. L'essai public ajoute ses propres événements
(`diagnostic_trial_*`, par `admin-src/src/essai/mesure.js`) sous l'espace
`diagnostic-essai`. Le catalogue et ce qu'il sert à
décider sont dans `docs/analytics.md`. Rien de ce qu'une personne écrit ou
dépose ne part (texte d'une question, nom d'un fichier, lien d'un flux, forme
d'une zone).

## Essais

- Écran : `tests/unauth.administration.diagnostic.spec.js`, sur la base simulée
  de l'administration, le relais simulé par `page.route`. Ses essais 20.10.13 à
  20.10.15 lisent ce que la page remet à PostHog.
- Calculs sans interface (dépôt, recettes, réglage d'une couche, relais,
  flux Waze) : `tests/unauth.diagnostic-*.spec.js`, en pur JS.
- Base : la migration se rejoue sur PGlite dans
  `tests/unauth.diagnostic-base.spec.js` (0.103 pour l'essai public : crédit,
  première réponse au-delà, enveloppe, adresse confirmée).
- Essai public : `tests/unauth.diagnostic-essai.spec.js` (section 0.109), le
  relais simulé par `tests/fixtures/essai-simule.js` avec les vraies règles du
  crédit ; témoin, lien et arrêt net en pur JS dans
  `tests/unauth.diagnostic-relais.spec.js` (0.101.14 à 0.101.19).

- Contrat avec le moteur : à chaque PR qui touche `lib/assistant-moteur.mjs` ou
  le relais, le workflow `contrat-moteur-diagnostic.yml` fait appeler les
  fonctions du moteur par le client de la PR, sans appel au modèle (il lit le
  dépôt du moteur avec le secret `MOTEUR_DIAGNOSTIC_LECTURE`).

Aucun essai n'appelle le modèle : une vraie question est payante et se pose à
la main.

## Version d'essai

La page de la version d'essai du moteur (`assistant-diagnostic-terrain.netlify.app`)
envoie les mêmes noms `diagnostic_*` sous l'espace PostHog `assistant-beta`, plus
ceux de son bandeau (`diagnostic_beta_*`).

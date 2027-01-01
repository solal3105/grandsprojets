# Module Participer - signalements citoyens

Troisième module de la carte publique (avec `carte` et `travaux`) : les
habitants signalent un problème ou une idée en moins de 2 minutes, sans compte,
directement sur la carte de leur ville. La collectivité modère, traite et
répond ; l'habitant est tenu informé par email à chaque étape.

## Vue d'ensemble

```
Habitant (carte publique)                    Équipe (admin)
  formulaire 4 étapes                          /admin/participer/
  └→ POST /api/participer/submit               file de traitement
      email de confirmation (double opt-in)    └→ POST /api/participer/update
      sauf série en cours / navigateur reconnu     statut / publier / rejeter /
  └→ GET /api/participer/confirm?ville=&token=     doublon / supprimer
      transmet la série, un accusé groupé
  └→ carte : GET /api/participer/geojson           (JWT + rôle revérifiés serveur)
  └→ suivi : /ville/<ville>/participer?participer_suivi=<token>
```

Principe de sécurité central : les tables `participer_*` n'ont **aucune policy
anonyme**. Toute écriture publique passe par les fonctions Netlify avec la clé
de service (pattern `demo_runs`), la lecture équipe passe par la RLS
(`is_admin_for_ville` / `is_contributor_for_ville`). L'email du signaleur ne
sort JAMAIS vers le public (ni GeoJSON, ni détail, ni export CSV).

## Données (Supabase)

| Table | Rôle |
|---|---|
| `participer_categories` | Catégories par ville : label, icône, couleur, ordre, actif, texte d'aide |
| `participer_statuts` | Affichage des 7 statuts par ville : libellé, couleur, ordre, notification email |
| `participer_settings` | Réglages par ville : textes, email mairie, pause, quotas, alerte, rétention |
| `participer_signalements` | Les dépôts : position (lat/lng), catégorie, statut, email, jetons, publication |
| `participer_events` | Historique horodaté : création, statuts, publication, dépublication, suppression, demandes de retrait |
| `participer_compteurs` | Compteur de références par ville/année (`TES-2026-0042`) |

- **7 clés machine de statut FIXES** (CHECK en base) : `nouveau`,
  `pris_en_compte`, `en_cours`, `resolu`, `rejete`, `hors_competence`,
  `doublon`. Tout l'affichage est administrable, les clés jamais (leçon de
  l'incohérence des états travaux).
- Fonctions SQL : `participer_next_reference(ville)` (compteur atomique),
  `participer_seed_ville(ville)` (seed idempotent, appelé à l'activation).
- Storage : bucket privé `participer-photos` (aucune policy, clé service
  uniquement, URL signées) ; à la publication la photo est copiée dans le
  bucket public `uploads` sous `participer/<ville>/`.
- **Privilèges par colonne** (et pas seulement RLS) : `authenticated` n'a le
  droit de lire ni `email`, ni `ip_hash`, ni `confirm_token`, ni `suivi_token`
  sur `participer_signalements`, ni `contact_email`/`author_ip_hash` sur
  `participer_events`. La policy RLS laisse passer tout membre d'équipe d'une
  ville (`is_contributor_for_ville` ne teste aucun rôle) : sans ces grants, un
  compte contributeur pouvait lire le jeton de suivi, qui est un porteur
  permanent. Le serveur passe par la clé de service, non concernée.
- `participer_events.signalement_id` est nullable avec `ON DELETE SET NULL` :
  la trace de suppression survit à la suppression du signalement.
- `participer_signalements.appareil_hash` : empreinte salée de l'identifiant
  que le navigateur tire au hasard (voir « Une confirmation par navigateur »).
  Aucun grant de lecture pour `authenticated`, effacée par l'anonymisation.

## Une confirmation par navigateur

Le navigateur tire au premier dépôt un UUID qu'il garde dans son stockage
local (`op.participer.appareil`) et joint à chaque dépôt (`appareil`). Le
serveur n'en garde que l'empreinte (`hashAppareil`, même sel que le hash
d'IP). `participer-submit` rend alors un `etat` :

| `etat` | Condition (même ville, même adresse, même empreinte) | Email |
|---|---|---|
| `transmis` | un signalement confirmé existe : l'adresse est déjà prouvée | accusé seulement, transmis tout de suite |
| `ajoute` | un dépôt de moins d'une heure (`LOT_FENETRE_MINUTES`) attend sa confirmation | aucun, le lien déjà envoyé le transmettra |
| `a_confirmer` | sinon, ou dépôt sans identifiant | email de confirmation, comme avant |

Un clic sur n'importe quel lien de confirmation transmet tous les dépôts en
attente du même navigateur avec la même adresse (`transmettreDepots`, partagé
par `participer-confirm` et le cas `transmis`) : un seul accusé qui liste les
références et leurs liens de suivi, une seule alerte mairie. L'UPDATE filtré
sur `email_confirmed=false` sérialise les clics concurrents. Si la
transmission directe échoue, le dépôt retombe sur l'email de confirmation.

Un nouvel essai n'est pas un nouveau dépôt : quand la réponse d'un dépôt reçu
s'est perdue (réseau qui lâche, fonction coupée après l'insertion), la
personne réappuie sur « Envoyer » et renvoie le même contenu. Avant les quotas,
`participer-submit` cherche un dépôt de la dernière heure du même navigateur
avec la même adresse, la même catégorie, le même point, les mêmes mots, la même
adresse écrite et la même photo (`depotDejaRecu`), et répond comme la première
fois (`transmis`, `ajoute` ou `a_confirmer`), sans nouvelle ligne. Un dépôt
qui attend seul sa confirmation reçoit de nouveau son lien, le même : la
fonction a pu être coupée entre l'enregistrement et l'envoi, et sans ce message
le dépôt resterait un orphelin. Ce renvoi passe par la réservation des envois
publics (`reserve_public_mail`, type `participer-renvoi`, plafonds `RENVOIS`) :
réessayer en boucle ne fait pas de l'adresse saisie une cible. Sans identifiant
de navigateur (stockage refusé), rien ne dit que c'est la même personne : le
nouvel essai fait un second dépôt.

La reconnaissance s'éteint d'elle-même : un signalement anonymisé n'a plus ni
adresse ni empreinte, un navigateur dont on efface les données tire un nouvel
identifiant. L'adresse saisie n'est rappelée que le temps de l'onglet
(`sessionStorage`), pour enchaîner les points sans la montrer au visiteur
suivant d'un appareil partagé. Après chaque envoi, le panneau propose
« Signaler un autre point ».

## Fonctions Netlify (routes `/api/participer/*`)

| Fichier | Route | Accès |
|---|---|---|
| `participer-config.mjs` | GET `/config?ville=` | public (whitelist de réglages) |
| `participer-geojson.mjs` | GET `/geojson?ville=` | public (signalements PUBLIÉS, props whitelistées) |
| `participer-detail.mjs` | GET `/detail?token=` ou `?ville=&id=` | public (suivi personnel / détail publié) |
| `participer-submit.mjs` | POST `/submit` | public (honeypot, quotas, photo 4 Mo max) |
| `participer-confirm.mjs` | GET `/confirm?ville=&token=` | public (double opt-in, transmet toute la série du navigateur, redirige vers le suivi ; un lien coupé, périmé ou en échec mène à la carte de la commune avec un avis `?participer=`) |
| `participer-update.mjs` | POST `/update` | JWT + rôle revérifié serveur |
| `participer-retrait.mjs` | POST `/retrait` | public (droit d'effacement, consigné + email mairie) |
| `participer-scheduled.mjs` | planifiée `@daily` | purge non-confirmés (7 j, par lots de 100), anonymisation (rétention par ville, signalements + contacts de retrait), alerte anti « module fantôme » (jalonnée seulement si l'email part) |

Socle partagé : `lib/participer-common.mjs` (PostgREST/Storage clé service,
contexte ville, événements, hash d'IP salé, emails du module),
`lib/http.mjs` (CORS, JWT - extrait de `ai-common.mjs`),
`lib/mail.mjs` (transport Resend/Brevo - extrait de `demo-mail.mjs`).

Répartition des droits dans `/update` : contributeur = `set_statut` (sauf
`rejete`) + `photo_url` ; admin = tout (`publish`, `unpublish`, `rejete` avec
motif obligatoire, `delete`).

## Emails (transport `lib/mail.mjs`, Resend ou Brevo)

1. **Confirmation** au dépôt (sans elle, purge après 7 jours) ; pas d'email
   pour un dépôt qui rejoint une série en cours ni depuis un navigateur
   reconnu ;
2. **Accusé** après confirmation : référence + lien de suivi, un seul message
   pour tous les signalements transmis ensemble ;
3. **Changement de statut** si `notify` est actif sur ce statut, avec le
   message public de l'agent ;
4. **Mairie** (`participer_settings.notify_email`) : nouveau signalement,
   demande de retrait, alerte « N signalements sans traitement depuis X jours »
   (au plus une par 6 jours, jalonnée par `last_alert_at`).

**Sans destinataire** (`lib/destinataire-signalements.mjs`, seule règle) : un
espace qui n'a pas réglé `notify_email`, une carte d'essai ou la carte de
démonstration ne transmet rien à personne. La configuration publique le dit à
la carte (`settings.sans_destinataire`), et ni ses textes ni les emails ne
promettent alors de transmission : ils renvoient l'habitant vers sa mairie. Le
message d'accueil et celui de fin réglés par l'espace ne s'affichent pas. Dans
l'administration, la file le signale aux administrateurs, et la page Modules à
qui allume le module.

Expéditeur : domaine déjà vérifié (`bonjour@openprojets.com`), surchargeable
par `PARTICIPER_MAIL_FROM`. Réponses routées vers l'email de la mairie, ou vers
`contact@vazy.app` quand elle n'en a pas réglé et pour les messages qu'elle reçoit.
Pour un hébergement européen des emails citoyens, configurer `BREVO_API_KEY`
(sans `RESEND_API_KEY`).

## Carte publique

- `carte-src/src/vues/participer/` : `VueParticiper.vue` (la liste de la zone
  affichée, les filtres, le lien de suivi), `Signaler.vue` (le formulaire),
  `Viseur.vue` (le placement du point) et `DetailSignalement.vue`. Les
  signalements se dessinent par `@admin/carte/signalements.js`, partagé avec
  l'administration.
- Lien de suivi `?participer_suivi=<token>` : le jeton est retiré de l'adresse au
  chargement et masqué dans les pages vues par `modules/analytics.js`. Il ouvre
  le signalement de son auteur même avant sa publication.
- Photos : réduites par le navigateur avant l'envoi (`lib/donnees/participer.js` :
  1600 px de large au plus, webp, donc sans les données EXIF), jamais l'original.
- Événements PostHog : `participer_submitted`, `participer_detail_opened`,
  `participer_published`, `participer_status_changed`.

## Admin

- Page Signalement de l'administration, `admin-src/src/ecrans/signalement/` :
  `FileSignalements.vue` (files, recherche, liste et carte, export tableur
  **sans donnée personnelle**, `export.js`), `FicheSignalement.vue` (panneau
  latéral : photo signée, mini-carte, parcours, actions), puis
  `CategoriesSignalement.vue`, `StatutsSignalement.vue` et
  `ReglagesSignalement.vue` en onglets.
- Accessible aux contributeurs (file + statuts) ; configuration et modération
  réservées aux admins (gate in-render + revérification serveur).
- Activation d'une ville : `/admin/modules/` (global admin) → le template
  `participer` de `MODULE_TEMPLATES` upsert `city_modules` puis seed les
  7 statuts et 6 catégories par défaut (orientées projets/chantiers, pas
  voirie générique : positionnement en complément des GRC existantes).

## Variables d'environnement

| Variable | Rôle |
|---|---|
| `SUPABASE_SERVICE_ROLE_KEY` | requis - toutes les écritures serveur |
| `RESEND_API_KEY` ou `BREVO_API_KEY` | requis - sans clé, le dépôt est refusé (l'habitant attendrait un email qui ne part pas) |
| `PARTICIPER_MAIL_FROM` | optionnel - expéditeur (défaut : `Open Projets <bonjour@openprojets.com>`) |
| `PARTICIPER_IP_SALT` | optionnel - sel du hash d'IP (défaut : dérivé de la clé de service) |

## RGPD - engagements tenus par le code

- Email jamais public, jamais exporté, jamais servi à un navigateur (grants
  par colonne) ; effacé avec le hash d'IP et l'empreinte du navigateur N mois
  après clôture
  (`retention_mois`, défaut 12) par la fonction planifiée, de même que le
  contact laissé dans une demande de retrait.
- Rien de textuel ni photo n'est public avant modération (`published`).
- EXIF supprimés au dépôt ; photos privées jusqu'à publication.
- Bouton public « demander le retrait de ce contenu » sur chaque signalement
  publié (événement interne + email mairie).
- Jeton de suivi masqué dans PostHog et retiré de la barre d'adresse.
- Mention dédiée dans `/confidentialite` (section signalements).
- Mode pause administrable (congés, période électorale) ; pas de compteur
  public de performance par défaut.

## Tests

- `tests/unauth.participer.spec.js` (16.2) : contrats des fonctions et **test de
  fuite** (GeoJSON sans e-mail ni jeton), sur la ville `test-e2e`.
- `tests/unauth.participer-submit.spec.js` : le dépôt et la confirmation par
  navigateur, sur une fausse base (nouvel essai après une réponse perdue :
  0.91.15 à 0.91.18 et 0.91.20).
- `tests/unauth.carte.spec.js` (0.7) : le module sur la carte et le formulaire de
  bout en bout, avec un serveur simulé (série de points : 0.7.8).
- `tests/unauth.administration.signalement.spec.js` (20.3) : la file, la fiche, les
  catégories, les statuts, les réglages et les droits du contributeur.
- `tests/admin.participer.spec.js` (17.1.3) : la vraie base refuse l'e-mail et les
  jetons à un compte connecté.

Non testable en E2E : placement du point au clic (WebGL), parcours complet dépôt → confirmation → modération
(exige la boucle email réelle). La série a été vérifiée à la main le
30/09/2026 sur `test-e2e` avec l'adresse de test `delivered+...@resend.dev`
(aucune boîte réelle), lignes supprimées ensuite.

En local, `netlify dev` n'injecte pas `SUPABASE_SERVICE_ROLE_KEY` (même limite
que demo-generate) : les tests qui en dépendent SAUTENT explicitement au lieu
d'échouer. Pour les exécuter en local, ajouter la clé dans un fichier `.env` à
la racine (chargé par netlify dev, jamais commité).

## Reste à faire (V2, hors périmètre V1)

Soutiens « moi aussi », suggestion de doublons au dépôt, actions depuis
l'email de notification, floutage automatique visages/plaques, statistiques
avancées et transparence publique opt-in, routage par service, réouverture
par l'habitant. Kit juridique (DPA, modèle d'AIPD, charte de modération) :
livrables documentaires à produire hors code.

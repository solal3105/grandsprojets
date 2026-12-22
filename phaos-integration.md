# La carte dans Phaos : connexion par iframe

Phaos, le logiciel de gestion de chantiers d'Helios, affiche la carte d'Open Projets dans une iframe. La personne déjà connectée à Phaos (Azure AD B2C) l'est aussi sur la carte, sans mot de passe : Phaos envoie son `id_token` à l'iframe, qui l'échange contre une session Supabase.

```
① Ouverture
  Phaos  →  iframe          : postMessage { type: 'ID_TOKEN', idToken }
  iframe →  /api/auth/token : POST { idToken, city }
  fonction  →  iframe       : { access_token, refresh_token, expires_in }

② Renouvellement, 60 s avant la fin de la session
  iframe →  Phaos           : postMessage { type: 'TOKEN_EXPIRED' }
  Phaos  →  iframe          : un nouvel ID_TOKEN, puis comme en ①
```

## L'adresse à donner à Phaos

`https://openprojets.com/ville/<slug>/carte`, ou `/ville/<slug>/travaux` pour ouvrir le module Travaux. La ville se lit dans le chemin. L'ancienne forme `/?city=<slug>` est redirigée en 301 (edge `carte-legacy`).

`https://openprojets.com/helios` est une page commerciale hors index, sans lien avec cette connexion.

## Dans la carte : `carte-src/src/lib/phaos.js`

- `ecouterPhaos()`, appelé par l'entrée de la carte, n'écoute que dans une iframe, et pas quand la page qui l'encadre est un autre site connu. `estDansPhaos()` dit si un jeton de Phaos est arrivé.
- `PHAOS_ORIGINS` est la liste des origines dont un message est accepté : production, recette et `localhost`. C'est l'unique barrière contre les messages forgés, elle ne s'élargit jamais sans validation.
- La carte s'affiche sans attendre le jeton et suit la session quand elle arrive. Si l'échange échoue, elle reste en visiteur.
- La demande de renouvellement part à l'origine exacte qui a envoyé le jeton.

## Côté serveur : `netlify/functions/auth-token.mjs`

- Le jeton est contrôlé dans cet ordre : `exp`, `aud`, `iss`, puis la signature RSA avec la clé du `kid` (clés publiques gardées une heure en mémoire).
- L'adresse vient de `emails[0]`.
- Un compte connu reçoit une session. Une adresse inconnue est créée, avec un profil `admin` sur la ville de l'iframe.
- Refusés : la ville `global`, et tout compte super administrateur.
- Dix demandes par minute et par adresse IP, comptées en mémoire de chaque instance.
- CORS : openprojets.com et `localhost`. Phaos n'appelle jamais la fonction lui-même.
- La session se forge par `generateLink` (qui n'envoie pas d'e-mail) puis `verifyOtp` : supabase-js n'a pas de `createSession`.
- Variable requise : `SUPABASE_SERVICE_ROLE_KEY`.
- Limite connue : la recherche du compte lit les 1 000 premiers comptes (`listUsers`). Au-delà, il faudra une requête directe sur `auth.users`.

### Environnements Azure B2C

| Env | JWKS | `aud` | `iss` |
|---|---|---|---|
| Production | https://terrampprod.b2clogin.com/e49dda1d-3ac4-43db-ab0c-479cd0ba9d36/b2c_1_login/discovery/v2.0/keys | `74bf9434-d301-49a6-950b-24cde8047d95` | `https://terrampprod.b2clogin.com/e49dda1d-3ac4-43db-ab0c-479cd0ba9d36/v2.0/` |
| Recette | https://terrampqa.b2clogin.com/a5bf3fea-f831-426c-9892-1b8539d43023/b2c_1_login/discovery/v2.0/keys | `b71c5170-bd1c-4e73-bbfc-ababa8eb0286` | `https://terrampqa.b2clogin.com/a5bf3fea-f831-426c-9892-1b8539d43023/v2.0/` |

Les clés se lisent à l'adresse B2C de la policy, jamais sur `login.microsoftonline.com/{tenant}/discovery/v2.0/keys`, qui ne rend que des clés génériques et fait échouer tout jeton B2C. Elles valent pour tout le tenant, donc `b2c_1_login` couvre toutes les policies.

## Ce qui s'affiche dans le cadre

La carte et les fiches s'intègrent partout. L'administration et la connexion ne s'affichent que sur notre site et dans Phaos (`frame-ancestors` de `_headers` sur `/admin` et `/login`). Une origine https ajoutée à `PHAOS_ORIGINS` s'ajoute aussi à cette règle, et le test 0.58.1 vérifie que les deux listes sont identiques.

## Essais

- `tests/unauth.phaos-function.spec.js` (0.3) : la fonction refuse un jeton mal formé, inconnu, expiré ou destiné à un autre.
- `tests/unauth.phaos-iframe.spec.js` (0.4), avec `tests/fixtures/phaos-host.html` : la carte hors cadre, en cadre avec un échange refusé, puis réussi.
- `tests/unauth.phaos-securite.spec.js` (0.54 à 0.58) : la signature, l'émetteur, la limite de demandes, les comptes refusés, les deux listes d'origines.

L'échange avec un vrai jeton Azure et le renouvellement complet ne se testent pas ici : il faut un jeton signé par Microsoft.

# Vidéos du site

Une seule copie de chaque vidéo, à la racine du site, servie sous `/video/`.
Elles ne passent pas par le dossier public du site vitrine : ce dossier est
recopié dans le build committé de `/home/`, la vidéo y pèserait deux fois
dans le dépôt.

- `open-projets-presentation.mp4` : la présentation des cinq modules, 4 min 54
  (H.264 1080p à 1,6 Mbit/s au plus, 31 Mo, son AAC, en-tête en tête de
  fichier pour une lecture avant la fin du téléchargement ; la page ne la
  demande qu'au clic). Montée dans l'atelier
  `~/grandsprojets/video-open-projets-v9/`, hors dépôt ; ce fichier est
  produit par `tools/web.sh` de l'atelier depuis le rendu définitif.
- `open-projets-presentation.webp` : l'affiche, image du montage à la
  septième seconde.
- `open-projets-avant-apres.mp4` : la vidéo rétro « avant / après », 2 min
  (H.264 1080p à 30 i/s, crf 26, 17,5 Mo, son AAC). Dessinée en pixels et
  sonorisée par le code dans l'atelier `~/grandsprojets/video-retro-open-projets/`,
  hors dépôt. Elle a tourné en boucle sur la page `/video` jusqu'au
  11/12/2026 ; c'est depuis le film du Diagnostic terrain (`modules/diagnostic.mp4`).
- `open-projets-avant-apres.webp` : son affiche, l'écran titre à 4,2 s.
- `modules/` : les films des cinq modules,
  ouverts par l'icône Films de la page `/video`
  (`home-src/src/components/SalonFilms.vue`, données dans
  `home-src/src/data/filmsModules.js`). Un fichier par module, nommé par sa
  clé (`carte`, `travaux`, `chantiers`, `participer`, `diagnostic`) :
  `.mp4` (H.264 1080p à 30 i/s, crf 23 plafonné à 2,5 Mbit/s, son AAC
  128 kbit/s, en-tête en tête de fichier), `.webp` (l'affiche, vignette du
  film en 960 x 540) et `.vtt` (les sous-titres, convertis du `.srt`). Les
  sources sont les versions `-Victoria-web.mp4` de
  `~/Documents/__VIDEOS/Open Projets/Films finis/`, tournées dans l'atelier
  `~/Developer/Open-Projets/open-projets-videos/films-modules/`, hors dépôt
  (voix de Victoria, septembre 2026). Le Diagnostic fait exception : son film
  montre l'assistant sur une vraie carte Mapbox, voix de Solal, et vient de
  `Diagnostic-assistant-IA-v13-1080p.mp4` (15 décembre 2026, 2 min 49 : le film
  v10c, puis la Croix-Rousse à Lyon avec la rue à ses largeurs mesurées, le
  profil en long et les logements classés F ou G), aux mêmes réglages ;
  ses sous-titres sont incrustés dans l'image, il n'a donc pas de `.vtt`.
- `modules/diagnostic-apercu.mp4` et `.webp` : l'aperçu muet du film du
  Diagnostic qui tourne en boucle sur la page de l'essai public
  (`admin-src/src/essai/FilmEssai.vue`) : cinq passages de 5 s du film
  (Grenoble, Villeurbanne, Besançon, Lyon de nuit, puis en relief), fondus
  d'une demi-seconde, 23 s, 1280 x 720, sans son, crf 30, 3,6 Mo ; l'affiche
  est son image à 0,4 s. Le clic lance le film entier, avec le son.

La page qui l'embarque (bloc d'accueil du site) porte les données
structurées VideoObject et la transcription intégrale, dans
`home-src/src/data/videoPresentation.js`. Les en-têtes de cache sont dans
`netlify.toml` (`/video/*.mp4` et `/video/*.webp`, jamais `/video/*`, qui toucherait aussi la page /video).
